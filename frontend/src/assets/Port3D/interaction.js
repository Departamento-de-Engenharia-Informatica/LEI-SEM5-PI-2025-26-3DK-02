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
        // Informações de status operacional
        const statusManager = objectData.statusManager;
        if (statusManager) {
          const statusInfo = statusManager.getStatusInfo();

          // Formatar cor corretamente para CSS
          const colorHex = '#' + statusInfo.color.toString(16).padStart(6, '0');

          html += `
      <hr style="border-color: #333; margin: 10px 0;">
      <p style="color:#00ffff; font-weight:bold; margin-bottom:8px;">Operational Status:</p>
      <p><strong>Status:</strong> <span style="color:${colorHex};">
        ${statusInfo.icon} ${statusInfo.label}
      </span></p>
      <p><strong>Description:</strong> ${statusInfo.description}</p>
    `;

          if (info.statusProgress !== undefined && info.statusProgress !== null) {
            html += `<p><strong>Progress:</strong> ${Math.round(info.statusProgress)}%</p>`;
          }

          if (info.lastUpdate) {
            try {
              const updateTime = new Date(info.lastUpdate).toLocaleTimeString();
              html += `<p><strong>Last Update:</strong> ${updateTime}</p>`;
            } catch (e) {
              console.warn('Erro ao formatar lastUpdate:', e);
            }
          }
        } else {
          // Fallback: mostrar status do info se statusManager não existir
          const status = info.status || info.operationalStatus || 'UNKNOWN';
          html += `
      <hr style="border-color: #333; margin: 10px 0;">
      <p style="color:#00ffff; font-weight:bold; margin-bottom:8px;">Operational Status:</p>
      <p><strong>Status:</strong> ${status}</p>
    `;
        }

        html += `
          <p><strong>ID:</strong> ${info.id}</p>
          <p><strong>Operator Name:</strong> ${info.operatorName || 'N/A'}</p>
          <p><strong>Vessel Type:</strong> ${info.vesselType?.name || 'N/A'}</p>
          <p><strong>Max Bays:</strong> ${info.vesselType?.maxBays || 'N/A'}</p>
          <p><strong>Max Rows:</strong> ${info.vesselType?.maxRows || 'N/A'}</p>
          <p><strong>Max Tiers:</strong> ${info.vesselType?.maxTiers || 'N/A'}</p>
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
    console.log(`Selecionado: ${object.userData.type} -`, object.userData.info);
    currentSelectedObject = object;
    updateOverlay(object);

    // Limpar helper anterior
    if (selectedHelper) {
      scene.remove(selectedHelper);
      selectedHelper = null;
    }

    // --- 1. Feedback Visual (Highlight) com Proteção ---
    let highlightColor = 0xffff00; // Cor amarela padrão (fallback)

    if (object.userData.type === 'Vessel') {
      const sm = object.userData.statusManager;
      // Verificamos se o manager existe e se o método getStatusInfo está disponível
      if (sm && typeof sm.getStatusInfo === 'function') {
        try {
          const statusInfo = sm.getStatusInfo();
          if (statusInfo && statusInfo.color !== undefined) {
            // Forçamos a conversão para Number para garantir que o Three.js aceita
            highlightColor = Number(statusInfo.color);
          }
        } catch (e) {
          console.warn('Erro ao obter cor do status, usando fallback:', e);
        }
      }
    }

    // Criar o novo highlight
    try {
      selectedHelper = new THREE.BoxHelper(object, highlightColor);
      scene.add(selectedHelper);
    } catch (e) {
      console.error("Erro ao criar BoxHelper:", e);
    }

    // --- 2. US 4.2.5: Atualizar Spotlight ---
    if (spotlight && typeof spotlight.updateTarget === 'function') {
      spotlight.updateTarget(object, interactableObjects);
    }

    // --- 3. Reposicionar Câmara com Validação ---
    if (controls) {
      focusCameraHorizontal(object);
    }
  }

  function deselectObject() {
    if (selectedHelper) {
      scene.remove(selectedHelper);
      if (selectedHelper.dispose) {
        selectedHelper.dispose();
      }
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

    if (isNaN(center.x) || isNaN(center.y) || isNaN(center.z)) {
      console.error("Posição do objeto inválida para foco da câmara.");
      return;
    }

    const currentTarget = controls.target.clone();
    const delta = new THREE.Vector3().subVectors(center, currentTarget);

    const startPos = camera.position.clone();
    const endPos = startPos.clone().add(delta);

    // Só anima se as posições forem válidas
    if (!isNaN(endPos.x)) {
      animateCamera(camera, controls, startPos, endPos, currentTarget, center);
    }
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
