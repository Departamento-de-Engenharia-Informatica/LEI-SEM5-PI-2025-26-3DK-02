// vesselStatus.js
import * as THREE from 'three';

export const VESSEL_STATUS = {
  WAITING: {
    color: 0x3b82f6,      // Azul
    label: 'Waiting',
    icon: '⏳',
    emissive: 0x1e40af,
    description: 'Vessel waiting for berth assignment'
  },
  LOADING: {
    color: 0xfbbf24,      // Amarelo
    label: 'Loading',
    icon: '📦',
    emissive: 0xd97706,
    description: 'Vessel loading cargo'
  },
  UNLOADING: {
    color: 0xf97316,      // Laranja
    label: 'Unloading',
    icon: '📤',
    emissive: 0xc2410c,
    description: 'Vessel unloading cargo'
  },
  READY: {
    color: 0x10b981,      // Verde
    label: 'Ready to Depart',
    icon: '✓',
    emissive: 0x059669,
    description: 'Vessel ready to depart'
  },
  MAINTENANCE: {
    color: 0xef4444,      // Vermelho
    label: 'Maintenance',
    icon: '🔧',
    emissive: 0xb91c1c,
    description: 'Vessel under maintenance'
  },
  BERTHING: {
    color: 0x8b5cf6,      // Roxo
    label: 'Berthing',
    icon: '⚓',
    emissive: 0x6d28d9,
    description: 'Vessel approaching berth'
  }
};

/**
 * Classe para gerenciar o status visual de um navio
 */
export class VesselStatusManager {
  constructor(vesselMesh, initialStatus = 'WAITING') {
    this.vesselMesh = vesselMesh;
    this.currentStatus = initialStatus;
    this.statusIndicator = null;
    this.animationTime = 0;
    this.baseHeight = 10; // Altura padrão de segurança caso a geometria falhe

    this.createStatusIndicator();
    this.updateStatus(initialStatus);
  }

  /**
   * Calcula a altura segura do navio para posicionar o indicador
   */
  getVesselHeight() {
    const box = new THREE.Box3().setFromObject(this.vesselMesh);
    const height = box.max.y - box.min.y;
    // Se o cálculo resultar em NaN ou 0 (modelo ainda carregando), usa a base padrão
    return (isNaN(height) || height <= 0) ? this.baseHeight : height;
  }

  /**
   * Cria o indicador visual de status
   */
  createStatusIndicator() {
    const geometry = new THREE.SphereGeometry(1.5, 16, 16);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.5,
      metalness: 0.3,
      roughness: 0.4,
      transparent: true,
      opacity: 0.9
    });

    this.statusIndicator = new THREE.Mesh(geometry, material);

    // Posicionamento inicial seguro
    const height = this.getVesselHeight();
    this.statusIndicator.position.set(0, height + 5, 0);
    this.statusIndicator.castShadow = true;

    this.vesselMesh.add(this.statusIndicator);
  }

  /**
   * Atualiza o status visual
   */
  updateStatus(newStatus) {
    const statusKey = VESSEL_STATUS[newStatus] ? newStatus : 'WAITING';
    const statusInfo = VESSEL_STATUS[statusKey];
    this.currentStatus = statusKey;

    if (this.statusIndicator) {
      this.statusIndicator.material.color.setHex(statusInfo.color);
      this.statusIndicator.material.emissive.setHex(statusInfo.emissive);
    }

    // Aplicar brilho emissivo ao navio
    this.vesselMesh.traverse((child) => {
      if (child.isMesh && child !== this.statusIndicator) {
        if (!child.material) return;

        // Garantir que o material suporte emissão
        if (child.material.emissive) {
          child.material.emissive.setHex(statusInfo.emissive);
          child.material.emissiveIntensity = 0.15;
        }
      }
    });
  }

  /**
   * Animação do indicador (Chamado no Render Loop em app.js)
   */
  animate(deltaTime) {
    // Proteção: se deltaTime não for número ou se o indicador não existir
    if (!this.statusIndicator || typeof deltaTime !== 'number' || isNaN(deltaTime)) return;

    this.animationTime += deltaTime;

    // 1. Obter altura segura (já tens a proteção no getVesselHeight, excelente!)
    const currentHeight = this.getVesselHeight();

    // 2. Flutuação
    const floatOffset = Math.sin(this.animationTime * 2) * 0.5;

    // Se currentHeight for válido, atualiza. Senão, mantém.
    if (Number.isFinite(currentHeight)) {
      this.statusIndicator.position.y = currentHeight + 5 + floatOffset;
    }

    // 3. Pulsação e Rotação
    let pulseFactor = 2;
    if (this.currentStatus === 'LOADING' || this.currentStatus === 'UNLOADING') {
      pulseFactor = 4;
    } else if (this.currentStatus === 'MAINTENANCE') {
      pulseFactor = 3;
    }

    const scale = 1 + Math.sin(this.animationTime * pulseFactor) * 0.15;

    // Proteção de escala para evitar NaN
    if (Number.isFinite(scale)) {
      this.statusIndicator.scale.setScalar(scale);
    }

    this.statusIndicator.rotation.y += deltaTime * 0.8;
  }

  getStatusInfo() {
    // Garante que retorna sempre um objeto válido com cor numérica
    const info = VESSEL_STATUS[this.currentStatus] || VESSEL_STATUS.WAITING;
    return {
      ...info,
      status: this.currentStatus,
      color: Number(info.color) // Força conversão para número
    };
  }

  dispose() {
    if (this.statusIndicator) {
      this.vesselMesh.remove(this.statusIndicator);
      if (this.statusIndicator.geometry) this.statusIndicator.geometry.dispose();
      if (this.statusIndicator.material) this.statusIndicator.material.dispose();
    }
  }
}

/**
 * Fetch e Polling
 */
export async function fetchVesselStatus(apiBase, token) {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${apiBase}/vessels/status`, { method: 'GET', headers });

    // Se der 404, entramos no modo de simulação sem "crashar" o resto
    if (response.status === 404) {
      return generateSimulatedStatus();
    }

    if (!response.ok) throw new Error(`HTTP error ${response.status}`);
    return await response.json();
  } catch (error) {
    // Se o servidor estiver desligado (ERR_CONNECTION_REFUSED)
    return generateSimulatedStatus();
  }
}

function generateSimulatedStatus() {
  const statuses = Object.keys(VESSEL_STATUS);
  return Array.from({ length: 10 }, (_, i) => ({
    vesselId: i + 1,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    progress: Math.random() * 100,
    timestamp: new Date().toISOString()
  }));
}

export function updateVesselStatuses(vessels, statusData) {
  if (!Array.isArray(vessels) || !Array.isArray(statusData)) return;

  vessels.forEach(vesselMesh => {
    const vesselId = vesselMesh.userData.info?.id;
    if (!vesselId) return;

    const data = statusData.find(s => String(s.vesselId || s.id) === String(vesselId));

    if (data && vesselMesh.userData.statusManager) {
      vesselMesh.userData.statusManager.updateStatus(data.status);

      // Atualiza metadados para o Tooltip do interaction.js
      vesselMesh.userData.info.status = data.status;
      vesselMesh.userData.info.statusProgress = data.progress;
      vesselMesh.userData.info.lastUpdate = data.timestamp;
    }
  });
}
