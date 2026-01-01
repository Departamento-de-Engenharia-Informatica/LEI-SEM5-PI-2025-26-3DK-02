import * as THREE from 'three';
import { DynamicSpotlight } from './spotlight.js';

/**
 * Configura as interações do utilizador:
 * - US 4.2.1 & 4.2.2: Seleção e Foco
 * - US 4.2.4: Status Operacional
 * - US 4.2.5: Spotlight
 */
export function setupInteractions(camera, scene, renderer, controls, interactableObjects, userRole) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let selectedHelper = null;
  let currentSelectedObject = null;
  const canvas = renderer.domElement;

  let mouseDownTime = 0;

  // Inicializar Spotlight (US 4.2.5)
  const spotlight = new DynamicSpotlight(scene, camera);
  console.log('Sistema de Spotlight inicializado (US 4.2.5)');

  const infoOverlay = document.getElementById('infoOverlay');
  const overlayContent = document.getElementById('overlayContent');

  // --- UI DO TOOLTIP (US 4.2.4) ---
  function generateOverlayContent(objectData) {
    const { info, type, statusManager } = objectData;
    const isAuthorized = ['Admin', 'PortOfficer', 'LogisticsOperator'].includes(userRole);

    let html = `
      <p><strong>Type:</strong> ${type}</p>
      <p><strong>Name:</strong> ${info.name || 'No Name'}</p>
      <hr style="border-color: #333; margin: 10px 0;">
    `;

    if (isAuthorized) {
      if (type === 'Vessel' && statusManager) {
        const statusInfo = statusManager.getStatusInfo();
        const colorHex = '#' + statusInfo.color.toString(16).padStart(6, '0');
        html += `
          <p style="color:#00ffff; font-weight:bold;">Operational Status:</p>
          <p><strong>Status:</strong> <span style="color:${colorHex};">${statusInfo.icon} ${statusInfo.label}</span></p>
          <p><strong>Progress:</strong> ${Math.round(info.statusProgress || 0)}%</p>
        `;
      } else if (type === 'Dock') {
        html += `<p><strong>Length:</strong> ${info.length}m</p>`;
      }
    }
    return html;
  }

  function updateOverlay(object) {
    if (object && object.userData) {
      overlayContent.innerHTML = generateOverlayContent(object.userData);
      infoOverlay.classList.remove('hidden');
    } else {
      infoOverlay.classList.add('hidden');
    }
  }

  // --- EVENT LISTENERS ---
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'i' && currentSelectedObject) {
      infoOverlay.classList.toggle('hidden');
    }
  });

  canvas.addEventListener('mousedown', () => mouseDownTime = performance.now());

  canvas.addEventListener('mouseup', (event) => {
    if (performance.now() - mouseDownTime < 200) {
      onMouseClick(event);
    }
  });

  function onMouseClick(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(interactableObjects, true);

    if (intersects.length > 0) {
      let target = intersects[0].object;
      // Subir na hierarquia até encontrar o pai principal (o Group do navio)
      while (target.parent && !interactableObjects.includes(target)) {
        target = target.parent;
      }
      // Se encontrou algo válido ou se o próprio objeto é interativo
      if (interactableObjects.includes(target)) {
        selectObject(target);
      }
    } else {
      deselectObject();
    }
  }

  // --- SELEÇÃO DE OBJETO (A parte crítica) ---
  function selectObject(object) {
    currentSelectedObject = object;
    updateOverlay(object);

    // 1. Limpar helper anterior
    if (selectedHelper) {
      scene.remove(selectedHelper);
      selectedHelper = null;
    }

    // 2. Cor do status
    let highlightColor = 0xffff00;
    if (object.userData.type === 'Vessel' && object.userData.statusManager) {
      const sInfo = object.userData.statusManager.getStatusInfo();
      if (sInfo && !isNaN(sInfo.color)) highlightColor = sInfo.color;
    }

    // 3. Criar Helper Seguro (Box3Helper não falha com geometria interna ruim)
    const box = new THREE.Box3().setFromObject(object);

    // VERIFICAÇÃO DE SEGURANÇA 1: Se a caixa for inválida, sai antes de estragar a cena
    if (box.isEmpty() || !isFinite(box.min.x) || !isFinite(box.max.x)) {
      console.warn("⚠️ Objeto com geometria inválida detectado. Seleção visual cancelada.");
      return;
    }

    try {
      selectedHelper = new THREE.Box3Helper(box, new THREE.Color(highlightColor));
      scene.add(selectedHelper);
    } catch (e) {
      console.error("Erro ao adicionar Helper:", e);
    }

    // 4. Foco de Câmara e Spotlight (Onde a tela azul acontecia)
    if (controls && object.position) {
      focusCameraSafe(box);
    }

    if (spotlight) {
      spotlight.updateTarget(object, interactableObjects);
    }
  }

  function deselectObject() {
    if (selectedHelper) scene.remove(selectedHelper);
    selectedHelper = null;
    currentSelectedObject = null;
    infoOverlay.classList.add('hidden');
    if (spotlight) spotlight.deactivate();
  }

  // --- FUNÇÃO DE CÂMARA COM BLOQUEIO DE ERRO ---
  function focusCameraSafe(targetBox) {
    const center = targetBox.getCenter(new THREE.Vector3());

    // VERIFICAÇÃO DE SEGURANÇA 2: O centro é um número real?
    if (isNaN(center.x) || isNaN(center.y) || isNaN(center.z)) {
      console.error("❌ ERRO CRÍTICO: Centro do objeto é NaN. Movimento de câmara cancelado para evitar tela azul.");
      return;
    }

    const startPos = camera.position.clone();
    const startTarget = controls.target.clone();

    // Calcular vetor de deslocamento
    const delta = new THREE.Vector3().subVectors(center, startTarget);
    const endPos = startPos.clone().add(delta);

    // VERIFICAÇÃO DE SEGURANÇA 3: A posição final da câmara é válida?
    if (isNaN(endPos.x) || isNaN(endPos.y) || isNaN(endPos.z)) {
      console.error("❌ ERRO CRÍTICO: Destino da câmara é NaN. Cancelado.");
      return;
    }

    animateCamera(startPos, endPos, startTarget, center);
  }

  function animateCamera(pStart, pEnd, tStart, tEnd) {
    const duration = 800;
    const startTime = performance.now();

    function loop(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      // Lerp seguro
      camera.position.lerpVectors(pStart, pEnd, ease);
      controls.target.lerpVectors(tStart, tEnd, ease);
      controls.update();

      if (progress < 1) requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  return {
    updateSpotlight: () => spotlight.update()
  };
}
