// Paleta e dimensões base (exportado para evitar "CONTAINER is not defined")
export const COLORS = {
  sky: 0x0b1520,
  grid: 0x334357,
  dock: 0x58a6a6,
  yard: 0x7ecb6b,
  wh: 0xbdbdbd,
  road: 0x2b2f36,
  line: 0xbfc7d5,
  water: 0x114d79,
  containers: [0xe5a50a, 0xef476f, 0x06d6a0, 0x118ab2, 0xffa69e, 0x9b59b6]
};

// Contentor 20 pés (1 TEU) — aproximado em metros
export const CONTAINER = {
  L: 6.06 * 2, // X
  W: 2.44 * 4, // Z
  H: 2.59 * 4  // Y
};

// Parâmetros de layout
export const ZONES = {
  docksZ: 0,        // faixa dos docks (junto à água)
  yardsZ: 60,       // faixa dos yards (sobre alcatrão)
  whZ: 120          // faixa dos warehouses (sobre alcatrão)
};

// Helpers de cálculo
export function containersForTEU(maxCapacityTEU, stack = 2) {
  // nº de contentores no chão (sem empilhar) necessário para acolher a capacidade
  return Math.max(1, Math.ceil(maxCapacityTEU / Math.max(1, stack)));
}

export function yardGridFromTEU(maxCapacityTEU, stack = 2) {
  const ground = containersForTEU(maxCapacityTEU, stack);
  // tenta um grid quase quadrado
  const cols = Math.ceil(Math.sqrt(ground));
  const rows = Math.ceil(ground / cols);
  return { rows, cols, ground };
}
