import * as THREE from 'three';
/**
 * Configura as interações do utilizador (US 4.2.1 e 4.2.2).
 * - Clique para selecionar instalações ou navios/recursos.
 * - Feedback visual (Highlight).
 * - Movimento horizontal da câmara para focar.
 */
export function setupInteractions(camera, scene, renderer, controls, interactableObjects, userRole) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let selectedHelper = null; // Armazena a caixa de seleção amarela
  let currentSelectedObject = null;
  const canvas = renderer.domElement;
  let isAuthorizedUser = null;
  // Variáveis para distinguir clique de arrasto (drag)
  let mouseDownTime = 0;

  const infoOverlay = document.getElementById('infoOverlay');
  const overlayContent = document.getElementById('overlayContent');

  function generateOverlayContent(objectData) {
    const info = objectData.info;
    const type = objectData.type;

    // Cabeçalho Geral (Dados Públicos)
    // Utiliza 'name' ou 'code' para identificação e 'desc' ou 'description'
    const displayName = info.name || 'No Name';
    const displayDesc = info.desc || info.description || 'No Description';

    let html = `
    <p><strong>Type:</strong> ${type}</p>
    <p><strong>Name:</strong> ${displayName}</p>
    <p><strong>Description:</strong> ${displayDesc}</p>
    <hr style="border-color: #333; margin: 10px 0;">
  `;

    if ((userRole === 'Admin') || (userRole === 'PortOfficer') || (userRole === 'LogisticsOperator')) {
      isAuthorizedUser = true;
    } else {
      isAuthorizedUser = false;
    }

    // Dados Restritos/Técnicos (Disponíveis no objeto 'info')
    if (isAuthorizedUser) {
      html += `<p style="color:#f0a040; font-weight:bold; margin-bottom:8px;">Technical Information:</p>`;

      if (type === 'Vessel') {
        // Propriedades disponíveis: id, name, dockId, VesselType, size 3D
        html += `
          <p><strong>ID:</strong> ${info.id}</p>
          <p><strong>Operator Name:</strong> ${info.operatorName || 'N/A'}</p>
          <p><strong>Vessel Type:</strong> ${info.vesselType.name || 'N/A'}</p>
          <p><strong>Max Bays:</strong> ${info.vesselType.maxBays || 'N/A'}</p>
          <p><strong>Max Rows:</strong> ${info.vesselType.maxRows || 'N/A'}</p>
          <p><strong>Max Tiers:</strong> ${info.vesselType.maxTiers || 'N/A'}</p>
          <p><strong>Size (X/Y/Z):</strong> ${info.size ? info.size.x.toFixed(1) : '?'} / ${info.size ? info.size.y.toFixed(1) : '?'} / ${info.size ? info.size.z.toFixed(1) : '?'} m</p>
        `;
      }
      else if (type === 'Dock') {
        const dockLength = parseFloat(info.length);
        const dockDepth = parseFloat(info.depth);

        const cranes = info.STSCranes || 0;

        html += `
          <p><strong>ID:</strong> ${info.id || 'N/A'}</p>
          <p><strong>Length:</strong> ${dockLength} m</p>
          <p><strong>Depht Máx:</strong> ${dockDepth} m</p>
          <p><strong>STS Cranes:</strong> ${cranes}</p>
        `;
      }
      else if (type === 'Yard' || type === 'Warehouse') {
        // Propriedades disponíveis: id, code, location, maxCapacityTEU, CurrentOccupancyTEU

        html += `
          <p><strong>ID:</strong> ${info.id}</p>
          <p><strong>Code:</strong> ${info.code}</p>
          <p><strong>Location:</strong> ${info.location || 'N/A'}</p>
          <p><strong>Capacidade Máx:</strong> ${info.teu ? info.teu.toLocaleString() : 0} TEU</p>
        `;
      }
      else if (type.includes('Crane')) {
        // Propriedades disponíveis: id, type, position, size, rotation (Dados procedurais)

        html += `
          <p><strong>Crane ID:</strong> ${info.id || 'N/A'}</p>
          <p><strong>Operation Type:</strong> ${type}</p>
          <p><strong>Size:</strong> Largura: ${info.size ? info.size.width.toFixed(1) : '?'}m / Altura: ${info.size ? info.size.height.toFixed(1) : '?'}m</p>
        `;
      }
    }

    return html;
  }

  function toggleOverlay() {
    if (currentSelectedObject) {
      const isVisible = !infoOverlay.classList.contains('hidden');
      infoOverlay.classList.toggle('hidden', isVisible);
    }
  }

  function updateOverlay(object) {
    if (object && object.userData) {
      overlayContent.innerHTML = generateOverlayContent(object.userData);
    } else {
      infoOverlay.classList.add('hidden');
    }
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'i' || event.key === 'I') {
      toggleOverlay();
    }
  });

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

        currentSelectedObject = null;
        infoOverlay.classList.add('hidden');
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
    console.log(`Dados da API (Objeto ${object.userData.type}):`, object.userData.info);
    currentSelectedObject = object;
    updateOverlay(object);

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
