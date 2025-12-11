import * as THREE from 'three';

const CONTAINER = { L: 6.06, W: 2.44, H: 2.59 };
const AISLE_X = 1.2;
const AISLE_Z = 1.2;
const MAX = 600;

const loader = new THREE.TextureLoader();

/** ========= TEXTURAS DE CONTENTORES POR COR ========= **/
const containerTextures = {
  blue: {
    color: [0x118ab2, 0x0f6d91],
    maps: [
      '/assets/textures/Containers/blue/CorrugateSteel1.jpg',
      '/assets/textures/Containers/blue/CorrugateSteel2.jpg'
    ],
    normal: '/assets/textures/Containers/blue/CorrugateSteelnormals.jpg'
  },
  red: {
    color: [0xb71c1c, 0x7b1111],
    maps: [
      '/assets/textures/Containers/red/CorrugateSteel1.jpg',
      '/assets/textures/Containers/red/CorrugateSteel2.jpg'
    ],
    normal: '/assets/textures/Containers/red/CorrugateSteelnormals.jpg'
  },
  yellow: {
    color: [0xe5a50a, 0xd49a00],
    maps: [
      '/assets/textures/Containers/yellow/CorrugateSteel1.jpg',
      '/assets/textures/Containers/yellow/CorrugateSteel2.jpg'
    ],
    normal: '/assets/textures/Containers/yellow/CorrugateSteelnormals.jpg'
  }
};

const containerColorKeys = Object.keys(containerTextures);

/** ========= FUNÇÃO PARA CRIAR CADA CONTENTOR ========= **/
function makeContainer() {
  const geo = new THREE.BoxGeometry(CONTAINER.L, CONTAINER.H, CONTAINER.W);

  // Cor aleatória
  const key = containerColorKeys[Math.floor(Math.random() * containerColorKeys.length)];
  const texInfo = containerTextures[key];

  // Textura corrugada aleatória
  const colorTexPath = texInfo.maps[Math.floor(Math.random() * texInfo.maps.length)];
  const colorMap = loader.load(colorTexPath);
  const normalMap = loader.load(texInfo.normal);

  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2, 2);
  normalMap.repeat.set(2, 2);

  const tint = texInfo.color[Math.floor(Math.random() * texInfo.color.length)];

  const mat = new THREE.MeshStandardMaterial({
    color: tint,
    map: colorMap,
    normalMap: normalMap,
    roughness: 0.65,
    metalness: 0.4
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return mesh;
}

/** ========= CHÃO DO YARD (Adiciona ao grupo pai) ========= **/
function addYardFloor(parentGroup, y) {
  const geo = new THREE.PlaneGeometry(y.envelope.x, y.envelope.z, 1, 1);

  const colorMap = loader.load('/assets/textures/yard/yard.jpg');
  const normalMap = loader.load('/assets/textures/yard/yardnormals.jpg');

  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;

  const repeatX = y.envelope.x / 20;
  const repeatZ = y.envelope.z / 20;

  colorMap.repeat.set(repeatX, repeatZ);
  normalMap.repeat.set(repeatX, repeatZ);

  const mat = new THREE.MeshStandardMaterial({
    map: colorMap,
    normalMap: normalMap,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughness: 0.95,
    metalness: 0.1,
    color: 0xbcbcbc,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(y.position.x, 0.02, y.position.z);
  mesh.receiveShadow = true;

  // Adiciona ao grupo em vez da scene diretamente
  parentGroup.add(mesh);
}

/** ========= FUNÇÃO PRINCIPAL: YARD COMPLETO ========= **/
export function addYard(scene, y) {
  // 1. Criar um GRUPO para o Yard (chão + contentores)
  const yardGroup = new THREE.Group();

  // 2. Adicionar o chão ao grupo
  addYardFloor(yardGroup, y);

  // 3. Coloca contentores empilhados e adiciona ao grupo
  const total = Math.min(y.teu, MAX);
  const rows = Math.max(1, Math.floor(y.envelope.x / (CONTAINER.L + AISLE_X)));
  const cols = Math.max(1, Math.floor(y.envelope.z / (CONTAINER.W + AISLE_Z)));

  const originX = y.position.x - y.envelope.x / 2 + CONTAINER.L / 2;
  const originZ = y.position.z - y.envelope.z / 2 + CONTAINER.W / 2;

  let placed = 0;

  for (let r = 0; r < rows && placed < total; r++) {
    for (let c = 0; c < cols && placed < total; c++) {
      for (let h = 0; h < 4 && placed < total; h++) {
        const box = makeContainer();

        box.position.set(
          originX + r * (CONTAINER.L + AISLE_X),
          CONTAINER.H / 2 + h * CONTAINER.H,
          originZ + c * (CONTAINER.W + AISLE_Z)
        );

        yardGroup.add(box); // Adiciona ao grupo
        placed++;
      }
    }
  }

  // 4. Adiciona o grupo completo à cena
  scene.add(yardGroup);

  // 5. IMPORTANTE: Retorna o grupo para o interaction.js o detetar
  return yardGroup;
}
