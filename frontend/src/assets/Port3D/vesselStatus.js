import * as THREE from 'three';

// Aqui definimos o "Dicionário" de estados
export const VESSEL_STATUS = {
  WAITING: { color: 0x3b82f6, label: 'Em Espera', icon: '⏳', desc: 'A aguardar cais.' },
  LOADING: { color: 0xfbbf24, label: 'Carregando', icon: '📦', desc: 'Operações de carga em curso.' },
  UNLOADING: { color: 0xf97316, label: 'Descarregando', icon: '📤', desc: 'Operações de descarga em curso.' },
  READY: { color: 0x10b981, label: 'Pronto', icon: '✅', desc: 'Pronto para partir.' }
};

export class VesselStatusManager {
  constructor(vesselMesh, initialStatus = 'WAITING') {
    this.vesselMesh = vesselMesh;
    this.currentStatus = initialStatus;
  }

  // Função para mudar o estado (ex: de Espera para Carregando)
  updateStatus(newStatus) {
    if (VESSEL_STATUS[newStatus]) {
      this.currentStatus = newStatus;
    }
  }

  // Devolve a informação pronta para o menu e para a cor
  getStatusInfo() {
    return VESSEL_STATUS[this.currentStatus] || VESSEL_STATUS.WAITING;
  }
}

// Simulação: Como ainda não temos o backend pronto, vamos inventar dados
export function getSimulatedStatus(vesselId) {
  const statuses = ['WAITING', 'LOADING', 'UNLOADING', 'READY'];
  // Escolhe um estado baseado no ID para não serem todos iguais
  const index = vesselId % statuses.length;
  return {
    status: statuses[index],
    progress: Math.floor(Math.random() * 100)
  };
}
