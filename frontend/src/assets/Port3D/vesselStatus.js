// vesselStatus.js
import * as THREE from 'three';

/**
 * US 4.2.4: Sistema de Status Operacional de Navios
 * Gere a visualização e atualização de status dos navios
 */

// Definição dos status possíveis e suas cores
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

    this.createStatusIndicator();
    this.updateStatus(initialStatus);
  }

  /**
   * Cria o indicador visual de status (esfera flutuante acima do navio)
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

    // Posicionar acima do navio
    const box = new THREE.Box3().setFromObject(this.vesselMesh);
    const height = box.max.y - box.min.y;

    this.statusIndicator.position.set(0, height + 3, 0);
    this.statusIndicator.castShadow = true;

    this.vesselMesh.add(this.statusIndicator);
  }

  /**
   * Atualiza o status visual do navio
   * @param {string} newStatus - Novo status (chave de VESSEL_STATUS)
   */
  updateStatus(newStatus) {
    if (!VESSEL_STATUS[newStatus]) {
      console.warn(`Status desconhecido: ${newStatus}`);
      return;
    }

    const statusInfo = VESSEL_STATUS[newStatus];
    this.currentStatus = newStatus;

    // Atualizar cor do indicador
    this.statusIndicator.material.color.setHex(statusInfo.color);
    this.statusIndicator.material.emissive.setHex(statusInfo.emissive);

    // Aplicar cor também ao casco do navio (efeito sutil)
    this.vesselMesh.traverse((child) => {
      if (child.isMesh && child !== this.statusIndicator) {
        // Criar ou atualizar emissive para dar "brilho" ao navio
        if (!child.userData.originalEmissive) {
          child.userData.originalEmissive = child.material.emissive
            ? child.material.emissive.clone()
            : new THREE.Color(0x000000);
        }

        if (child.material.emissive) {
          child.material.emissive.setHex(statusInfo.emissive);
          child.material.emissiveIntensity = 0.15;
        }
      }
    });

    console.log(`Navio ${this.vesselMesh.userData.info?.name} - Status: ${statusInfo.label}`);
  }

  /**
   * Animação do indicador de status (chamado no render loop)
   * @param {number} deltaTime - Tempo desde último frame
   */
  animate(deltaTime) {
    if (!this.statusIndicator) return;

    this.animationTime += deltaTime;

    // Animação de flutuação
    const floatOffset = Math.sin(this.animationTime * 2) * 0.3;
    const box = new THREE.Box3().setFromObject(this.vesselMesh);
    const height = box.max.y - box.min.y;
    this.statusIndicator.position.y = height + 3 + floatOffset;

    // Animação de pulsação baseada no status
    const statusInfo = VESSEL_STATUS[this.currentStatus];

    if (this.currentStatus === 'LOADING' || this.currentStatus === 'UNLOADING') {
      // Pulsação rápida para operações ativas
      const scale = 1 + Math.sin(this.animationTime * 4) * 0.15;
      this.statusIndicator.scale.setScalar(scale);
      this.statusIndicator.material.emissiveIntensity = 0.5 + Math.sin(this.animationTime * 4) * 0.3;
    } else if (this.currentStatus === 'MAINTENANCE') {
      // Pulsação de alerta para manutenção
      const scale = 1 + Math.sin(this.animationTime * 3) * 0.2;
      this.statusIndicator.scale.setScalar(scale);
      this.statusIndicator.material.emissiveIntensity = 0.6 + Math.sin(this.animationTime * 3) * 0.4;
    } else {
      // Pulsação suave para outros status
      const scale = 1 + Math.sin(this.animationTime * 2) * 0.1;
      this.statusIndicator.scale.setScalar(scale);
      this.statusIndicator.material.emissiveIntensity = 0.5;
    }

    // Rotação constante
    this.statusIndicator.rotation.y += deltaTime * 0.5;
  }

  /**
   * Obtém informações do status atual
   * @returns {Object} Informações do status
   */
  getStatusInfo() {
    return {
      status: this.currentStatus,
      ...VESSEL_STATUS[this.currentStatus]
    };
  }

  /**
   * Remove o indicador de status
   */
  dispose() {
    if (this.statusIndicator) {
      this.vesselMesh.remove(this.statusIndicator);
      this.statusIndicator.geometry.dispose();
      this.statusIndicator.material.dispose();
    }
  }
}

export async function fetchVesselStatus(apiBase, token) {
  try {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${apiBase}/vessels/status`, {
      method: 'GET',
      headers: headers
    });

    // Se o endpoint não existir (404), usar fallback silenciosamente
    if (response.status === 404) {
      console.log('ℹ️ Endpoint /vessels/status não disponível. Usando dados simulados.');
      return generateSimulatedStatus();
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Status dos navios obtido do backend');
    return Array.isArray(data) ? data : [];

  } catch (error) {
    // Se for erro de rede ou outro erro
    if (error.message.includes('404')) {
      console.log('ℹ️ Endpoint não encontrado. Usando dados simulados.');
    } else {
      console.log('⚠️ Erro ao buscar status (usando simulação):', error.message);
    }

    // Fallback: retornar status simulados
    return generateSimulatedStatus();
  }
}

/**
 * Gera status simulados para desenvolvimento/fallback
 * @returns {Array} Lista de status simulados
 */
function generateSimulatedStatus() {
  const statuses = Object.keys(VESSEL_STATUS);
  const simulatedData = [];

  // Simular 6 navios com status aleatórios
  for (let i = 1; i <= 6; i++) {
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    simulatedData.push({
      vesselId: i,
      status: randomStatus,
      progress: Math.random() * 100,
      timestamp: new Date().toISOString()
    });
  }

  return simulatedData;
}

/**
 * Atualiza os status de todos os navios na cena
 * @param {Array} vessels - Array de meshes de navios com statusManager
 * @param {Array} statusData - Dados de status do backend
 */
export function updateVesselStatuses(vessels, statusData) {
  vessels.forEach(vesselMesh => {
    const vesselId = vesselMesh.userData.info?.id;
    if (!vesselId) return;

    // Encontrar status correspondente (aceita vesselId, id ou vessel_id e números/strings)
    const statusInfo = statusData.find(s => String(s.vesselId || s.id || s.vessel_id) === String(vesselId));

    if (statusInfo && vesselMesh.userData.statusManager) {
      vesselMesh.userData.statusManager.updateStatus(statusInfo.status);

      // Atualizar informações adicionais no userData
      vesselMesh.userData.info.operationalStatus = statusInfo.status;
      vesselMesh.userData.info.statusProgress = statusInfo.progress;
      vesselMesh.userData.info.lastUpdate = statusInfo.timestamp;
    }
  });

  console.log(`Status atualizado para ${vessels.length} navios`);
}
