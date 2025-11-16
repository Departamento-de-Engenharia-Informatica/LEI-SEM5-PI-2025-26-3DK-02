// warehouse.js
import * as THREE from 'three';

export function addWarehouse(scene, w) {
  const group = new THREE.Group();

  const wallHeight = w.size.y * 0.85;
  const wallGeometry = new THREE.BoxGeometry(w.size.x, wallHeight, w.size.z);
  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xf0f0f0,
    roughness: 0.6,
    metalness: 0.3
  });
  const walls = new THREE.Mesh(wallGeometry, wallMaterial);
  walls.position.y = -w.size.y / 2 + wallHeight / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  const panelMaterial = new THREE.MeshStandardMaterial({
    color: 0xe8e8e8,
    roughness: 0.4,
    metalness: 0.6
  });
  const numPanels = Math.floor(w.size.x / 3);
  for (let i = 0; i < numPanels; i++) {
    const panel = new THREE.BoxGeometry(0.15, wallHeight, w.size.z);
    const panelMesh = new THREE.Mesh(panel, panelMaterial);
    panelMesh.position.set(
      -w.size.x / 2 + (i + 1) * (w.size.x / (numPanels + 1)),
      -w.size.y / 2 + wallHeight / 2,
      0
    );
    panelMesh.castShadow = true;
    group.add(panelMesh);
  }

  const roofHeight = w.size.y * 0.3;
  const roofGeometry = new THREE.BufferGeometry();

  const vertices = new Float32Array([
    -w.size.x / 2, wallHeight / 2, -w.size.z / 2,
    w.size.x / 2, wallHeight / 2, -w.size.z / 2,
    0, wallHeight / 2 + roofHeight, -w.size.z / 2,

    -w.size.x / 2, wallHeight / 2, w.size.z / 2,
    0, wallHeight / 2 + roofHeight, w.size.z / 2,
    w.size.x / 2, wallHeight / 2, w.size.z / 2,

    -w.size.x / 2, wallHeight / 2, -w.size.z / 2,
    0, wallHeight / 2 + roofHeight, -w.size.z / 2,
    0, wallHeight / 2 + roofHeight, w.size.z / 2,

    -w.size.x / 2, wallHeight / 2, -w.size.z / 2,
    0, wallHeight / 2 + roofHeight, w.size.z / 2,
    -w.size.x / 2, wallHeight / 2, w.size.z / 2,

    w.size.x / 2, wallHeight / 2, -w.size.z / 2,
    0, wallHeight / 2 + roofHeight, w.size.z / 2,
    0, wallHeight / 2 + roofHeight, -w.size.z / 2,

    w.size.x / 2, wallHeight / 2, -w.size.z / 2,
    w.size.x / 2, wallHeight / 2, w.size.z / 2,
    0, wallHeight / 2 + roofHeight, w.size.z / 2
  ]);

  roofGeometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  roofGeometry.computeVertexNormals();

  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x2c2c2c,
    roughness: 0.7,
    metalness: 0.5,
    side: THREE.DoubleSide
  });
  const roof = new THREE.Mesh(roofGeometry, roofMaterial);
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Portas
  const doorWidth = Math.min(w.size.x * 0.2, 5);
  const doorHeight = wallHeight * 0.6;
  const doorMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a4a4a,
    roughness: 0.5,
    metalness: 0.7
  });

  const numDoors = Math.max(2, Math.floor(w.size.x / 15));
  for (let i = 0; i < numDoors; i++) {
    const door = new THREE.BoxGeometry(doorWidth, doorHeight, 0.3);
    const doorMesh = new THREE.Mesh(door, doorMaterial);
    doorMesh.position.set(
      -w.size.x / 2 + (i + 1) * (w.size.x / (numDoors + 1)),
      -w.size.y / 2 + doorHeight / 2 + 0.5,
      w.size.z / 2 + 0.15
    );
    doorMesh.castShadow = true;
    group.add(doorMesh);

    for (let j = 0; j < 4; j++) {
      const stripe = new THREE.BoxGeometry(doorWidth * 0.9, 0.15, 0.35);
      const stripeMesh = new THREE.Mesh(stripe, new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: 0.8 }));
      stripeMesh.position.set(
        doorMesh.position.x,
        -w.size.y / 2 + (j + 1) * (doorHeight / 5) + 0.5,
        w.size.z / 2 + 0.2
      );
      group.add(stripeMesh);
    }
  }

  const baseGeometry = new THREE.BoxGeometry(w.size.x + 0.5, 0.3, w.size.z + 0.5);
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: 0x505050,
    roughness: 0.9
  });
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  base.position.y = -w.size.y / 2 - 0.15;
  base.receiveShadow = true;
  group.add(base);

  group.position.set(w.position.x, w.position.y, w.position.z);
  scene.add(group);
}


