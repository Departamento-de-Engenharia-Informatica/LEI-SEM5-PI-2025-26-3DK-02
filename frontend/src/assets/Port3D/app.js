import { buildProceduralLayout } from './layout.js';
import { createScene } from './scene.js';
import { applyCameraLimits, autoCenterCamera, setupWASDControls } from './camera.js';
import { addDock } from './dock.js';
import { addWarehouse } from './warehouse.js';
import { addYard } from './yard.js';
import { addWater, addAsphalt } from './ground.js';
import { setupLighting } from './lighting.js';
import { addVessel } from './vessel.js';
import { addCrane } from './cranes.js';
import { addYardCrane } from './yardCranes.js';
import { setupInteractions } from './interaction.js';
// Importação corrigida das funções de status
import { VesselStatusManager, fetchVesselStatus, updateVesselStatuses } from './vesselStatus.js';

// --- FUNÇÕES DE SUPORTE ---

function vesselSizeFromType(vessel) {
  const type = vessel.vesselType;
  if (!type || [type.maxRows, type.maxBays, type.maxTiers].some(n => n == null || n <= 0)) {
    return { x: 10, y: 5, z: 20 };
  }
  const CONTAINER_WIDTH = 2.44;
  const CONTAINER_HEIGHT = 2.59;
  const CONTAINER_LENGTH = 6.06;

  return {
    x: type.maxRows * CONTAINER_WIDTH,
    y: type.maxTiers * CONTAINER_HEIGHT,
    z: type.maxBays * CONTAINER_LENGTH
  };
}

async function loadPortData() {
  try {
    const API_BASE = '/api/port3d';
    const token = localStorage.getItem('token') || localStorage.getItem('id_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const requestOptions = { method: 'GET', headers: headers };

    const fetchArraySafe = async (url, opts) => {
      try {
        const res = await fetch(url, opts);
        if (!res.ok) return [];
        const json = await res.json();
        return Array.isArray(json) ? json : (json ? [json] : []);
      } catch (e) {
        console.warn('fetchArraySafe failed for', url, e);
        return [];
      }
    };

    const [vesselsRaw, docksRaw, storageRaw] = await Promise.all([
      fetchArraySafe(`${API_BASE}/vessels/approved`, requestOptions),
      fetchArraySafe(`${API_BASE}/docks`, requestOptions),
      fetchArraySafe(`${API_BASE}/storageareas`, requestOptions)
    ]);

    const vessels = (vesselsRaw || []).map(v => ({
      id: v.id,
      name: v.vesselName || v.name,
      dockId: v.assignedDockId || v.dockId || null,
      vesselType: v.vesselType,
      operatorName: v.operatorName,
      size: vesselSizeFromType(v)
    }));

    const docks = (docksRaw || []).map(d => ({
      id: d.id,
      name: d.name,
      length: d.lengthMeters || d.length || 100,
      depth: d.maxDraft || d.depth || 15,
      stsCranes: d.stsCranes
    }));

    const storageAreas = (storageRaw || []).map(a => ({
      id: a.id,
      code: a.code,
      description: a.description,
      location: a.location,
      type: a.type,
      maxCapacityTEU: a.maxCapacityTEU || 1000,
      currentOccupancyTEU: a.currentOccupancyTEU
    }));

    return { vessels, docks, storageAreas };
  } catch (e) {
    console.error('Erro ao carregar dados:', e);
    return { vessels: [], docks: [], storageAreas: [] };
  }
}

// --- APP PRINCIPAL ---

async function startPort3D() {
  console.log("A iniciar Port3D...");

  const portData = await loadPortData();
  const container = document.getElementById('viewport');
  const ctx = createScene(container);

  applyCameraLimits(ctx.camera, ctx.controls);
  const updateWASD = setupWASDControls(ctx.camera, ctx.controls);

  const interactableObjects = [];
  const vesselMeshes = []; // Lista para atualização de status

  const layout = buildProceduralLayout(portData);

  // 1) Água e Asfalto
  try {
    addWater(ctx.scene, layout.water);
    addAsphalt(ctx.scene, layout.asphalt);
  } catch (e) { console.warn("Erro shaders água/asfalto:", e); }

  // 2) Docks
  layout.docks.forEach(d => {
    const mesh = addDock(ctx.scene, d);
    if (mesh) {
      mesh.userData = { type: 'Dock', info: d };
      interactableObjects.push(mesh);
    }
  });

  // 3) Yards, 4) Warehouses, 5) Gruas STS, 6) Gruas Yard...
  // (Mantém o código de criação desses objetos como já tinhas)
  layout.yards.forEach(y => { const m = addYard(ctx.scene, y); if(m){ m.userData={type:'Yard',info:y}; interactableObjects.push(m); } });
  layout.warehouses.forEach(w => { const m = addWarehouse(ctx.scene, w); if(m){ m.userData={type:'Warehouse',info:w}; interactableObjects.push(m); } });
  layout.cranes.forEach(c => { const m = addCrane(ctx.scene, c); if(m){ m.userData={type:'STS Crane',info:c}; interactableObjects.push(m); } });
  layout.yardCranes.forEach(yc => { const m = addYardCrane(ctx.scene, yc); if(m){ m.userData={type:'Yard Crane',info:yc}; interactableObjects.push(m); } });

  // 7) Navios com inicialização de Status (US 4.2.4)
  layout.vessels.forEach(v => {
    const mesh = addVessel(ctx.scene, v);
    if (mesh) {
      // Inicia o gestor de status
      mesh.userData.statusManager = new VesselStatusManager(mesh, 'WAITING');

      interactableObjects.push(mesh);
      vesselMeshes.push(mesh);
    }
  });

  setupLighting(ctx.scene, layout);

  const USER_ROLE = localStorage.getItem('userRole') || 'viewer';
  const interactionSystem = setupInteractions(
    ctx.camera, ctx.scene, ctx.renderer, ctx.controls, interactableObjects, USER_ROLE
  );

  autoCenterCamera(ctx, layout);

  // --- US 4.2.4: LÓGICA DE ATUALIZAÇÃO DO BACKEND ---
  const API_BASE = '/api/port3d';
  const token = localStorage.getItem('token') || localStorage.getItem('id_token');
  const POLLING_INTERVAL = 10000;

  async function updateVesselStatusPeriodically() {
    try {
      console.log('🔄 A verificar novos status no servidor...');
      const statusData = await fetchVesselStatus(API_BASE, token);
      updateVesselStatuses(vesselMeshes, statusData);
      console.log('✅ Status atualizados.');
    } catch (error) {
      console.warn('Erro ao atualizar status:', error);
    }
  }

  // Iniciar Polling
  updateVesselStatusPeriodically();
  setInterval(updateVesselStatusPeriodically, POLLING_INTERVAL);

  // 11) Render Loop
  let lastTime = performance.now();

  function animate() {
    requestAnimationFrame(animate);

    const currentTime = performance.now();
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    if (updateWASD) updateWASD();
    if (ctx.controls) ctx.controls.update();

    if (interactionSystem && interactionSystem.updateSpotlight) {
      interactionSystem.updateSpotlight();
    }

    // Animar os indicadores de status dos navios
    vesselMeshes.forEach(vMesh => {
      if (vMesh.userData.statusManager) {
        vMesh.userData.statusManager.animate(deltaTime);
      }
    });

    ctx.renderer.render(ctx.scene, ctx.camera);
  }

  animate();
}

startPort3D();
