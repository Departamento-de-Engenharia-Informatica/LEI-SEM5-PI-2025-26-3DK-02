import * as THREE from 'three';

export function addCrane(scene, crane) {
  const group = new THREE.Group();

  const yellow = 0xbfa234;
  const gray = 0xcccccc;
  const black = 0x333333;
  const silver = 0xc0c0c0;

  const W = crane.size.width;
  const H = crane.size.height;
  const D = crane.size.depth;

  // BASE
  const baseGeo = new THREE.BoxGeometry(W * 1.2, H * 0.08, D * 1.2);
  const baseMat = new THREE.MeshStandardMaterial({ color: yellow, roughness: 0.40 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.set(0, H * 0.05, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // PERNAS
  function makeLeg(xFactor, zFactor) {
    const legGeo = new THREE.BoxGeometry(W * 0.1, H * 0.04, D * 0.6);
    const legMat = new THREE.MeshStandardMaterial({ color: silver, roughness: 0.40 });
    const leg = new THREE.Mesh(legGeo, legMat);

    leg.position.set(W * xFactor, H * 0.01, D * zFactor);
    leg.castShadow = true;
    leg.receiveShadow = true;
    return leg;
  }

  group.add(makeLeg(0.4, 0.4));
  group.add(makeLeg(-0.4, 0.4));
  group.add(makeLeg(0.4, -0.4));
  group.add(makeLeg(-0.4, -0.4));

  // CONTRAPESO
  const weightGeo = new THREE.BoxGeometry(W * 0.6, H * 0.05, D * 0.6);
  const weightMat = new THREE.MeshStandardMaterial({ color: black, roughness: 0.85 });
  const weight = new THREE.Mesh(weightGeo, weightMat);
  weight.position.set(0, H * 0.1, -D * 0.4);
  weight.castShadow = true;
  weight.receiveShadow = true;
  group.add(weight);

  // TORRE
  const towerGeo = new THREE.BoxGeometry(W * 0.4, H * 0.35, D * 0.3);
  const towerMat = new THREE.MeshStandardMaterial({ color: yellow, roughness: 0.40 });
  const tower = new THREE.Mesh(towerGeo, towerMat);
  tower.position.set(0, H * 0.25, D * 0.4);
  tower.castShadow = true;
  tower.receiveShadow = true;
  group.add(tower);

  // BRAÇO
  const armLength = H * 0.3;
  const armGeo = new THREE.CylinderGeometry(W * 0.2, W * 0.2, armLength, 3);
  const armMat = new THREE.MeshStandardMaterial({ color: yellow, roughness: 0.40 });
  const arm = new THREE.Mesh(armGeo, armMat);
  arm.castShadow = true;
  arm.receiveShadow = true;
  arm.position.set(0, tower.position.y, D * 0.9);
  arm.rotation.x = Math.PI / 5;
  group.add(arm);

  // CABOS
  function makeCable(start, end) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const dz = end.z - start.z;
    const distance = Math.sqrt(dx*dx + dy*dy + dz*dz);

    const cableGeo = new THREE.CylinderGeometry(0.02 * W, 0.02 * W, distance, 8);
    const cableMat = new THREE.MeshStandardMaterial({ color: black, roughness: 0.90 });
    const cable = new THREE.Mesh(cableGeo, cableMat);

    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    const midZ = (start.z + end.z) / 2;
    cable.position.set(midX, midY, midZ);

    cable.lookAt(new THREE.Vector3(end.x, end.y, end.z));
    cable.rotateX(Math.PI / 2);

    return cable;
  }

    const topTower = {
      x: 0,
      y: tower.position.y + H * 0.175,
      z: tower.position.z
    };

    const counterWeightPos = {
      x: weight.position.x,
      y: weight.position.y,
      z: weight.position.z
    };

    const armDirX = 0;
    const armDirY = Math.sin(arm.rotation.x);
    const armDirZ = Math.cos(arm.rotation.x);

    const armEnd = {
      x: arm.position.x + armDirX * (armLength * 0.5),
      y: arm.position.y + armDirY * (armLength * 0.5),
      z: arm.position.z + armDirZ * (armLength * 0.5)
    };

    group.add(makeCable(counterWeightPos, topTower));
    group.add(makeCable(topTower, armEnd));

  // CABO DO GANCHO
    const hookStart = { x: armEnd.x, y: armEnd.y, z: armEnd.z };
    const hookEnd   = { x: hookStart.x, y: hookStart.y - H * 0.25, z: hookStart.z };
    group.add(makeCable(hookStart, hookEnd));

  // GANCHO
    const hookGeo = new THREE.CylinderGeometry(W * 0.05, W * 0.05, H * 0.05, 12);
    const hookMat = new THREE.MeshStandardMaterial({ color: black, roughness: 0.85});
    const hook = new THREE.Mesh(hookGeo, hookMat);
    hook.position.set(hookEnd.x, hookEnd.y, hookEnd.z);
    hook.castShadow = true;
    hook.receiveShadow = true;
    group.add(hook)

  // CABINE DO OPERADOR
  const cabinGeo = new THREE.BoxGeometry(W * 0.25, H * 0.15, D * 0.2);
  const cabinMat = new THREE.MeshStandardMaterial({ color: gray, roughness: 0.50 });
  const cabin = new THREE.Mesh(cabinGeo, cabinMat);
  cabin.position.set(0, tower.position.y + H * 0.05, tower.position.z - D * 0.25);
  cabin.castShadow = true;
  cabin.receiveShadow = true;
  group.add(cabin);

  // POSIÇÃO FINAL
  group.position.set(crane.position.x, crane.position.y, crane.position.z);
  group.rotation.y = crane.rotation;

  scene.add(group);
  return group;
}
