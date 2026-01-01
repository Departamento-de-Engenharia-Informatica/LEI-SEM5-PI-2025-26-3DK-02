import * as THREE from 'three';

export const VESSEL_STATUS = {
  Waiting: { color: 0x3b82f6, label: 'Em Espera', icon: '⏳', desc: 'A aguardar cais.' },
  Loading: { color: 0xfbbf24, label: 'Carregando', icon: '📦', desc: 'Operações de carga em curso.' },
  Unloading: { color: 0xf97316, label: 'Descarregando', icon: '📤', desc: 'Operações de descarga em curso.' },
  Ready: { color: 0x10b981, label: 'Pronto', icon: '✅', desc: 'Pronto para partir.' }
};

export class VesselStatusManager {
  constructor(vesselMesh, initialStatus = 'Waiting') {
    this.vesselMesh = vesselMesh;
    this.currentStatus = initialStatus;
  }

  updateStatus(newStatus) {
    if (VESSEL_STATUS[newStatus]) {
      this.currentStatus = newStatus;
    }
  }

  getStatusInfo() {
    return VESSEL_STATUS[this.currentStatus] || VESSEL_STATUS.Waiting;
  }
}

/**
 * US 4.2.4: Esta é a função que vai buscar os dados ao Backend
 */
export async function fetchVesselStatus(apiBase, token) {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    // Faz o pedido real ao servidor
    const response = await fetch(`${apiBase}/vessels/status`, {
      method: 'GET',
      headers: headers
    });

    // Se o backend der erro 404 (não encontrado), usamos a simulação para o Porto não ficar parado
    if (response.status === 404) return generateSimulatedStatus();

    if (!response.ok) throw new Error(`Erro: ${response.status}`);

    return await response.json();
  } catch (error) {
    console.warn('⚠️ API de status offline. A usar dados simulados.');
    return generateSimulatedStatus();
  }
}

/**
 * Esta função pega na lista que veio do backend e entrega a cada navio
 */
export function updateVesselStatuses(vesselMeshes, statusData) {
  vesselMeshes.forEach(mesh => {
    const vesselId = mesh.userData.info?.id;
    if (!vesselId) return;

    // Procura o status que corresponde ao ID deste navio
    const data = statusData.find(s => String(s.vesselId || s.id) === String(vesselId));

    if (data && mesh.userData.statusManager) {
      mesh.userData.statusManager.updateStatus(data.status);

      // Atualizamos também o progresso para o menu "I"
      mesh.userData.info.statusProgress = data.progress;
    }
  });
}

// Fallback de segurança
function generateSimulatedStatus() {
  const statuses = ['Waiting', 'Loading', 'Unloading', 'Ready'];
  return Array.from({ length: 10 }, (_, i) => ({
    vesselId: i + 1,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    progress: Math.floor(Math.random() * 100)
  }));
}
