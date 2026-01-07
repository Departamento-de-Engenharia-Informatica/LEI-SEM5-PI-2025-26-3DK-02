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
  console.log('Criando ponte até ao porto...');

  const bridgeLength = bridge.length;
  const bridgeWidth = bridge.width;
  const bridgeHeight = 1;

  const geometry = new THREE.BoxGeometry(
    bridgeLength,
    bridgeHeight,
    bridgeWidth
  );

  const material = new THREE.MeshStandardMaterial({
    color: 0x6b6b6b,
    roughness: 0.7,
    metalness: 0.2
  });

  const bridgeDeck = new THREE.Mesh(geometry, material);

  // 🔑 A PONTE COMEÇA NO ASFALTO E SEGUE PARA FORA
  bridgeDeck.position.set(
    bridge.position.x,
    bridge.position.y,
    bridge.position.z + bridgeLength / 2
  );

  bridgeDeck.castShadow = true;
  bridgeDeck.receiveShadow = true;
  scene.add(bridgeDeck);

  const pillarGeometry = new THREE.BoxGeometry(2, bridge.position.y + 1, 2);
  const pillarMaterial = new THREE.MeshStandardMaterial({ color: 0x4a4a4a });

  const pillarCount = Math.floor(bridgeLength / 15);

  for (let i = 1; i <= pillarCount; i++) {
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);

    pillar.position.set(
      bridge.position.x,
      (bridge.position.y + 1) / 2,
      bridge.position.z + i * 15
    );

    pillar.castShadow = true;
    pillar.receiveShadow = true;
    scene.add(pillar);
  }

  console.log('Ponte criada corretamente');
  return bridgeDeck;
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
