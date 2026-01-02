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
function joinUrl(a, b) {
  if (!a) return b;
  if (!b) return a;
  return a.replace(/\/+$/,'') + '/' + b.replace(/^\/+/, '');
}

export async function fetchVesselStatus(apiBase, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const primary = joinUrl(apiBase, 'vessels/status');
  const attempts = [primary];

  // If apiBase accidentally contains '/api' and the server or proxy also prefixes '/api',
  // we may end up with '/api/api/...'. Add a candidate that strips a leading '/api' from apiBase.
  if (apiBase && apiBase.startsWith('/api')) {
    const stripped = joinUrl(apiBase.replace(/^\/api/, ''), 'vessels/status');
    if (stripped !== primary) attempts.push(stripped);
  }

  // Also add fallback absolute paths
  attempts.push('/api/vessels/status');
  attempts.push('/vessels/status');

  for (const url of attempts) {
    try {
      console.debug('vesselStatus: trying URL', url);
      const response = await fetch(url, { method: 'GET', headers });
      if (response.status === 404) {
        console.debug('vesselStatus: 404 from', url);
        continue;
      }
      if (!response.ok) {
        console.warn('vesselStatus: non-ok response from', url, response.status);
        continue;
      }
      return await response.json();
    } catch (err) {
      console.warn('vesselStatus: fetch failed for', url, err);
      continue;
    }
  }

  console.warn('vesselStatus: all endpoint attempts failed — using simulated data');
  return generateSimulatedStatus();
}

export function updateVesselStatuses(vesselMeshes, statusArray) {
  if (!Array.isArray(vesselMeshes) || !Array.isArray(statusArray)) return;

  // Criamos um mapa para saber o estado de cada ID
  const byId = new Map(statusArray.map(s => [String(s.vesselId), s.status]));

  vesselMeshes.forEach(mesh => {
    // Vamos buscar o ID que guardámos no navio 3D
    const meshId = (mesh.userData.id || mesh.userData.info?.id || "").toString();
    const newStatus = byId.get(meshId);

    if (newStatus) {
      const sm = mesh.userData.statusManager;
      if (sm && typeof sm.updateStatus === 'function') {
        sm.updateStatus(newStatus);
      }
    }
  });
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
