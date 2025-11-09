// dock.js
import * as THREE from 'three';

export function addDock(scene, dock) {
  const geo = new THREE.BoxGeometry(dock.size.x, dock.size.y, dock.size.z);
  const mat = new THREE.MeshStandardMaterial({ color: 0x3a5f66, roughness: 0.85 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(dock.position.x, dock.position.y, dock.position.z);
  mesh.receiveShadow = true;
  scene.add(mesh);
}
