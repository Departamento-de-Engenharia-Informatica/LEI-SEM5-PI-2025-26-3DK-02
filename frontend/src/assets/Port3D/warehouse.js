// warehouse.js
import * as THREE from 'three';

export function addWarehouse(scene, w) {
  const g = new THREE.BoxGeometry(w.size.x, w.size.y, w.size.z);
  const m = new THREE.MeshStandardMaterial({ color: 0xbdbdbd, roughness: 0.6 });
  const warehouse = new THREE.Mesh(g, m);
  warehouse.position.set(w.position.x, w.position.y, w.position.z);
  warehouse.castShadow = true;
  warehouse.receiveShadow = true;
  scene.add(warehouse);
}
