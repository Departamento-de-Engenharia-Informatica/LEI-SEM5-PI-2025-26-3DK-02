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


// Função para calcular o tamanho do navio com base no VesselType
function vesselSizeFromType(vessel) {
  const type = vessel.vesselType;
  if (!type || [type.maxRows, type.maxBays, type.maxTiers].some(n => n == null || n <= 0)) {
    console.warn("VesselType inválido para vessel", vessel);
    return { x: 10, y: 5, z: 20 }; // fallback seguro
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

// Carrega dados do backend e mapeia para o formato que o layout espera
async function loadPortData() {
  try {
    const API_BASE = 'http://localhost:5001/api/port3d';

    const [vesselsRaw, docksRaw, storageRaw] = await Promise.all([
      fetch(`${API_BASE}/vessels/approved`).then(r => r.json()),
      fetch(`${API_BASE}/docks`).then(r => r.json()),
      fetch(`${API_BASE}/storageareas`).then(r => r.json())
    ]);

    // Mapear vessels
    const vessels = vesselsRaw.map(v => ({
      id: v.id,
      name: v.vesselName || v.name,
      dockId: v.assignedDockId || v.dockId || null,
      vesselType: v.vesselType
        ? {
          maxRows: v.vesselType.maxRows ?? v.vesselType.MaxRows ?? 1,
          maxBays: v.vesselType.maxBays ?? v.vesselType.MaxBays ?? 1,
          maxTiers: v.vesselType.maxTiers ?? v.vesselType.MaxTiers ?? 1,
          allowDocks: (v.vesselType.allowDocks ?? v.vesselType.AllowDocks ?? []).map(d => ({
            id: d.id,
            name: d.name,
            length: d.length,
            maxDraft: d.maxDraft
          }))
        }
        : null,
      size: vesselSizeFromType(v)
    }));

    // Mapear docks
    console.log('Docks recebidos:', docksRaw);
    const docks = docksRaw.map(d => ({
      id: d.id,
      name: d.name,
      length: d.lengthMeters || d.length || 100,
      depth: d.maxDraft || d.depth || 15,
      stsCranes: d.stsCranes
    }));

    // Mapear StorageAreas - o backend já envia como string
    const storageAreas = storageRaw.map(a => ({
      code: a.code,
      description: a.description,
      type: a.type, // Já vem como string do backend: "Yard", "Warehouse", "Other"
      maxCapacityTEU: a.maxCapacityTEU || a.capacityTEU || 1000
    }));

    console.log('StorageAreas recebidas (frontend):', storageAreas);
    console.log('Tipos encontrados:', storageAreas.map(a => ({ code: a.code, type: a.type })));

    return { vessels, docks, storageAreas };

  } catch (e) {
    console.error('Erro ao carregar dados do backend:', e);
    return { vessels: [], docks: [], storageAreas: [] };
  }
}

// Função principal para iniciar a cena
async function startPort3D() {
  const portData = await loadPortData();
  console.log(' Dados carregados:', portData);

  const container = document.getElementById('viewport');
  console.log(' Container encontrado:', container);

  const ctx = createScene(container);
  console.log(' Cena criada:', ctx);

  applyCameraLimits(ctx.camera, ctx.controls);

  // Configurar controles WASD
  const updateWASD = setupWASDControls(ctx.camera, ctx.controls);
  console.log(' Controles WASD configurados');

  const layout = buildProceduralLayout(portData);
  console.log(' Layout gerado:', layout);

  // DEBUG: Verificar dados da água
  console.log(' Dados da ÁGUA:', {
    size: layout.water.size,
    position: layout.water.position,
    exists: !!layout.water
  });

  // 1) Água - com tratamento de erro
  try {
    const waterMesh = addWater(ctx.scene, layout.water);
    console.log(' Água adicionada:', waterMesh);
  } catch (error) {
    console.error(' Erro ao adicionar água:', error);
  }

  // 2) Docks
  layout.docks.forEach(d => addDock(ctx.scene, d));
  console.log(' Docks adicionados:', layout.docks.length);

  // 3) Asfalto
  try {
    const asphaltMesh = addAsphalt(ctx.scene, layout.asphalt);
    console.log(' Asfalto adicionado:', asphaltMesh);
  } catch (error) {
    console.error(' Erro ao adicionar asfalto:', error);
  }

  // 4) Yards
  layout.yards.forEach(y => addYard(ctx.scene, y));
  console.log('Yards adicionados:', layout.yards.length);

  // 5) Warehouses
  layout.warehouses.forEach(w => addWarehouse(ctx.scene, w));
  console.log(' Warehouses adicionados:', layout.warehouses.length);

  layout.cranes.forEach(c => addCrane(ctx.scene, c));
  layout.yardCranes.forEach(yc => addYardCrane(ctx.scene, yc));
  console.log(' Gruas adicionadas');

  // 6) Iluminação
  setupLighting(ctx.scene, layout);
  console.log(' Iluminação configurada');

  // 7) Vessels
  layout.vessels.forEach(v => addVessel(ctx.scene, v));
  console.log(' Vessels adicionados:', layout.vessels.length);

  // 8) Câmara centrada
  autoCenterCamera(ctx, layout);
  console.log(' Câmara centrada');

  // 9) Verificar se a cena tem objetos
  console.log(' Objetos na cena:', ctx.scene.children.length);
  console.log(' Lista de objetos:', ctx.scene.children);

  // 10) Render loop atualizado com WASD
  function animate() {
    requestAnimationFrame(animate);

    // Atualizar controles WASD
    if (updateWASD) updateWASD();

    // Atualizar controls do OrbitControls
    if (ctx.controls) ctx.controls.update();

    ctx.renderer.render(ctx.scene, ctx.camera);
  }

  animate();
  console.log(' Render loop iniciado');
}

startPort3D();
