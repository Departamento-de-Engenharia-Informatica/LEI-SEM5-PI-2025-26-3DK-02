// Constrói um layout coerente (posições/tamanhos) a partir do portData.
// Aqui defines facilmente margens, alturas máximas, posição da água, etc.

export function buildProceduralLayout(portData) {
  // ---------------- CONFIG GERAL ----------------
  const MARGIN = 4;          // margem entre objetos
  const BLOCK_GAP = 10;       // gap visual entre yards/warehouses
  const MAX_YARD_DEPTH = 28; // "altura" máxima (eixo Z) de um yard (para não sobrepor)
  const ASPHALT_PADDING = 6; // margem de asfalto à volta dos blocos
  const DOCK_GAP = 10;       // espaçamento entre docks
  const WATER_DEPTH = 28;    // profundidade do plano de água (eixo Z)
  const WATER_GAP = 4;       // distância entre água e início dos docks (para não tocar)
  const ROAD_Z = 10;         // deslocamento do asfalto relativamente aos docks
  const EXTRA_WH_GAP_Z = 12; // espaço extra entre yards e warehouses (eixo Z)
  // ---------------- DOCKS ----------------
  let docks = [];
  let runningX = 0;
  portData.docks.forEach((d, i) => {
    docks.push({
      id: d.id, name: d.name,
      size: { x: d.length, y: 2, z: d.depth },
      position: { x: runningX + d.length/2, y: 1, z: -(WATER_GAP + d.depth/2) } // z negativo, rente à água
    });
    runningX += d.length + DOCK_GAP;
  });
  const docksWidth = Math.max(1, runningX - DOCK_GAP); // total ocupado pelos docks

  // ---------------- YARDS E WAREHOUSES ----------------
  // Regras:
  //  - Yards ao "fundo" positivo (Z>0), numa faixa; Warehouses atrás (mais Z), ambas em cima do asfalto.
  //  - Cada yard respeita um limite MAX_YARD_DEPTH no eixo Z; a capacidade aumenta o eixo X.
  //  - Warehouses dimensionadas por TEU mas com limite de altura e footprint.
  const yardsIn = portData.storageAreas.filter(a => a.type === 'Yard');
  const whIn    = portData.storageAreas.filter(a => a.type === 'Warehouse');

  const TEU_FOOTPRINT = 2.44 * 6.06; // ~14.8 m2
  const STACK_LIMIT = 4;              // altura máxima de pilha (Yards)
  const AISLE_FACTOR = 1.18;          // overhead para corredores dentro da área
  const WH_MAX_HEIGHT = 12;           // limite de altura de warehouse (metros)

  // Yard pad (só para cálculo do envelope; o desenho serão contentores, sem "fundo")
  const yardEnvelopeFromTEU = (teu) => {
    const groundArea = (teu / STACK_LIMIT) * TEU_FOOTPRINT * AISLE_FACTOR;
    // Profundidade limitada -> aumenta o comprimento
    const depth = MAX_YARD_DEPTH;
    const width = Math.max(10, groundArea / depth);
    return { x: width, z: depth };
  };

  const whBoxFromTEU = (teu) => {
    const baseArea = Math.max(1, teu) * TEU_FOOTPRINT * 0.8; // mais compacto
    const z = Math.sqrt(baseArea * 0.6);
    const x = Math.sqrt(baseArea * 1.4);
    const y = Math.min(WH_MAX_HEIGHT, 4 + teu/120); // crescimento suave
    return { x, y, z };
  };

  // Posicionar Yards numa linha
  let yards = [];
  let xCursor = 0;
  const yardZ = ROAD_Z + 8; // faixa das yards
  yardsIn.forEach((sa, i) => {
    const env = yardEnvelopeFromTEU(sa.maxCapacityTEU);
    yards.push({
      code: sa.code, desc: sa.description, teu: sa.maxCapacityTEU,
      envelope: { x: env.x, z: env.z },
      position: { x: xCursor + env.x/2, y: 0, z: yardZ },
    });
    xCursor += env.x + BLOCK_GAP;
  });
  const yardsWidth = xCursor > 0 ? (xCursor - BLOCK_GAP) : 0;

  // Posicionar Warehouses numa linha, atrás dos yards
  let warehouses = [];
  let whX = 0;
  const warehouseZ = yardZ + MAX_YARD_DEPTH / 2 + EXTRA_WH_GAP_Z; // ✅ ALINHAMENTO FIXO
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
        z: warehouseZ + size.z / 2 // ✅ todas com mesma face frontal alinhada
      }
    });
    whX += size.x + BLOCK_GAP;
  });
  const whWidth = whX > 0 ? (whX - BLOCK_GAP) : 0;

  // Largura total para cobrir com asfalto
  const contentWidth = Math.max(yardsWidth, whWidth);
  const asphaltWidth = contentWidth + ASPHALT_PADDING * 2;
  // Limites que o asfalto precisa cobrir
    const minContentZ = yardZ - MAX_YARD_DEPTH / 2 - 18;  // início das yards
    // topo das áreas de conteúdo: considera o topo das yards e o topo das warehouses (se existirem)
    const maxContentZ = Math.max(
      yardZ + MAX_YARD_DEPTH / 2,
      ...warehouses.map(w => w.position.z + w.size.z/2)
    );

    const asphaltDepth = (maxContentZ - minContentZ) + ASPHALT_PADDING * 2;
    const asphaltCenterZ = minContentZ + asphaltDepth / 2;

  const asphaltCenterX = (contentWidth > 0) ? contentWidth/2 : 0;

  // Água: vai desde X=0 até max(docksWidth, asphaltWidth)
  const waterWidth = Math.max(docksWidth, asphaltWidth) + 20;
  const waterCenterX = Math.max(asphaltCenterX, docksWidth/2);
  const waterCenterZ = -(WATER_DEPTH/2 + 14);

  return {
    water:     { size: { x: waterWidth, z: WATER_DEPTH }, position: { x: waterCenterX, z: waterCenterZ } },
    asphalt:   { size: { x: asphaltWidth, z: asphaltDepth }, position: { x: asphaltCenterX, z: asphaltCenterZ } },
    docks:     docks,
    yards,
    warehouses
  };
}
