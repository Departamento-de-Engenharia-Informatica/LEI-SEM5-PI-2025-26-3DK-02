import * as THREE from 'three';

export function addYardCrane(scene, crane) {
  const group = new THREE.Group();

  // Cores simplificadas
  const craneBlue = 0x2c3e50;
  const craneYellow = 0xf1c40f;
  const craneDark = 0x34495e;
  const railGray = 0x666666;
  const orange = 0xCC5500;

  const W = crane.size.width;
  const H = crane.size.height;
  const D = crane.size.depth;

  // TRILHOS LONGITUDINAIS
  const railLength = W * 2;
  const railGeo = new THREE.BoxGeometry(railLength, 0.2, 0.8);
  const railMat = new THREE.MeshStandardMaterial({ color: railGray });

  const leftRail = new THREE.Mesh(railGeo, railMat);
  const rightRail = new THREE.Mesh(railGeo, railMat);

  leftRail.position.set(0, 0.1, -D * 0.4);
  rightRail.position.set(0, 0.1, D * 0.4);
  group.add(leftRail, rightRail);

  const sleeperGeo = new THREE.BoxGeometry(0.15, 0.1, D * 0.9);
  const sleeperMat = new THREE.MeshStandardMaterial({ color: craneDark });


  // TRILHOS PERPENDICULARES

  const perpendicularRailGeo = new THREE.BoxGeometry(0.8, 0.2, railLength);
  const perpendicularRailMat = new THREE.MeshStandardMaterial({ color: railGray });

  const perpendicularRailLeft = new THREE.Mesh(perpendicularRailGeo, perpendicularRailMat);
  const perpendicularRailRight = new THREE.Mesh(perpendicularRailGeo, perpendicularRailMat);

  perpendicularRailLeft.position.set(-W * 0.4, 0.1, -D * 0.4);
  perpendicularRailRight.position.set(W * 0.4, 0.1, D * 0.4);
  group.add(perpendicularRailLeft, perpendicularRailRight);

  // PERNAS VERTICAIS
  const legGeo = new THREE.BoxGeometry(1.0, H - 2, 1.0);
  const legMat = new THREE.MeshStandardMaterial({ color: craneBlue });

  const leftLeg = new THREE.Mesh(legGeo, legMat);
  const rightLeg = new THREE.Mesh(legGeo, legMat);

  leftLeg.position.set(-W * 0.4, (H - 2) * 0.5 + 1, 0);
  rightLeg.position.set(W * 0.4, (H - 2) * 0.5 + 1, 0);
  group.add(leftLeg, rightLeg);

  const baseCubeGeo = new THREE.BoxGeometry(2, 2, 2);
  const baseCubeMat = new THREE.MeshStandardMaterial({ color: craneYellow });

  const baseCubeLeft = new THREE.Mesh(baseCubeGeo, baseCubeMat);
  baseCubeLeft.position.set(-W * 0.4, 0, 0);
  group.add(baseCubeLeft);

  const baseCubeRight = new THREE.Mesh(baseCubeGeo, baseCubeMat);
  baseCubeRight.position.set(W * 0.4, 0, 0);
  group.add(baseCubeRight);

  // VIGA SUPERIOR
  const beamGeo = new THREE.BoxGeometry(W * 0.8, 0.8, 2.0);
  const beamMat = new THREE.MeshStandardMaterial({ color: craneBlue });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.set(0, H - 1, 0);
  group.add(beam);

  // CARRO MOVEL (TROLLEY)
  const trolleyGeo = new THREE.BoxGeometry(2.5, 1.2, 2.0);
  const trolleyMat = new THREE.MeshStandardMaterial({ color: craneYellow });
  const trolley = new THREE.Mesh(trolleyGeo, trolleyMat);
  trolley.position.set(0, H - 1, 0);
  group.add(trolley);

  // CABOS E GANCHO
  const cableGeo = new THREE.CylinderGeometry(0.03, 0.03, H * 0.6, 6);
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
  const cable = new THREE.Mesh(cableGeo, cableMat);
  cable.position.set(0, H * 0.7, 0);
  group.add(cable);

  const hookGeo = new THREE.ConeGeometry(0.2, 0.8, 8);
  const hookMat = new THREE.MeshStandardMaterial({ color: craneYellow });
  const hook = new THREE.Mesh(hookGeo, hookMat);
  hook.position.set(0, H * 0.4, 0);
  hook.rotation.x = Math.PI;
  group.add(hook);

  const baseGeo = new THREE.BoxGeometry(H * 0.1, 0.5, H * 0.3);
  const baseMat = new THREE.MeshStandardMaterial({ color: orange });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = hook.position.y + 0.1;
  group.add(base);

  // CABINE DO OPERADOR
  const cabGeo = new THREE.BoxGeometry(1.8, 2.0, 1.8);
  const cabMat = new THREE.MeshStandardMaterial({ color: craneBlue });
  const cab = new THREE.Mesh(cabGeo, cabMat);
  cab.position.set(-W * 0.37, H - 6, 0);
  group.add(cab);

  // POSIÇÃO FINAL
  group.position.set(crane.position.x, crane.position.y, crane.position.z);
  group.rotation.y = crane.rotation || 0;

  // SOMBRAS
  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  scene.add(group);
  return group;
}
