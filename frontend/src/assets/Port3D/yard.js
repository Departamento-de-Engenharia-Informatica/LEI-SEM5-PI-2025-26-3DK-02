// yard.js
import * as THREE from 'three';

const CONTAINER = { L: 6.06, W: 2.44, H: 2.59 };
const AISLE_X = 1.2;
const AISLE_Z = 1.2;
const MAX = 600;

export function addYard(scene, y) {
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
        scene.add(box);
        placed++;
      }
    }
  }
}

function makeContainer() {
  const colors = [0xe5a50a, 0xef476f, 0x06d6a0, 0x118ab2, 0xffa69e];
  const mat = new THREE.MeshStandardMaterial({ color: colors[Math.floor(Math.random() * colors.length)] });
  const geo = new THREE.BoxGeometry(CONTAINER.L, CONTAINER.H, CONTAINER.W);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
