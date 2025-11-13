export function buildProceduralLayout(portData) {
  // ---------------- CONFIG GERAL ----------------
  const MARGIN = 4;
  const BLOCK_GAP = 10;
  const MAX_YARD_DEPTH = 28;
  const ASPHALT_PADDING = 6;
  const DOCK_GAP = 10;
  const WATER_DEPTH = 28;
  const WATER_GAP = 4;
  const ROAD_Z = 10;
  const EXTRA_WH_GAP_Z = 12;
  const VESSEL_GAP = 4;

  // ---------------- DOCKS ----------------
  let docks = [];
  let runningX = 0;
  if (Array.isArray(portData.docks)) {
    portData.docks.forEach((d, i) => {
      docks.push({
        id: d.id,
        name: d.name,
        size: { x: d.length, y: 2, z: d.depth },
        position: { x: runningX + d.length / 2, y: 1, z: -(WATER_GAP + d.depth / 2) }
      });
      runningX += d.length + DOCK_GAP;
    });
  }
  const docksWidth = Math.max(1, Math.max(0, runningX - DOCK_GAP));

  // ------------------ VESSELS ------------------
  let vessels = [];
  if (Array.isArray(portData.vessels) && docks.length > 0) {
    portData.vessels.forEach((v, i) => {
      // tenta encontrar doca correspondente por id; se não houver, escolhe uma doca por índice
      const dockRef = portData.docks && portData.docks.find(d => d.id === v.dockId) ? portData.docks.find(d => d.id === v.dockId) : (portData.docks && portData.docks[i % portData.docks.length]);
      if (!dockRef) {
        // sem docas no portData -> posiciona à esquerda do layout como fallback
        vessels.push({
          id: v.id,
          name: v.name,
          size: v.size,
          position: { x: i * (v.size.x + 2), y: 1, z: -WATER_GAP - v.size.z / 2 - VESSEL_GAP }
        });
        return;
      }

      // encontra a doca já processada (com posições absolutas) na array docks
      const dockData = docks.find(d => d.id === dockRef.id) || docks[0];
      if (!dockData) return; // sanity check

      // calcula Z do vessel: frente da doca (mais negativo) menos metade do comprimento do vessel e gap
      const vesselZ = dockData.position.z - dockData.size.z / 2 - (v.size.z / 2) - VESSEL_GAP;

      vessels.push({
        id: v.id,
        name: v.name,
        size: v.size,
        position: {
          x: dockData.position.x, // centra com o meio da doca
          y: 1,
          z: vesselZ
        }
      });
    });
  }

  // ---------------- YARDS E WAREHOUSES ----------------
  const yardsIn = Array.isArray(portData.storageAreas) ? portData.storageAreas.filter(a => a.type === 'Yard') : [];
  const whIn = Array.isArray(portData.storageAreas) ? portData.storageAreas.filter(a => a.type === 'Warehouse') : [];

  const TEU_FOOTPRINT = 2.44 * 6.06;
  const STACK_LIMIT = 4;+3.
  const AISLE_FACTOR = 1.18;
  const WH_MAX_HEIGHT = 12;

  const yardEnvelopeFromTEU = (teu) => {
    const groundArea = (teu / STACK_LIMIT) * TEU_FOOTPRINT * AISLE_FACTOR;
    const depth = MAX_YARD_DEPTH;
    const width = Math.max(10, groundArea / depth);
    return { x: width, z: depth };
  };

  const whBoxFromTEU = (teu) => {
    const baseArea = Math.max(1, teu) * TEU_FOOTPRINT * 0.8;
    const z = Math.sqrt(baseArea * 0.6);
    const x = Math.sqrt(baseArea * 1.4);
    const y = Math.min(WH_MAX_HEIGHT, 4 + teu / 120);
    return { x, y, z };
  };

  // Posicionar Yards numa linha
  let yards = [];
  let xCursor = 0;
  const yardZ = ROAD_Z + 8;
  yardsIn.forEach((sa, i) => {
    const env = yardEnvelopeFromTEU(sa.maxCapacityTEU);
    yards.push({
      code: sa.code, desc: sa.description, teu: sa.maxCapacityTEU,
      envelope: { x: env.x, z: env.z },
      position: { x: xCursor + env.x / 2, y: 0, z: yardZ },
    });
    xCursor += env.x + BLOCK_GAP;
  });
  const yardsWidth = xCursor > 0 ? (xCursor - BLOCK_GAP) : 0;

  // Posicionar Warehouses numa linha, atrás dos yards
  let warehouses = [];
  let whX = 0;
  const warehouseZ = yardZ + MAX_YARD_DEPTH / 2 + EXTRA_WH_GAP_Z;
  whIn.forEach(sa => {
    const size = whBoxFromTEU(sa.maxCapacityTEU);
    warehouses.push({
      code: sa.code,
      desc: sa.description,
      teu: sa.maxCapacityTEU,
      size,
      position: {
        x: whX + size.x / 2,
        y: size.y / 2,
        z: warehouseZ + size.z / 2
      }
    });
    whX += size.x + BLOCK_GAP;
  });
  const whWidth = whX > 0 ? (whX - BLOCK_GAP) : 0;

  // Largura total para cobrir com asfalto
  const contentWidth = Math.max(yardsWidth, whWidth);
  const asphaltWidth = contentWidth + ASPHALT_PADDING * 2;
  const minContentZ = yardZ - MAX_YARD_DEPTH / 2 - 18;
  const maxContentZ = Math.max(
    yardZ + MAX_YARD_DEPTH / 2,
    ...warehouses.map(w => w.position.z + (w.size?.z || 0) / 2)
  );

  const asphaltDepth = (maxContentZ - minContentZ) + ASPHALT_PADDING * 2;
  const asphaltCenterZ = minContentZ + asphaltDepth / 2;
  const asphaltCenterX = (contentWidth > 0) ? contentWidth / 2 : 0;

  // Água: cobre a largura necessária
  const waterWidth = Math.max(docksWidth, asphaltWidth) + 20;
  const waterCenterX = Math.max(asphaltCenterX, docksWidth / 2);
  const waterCenterZ = -(WATER_DEPTH / 2 + 14);

  return {
    water: { size: { x: waterWidth, z: WATER_DEPTH }, position: { x: waterCenterX, z: waterCenterZ } },
    asphalt: { size: { x: asphaltWidth, z: asphaltDepth }, position: { x: asphaltCenterX, z: asphaltCenterZ } },
    docks: docks,
    yards,
    warehouses,
    vessels
  };
}
