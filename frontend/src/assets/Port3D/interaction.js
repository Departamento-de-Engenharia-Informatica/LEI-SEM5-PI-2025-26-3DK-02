import * as THREE from 'three';
import { DynamicSpotlight } from './spotlight.js';

/**
 * Configura as interações do utilizador (US 4.2.1, 4.2.2 e 4.2.5).
 * - Clique para selecionar instalações ou navios/recursos.
 * - Feedback visual (Highlight).
 * - Movimento horizontal da câmara para focar.
 * - Spotlight dinâmico para grupos com 4+ elementos (US 4.2.5).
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

  // --- US 4.2.5: Inicializar o Sistema de Spotlight ---
  const spotlight = new DynamicSpotlight(scene, camera);
  console.log('Sistema de Spotlight inicializado (US 4.2.5)');

  const infoOverlay = document.getElementById('infoOverlay');
  const overlayContent = document.getElementById('overlayContent');

  function generateOverlayContent(objectData) {
    const info = objectData.info;
    const type = objectData.type;

    // Cabeçalho Geral (Dados Públicos)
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

    // Dados Restritos/Técnicos
    if (isAuthorizedUser) {
      html += `<p style="color:#f0a040; font-weight:bold; margin-bottom:8px;">Technical Information:</p>`;

      if (type === 'Vessel') {
          const sm = objectData.statusManager;
          const sInfo = sm ? sm.getStatusInfo() : null;

          if (sInfo) {
            html += `
      <hr style="border-color: #333; margin: 10px 0;">
      <p style="color:#00ffff; font-weight:bold;">Estado Operacional:</p>
      <p><strong>Status:</strong> ${sInfo.icon} ${sInfo.label}</p>
      <p><strong>Progresso:</strong> ${info.statusProgress || 0}%</p>
      <p><em>${sInfo.desc}</em></p>
    `;
        }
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
        html += `
          <p><strong>ID:</strong> ${info.id}</p>
          <p><strong>Code:</strong> ${info.code}</p>
          <p><strong>Location:</strong> ${info.location || 'N/A'}</p>
          <p><strong>Capacidade Máx:</strong> ${info.teu ? info.teu.toLocaleString() : 0} TEU</p>
        `;
      }
      else if (type.includes('Crane')) {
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
    // Se a diferença de tempo for pequena (<200ms), é um clique e não um arrasto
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

    // 3. Verificar interseções
    const intersects = raycaster.intersectObjects(interactableObjects, true);

    if (intersects.length > 0) {
      const target = findParentRoot(intersects[0].object);
      if (target) {
        selectObject(target);
      }
    } else {
      // Clicar no vazio remove a seleção
      deselectObject();
    }
  }

  // Procura o objeto raiz que está na lista de interactables
  function findParentRoot(mesh) {
    let current = mesh;
    while (current) {
      if (interactableObjects.includes(current)) return current;
      current = current.parent;
    }
    return null;
  }

  function selectObject(object) {
    currentSelectedObject = object;
    updateOverlay(object);

    // 1. Limpar a seleção antiga
    if (selectedHelper) {
      scene.remove(selectedHelper);
    }

    // 2. Escolher a cor
    // Use a THREE.Color instance to avoid passing undefined into BoxHelper
    let highlightColor = new THREE.Color(0xffff00); // Amarelo padrão

    try {
      // Guardar checagens: object, userData, and statusManager may be undefined
      if (object && object.userData && object.userData.type === 'Vessel' && object.userData.statusManager) {
        const statusInfo = object.userData.statusManager.getStatusInfo && object.userData.statusManager.getStatusInfo();
        // statusInfo may be null/undefined or its color may be invalid
        if (statusInfo && statusInfo.color !== undefined && statusInfo.color !== null) {
          // Attempt to create a THREE.Color from the provided value.
          // statusInfo.color might be a number (0xff00ff), a hex string ('#ff00ff') or already a THREE.Color.
          if (statusInfo.color instanceof THREE.Color) {
            highlightColor.copy(statusInfo.color);
          } else {
            // This may throw if the color format is invalid, so wrap in try/catch.
            try {
              highlightColor.set(statusInfo.color);
            } catch (e) {
              // If parsing fails, keep default color and log a warning for debugging.
              // Avoid spamming the console in production; this is helpful during development.
              // console.warn('Invalid statusInfo.color:', statusInfo.color, e);
            }
          }
        }
      }
    } catch (err) {
      // Defensive: if anything goes wrong retrieving status info, fall back to default color
      // console.error('Error while resolving highlight color:', err);
    }

    // 3. Criar a nova caixa de seleção com a cor escolhida
    // BoxHelper accepts a color argument, but to be robust we set the material color explicitly after creation.
    selectedHelper = new THREE.BoxHelper(object, highlightColor);
    // Ensure material exists and has a color property, then copy the resolved color
    if (selectedHelper.material && selectedHelper.material.color) {
      selectedHelper.material.color.copy(highlightColor);
    }
    scene.add(selectedHelper);

    // 4. Spotlight e Câmara (mantemos o que já tinhas)
    spotlight.updateTarget(object, interactableObjects);
    if (controls) {
      focusCameraHorizontal(object);
    }
  }

  function deselectObject() {
    if (selectedHelper) {
      scene.remove(selectedHelper);
      selectedHelper = null;
    }

    currentSelectedObject = null;
    infoOverlay.classList.add('hidden');

    // --- US 4.2.5: Desativar Spotlight ---
    spotlight.deactivate();
  }

  function focusCameraHorizontal(object) {
    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());
    const currentTarget = controls.target.clone();
    const delta = new THREE.Vector3().subVectors(center, currentTarget);

    const startPos = camera.position.clone();
    const endPos = startPos.clone().add(delta);

    animateCamera(camera, controls, startPos, endPos, currentTarget, center);
  }

  function animateCamera(cam, ctrl, pStart, pEnd, tStart, tEnd) {
    const duration = 1000;
    const startTime = performance.now();

    function loop(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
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

  // --- US 4.2.5: Retornar função de update para ser chamada no loop de animação ---
  return {
    updateSpotlight: () => spotlight.update()
  };
}
