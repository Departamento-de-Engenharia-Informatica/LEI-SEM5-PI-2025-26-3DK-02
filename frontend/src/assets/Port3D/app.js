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
// Importação do novo módulo de interação
import { setupInteractions } from './interaction.js';

// --- FUNÇÕES DE SUPORTE (Para evitar ReferenceError) ---

function vesselSizeFromType(vessel) {
  const type = vessel.vesselType;
  // Fallback seguro se os dados vierem incompletos
  if (!type || [type.maxRows, type.maxBays, type.maxTiers].some(n => n == null || n <= 0)) {
    return { x: 10, y: 5, z: 20 };
  }
  // Dimensões padrão de contentor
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
    // Use relative path so dev server proxy forwards to local backend (proxy.conf.json)
    const API_BASE = '/api/port3d';

    // Tenta obter token do localStorage (ajusta a chave 'token' conforme o teu sistema de login)
    const token = localStorage.getItem('token') || localStorage.getItem('id_token');

    const headers = {
      'Content-Type': 'application/json'
    };

    // Se existir token, adiciona ao cabeçalho para evitar erro 403
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const requestOptions = { method: 'GET', headers: headers };

    // Helper: return parsed JSON if response is OK, otherwise return an empty array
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

    // Mapeamento de dados (Vessels)
    const vessels = (vesselsRaw || []).map(v => ({
      id: v.id,
      name: v.vesselName || v.name,
      dockId: v.assignedDockId || v.dockId || null,
      vesselType: v.vesselType,
      operatorName: v.operatorName,
      size: vesselSizeFromType(v)
    }));

    // Mapeamento de dados (Docks)
    const docks = (docksRaw || []).map(d => ({
      id: d.id,
      name: d.name,
      length: d.lengthMeters || d.length || 100,
      depth: d.maxDraft || d.depth || 15,
      stsCranes: d.stsCranes
    }));

    // Mapeamento de dados (Storage)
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
    // Retorna vazio para não crashar a app 3D
    return { vessels: [], docks: [], storageAreas: [] };
  }
}

// --- APP PRINCIPAL ---

async function startPort3D() {
  console.log("A iniciar Port3D...");

  // 1. Carregar dados (Agora a função existe e gere Auth)
  const portData = await loadPortData();
  console.log('Dados carregados:', portData);

  const container = document.getElementById('viewport');
  const ctx = createScene(container);

  // Limites e Controles
  applyCameraLimits(ctx.camera, ctx.controls);
  const updateWASD = setupWASDControls(ctx.camera, ctx.controls);

  // 2. Array para guardar objetos interativos (para o Raycaster)
  const interactableObjects = [];

  // Construir Layout Procedural
  const layout = buildProceduralLayout(portData);

  // --- Adicionar Elementos à Cena ---

  // 1) Água e Asfalto (Não interativos)
  try {
    addWater(ctx.scene, layout.water);
    addAsphalt(ctx.scene, layout.asphalt);
  } catch (e) { console.warn("Erro shaders água/asfalto:", e); }

  // 2) Docks (Interativos US 4.2.1)
  layout.docks.forEach(d => {
    const mesh = addDock(ctx.scene, d);
    if (mesh) {
      mesh.userData = { type: 'Dock', info: d };
      interactableObjects.push(mesh);
    }
  });

  // 3) Yards (Interativos US 4.2.1)
  layout.yards.forEach(y => {
    const mesh = addYard(ctx.scene, y);
    if (mesh) {
      mesh.userData = { type: 'Yard', info: y };
      interactableObjects.push(mesh);
    }
  });

  // 4) Warehouses (Interativos US 4.2.1)
  layout.warehouses.forEach(w => {
    const mesh = addWarehouse(ctx.scene, w);
    if (mesh) {
      mesh.userData = { type: 'Warehouse', info: w };
      interactableObjects.push(mesh);
    }
  });

  // 5) Gruas STS (Interativos US 4.2.2)
  layout.cranes.forEach(c => {
    const mesh = addCrane(ctx.scene, c);
    if (mesh) {
      mesh.userData = { type: 'STS Crane', info: c };
      interactableObjects.push(mesh);
    }
  });

  // 6) Gruas Yard (Interativos US 4.2.2)
  layout.yardCranes.forEach(yc => {
    const mesh = addYardCrane(ctx.scene, yc);
    if (mesh) {
      mesh.userData = { type: 'Yard Crane', info: yc };
      interactableObjects.push(mesh);
    }
  });

  // 7) Navios (Interativos US 4.2.2)
  layout.vessels.forEach(v => {
    const mesh = addVessel(ctx.scene, v);
    if (mesh) {
      mesh.userData = { type: 'Vessel', info: v };
      interactableObjects.push(mesh);
    }
  });

  // 8) Iluminação
  setupLighting(ctx.scene, layout);

  // --- 9) CONFIGURAR INTERAÇÕES (O Passo Importante) ---
  const USER_ROLE = localStorage.getItem('userRole') || 'viewer';
  setupInteractions(ctx.camera, ctx.scene, ctx.renderer, ctx.controls, interactableObjects, USER_ROLE);
  console.log(`Sistema de interação ativado para ${interactableObjects.length} objetos.`);

  // 10) Centrar Câmara
  autoCenterCamera(ctx, layout);

  // 11) Render Loop
  function animate() {
    requestAnimationFrame(animate);

    if (updateWASD) updateWASD();
    if (ctx.controls) ctx.controls.update();

    ctx.renderer.render(ctx.scene, ctx.camera);
  }

  animate();
}

// Iniciar
startPort3D();
