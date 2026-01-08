// ground.js
import * as THREE from 'three';

export function addWater(scene, water) {
  console.log('Criando água que envolve o porto...');

  // Criar água MUITO maior para cobrir toda a cena
  const waterSize = {
    x: water.size.x * 3,  // 3x maior que o asfalto
    z: water.size.z * 3   // 3x maior que o asfalto
  };

  const geometry = new THREE.PlaneGeometry(waterSize.x, waterSize.z, 64, 64);

  const textureLoader = new THREE.TextureLoader();

  try {
    // Carregar textura de normais
    const waterNormals = textureLoader.load('assets/textures/water/waternormals.jpg');
    waterNormals.wrapS = waterNormals.wrapT = THREE.RepeatWrapping;

    // Ajustar repeat para a água grande
    const repeatX = waterSize.x / 15;
    const repeatZ = waterSize.z / 15;
    waterNormals.repeat.set(repeatX, repeatZ);

    // Material da água com animação
    const material = new THREE.MeshStandardMaterial({
      color: 0x1a7fc1,
      normalMap: waterNormals,
      normalScale: new THREE.Vector2(1.5, 1.5),
      metalness: 0.3,
      roughness: 0.1,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      emissive: 0x0a3a6b,
      emissiveIntensity: 0.3
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;

    // Posicionar no centro da cena (mesma posição do asfalto)
    mesh.position.set(water.position.x, 0.001, water.position.z);
    mesh.receiveShadow = true;

    scene.add(mesh);

    // ANIMAÇÃO DA ÁGUA
    let time = 0;
    function animateWater() {
      time += 0.016; // ≈ 60fps

      if (waterNormals) {
        // Movimento suave das ondas
        waterNormals.offset.x += Math.sin(time * 0.5) * 0.0018;
        waterNormals.offset.y += Math.cos(time * 0.3) * 0.0016;

        // Variação sutil na escala das normais
        const waveEffect = 1.2 + Math.sin(time * 0.8) * 0.3;
        material.normalScale.set(waveEffect, waveEffect);

        // Variação sutil na opacidade
        material.opacity = 0.85 + Math.sin(time * 0.4) * 0.05;
      }

      requestAnimationFrame(animateWater);
    }
    animateWater();

    console.log('Água animada criada - Tamanho:', waterSize, 'Posição:', mesh.position);
    return mesh;

  } catch (error) {
    console.error('Erro ao criar água animada, usando fallback:', error);

    // Fallback: água azul básica mas grande
    const fallbackMaterial = new THREE.MeshBasicMaterial({
      color: 0x1e90ff,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(geometry, fallbackMaterial);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(water.position.x, 0.001, water.position.z);
    scene.add(mesh);

    console.log('Água fallback criada');
    return mesh;
  }
}

export function addBridge(scene, bridge) {
  const rampLength = 100;
  const mainBridgeLength = bridge.length;
  const bridgeWidth = 60;
  const targetHeight = 15;
  const thickness = 2.5;

  const bridgeMaterial = new THREE.MeshStandardMaterial({
    color: 0x333333,
    roughness: 0.9,
    metalness: 0.1
  });

  const barrierMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
  const lineMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide
  });

  const createRoadSegment = (geometry, isRamp = false, customLength) => {
    const group = new THREE.Group();

    const road = new THREE.Mesh(geometry, bridgeMaterial);
    road.receiveShadow = true;
    group.add(road);

    const wallHeight = 3;
    const wallGeo = new THREE.BoxGeometry(1.5, wallHeight, customLength);

    const leftWall = new THREE.Mesh(wallGeo, barrierMat);
    const rightWall = new THREE.Mesh(wallGeo, barrierMat);

    leftWall.position.set(-(bridgeWidth / 2) + 0.75, (wallHeight / 2) + (thickness / 2), 0);
    rightWall.position.set((bridgeWidth / 2) - 0.75, (wallHeight / 2) + (thickness / 2), 0);

    group.add(leftWall, rightWall);

    const dashLength = 4;
    const gap = 6;
    const numDashes = Math.floor(customLength / (dashLength + gap));

    for (let i = 0; i < numDashes; i++) {
      const lineGeo = new THREE.PlaneGeometry(0.8, dashLength);
      const dash = new THREE.Mesh(lineGeo, lineMat);
      dash.rotation.x = -Math.PI / 2;
      const zOffset = -customLength / 2 + (i * (dashLength + gap)) + gap;
      dash.position.set(0, (thickness / 2) + 0.1, zOffset);
      group.add(dash);
    }

    return group;
  };

  const rampGeo = new THREE.BoxGeometry(bridgeWidth, thickness, rampLength);
  const rampGroup = createRoadSegment(rampGeo, true, rampLength);
  const angle = Math.atan2(targetHeight, rampLength);
  rampGroup.rotation.x = -angle;
  rampGroup.position.set(bridge.position.x, 0.5 + (targetHeight / 2), bridge.position.z + (rampLength / 2));
  scene.add(rampGroup);

  const mainGeo = new THREE.BoxGeometry(bridgeWidth, thickness, mainBridgeLength);
  const mainGroup = createRoadSegment(mainGeo, false, mainBridgeLength);
  mainGroup.position.set(bridge.position.x, 0.5 + targetHeight, bridge.position.z + rampLength + (mainBridgeLength / 2));
  scene.add(mainGroup);


  const pillarHeight = targetHeight + 0.5;
  const pillarGeo = new THREE.BoxGeometry(8, pillarHeight, 8);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x222222 });

  const pillarSpacing = 80;
  const numPillars = Math.floor(mainBridgeLength / pillarSpacing);

  for (let i = 0; i <= numPillars; i++) {
    const p = new THREE.Mesh(pillarGeo, pillarMat);
    const zPos = bridge.position.z + rampLength + (i * pillarSpacing);

    p.position.set(bridge.position.x, pillarHeight / 2, zPos);

    p.castShadow = true;
    p.receiveShadow = true;
    scene.add(p);
  }

  return mainGroup;
}



export function addAsphalt(scene, asphalt) {
  const geometry = new THREE.PlaneGeometry(asphalt.size.x, asphalt.size.z);
  const material = new THREE.MeshStandardMaterial({
    color: 0x2b2f36,
    roughness: 0.95
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(asphalt.position.x, 0.5, asphalt.position.z);
  mesh.receiveShadow = true;

  scene.add(mesh);

  return mesh;
}
