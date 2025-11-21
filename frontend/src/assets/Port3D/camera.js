// camera.js
import * as THREE from 'three';


// Impede a câmara de passar para baixo ou pelo chão
export function applyCameraLimits(camera, controls) {
  controls.maxPolarAngle = Math.PI / 2.1;
  controls.minPolarAngle = 0.2;
  controls.minDistance = 15;
  controls.maxDistance = 800;

  controls.addEventListener('change', () => {
    if (camera.position.y < 2) camera.position.y = 2;
  });
}

// Centraliza a câmara no porto automaticamente
export function autoCenterCamera(ctx, layout) {
  const centerX = layout.asphalt.position.x;
  const centerZ = layout.asphalt.position.z;

  // Calcular distância baseada no tamanho real do layout para ver tudo
  const maxDimension = Math.max(layout.asphalt.size.x, layout.asphalt.size.z);
  const dist = maxDimension * 1.2; // Aumentado de 0.9 para 1.2 para ver toda a cena

  // Posicionar câmera mais alta e mais afastada para vista panorâmica
  ctx.camera.position.set(
    centerX + dist * 0.3, // Ligeiramente à direita
    dist * 0.8,           // Mais alto (era 0.6)
    centerZ + dist * 0.8  // Mais afastado (era 1.0)
  );

  ctx.controls.target.set(centerX, 0, centerZ);
  ctx.controls.update();
}

// camera.js - adicionar esta função
export function setupWASDControls(camera, controls) {
  const moveSpeed = 5;
  const keys = {};

  // Event listeners para teclado
  document.addEventListener('keydown', (event) => {
    keys[event.code] = true;
  });

  document.addEventListener('keyup', (event) => {
    keys[event.code] = false;
  });

  // Função de update para ser chamada no render loop
  function updateWASD() {
    const direction = new THREE.Vector3();
    const frontVector = new THREE.Vector3();
    const sideVector = new THREE.Vector3();

    if (controls) {
      // Usar a direção da câmara para movimento relativo
      frontVector.set(0, 0, (keys['KeyS'] ? 1 : 0) - (keys['KeyW'] ? 1 : 0));
      sideVector.set((keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0), 0, 0);

      direction.addVectors(frontVector, sideVector).normalize().multiplyScalar(moveSpeed);

      if (direction.length() > 0) {
        // Converter direção para o espaço mundial
        direction.applyEuler(new THREE.Euler(0, controls.getAzimuthalAngle(), 0));

        // Mover a câmara e os controls
        camera.position.add(direction);
        controls.target.add(direction);
      }
    }
  }

  return updateWASD;
}
