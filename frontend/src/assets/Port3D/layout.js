export function buildProceduralLayout(portData) {
  // ---------------- CONFIG GERAL ----------------
  const BLOCK_GAP = 15;
  const MAX_YARD_DEPTH = 28;
  const ASPHALT_PADDING = 28;
  const WATER_DEPTH = 28;
  const VESSEL_GAP = 6;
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
  let xCursor = 0;
  const yardZ = 50; // recuado atrás das warehouses
  yardsIn.forEach(sa => {
    const env = yardEnvelopeFromTEU(sa.maxCapacityTEU || 100);
    yards.push({
      code: sa.code,
      desc: sa.description,
      teu: sa.maxCapacityTEU || 100,
      envelope: { x: env.x, z: env.z },
      position: { x: xCursor + env.x / 2, y: 0, z: yardZ + env.z / 2 }
    });
    xCursor += env.x + BLOCK_GAP;
  });
  const yardsWidth = xCursor > 0 ? xCursor - BLOCK_GAP : 0;

  // Posicionar Warehouses
  let warehouses = [];
  let whX = 0;
  const warehouseZ = yardZ + MAX_YARD_DEPTH + 15;
  whIn.forEach(sa => {
    const size = whBoxFromTEU(sa.maxCapacityTEU || 100);
    warehouses.push({
      code: sa.code,
      desc: sa.description,
      teu: sa.maxCapacityTEU || 100,
      size,
      position: { x: whX + size.x / 2, y: size.y / 2, z: warehouseZ + size.z / 2 }
    });
    whX += size.x + BLOCK_GAP;
  });
  const whWidth = whX > 0 ? whX - BLOCK_GAP : 0;

// ---------------- YARD CRANES ----------------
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


  // ---------------- ASFALTO ----------------
  // Calcular a largura do asfalto baseado no maior entre yards e warehouses
  const contentWidth = Math.max(yardsWidth, whWidth);
  const asphaltWidth = contentWidth + ASPHALT_PADDING * 2;

  // Calcular a profundidade do asfalto para cobrir yards e warehouses
  const maxWarehouseZ = warehouses.length > 0
    ? Math.max(...warehouses.map(w => w.position.z + w.size.z / 2))
    : 0;
  const maxYardZ = yards.length > 0
    ? Math.max(...yards.map(y => y.position.z + y.envelope.z / 2))
    : 0;
  const backMostPoint = Math.max(maxWarehouseZ, maxYardZ);
  const asphaltDepth = backMostPoint + ASPHALT_PADDING;

  const asphaltCenterX = contentWidth > 0 ? contentWidth / 2 : asphaltWidth / 2;
  const asphaltCenterZ = backMostPoint / 2;

  // ---------------- DOCKS ----------------
  let docks = [];
  let runningDockX = 0;
  const dockY = DOCK_HEIGHT / 2; // doca sobre o asfalto
  const dockFrontZ = 0; // frente do porto (z = 0)

  (portData.docks || []).forEach(d => {
    const length = d.length || 100;
    const depth = d.depth || 15;
    docks.push({
      id: d.id,
      name: d.name,
      size: { x: length, y: DOCK_HEIGHT * 2, z: depth },
      position: { x: runningDockX + length / 2, y: dockY, z: dockFrontZ + depth / 2 },
      STSCranes: d.stsCranes
    });
    runningDockX += length + BLOCK_GAP;
  });
  const docksWidth = Math.max(1, runningDockX - BLOCK_GAP);

  if (docks.length > 0 && docksWidth < asphaltWidth) {
    const offset = (asphaltWidth - docksWidth) / 2;
    docks.forEach(dock => {
      dock.position.x += offset;
    });
  }

  // ---------------- VESSELS ----------------
  let vessels = [];
  (portData.vessels || []).forEach((v, i) => {
    let dockRef = docks[i % docks.length];
    const vesselSize = vesselSizeFromType(v);
    vessels.push({
      id: v.id,
      name: v.name,
      size: vesselSize,
      position: {
        x: dockRef.position.x,
        y: -vesselSize.y / 12, // Metade para baixo para "flutuar" na água,
        z: dockRef.position.z - 7 - dockRef.size.z / 2 - vesselSize.z / 2 - VESSEL_GAP
      }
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




  // ---------------- ÁGUA (cobre toda a cena exceto porto) ----------------
  const waterMargin = 200; // Margem MUITO maior
  const waterWidth = asphaltWidth + waterMargin;
  const waterDepth = asphaltDepth + waterMargin;

// Centralizar água no mesmo local do asfalto
  const waterCenterX = asphaltCenterX;
  const waterCenterZ = asphaltCenterZ;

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
