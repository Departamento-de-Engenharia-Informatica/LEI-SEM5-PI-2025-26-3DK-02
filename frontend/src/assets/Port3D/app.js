import { buildProceduralLayout } from './layout.js';
import { createScene } from './scene.js';
import { applyCameraLimits, autoCenterCamera, setupWASDControls } from './camera.js';
import { addDock } from './dock.js';
import { addWarehouse } from './warehouse.js';
import { addYard } from './yard.js';
import { addWater, addAsphalt, addBridge } from './ground.js';
import { setupLighting } from './lighting.js';
import { addVessel } from './vessel.js';
import { addCrane } from './cranes.js';
import { addYardCrane } from './yardCranes.js';
import { setupInteractions } from './interaction.js';
import { fetchVesselStatus, updateVesselStatuses, VesselStatusManager } from './vesselStatus.js';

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

    return {
      vessels: (vesselsRaw || []).map(v => ({
        id: v.id,
        name: v.vesselName || v.name,
        dockId: v.assignedDockId || v.dockId || null,
        vesselType: v.vesselType,
        operatorName: v.operatorName,
        // Normalize different casings for status coming from backend
        status: v.status || v.Status || v.state || v.StatusName || 'Waiting',
        size: vesselSizeFromType(v)
      })),
      docks: (docksRaw || []).map(d => ({
        id: d.id,
        name: d.name,
        length: d.lengthMeters || d.length || 100,
        depth: d.maxDraft || d.depth || 15,
        stsCranes: d.stsCranes
      })),
      storageAreas: (storageRaw || []).map(a => ({
        id: a.id,
        code: a.code,
        description: a.description,
        location: a.location,
        type: a.type,
        maxCapacityTEU: a.maxCapacityTEU || 1000,
        currentOccupancyTEU: a.currentOccupancyTEU
      }))
    };
  } catch (e) {
    console.error('Erro ao carregar dados:', e);
    return { vessels: [], docks: [], storageAreas: [] };
  }
}

async function startPort3D() {
  console.log("A iniciar Port3D...");

  const portData = await loadPortData();
  const container = document.getElementById('viewport');
  const ctx = createScene(container);

  applyCameraLimits(ctx.camera, ctx.controls);
  const updateWASD = setupWASDControls(ctx.camera, ctx.controls);

  const interactableObjects = [];
  const vesselMeshes = [];
  const layout = buildProceduralLayout(portData);

  // 1) Ground
  addWater(ctx.scene, layout.water);
  addAsphalt(ctx.scene, layout.asphalt);

  const bridgeLength = 120;

  const asphaltStartZ = layout.asphalt.position.z + (layout.asphalt.size.z / 2);

  addBridge(ctx.scene, {
    length: bridgeLength,
    width: 16,
    position: {
      x: layout.asphalt.position.x,
      y: 2.5,
      z: asphaltStartZ
    }
  });

  // 2) Docks
  layout.docks.forEach(d => {
    const m = addDock(ctx.scene, d);
    if(m){ m.userData={type:'Dock', info:d}; interactableObjects.push(m); }
  });

  // 3) Yards
  layout.yards.forEach(y => {
    const m = addYard(ctx.scene, y);
    if(m){ m.userData={type:'Yard', info:y}; interactableObjects.push(m); }
  });

  // 4) Warehouses
  layout.warehouses.forEach(w => {
    const m = addWarehouse(ctx.scene, w);
    if(m){ m.userData={type:'Warehouse', info:w}; interactableObjects.push(m); }
  });

  // 5) Gruas STS
  layout.cranes.forEach(c => {
    const m = addCrane(ctx.scene, c);
    if(m){ m.userData={type:'STS Crane', info:c}; interactableObjects.push(m); }
  });

  // 6) Gruas Yard
  layout.yardCranes.forEach(yc => {
    const m = addYardCrane(ctx.scene, yc);
    if(m){ m.userData={type:'Yard Crane', info:yc}; interactableObjects.push(m); }
  });

  // 7) Navios com Inicialização de StatusManager (US 4.2.4)
  layout.vessels.forEach(v => {
    const mesh = addVessel(ctx.scene, v);
    if (mesh) {
      // Guardamos o ID real que veio da base de dados aqui dentro
      mesh.userData.id = v.id;
      mesh.userData.statusManager = new VesselStatusManager(mesh, v.status || 'Waiting');

      interactableObjects.push(mesh);
      vesselMeshes.push(mesh);
    }
  });

  setupLighting(ctx.scene, layout);

  // 9) Interações (US 4.2.1, 4.2.2) e Spotlight (US 4.2.5)
  const USER_ROLE = localStorage.getItem('userRole') || 'viewer';
  const interactionSystem = setupInteractions(
    ctx.camera, ctx.scene, ctx.renderer, ctx.controls, interactableObjects, USER_ROLE
  );

  autoCenterCamera(ctx, layout);

  // --- US 4.2.4: Polling de Status do Backend ---
// Em vez de usar /api/port3d, vamos usar o caminho direto dos navios
  const STATUS_API_BASE = '/api/vessels';

  async function updateVesselStatusPeriodically() {
    try {
      // Agora usamos a "morada" correta que criámos no VesselsController
      const statusData = await fetchVesselStatus(STATUS_API_BASE, token);
      updateVesselStatuses(vesselMeshes, statusData);
    } catch (error) {
      console.warn('Erro ao sincronizar status:', error);
    }
  }

  updateVesselStatusPeriodically();
  setInterval(updateVesselStatusPeriodically, 10000);

  // --- 11) Render Loop ---
  let lastTime = performance.now();

  function animate() {
    requestAnimationFrame(animate);

    const currentTime = performance.now();
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    if (updateWASD) updateWASD();
    if (ctx.controls) ctx.controls.update();

    // US 4.2.5: Atualizar Spotlight
    if (interactionSystem?.updateSpotlight) {
      interactionSystem.updateSpotlight();
    }

    // US 4.2.4: Animar indicadores de status
    vesselMeshes.forEach(vMesh => {
      const sm = vMesh.userData.statusManager;
      if (sm && typeof sm.animate === 'function') {
        sm.animate(deltaTime);
      }
    });

    ctx.renderer.render(ctx.scene, ctx.camera);
  }

  animate();
}

startPort3D();
