// ground.js
import * as THREE from 'three';

export function addWater(scene, water) {
  const geometry = new THREE.PlaneGeometry(water.size.x, water.size.z);
  const material = new THREE.MeshStandardMaterial({
    color: 0x3aa0ff,
    metalness: 0.2,
    roughness: 0.4
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(water.position.x, 0.01, water.position.z);
  mesh.receiveShadow = true;

  scene.add(mesh);
}

export function addAsphalt(scene, asphalt) {
  const geometry = new THREE.PlaneGeometry(asphalt.size.x, asphalt.size.z);
  const material = new THREE.MeshStandardMaterial({
    color: 0x2b2f36,
    roughness: 0.95
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(asphalt.position.x, 0, asphalt.position.z);
  mesh.receiveShadow = true;

  scene.add(mesh);
}
