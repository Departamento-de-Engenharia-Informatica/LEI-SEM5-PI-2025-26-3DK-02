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

// Carrega dados do backend
async function loadPortData() {
  try {
    const API_BASE = '/api/port3d';
    const token = localStorage.getItem('token') || localStorage.getItem('id_token');

    const headers = {
      'Content-Type': 'application/json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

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

    // Mapeamento de dados
    const vessels = (vesselsRaw || []).map(v => ({
      id: v.id,
      name: v.vesselName || v.name,
      dockId: v.assignedDockId || v.dockId || null,
      vesselType: v.vesselType,
      operatorName: v.operatorName,
      size: vesselSizeFromType(v),
      // Novo: campos de status (podem vir do backend ou usar valores por defeito)
      status: v.operationalStatus || v.status || 'WAITING',
      statusProgress: v.loading_progress || v.progress || 0,
      lastUpdate: v.updated_at || v.timestamp || null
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
    console.error('Erro ao carregar dados (Possível 403 ou API offline):', e);
    return { vessels: [], docks: [], storageAreas: [] };
  }
}

// --- APP PRINCIPAL ---

async function startPort3D() {
  console.log("A iniciar Port3D...");

  const portData = await loadPortData();
  console.log('Dados carregados:', portData);

  const container = document.getElementById('viewport');
  const ctx = createScene(container);

  applyCameraLimits(ctx.camera, ctx.controls);
  const updateWASD = setupWASDControls(ctx.camera, ctx.controls);

  const interactableObjects = [];
  const layout = buildProceduralLayout(portData);

  // --- Adicionar Elementos à Cena ---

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

  // 3) Yards
  layout.yards.forEach(y => {
    const mesh = addYard(ctx.scene, y);
    if (mesh) {
      mesh.userData = { type: 'Yard', info: y };
      interactableObjects.push(mesh);
    }
  });

  // 4) Warehouses
  layout.warehouses.forEach(w => {
    const mesh = addWarehouse(ctx.scene, w);
    if (mesh) {
      mesh.userData = { type: 'Warehouse', info: w };
      interactableObjects.push(mesh);
    }
  });

  // 5) Gruas STS
  layout.cranes.forEach(c => {
    const mesh = addCrane(ctx.scene, c);
    if (mesh) {
      mesh.userData = { type: 'STS Crane', info: c };
      interactableObjects.push(mesh);
    }
  });

  // 6) Gruas Yard
  layout.yardCranes.forEach(yc => {
    const mesh = addYardCrane(ctx.scene, yc);
    if (mesh) {
      mesh.userData = { type: 'Yard Crane', info: yc };
      interactableObjects.push(mesh);
    }
  });

 // 7) Navios
  const vesselMeshes = [];
  layout.vessels.forEach(v => {
    const mesh = addVessel(ctx.scene, v);
    if (mesh) {
      mesh.userData = { type: 'Vessel', info: v };

      const initialStatus = v.status || v.operationalStatus || 'WAITING';

      // Função para inicializar o statusManager quando o modelo estiver pronto
      const initStatusManager = () => {
        if (!mesh.userData.statusManager) {
          try {
            mesh.userData.statusManager = new VesselStatusManager(mesh, initialStatus);
            console.log(`✅ StatusManager criado para vessel ${v.name} com status ${initialStatus}`);
            return true; // Indica sucesso
          } catch (e) {
            console.warn(`❌ Falha ao criar VesselStatusManager para ${v.name}:`, e);
            return false;
          }
        }
        return true; // Já existe
      };

      // Tentar criar imediatamente (para navio procedural)
      const immediateSuccess = initStatusManager();

      // Se falhar, tentar com delays (modelo GLTF a carregar)
      if (!immediateSuccess) {
        let attempts = 0;
        const maxAttempts = 3;
        const retryDelays = [100, 500, 1000]; // Delays progressivos

        const retry = () => {
          if (attempts < maxAttempts && !mesh.userData.statusManager) {
            setTimeout(() => {
              const success = initStatusManager();
              if (!success) {
                attempts++;
                retry();
              }
            }, retryDelays[attempts]);
          } else if (attempts >= maxAttempts && !mesh.userData.statusManager) {
            console.warn(`⚠️ StatusManager não foi criado para ${v.name} após ${maxAttempts} tentativas`);
          }
        };

        retry();
      }

      interactableObjects.push(mesh);
      vesselMeshes.push(mesh);
    }
  });

  // 8) Iluminação
  setupLighting(ctx.scene, layout);

  // 9) Interações
  const USER_ROLE = localStorage.getItem('userRole') || 'viewer';
  const interactionSystem = setupInteractions(
    ctx.camera,
    ctx.scene,
    ctx.renderer,
    ctx.controls,
    interactableObjects,
    USER_ROLE
  );
  console.log(`Sistema de interação ativado para ${interactableObjects.length} objetos.`);

  // 10) Centrar Câmara
  autoCenterCamera(ctx, layout);

  // ============================================================
  // US 4.2.4: POLLING PERIÓDICO DE STATUS DOS NAVIOS
  // ============================================================
  const API_BASE = '/api/port3d';
  const token = localStorage.getItem('token') || localStorage.getItem('id_token');
  const POLLING_INTERVAL = 10000; // 10 segundos

  // Função para atualizar status
  async function updateVesselStatusPeriodically() {
    try {
      const statusData = await fetchVesselStatus(API_BASE, token);
      updateVesselStatuses(vesselMeshes, statusData);
    } catch (error) {
      console.warn('Erro ao atualizar status dos navios:', error);
    }
  }

  // Atualização inicial
  await updateVesselStatusPeriodically();

  // Polling periódico
  setInterval(updateVesselStatusPeriodically, POLLING_INTERVAL);
  console.log(`US 4.2.4: Polling de status iniciado (${POLLING_INTERVAL}ms)`);

  // ============================================================
  // 11) Render Loop COM ANIMAÇÃO DE STATUS
  // ============================================================
  let lastTime = performance.now();

  function animate() {
    requestAnimationFrame(animate);

    const currentTime = performance.now();
    const deltaTime = (currentTime - lastTime) / 1000; // Converter para segundos
    lastTime = currentTime;

    if (updateWASD) updateWASD();
    if (ctx.controls) ctx.controls.update();

    // US 4.2.5: Atualizar Spotlight
    if (interactionSystem && interactionSystem.updateSpotlight) {
      interactionSystem.updateSpotlight();
    }

    // US 4.2.4: ANIMAR STATUS DE TODOS OS NAVIOS
    vesselMeshes.forEach(vesselMesh => {
      if (vesselMesh.userData.statusManager) {
        vesselMesh.userData.statusManager.animate(deltaTime);
      }
    });

    ctx.renderer.render(ctx.scene, ctx.camera);
  }

  animate();
}

startPort3D();
