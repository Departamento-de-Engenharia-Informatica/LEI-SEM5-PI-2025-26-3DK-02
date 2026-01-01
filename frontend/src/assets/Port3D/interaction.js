import * as THREE from 'three';
import { DynamicSpotlight } from './spotlight.js';

/**
 * Configura as interações do utilizador:
 * - US 4.2.1 & 4.2.2: Seleção de objetos e foco de câmara
 * - US 4.2.4: Status operacional visual (Cores e Tooltips)
 * - US 4.2.5: Sistema de Spotlight dinâmico
 */
export function setupInteractions(camera, scene, renderer, controls, interactableObjects, userRole) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let selectedHelper = null;
  let currentSelectedObject = null;
  const canvas = renderer.domElement;

  let mouseDownTime = 0;

  // --- US 4.2.5: Inicializar o Sistema de Spotlight ---
  const spotlight = new DynamicSpotlight(scene, camera);
  console.log('Sistema de Spotlight inicializado (US 4.2.5)');

  const infoOverlay = document.getElementById('infoOverlay');
  const overlayContent = document.getElementById('overlayContent');

  /**
   * US 4.2.4: Gera o conteúdo do Tooltip com informações públicas e técnicas
   */
  function generateOverlayContent(objectData) {
    const { info, type, statusManager } = objectData;
    const isAuthorized = ['Admin', 'PortOfficer', 'LogisticsOperator'].includes(userRole);

    const displayName = info.name || 'No Name';
    const displayDesc = info.desc || info.description || 'No Description';

    let html = `
      <p><strong>Type:</strong> ${type}</p>
      <p><strong>Name:</strong> ${displayName}</p>
      <p><strong>Description:</strong> ${displayDesc}</p>
      <hr style="border-color: #333; margin: 10px 0;">
    `;

    // Dados Restritos/Técnicos (Apenas utilizadores autorizados)
    if (isAuthorized) {
      html += `<p style="color:#f0a040; font-weight:bold; margin-bottom:8px;">Technical Information:</p>`;

      if (type === 'Vessel') {
        if (statusManager) {
          const statusInfo = statusManager.getStatusInfo();
          const colorHex = '#' + statusInfo.color.toString(16).padStart(6, '0');

          html += `
            <p style="color:#00ffff; font-weight:bold; margin-bottom:8px;">Operational Status:</p>
            <p><strong>Status:</strong> <span style="color:${colorHex};">${statusInfo.icon} ${statusInfo.label}</span></p>
            <p><strong>Description:</strong> ${statusInfo.description}</p>
            <p><strong>Progress:</strong> ${Math.round(info.statusProgress || 0)}%</p>
          `;

          if (info.lastUpdate) {
            try {
              const updateTime = new Date(info.lastUpdate).toLocaleTimeString();
              html += `<p><strong>Last Update:</strong> ${updateTime}</p>`;
            } catch (e) { console.warn('Erro formatar data:', e); }
          }
        }

        html += `
          <hr style="border-color: #444; margin: 8px 0;">
          <p><strong>Operator:</strong> ${info.operatorName || 'N/A'}</p>
          <p><strong>Vessel Type:</strong> ${info.vesselType?.name || 'N/A'}</p>
          <p><strong>Dimensions (XYZ):</strong> ${info.size ? `${info.size.x.toFixed(1)} / ${info.size.y.toFixed(1)} / ${info.size.z.toFixed(1)} m` : '?'}</p>
        `;
      }
      else if (type === 'Dock') {
        html += `
          <p><strong>Length:</strong> ${info.length} m</p>
          <p><strong>Depth Máx:</strong> ${info.depth} m</p>
          <p><strong>STS Cranes:</strong> ${info.STSCranes || 0}</p>
        `;
      }
      else if (type === 'Yard' || type === 'Warehouse') {
        html += `
          <p><strong>Code:</strong> ${info.code}</p>
          <p><strong>Location:</strong> ${info.location || 'N/A'}</p>
          <p><strong>Capacidade Máx:</strong> ${info.teu?.toLocaleString() || 0} TEU</p>
        `;
      }
      else if (type.includes('Crane')) {
        html += `
          <p><strong>Crane ID:</strong> ${info.id || 'N/A'}</p>
          <p><strong>Size:</strong> ${info.size ? `${info.size.width.toFixed(1)}m x ${info.size.height.toFixed(1)}m` : '?'}</p>
        `;
      }
    }
    return html;
  }

  function toggleOverlay() {
    if (currentSelectedObject) {
      infoOverlay.classList.toggle('hidden');
    }
  }

  function updateOverlay(object) {
    if (object && object.userData) {
      overlayContent.innerHTML = generateOverlayContent(object.userData);
    } else {
      infoOverlay.classList.add('hidden');
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'i') toggleOverlay();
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
      let target = findParentRoot(intersects[0].object);
      if (target) selectObject(target);
    } else {
      deselectObject();
    }
  }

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

    // 1. Limpeza total do helper anterior
    if (selectedHelper) {
      scene.remove(selectedHelper);
      if (selectedHelper.geometry) selectedHelper.geometry.dispose();
      if (selectedHelper.material) selectedHelper.material.dispose();
      selectedHelper = null;
    }

    // 2. Determinar cor do status (US 4.2.4)
    let highlightColor = 0xffff00;
    if (object.userData.type === 'Vessel' && object.userData.statusManager) {
      const sInfo = object.userData.statusManager.getStatusInfo();
      if (sInfo && typeof sInfo.color === 'number' && !isNaN(sInfo.color)) {
        highlightColor = sInfo.color;
      }
    }

    // 3. CÁLCULO MANUAL DA BOX (Proteção contra o desaparecimento da tela)
    const selectionBox = new THREE.Box3();
    selectionBox.setFromObject(object);

    // Verificação crítica: Se a box for inválida, não criamos o helper
    if (!isFinite(selectionBox.min.x) || isNaN(selectionBox.min.x)) {
      console.warn("⚠️ Geometria do objeto incompleta. Ignorando seleção visual para evitar erro NaN.");
      return;
    }

    // 4. USAR BOX3HELPER (Mais estável que o BoxHelper para modelos complexos)
    // O Box3Helper não recalcula a geometria interna, apenas desenha a caixa que validamos
    try {
      selectedHelper = new THREE.Box3Helper(selectionBox, new THREE.Color(highlightColor));
      scene.add(selectedHelper);
    } catch (err) {
      console.error("❌ Falha ao criar Box3Helper:", err);
      selectedHelper = null;
    }

    // 5. Manter as funcionalidades de Câmara e Spotlight (US 4.2.5)
    if (controls && object.position) {
      focusCameraHorizontal(object);
    }

    if (spotlight) {
      spotlight.updateTarget(object, interactableObjects);
    }
  }

  function deselectObject() {
    if (selectedHelper) {
      scene.remove(selectedHelper);
      selectedHelper = null;
    }
    currentSelectedObject = null;
    infoOverlay.classList.add('hidden');
    if (spotlight) spotlight.deactivate();
  }

  function focusCameraHorizontal(object) {
    // 1. Calcular a caixa
    const box = new THREE.Box3().setFromObject(object);

    // 2. VALIDAÇÃO DE SEGURANÇA (O passo que faltava)
    // Se a caixa for infinita ou vazia, não mexemos na câmara
    if (box.isEmpty() || !Number.isFinite(box.min.x) || !Number.isFinite(box.max.x)) {
      console.warn("⚠️ focusCameraHorizontal abortado: Geometria inválida/Infinita detectada.");
      return;
    }

    const center = box.getCenter(new THREE.Vector3());

    // 3. Validação dupla do Centro
    if (isNaN(center.x) || isNaN(center.y) || isNaN(center.z)) {
      console.warn("⚠️ focusCameraHorizontal abortado: Centro NaN.");
      return;
    }

    const startPos = camera.position.clone();
    const startTarget = controls.target.clone();

    // Calcular novo target mantendo a distância relativa
    const delta = new THREE.Vector3().subVectors(center, startTarget);
    const endPos = startPos.clone().add(delta);

    animateCamera(startPos, endPos, startTarget, center);
  }

  function animateCamera(pStart, pEnd, tStart, tEnd) {
    const duration = 800;
    const startTime = performance.now();

    function loop(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // Cubic Out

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
