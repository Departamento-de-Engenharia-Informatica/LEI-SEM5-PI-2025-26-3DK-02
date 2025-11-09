// camera.js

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
