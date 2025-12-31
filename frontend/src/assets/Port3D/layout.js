export function buildProceduralLayout(portData) {
  // ---------------- CONFIG GERAL ----------------
  const BLOCK_GAP = 10;
  const MAX_YARD_DEPTH = 25;
  const ASPHALT_PADDING = 20;
  const WATER_DEPTH = 25;
  const VESSEL_GAP = 5;
  const DOCK_HEIGHT = 3;

  // ---------------- FUNÇÃO DE TAMANHO DOS NAVIOS ----------------
  function vesselSizeFromType(vessel) {
    const type = vessel.vesselType;
    if (!type || [type.maxRows, type.maxBays, type.maxTiers].some(n => n == null || n <= 0)) {
      console.warn("VesselType inválido para vessel", vessel);
      return { x: 10, y: 5, z: 20 };
    }
    return {
      x: type.maxRows * 2.44,
      y: type.maxTiers * 2.59,
      z: type.maxBays * 6.06
    };
  }

  // ---------------- YARDS E WAREHOUSES ----------------
  const yardsIn = (portData.storageAreas || []).filter(a => a.type.toLowerCase() === 'yard');
  const whIn = (portData.storageAreas || []).filter(a => a.type.toLowerCase() === 'warehouse');

  const TEU_FOOTPRINT = 2.44 * 6.06;
  const STACK_LIMIT = 4;
  const AISLE_FACTOR = 1.18;
  const WH_MAX_HEIGHT = 14;

  const yardEnvelopeFromTEU = teu => {
    teu = Math.max(1, teu);
    const groundArea = (teu / STACK_LIMIT) * TEU_FOOTPRINT * AISLE_FACTOR;
    const depth = MAX_YARD_DEPTH;
    const width = Math.max(12, groundArea / depth);
    return { x: width, z: depth };
  };

  const whBoxFromTEU = teu => {
    teu = Math.max(1, teu);
    const baseArea = teu * TEU_FOOTPRINT * 0.9;
    const z = Math.sqrt(baseArea * 0.5);
    const x = Math.sqrt(baseArea * 1.5);
    const y = Math.min(WH_MAX_HEIGHT, 5 + teu / 100);
    return { x, y, z };
  };

  // Posicionar Yards
  let yards = [];
  const YARDS_PER_ROW = Math.ceil(Math.sqrt(yardsIn.length));
  let yardRowX = 0;
  const yardStartZ = 60;
  let yardRowZ = yardStartZ;
  let currentRow = 0;
  let maxRowWidth = 0;

  yardsIn.forEach((sa, idx) => {
    const env = yardEnvelopeFromTEU(sa.maxCapacityTEU || 100);

    if (idx > 0 && idx % YARDS_PER_ROW === 0) {
      maxRowWidth = Math.max(maxRowWidth, yardRowX);
      yardRowX = 0;
      yardRowZ += MAX_YARD_DEPTH + BLOCK_GAP;
      currentRow++;
    }

    yards.push({
      id: sa.id,
      code: sa.code,
      desc: sa.description,
      location: sa.location,
      teu: sa.maxCapacityTEU,
      currentOccupancyTEU: sa.currentOccupancyTEU,
      envelope: { x: env.x, z: env.z },
      position: { x: yardRowX + env.x / 2, y: 0, z: yardRowZ + env.z / 2 }
    });
    yardRowX += env.x + BLOCK_GAP;
  });

  maxRowWidth = Math.max(maxRowWidth, yardRowX - BLOCK_GAP);
  const yardsWidth = maxRowWidth;
  const yardsDepth = yardRowZ + MAX_YARD_DEPTH;

  // Posicionar Warehouses
  let warehouses = [];
  const WH_PER_ROW = Math.ceil(Math.sqrt(whIn.length));
  let whRowX = 0;
  const whStartZ = yardsDepth + 15; // Distância segura dos yards
  let whRowZ = whStartZ;
  let currentWhRow = 0;
  let maxWhRowWidth = 0;
  let maxWhSize = 0;

  whIn.forEach((sa, idx) => {
    const size = whBoxFromTEU(sa.maxCapacityTEU || 100);

    if (idx > 0 && idx % WH_PER_ROW === 0) {
      maxWhRowWidth = Math.max(maxWhRowWidth, whRowX);
      whRowX = 0;
      whRowZ += size.z + BLOCK_GAP;
      currentWhRow++;
    }

    warehouses.push({
      id: sa.id,
      code: sa.code,
      desc: sa.description,
      location: sa.location,
      teu: sa.maxCapacityTEU || 100,
      currentOccupancyTEU: sa.currentOccupancyTEU,
      size,
      position: { x: whRowX + size.x / 2, y: size.y / 2, z: whRowZ + size.z / 2 }
    });
    whRowX += size.x + BLOCK_GAP;
    maxWhSize = Math.max(maxWhSize, size.z); // Rastrear tamanho máximo
  });

  maxWhRowWidth = Math.max(maxWhRowWidth, whRowX - BLOCK_GAP);
  const whWidth = maxWhRowWidth;
  const whDepth = whRowZ + maxWhSize; // Profundidade total dos warehouses

  // ---------------- YARD CRANES  ----------------
  let yardCranes = [];

  const CONTAINER = { L: 6.06, W: 2.44, H: 2.59 };
  const MAX_STACK = 4;
  const AISLE_X = 1.2;
  const AISLE_Z = 1.2;

  yards.forEach(yard => {
    const rows = Math.max(1, Math.floor(yard.envelope.x / (CONTAINER.L + AISLE_X)));
    const cols = Math.max(1, Math.floor(yard.envelope.z / (CONTAINER.W + AISLE_Z)));
    const totalWidth = cols * CONTAINER.L + (cols - 1) * AISLE_X;
    const height = MAX_STACK * CONTAINER.H + 18;
    const depth = totalWidth * 0.05;

    yardCranes.push({
      id: `yard-crane-${yard.code}`,
      type: 'yard-crane',
      position: {
        x: yard.position.x,
        y: 0,
        z: yard.position.z
      },
      size: {
        width: totalWidth,
        height: height,
        depth: depth
      },
      rotation: Math.PI / 2,
      showCable: true,
      yardCode: yard.code
    });
  });


  // ---------------- DOCKS PRIMEIRO ----------------
  let docks = [];
  let runningDockX = 0;
  const dockY = DOCK_HEIGHT / 2;
  let maxDockDepth = 0;

  (portData.docks || []).forEach(d => {
    const length = d.length || 100;
    const depth = d.depth || 15;
    maxDockDepth = Math.max(maxDockDepth, depth);

    // Dock posicionado temporariamente
    docks.push({
      id: d.id,
      name: d.name,
      length: length,
      depth: depth,
      size: { x: length, y: DOCK_HEIGHT * 2, z: depth },
      position: { x: runningDockX + length / 2, y: dockY, z: 0 },
      STSCranes: d.stsCranes
    });
    runningDockX += length + BLOCK_GAP;
  });
  const docksWidth = Math.max(1, runningDockX - BLOCK_GAP);

  // ---------------- ASFALTO - COMEÇA ONDE OS DOCKS TERMINAM ----------------
  // Calcular largura necessária
  const contentWidth = Math.max(yardsWidth, whWidth, docksWidth);
  const asphaltWidth = contentWidth + ASPHALT_PADDING * 2;

  // Calcular profundidade: desde ATRÁS dos DOCKS até os WAREHOUSES
  const maxWarehouseZ = warehouses.length > 0
    ? Math.max(...warehouses.map(w => w.position.z + w.size.z / 2))
    : 0;
  const maxYardZ = yards.length > 0
    ? Math.max(...yards.map(y => y.position.z + y.envelope.z / 2))
    : 0;
  const backMostPoint = Math.max(maxWarehouseZ, maxYardZ, whDepth || 0);

  // Asfalto começa onde os docks terminam (interface água-terra)
  const asphaltFrontZ = 0; // Interface água-terra
  const asphaltDepth = backMostPoint + ASPHALT_PADDING;

  // Centralizar asfalto
  const asphaltCenterX = asphaltWidth / 2;
  const asphaltCenterZ = asphaltFrontZ + asphaltDepth / 2;

  // AJUSTAR POSIÇÕES: Docks ficam na borda do asfalto (metade na água, metade em terra)
  docks.forEach(d => {
    d.position.x += ASPHALT_PADDING; // Centralizar X
    d.position.z = -d.size.z / 2; // Metade na água (Z negativo), metade no asfalto (Z positivo)
  });

  // Ajustar yards e warehouses
  const offsetX = ASPHALT_PADDING;
  yards.forEach(y => y.position.x += offsetX);
  warehouses.forEach(w => w.position.x += offsetX);

  // ---------------- VESSELS ----------------
  let vessels = [];
  (portData.vessels || []).forEach((v, i) => {
    if (docks.length === 0) return; // Sem docks, sem vessels

    let dockRef = docks[i % docks.length];
    const vesselSize = vesselSizeFromType(v);

    // Posicionar vessel À FRENTE do dock (z negativo = na água)
    const vesselZ = dockRef.position.z - dockRef.size.z / 2 - vesselSize.z / 2 - VESSEL_GAP;

    vessels.push({
      id: v.id,
      name: v.name,
      size: vesselSize,
      dockId: dockRef.id,
      vesselType: v.vesselType,
      operatorName: v.operatorName,
      position: {
        x: dockRef.position.x,
        y: vesselSize.y * 0.15,
        z: vesselZ
      },
      // Propagar campos de status para que o layout mantenha informação operacional
      status: v.status || v.operationalStatus || 'WAITING',
      statusProgress: v.statusProgress || v.loading_progress || v.progress || 0,
      lastUpdate: v.lastUpdate || v.updated_at || v.timestamp || null
    });
  });

  // ---------------- SHIP-TO-SHORE CRANES ----------------
  const HEIGHT_FACTOR = 9;
  const DEPTH_FACTOR = 1.4;

  let cranes = [];

  for (let d = 0; d < docks.length; d++) {
    const dock = docks[d];
    if (dock.STSCranes > 0) {
      const nCranes = dock.STSCranes;

      let craneWidth = dock.size.x / (nCranes * 2);
      if (craneWidth > 10) {
        craneWidth = 10;
      }

      const startX = dock.position.x - dock.size.x / 2;

      for (let i = 0; i < nCranes; i++) {
        const offsetX = startX + (i + 0.5) * (dock.size.x / nCranes);

        cranes.push({
          id: `crane-${dock.id}-${i + 1}`,
          type: 'ship-to-shore',
          position: {
            x: offsetX,
            y: dock.size.y,
            z: dock.position.z - dock.size.z / 2 + craneWidth * DEPTH_FACTOR
          },
          size: {
            width: craneWidth,
            height: craneWidth * HEIGHT_FACTOR,
            depth: craneWidth * DEPTH_FACTOR
          },
          rotation: Math.PI,
          showCable: true
        });
      }
    }
  }




  // ---------------- ÁGUA ----------------
  // Calcular área mínima dos vessels
  const minVesselZ = vessels.length > 0
    ? Math.min(...vessels.map(v => v.position.z - v.size.z / 2))
    : asphaltFrontZ - 20;

  const waterMargin = 80;

  // Água deve cobrir desde os vessels até o final do layout
  const waterFrontZ = minVesselZ - waterMargin; // Começa antes dos vessels
  const waterBackZ = backMostPoint + waterMargin; // Termina depois do layout
  const waterDepth = waterBackZ - waterFrontZ;
  const waterWidth = asphaltWidth + waterMargin * 2;

  // Centralizar água
  const waterCenterX = asphaltCenterX;
  const waterCenterZ = waterFrontZ + waterDepth / 2;

  return {
    water: {
      size: { x: waterWidth, z: waterDepth },
      position: { x: waterCenterX, z: waterCenterZ }
    },
    asphalt: {
      size: { x: asphaltWidth, z: asphaltDepth },
      position: { x: asphaltCenterX, z: asphaltCenterZ }
    },
    docks,
    yards,
    warehouses,
    vessels,
    cranes,
    yardCranes
  };
}
