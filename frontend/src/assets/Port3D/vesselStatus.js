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

    const response = await fetch(`${apiBase}/api/vessels/status`, {
      method: 'GET',
      headers: headers
    });

    if (response.status === 404) return generateSimulatedStatus();

    if (!response.ok) throw new Error(`Erro: ${response.status}`);

    // Espera um array de { vesselId, status }
    return await response.json();
  } catch (error) {
    console.warn('⚠️ API de status offline. A usar dados simulados.', error);
    return generateSimulatedStatus();
  }
}

/**
 * Atualiza o status de um vessel (apenas o campo status)
 * dto deve ser { status: "..." }
 */
export async function updateVesselStatus(apiBase, token, vesselId, dto) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${apiBase}/api/vessels/${vesselId}/status`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(dto)
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Falha ao actualizar status (${res.status}) ${text}`);
  }

  return res;
}

// Fallback de segurança
function generateSimulatedStatus() {
  const statuses = ['Waiting', 'Loading', 'Unloading', 'Ready'];
  return Array.from({ length: 10 }, (_, i) => ({
    vesselId: String(i + 1),
    status: statuses[Math.floor(Math.random() * statuses.length)]
  }));
}

// NEW: Atualiza múltiplos vessels na cena usando os dados devolvidos pelo backend
export function updateVesselStatuses(vesselMeshes, statusArray) {
  if (!Array.isArray(vesselMeshes) || !Array.isArray(statusArray)) return;

  // Indexar por vesselId para atualização eficiente
  const byId = new Map(statusArray.map(s => [String(s.vesselId), s.status || s.state || s.statusName]));

  vesselMeshes.forEach(mesh => {
    // Tentamos obter id do mesh (padrões comuns: mesh.userData.id, mesh.name ou mesh.userData.info?.id)
    const meshId = (mesh?.userData?.id ?? mesh?.name ?? mesh?.userData?.info?.id ?? '').toString();
    const newStatus = byId.get(meshId);

    // Se não houver match por id, tentar match por nome
    const altName = mesh?.userData?.info?.name ?? mesh?.name;
    const altStatus = byId.get(altName?.toString());

    const finalStatus = newStatus ?? altStatus;
    if (!finalStatus) return;

    // Se existir um gestor de status ligado ao mesh, atualiza-o
    const sm = mesh?.userData?.statusManager;
    if (sm && typeof sm.updateStatus === 'function') {
      sm.updateStatus(finalStatus);
    } else {
      // Como fallback, guarda o status em userData
      mesh.userData.status = finalStatus;
    }
  });
}
