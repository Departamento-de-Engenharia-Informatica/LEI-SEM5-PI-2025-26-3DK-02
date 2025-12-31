import * as THREE from 'three';

export function setupLighting(scene, layout) {
  // Luz ambiente geral
  const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.25);
  scene.add(ambientLight);



  // Luz hemisférica
  const hemisphereLight = new THREE.HemisphereLight(
    0x87ceeb,
    0x333333,
    0.5
  );
  hemisphereLight.position.set(0, 200, 0);
  scene.add(hemisphereLight);


  // Luz direcional
    const centerX = layout.asphalt.position.x;
    const centerY = 0;
    const centerZ = layout.asphalt.position.z;

  const sun = new THREE.DirectionalLight(0xFFFFFF, 0.8);
  sun.position.set(100, 200, 100);
    sun.target.position.set(centerX, centerY, centerZ);
    scene.add(sun);
    scene.add(sun.target);

    // Descomentar para ver ângulo da luz
    /*const helper = new THREE.DirectionalLightHelper(sun);
    scene.add(helper);*/

  // Configura sombras

    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 1000;
    sun.shadow.camera.left = -300;
    sun.shadow.camera.right = 300;
    sun.shadow.camera.top = 300;
    sun.shadow.camera.bottom = -300;


    // Descomentar para ver a box das sombras
  /*const cameraHelper =
    new THREE.CameraHelper(sun.shadow.camera);
  scene.add(cameraHelper);
  */


}
