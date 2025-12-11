// warehouse.js
import * as THREE from 'three';

export function addWarehouse(scene, w) {
  const group = new THREE.Group();
  const textureLoader = new THREE.TextureLoader();


  //  PAREDES — warehouse.jpg + warehousenormals.jpg
  const wallColor = textureLoader.load('/assets/textures/warehouse/warehouse.jpg');
  const wallNormals = textureLoader.load('/assets/textures/warehouse/warehousenormals.jpg');

  wallColor.wrapS = wallColor.wrapT = THREE.RepeatWrapping;
  wallNormals.wrapS = wallNormals.wrapT = THREE.RepeatWrapping;

  wallColor.repeat.set(w.size.x / 12, w.size.z / 12);
  wallNormals.repeat.set(w.size.x / 12, w.size.z / 12);

  const wallMaterial = new THREE.MeshStandardMaterial({
    map: wallColor,
    normalMap: wallNormals,
    roughness: 0.7,
    metalness: 0.1
  });

  const wallHeight = w.size.y * 0.85;
  const wallGeo = new THREE.BoxGeometry(w.size.x, wallHeight, w.size.z);
  const walls = new THREE.Mesh(wallGeo, wallMaterial);
  walls.position.y = -w.size.y / 2 + wallHeight / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);


  //  TELHADO — roof.jpg + roofnormals.jpg
  const roofColor = textureLoader.load('/assets/textures/warehouse/roof.jpg');
  const roofNormals = textureLoader.load('/assets/textures/warehouse/roofnormals.jpg');

  roofColor.wrapS = roofColor.wrapT = THREE.RepeatWrapping;
  roofNormals.wrapS = roofNormals.wrapT = THREE.RepeatWrapping;

  roofColor.repeat.set(w.size.x / 12, w.size.z / 12);
  roofNormals.repeat.set(w.size.x / 12, w.size.z / 12);

  const roofMaterial = new THREE.MeshStandardMaterial({
    map: roofColor,
    normalMap: roofNormals,
    roughness: 0.8,
    metalness: 0.2,
    side: THREE.DoubleSide
  });

  const roofHeight = w.size.y * 0.3;
  const roofGeo = new THREE.BufferGeometry();

  const vertices = new Float32Array([
    -w.size.x/2, wallHeight/2, -w.size.z/2,
    w.size.x/2, wallHeight/2, -w.size.z/2,
    0, wallHeight/2+roofHeight, -w.size.z/2,

    -w.size.x/2, wallHeight/2,  w.size.z/2,
    0, wallHeight/2+roofHeight,  w.size.z/2,
    w.size.x/2, wallHeight/2,  w.size.z/2,

    -w.size.x/2, wallHeight/2, -w.size.z/2,
    0, wallHeight/2+roofHeight, -w.size.z/2,
    0, wallHeight/2+roofHeight,  w.size.z/2,

    -w.size.x/2, wallHeight/2, -w.size.z/2,
    0, wallHeight/2+roofHeight,  w.size.z/2,
    -w.size.x/2, wallHeight/2,  w.size.z/2,

    w.size.x/2, wallHeight/2, -w.size.z/2,
    0, wallHeight/2+roofHeight,  w.size.z/2,
    0, wallHeight/2+roofHeight, -w.size.z/2,

    w.size.x/2, wallHeight/2, -w.size.z/2,
    w.size.x/2, wallHeight/2,  w.size.z/2,
    0, wallHeight/2+roofHeight,  w.size.z/2
  ]);

  roofGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  roofGeo.computeVertexNormals();

  const roofMesh = new THREE.Mesh(roofGeo, roofMaterial);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  group.add(roofMesh);


  //  PORTAS — door.jpg + doornormals.jpg - com texturas
  const doorColor = textureLoader.load('/assets/textures/door/door.jpg');
  const doorNormals = textureLoader.load('/assets/textures/door/doornormals.jpg');

  doorColor.wrapS = doorColor.wrapT = THREE.RepeatWrapping;
  doorNormals.wrapS = doorNormals.wrapT = THREE.RepeatWrapping;

  const doorMaterial = new THREE.MeshStandardMaterial({
    map: doorColor,
    normalMap: doorNormals,
    roughness: 0.45,
    metalness: 0.7
  });

  const doorWidth = Math.min(w.size.x * 0.2, 5);
  const doorHeight = wallHeight * 0.6;
  const numDoors = Math.max(2, Math.floor(w.size.x / 15));

  for (let i = 0; i < numDoors; i++) {
    const geo = new THREE.BoxGeometry(doorWidth, doorHeight, 0.3);
    const mesh = new THREE.Mesh(geo, doorMaterial);
    mesh.position.set(
      -w.size.x/2 + (i+1) * (w.size.x / (numDoors+1)),
      -w.size.y/2 + doorHeight/2 + 0.5,
      w.size.z/2 + 0.15
    );
    mesh.castShadow = true;
    group.add(mesh);
  }


  // BASE — base.jpg + basenormals.jpg
  const baseColor = textureLoader.load('/assets/textures/base/base.jpg');
  const baseNormals = textureLoader.load('/assets/textures/base/basenormals.jpg');

  baseColor.wrapS = baseColor.wrapT = THREE.RepeatWrapping;
  baseNormals.wrapS = baseNormals.wrapT = THREE.RepeatWrapping;

  baseColor.repeat.set(w.size.x / 15, w.size.z / 15);
  baseNormals.repeat.set(w.size.x / 15, w.size.z / 15);

  const baseMaterial = new THREE.MeshStandardMaterial({
    map: baseColor,
    normalMap: baseNormals,
    roughness: 0.9,
    metalness: 0.1
  });

  const baseGeo = new THREE.BoxGeometry(w.size.x + 0.5, 0.3, w.size.z + 0.5);
  const baseMesh = new THREE.Mesh(baseGeo, baseMaterial);
  baseMesh.position.y = -w.size.y / 2 - 0.15;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);


  // POSIÇÃO FINAL
  group.position.set(w.position.x, w.position.y, w.position.z);
  scene.add(group);
  return group;
}
