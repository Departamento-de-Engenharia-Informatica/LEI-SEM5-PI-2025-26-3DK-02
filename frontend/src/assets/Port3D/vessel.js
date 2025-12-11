// vessel.js
import * as THREE from 'three';

export function addVessel(scene, vessel) {
  const group = new THREE.Group();
  const textureLoader = new THREE.TextureLoader();

  // ============================================================
  // TEXTURAS
  // ============================================================

  // Casco (metal escuro + normais)
  const hullColorMap = textureLoader.load('/assets/textures/Metal/Metal1.jpg');
  const hullNormalMap = textureLoader.load('/assets/textures/Metal/metalnormals.jpg');
  hullColorMap.wrapS = hullColorMap.wrapT = THREE.RepeatWrapping;
  hullNormalMap.wrapS = hullNormalMap.wrapT = THREE.RepeatWrapping;
  hullColorMap.repeat.set(4, 2);
  hullNormalMap.repeat.set(4, 2);

  // Deck (madeira)
  const deckColorMap = textureLoader.load('/assets/textures/vessel/wood2.jpg');
  const deckNormalMap = textureLoader.load('/assets/textures/vessel/woodnormals.jpg');
  deckColorMap.wrapS = deckColorMap.wrapT = THREE.RepeatWrapping;
  deckNormalMap.wrapS = deckNormalMap.wrapT = THREE.RepeatWrapping;
  deckColorMap.repeat.set(6, 6);
  deckNormalMap.repeat.set(6, 6);

  // ============================================================
  // CASCO DO NAVIO
  // ============================================================

  const halfX = vessel.size.x / 2;
  const halfZ = vessel.size.z / 2;

  const hullShape = new THREE.Shape();
  hullShape.moveTo(-halfX, -halfZ * 0.8);
  hullShape.lineTo(halfX * 0.8, -halfZ);
  hullShape.quadraticCurveTo(halfX, 0, halfX * 0.8, halfZ);
  hullShape.lineTo(-halfX, halfZ * 0.8);
  hullShape.lineTo(-halfX, -halfZ * 0.8);

  const extrudeSettings = { depth: vessel.size.y * 0.3, bevelEnabled: false };
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, extrudeSettings);

  const hullMat = new THREE.MeshStandardMaterial({
    map: hullColorMap,
    normalMap: hullNormalMap,
    color: 0x7b1f1f,        // mantém o vermelho do casco
    metalness: 0.8,
    roughness: 0.5
  });

  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.rotation.x = -Math.PI / 2;
  hull.position.y = -vessel.size.y * 0.2;
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  // ============================================================
  // CONVÉS (MADEIRA)
  // ============================================================

  const deckGeo = new THREE.BoxGeometry(
    vessel.size.x * 0.9,
    vessel.size.y * 0.05,
    vessel.size.z * 0.9
  );

  const deckMat = new THREE.MeshStandardMaterial({
    map: deckColorMap,
    normalMap: deckNormalMap,
    color: 0x999999,      // mantém o tom original
    metalness: 0.4,
    roughness: 0.6
  });

  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.set(0, vessel.size.y * 0.3, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // ============================================================
  // CABINE (metal claro)
  // ============================================================

  const cabinGeo = new THREE.BoxGeometry(
    vessel.size.x * 0.35,
    vessel.size.y * 0.4,
    vessel.size.z * 0.2
  );

  const cabinMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.4,
    metalness: 0.6
  });

  const cabin = new THREE.Mesh(cabinGeo, cabinMat);
  cabin.position.set(-3, vessel.size.y * 0.55, vessel.size.z * 0.25);
  cabin.castShadow = true;
  cabin.receiveShadow = true;
  group.add(cabin);

  // ============================================================
  // CHAMINÉ (metal escuro)
  // ============================================================

  const funnelGeo = new THREE.CylinderGeometry(0.12, 0.12, vessel.size.y * 0.3, 16);

  const funnelMat = new THREE.MeshStandardMaterial({
    color: 0x222222,
    metalness: 0.7,
    roughness: 0.5
  });

  const funnel = new THREE.Mesh(funnelGeo, funnelMat);
  funnel.position.set(0, vessel.size.y * 0.5, vessel.size.z * 0.25);
  funnel.castShadow = true;
  funnel.receiveShadow = true;
  group.add(funnel);

  // ============================================================
  // POSIÇÃO FINAL DO GRUPO
  // ============================================================

  group.position.set(vessel.position.x, vessel.position.y, vessel.position.z);
  group.rotation.y = Math.PI;

  scene.add(group);
  return group;
}
