import * as THREE from 'three';

/**
 * Configura as interações do utilizador (US 4.2.1 e 4.2.2).
 * - Clique para selecionar instalações ou navios/recursos.
 * - Feedback visual (Highlight).
 * - Movimento horizontal da câmara para focar.
 */
export function setupInteractions(camera, scene, renderer, controls, interactableObjects) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let selectedHelper = null; // Armazena a caixa de seleção amarela

  const canvas = renderer.domElement;

  // Variáveis para distinguir clique de arrasto (drag)
  let mouseDownTime = 0;

  // Detectar quando o botão do rato baixa
  canvas.addEventListener('mousedown', () => {
    mouseDownTime = performance.now();
  });

  // Detectar quando o botão sobe (Clique)
  canvas.addEventListener('mouseup', (event) => {
    // Se a diferença de tempo for pequena (<200ms), é um clique e não um arrasto de câmara
    if (performance.now() - mouseDownTime < 200) {
      onMouseClick(event);
    }
  });

  function onMouseClick(event) {
    // 1. Calcular posição do rato normalizada (-1 a +1)
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    // 2. Disparar o raio da câmara
    raycaster.setFromCamera(mouse, camera);

    // 3. Verificar interseções (recursive: true para apanhar filhos dos grupos)
    const intersects = raycaster.intersectObjects(interactableObjects, true);

    if (intersects.length > 0) {
      // Apanhar o objeto principal (raiz) que contém os metadados
      const target = findParentRoot(intersects[0].object);
      if (target) {
        selectObject(target);
      }
    } else {
      // Clicar no vazio remove a seleção (opcional)
      if (selectedHelper) {
        scene.remove(selectedHelper);
        selectedHelper = null;
      }
    }
  }

  // Procura na hierarquia do objeto clicado até encontrar o pai que está na lista de interactables
  function findParentRoot(mesh) {
    let current = mesh;
    while (current) {
      if (interactableObjects.includes(current)) return current;
      current = current.parent;
    }
    return null;
  }

  function selectObject(object) {
    console.log('Objeto Selecionado:', object.userData); // Debug

    // --- 1. Feedback Visual (Highlight) ---
    if (selectedHelper) {
      scene.remove(selectedHelper);
    }
    // Cria uma caixa amarela à volta do objeto
    selectedHelper = new THREE.BoxHelper(object, 0xffff00);
    scene.add(selectedHelper);

    // --- 2. Reposicionar Câmara (Horizontal Panning) ---
    if (controls) {
      focusCameraHorizontal(object);
    }
  }

  function focusCameraHorizontal(object) {
    // Calcular o centro do objeto selecionado
    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());

    // Posição alvo atual da câmara (target do OrbitControls)
    const currentTarget = controls.target.clone();

    // Calcular o vetor de deslocamento necessário
    const delta = new THREE.Vector3().subVectors(center, currentTarget);

    // Mover a posição da câmara pelo mesmo delta para manter ângulo e altura (Horizontal Panning)
    const startPos = camera.position.clone();
    const endPos = startPos.clone().add(delta);

    // Iniciar animação
    animateCamera(camera, controls, startPos, endPos, currentTarget, center);
  }

  function animateCamera(cam, ctrl, pStart, pEnd, tStart, tEnd) {
    const duration = 1000; // Duração em ms
    const startTime = performance.now();

    function loop(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function (Ease-out Quad) para suavizar
      const ease = 1 - (1 - progress) * (1 - progress);

      cam.position.lerpVectors(pStart, pEnd, ease);
      ctrl.target.lerpVectors(tStart, tEnd, ease);
      ctrl.update();

      if (progress < 1) {
        requestAnimationFrame(loop);
      }
    }
    requestAnimationFrame(loop);
  }
}
