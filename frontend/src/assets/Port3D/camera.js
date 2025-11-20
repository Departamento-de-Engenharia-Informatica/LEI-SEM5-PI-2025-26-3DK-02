// camera.js
import * as THREE from 'three';


// Impede a câmara de passar para baixo ou pelo chão
export function applyCameraLimits(camera, controls) {
  controls.maxPolarAngle = Math.PI / 2.1;
  controls.minPolarAngle = 0.2;
  controls.minDistance = 20;
  controls.maxDistance = 600;

  controls.addEventListener('change', () => {
    if (camera.position.y < 2) camera.position.y = 2;
  });
}

// Centraliza a câmara no porto automaticamente
export function autoCenterCamera(ctx, layout) {
  const centerX = layout.asphalt.position.x;
  const centerZ = layout.asphalt.position.z;

  const totalSize = Math.max(layout.asphalt.size.x, layout.asphalt.size.z);
  const dist = totalSize * 0.9;

  ctx.camera.position.set(centerX, dist * 0.6, centerZ + dist);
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
