// dock.js
import * as THREE from 'three';

export function addDock(scene, dock) {
  const loader = new THREE.TextureLoader();





  // === TEXTURAS DO BETÃO DA DOCA ===
  const colorMap = loader.load('/assets/textures/dock/dock.jpg');
  const normalMap = loader.load('/assets/textures/dock/docknormals.jpg');

  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;

  // Repetição proporcional ao tamanho real da doca
  const repX = dock.size.x / 20;
  const repZ = dock.size.z / 20;

  colorMap.repeat.set(repX, repZ);
  normalMap.repeat.set(repX, repZ);

  const material = new THREE.MeshStandardMaterial({
    map: colorMap,
    normalMap: normalMap,
    roughness: 0.85,
    metalness: 0.1,
    color: 0x808080 // cinza típica do betão
  });

  const geo = new THREE.BoxGeometry(dock.size.x, dock.size.y, dock.size.z);
  const mesh = new THREE.Mesh(geo, material);

  mesh.position.set(
    dock.position.x,
    dock.position.y,
    dock.position.z
  );

  mesh.castShadow = true;
  mesh.receiveShadow = true;

  scene.add(mesh);
  return mesh;
}
