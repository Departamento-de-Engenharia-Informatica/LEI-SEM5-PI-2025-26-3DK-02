// vessel.js
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function addVessel(scene, vessel) {
  const group = new THREE.Group();

  // Metadados
  group.userData = {
    type: 'Vessel',
    info: vessel,
    statusManager: null
  };

  const loader = new GLTFLoader();
  const modelPath = '/assets/models/ship.glb';

  loader.load(
    modelPath,
    (gltf) => {
      const model = gltf.scene;

      // Calcular Bounding Box do modelo original
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());

      // PROTEÇÃO CONTRA DIVISÃO POR ZERO
      // Se size.x for 0 (modelo vazio ou ponto), usamos 1 para evitar Infinity
      const safeSizeX = size.x > 0.001 ? size.x : 1;
      const safeSizeZ = size.z > 0.001 ? size.z : 1;

      const scaleFactor = Math.min(
        vessel.size.x / safeSizeX,
        vessel.size.z / safeSizeZ
      );

      // Verificação final: Se scaleFactor ainda for inválido, usa 1
      const finalScale = Number.isFinite(scaleFactor) ? scaleFactor : 1;

      model.scale.set(finalScale, finalScale, finalScale);

      // Centralizar verticalmente com segurança
      model.position.y = vessel.size.y * 0.5;

      model.traverse((node) => {
        if (node.isMesh) {
          node.castShadow = true;
          node.receiveShadow = true;
        }
      });

      group.add(model);
    },
    undefined,
    (error) => {
      console.warn('Modelo ship.glb falhou. A usar navio procedural.', error);
      createProceduralVessel(group, vessel);
    }
  );

  // Posicionar o grupo
  group.position.set(vessel.position.x, vessel.position.y, vessel.position.z);

  // Rotação
  if (vessel.rotation) {
    group.rotation.y = vessel.rotation;
  } else {
    group.rotation.y = Math.PI;
  }

  scene.add(group);
  return group;
}

/**
 * Navio Procedural (Fallback)
 */
function createProceduralVessel(group, vessel) {
  const textureLoader = new THREE.TextureLoader();

  // Tenta carregar texturas se existirem, senão fica branco/cinza
  const metalTex = textureLoader.load('assets/textures/Metal/Metal1.jpg');
  metalTex.wrapS = metalTex.wrapT = THREE.RepeatWrapping;

  const matHull = new THREE.MeshStandardMaterial({
    map: metalTex,
    color: 0x8a2be2,
    roughness: 0.4,
    metalness: 0.6
  });

  const matDeck = new THREE.MeshStandardMaterial({
    color: 0x333333,
    roughness: 0.7
  });

  const length = vessel.size.z;
  const width = vessel.size.x;
  const height = vessel.size.y;

  // Casco arredondado
  const hullGeo = new THREE.CylinderGeometry(width * 0.5, width * 0.4, length, 32, 1, false, 0, Math.PI * 2);
  const hull = new THREE.Mesh(hullGeo, matHull);
  hull.rotation.x = -Math.PI / 2;
  hull.scale.set(1, 1, 0.7);
  hull.position.y = height * 0.35;
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  // Convés
  const deckGeo = new THREE.BoxGeometry(width * 0.9, height * 0.05, length * 0.95);
  const deck = new THREE.Mesh(deckGeo, matDeck);
  deck.position.y = height * 0.7;
  deck.receiveShadow = true;
  group.add(deck);

  // Cabine
  const cabinGeo = new THREE.BoxGeometry(width * 0.8, height * 0.6, length * 0.15);
  const cabin = new THREE.Mesh(cabinGeo, matHull);
  cabin.position.set(0, height * 0.9, -length * 0.35);
  cabin.castShadow = true;
  group.add(cabin);
}
