//vessels.js

import * as THREE from 'three';

export function addVessel(scene, vessel) {
  const group = new THREE.Group();


  const halfX = vessel.size.x / 2;
  const halfZ = vessel.size.z / 2;

  // Forma lateral do casco (perfil visto de cima)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-halfX, -halfZ * 0.8);
  hullShape.lineTo(halfX * 0.8, -halfZ);
  hullShape.quadraticCurveTo(halfX, 0, halfX * 0.8, halfZ);
  hullShape.lineTo(-halfX, halfZ * 0.8);
  hullShape.lineTo(-halfX, -halfZ * 0.8);

  // Extrusão na vertical (altura do casco)
  const extrudeSettings = { depth: vessel.size.y * 0.3, bevelEnabled: false };
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, extrudeSettings);
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x7b1f1f,
    roughness: 0.8,
    metalness: 0.3,
  });
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.rotation.x = -Math.PI / 2; // coloca o casco na horizontal
  hull.position.y = -vessel.size.y * 0.2; // Parte inferior submersa (20% do casco abaixo da linha d'água)
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  // === CONVÉS (Deck) ===
  const deckGeo = new THREE.BoxGeometry(vessel.size.x * 0.9, vessel.size.y * 0.05, vessel.size.z * 0.9);
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x999999, roughness: 0.6 });
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.set(0, vessel.size.y * 0.3, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // === CABINE ===
  const cabinGeo = new THREE.BoxGeometry(vessel.size.x * 0.35, vessel.size.y * 0.4, vessel.size.z * 0.2);
  const cabinMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  const cabin = new THREE.Mesh(cabinGeo, cabinMat);
  cabin.position.set(-3, vessel.size.y * 0.55, vessel.size.z * 0.25);
  cabin.castShadow = true;
  group.add(cabin);

  // === CHAMINÉ ===
  const funnelGeo = new THREE.CylinderGeometry(0.12, 0.12, vessel.size.y * 0.3, 16);
  const funnelMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  const funnel = new THREE.Mesh(funnelGeo, funnelMat);
  funnel.position.set(0, vessel.size.y * 0.5, vessel.size.z * 0.25);
  funnel.castShadow = true;
  group.add(funnel);

  // === CONTAINERS ===
// const containerColors = [0x1565c0, 0x2e7d32, 0xf9a825, 0xb71c1c, 0x6a1b9a];
// const containerGeo = new THREE.BoxGeometry(vessel.size.x * 0.15, vessel.size.y * 0.15, vessel.size.z * 0.25);

// const numRows = 3;
// const numCols = 4;
// const startX = -vessel.size.x * 0.1;
// const spacingX = vessel.size.x * 0.2;
// const startZ = -vessel.size.z * 0.25;
// const spacingZ = vessel.size.z * 0.22;
// const containerHeight = vessel.size.y * 0.15;

// for (let i = 0; i < numRows; i++) {
//   for (let j = 0; j < numCols; j++) {
//     const mat = new THREE.MeshStandardMaterial({
//       color: containerColors[Math.floor(Math.random() * containerColors.length)],
//       roughness: 0.6,
//     });
//     const container = new THREE.Mesh(containerGeo, mat);
//     container.position.set(
//       startX + i * spacingX,
//       deck.position.y + containerHeight / 2 + 0.01, // sempre em cima do deck
//       startZ + j * spacingZ
//     );
//     container.castShadow = true;
//     container.receiveShadow = true;
//     group.add(container);

//     // Empilha aleatoriamente alguns containers
//     if (Math.random() > 0.7) {
//       const stacked = new THREE.Mesh(containerGeo, mat);
//       stacked.position.copy(container.position);
//       stacked.position.y += containerHeight; // empilha exatamente em cima
//       stacked.castShadow = true;
//       group.add(stacked);
//     }
//   }
// }

  // === POSIÇÃO FINAL ===
  group.position.set(vessel.position.x, vessel.position.y, vessel.position.z);
  group.rotation.y = Math.PI;
  scene.add(group);
}



