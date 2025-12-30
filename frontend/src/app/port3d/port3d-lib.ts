import * as THREE from 'three';
// Import the example controls using explicit .js path so bundlers resolve it correctly
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface VesselDTO { id: string; name?: string; vesselType?: any; operatorName?: string; size?: { x:number,y:number,z:number }; assignedDockId?: string|null }
interface DockDTO { id: string; name?: string; length?: number; depth?: number; stsCranes?: number }
interface StorageDTO { id:string }

async function fetchPortData() {
  try {
    const API_BASE = '/api/port3d';
    const token = localStorage.getItem('token') || localStorage.getItem('id_token');
    const headers: any = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const fetchSafe = async (url: string) => {
      try {
        const r = await fetch(url, { method: 'GET', headers });
        if (!r.ok) return [];
        const j = await r.json();
        return Array.isArray(j) ? j : (j ? [j] : []);
      } catch (e) {
        console.warn('fetch error', url, e);
        return [];
      }
    };

    const [vessels, docks, storage] = await Promise.all([
      fetchSafe(`${API_BASE}/vessels/approved`),
      fetchSafe(`${API_BASE}/docks`),
      fetchSafe(`${API_BASE}/storageareas`)
    ]);

    // minimal mapping
    const v = (vessels as any[]).map((it:any)=>({ id: it.id, name: it.vesselName||it.name, vesselType: it.vesselType, operatorName: it.operatorName, size: it.size || undefined, assignedDockId: it.assignedDockId||it.dockId||null } as VesselDTO));
    const d = (docks as any[]).map((it:any)=>({ id: it.id, name: it.name, length: it.lengthMeters||it.length||100, depth: it.maxDraft||it.depth||15, stsCranes: it.stsCranes||0 } as DockDTO));
    const s = (storage as any[]).map((it:any)=>({ id: it.id } as StorageDTO));
    return { vessels: v, docks: d, storageAreas: s };
  } catch (e) {
    console.error('load port data error', e);
    return { vessels: [], docks: [], storageAreas: [] };
  }
}

export async function startPort3D(container: HTMLElement) : Promise<() => void> {
  if (!container) throw new Error('container element required');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1520);

  const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 5000);
  camera.position.set(100,80,120);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  window.addEventListener('resize', onResize);
  function onResize(){
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }

  // Basic lights
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
  hemi.position.set(0,200,0);
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xffffff, 0.8);
  dir.position.set(100,200,100);
  dir.castShadow = true;
  scene.add(dir);

  // ground (asphalt)
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x2b2f36 });
  const asphaltGeo = new THREE.PlaneGeometry(2000,2000);
  const asphalt = new THREE.Mesh(asphaltGeo, asphaltMat);
  asphalt.rotation.x = -Math.PI/2;
  asphalt.receiveShadow = true;
  scene.add(asphalt);

  // simple water plane
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x114d79, transparent:true, opacity:0.8 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2000,2000), waterMat);
  water.rotation.x = -Math.PI/2;
  water.position.z = -400;
  scene.add(water);

  // overlay elements
  const infoOverlay = document.getElementById('infoOverlay');
  const overlayContent = document.getElementById('overlayContent');

  const portData = await fetchPortData();

  // create docks
  const interactables: THREE.Object3D[] = [];
  portData.docks.forEach((d, i)=>{
    const dockLen = (d && typeof d.length === 'number') ? d.length : 100;
    const w = dockLen;
    const h = 3;
    const z = -i * (h + 20);
    const geo = new THREE.BoxGeometry(w, h*2, 20);
    const mat = new THREE.MeshStandardMaterial({ color: 0x58a6a6 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(i * (w+10) + w/2, h/2, z);
    mesh.userData = { type: 'Dock', info: d };
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    interactables.push(mesh);
  });

  // create vessels
  portData.vessels.forEach((v, idx)=>{
    const size = v.size && v.size.x ? v.size : { x: 20, y:5, z:40 };
    const geo = new THREE.BoxGeometry(size.x, Math.max(1,size.y), size.z);
    const mat = new THREE.MeshStandardMaterial({ color: 0x118ab2 });
    const mesh = new THREE.Mesh(geo, mat);
    // position next to a dock if exists
    const dock = portData.docks[idx % Math.max(1,portData.docks.length)];
    const dockLen = dock && typeof dock.length === 'number' ? dock.length : 50;
    const dockX = dock ? (idx % portData.docks.length) * (dockLen + 10) + (dockLen/2) : idx*50;
    mesh.position.set(dockX, size.y*0.5, -10 - (idx * (size.z + 10)) );
    mesh.userData = { type: 'Vessel', info: v };
    mesh.castShadow = true;
    scene.add(mesh);
    interactables.push(mesh);
  });

  // Raycaster interactions
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let selectedHelper: THREE.BoxHelper|null = null;
  const canvas = renderer.domElement;

  canvas.addEventListener('click', (ev)=>{
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((ev.clientX - rect.left)/rect.width)*2 -1;
    mouse.y = -((ev.clientY - rect.top)/rect.height)*2 +1;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(interactables, true);
    if (intersects.length>0){
      const target = findParent(intersects[0].object, interactables);
      if (target){
        if (selectedHelper) scene.remove(selectedHelper);
        selectedHelper = new THREE.BoxHelper(target, 0xffff00);
        scene.add(selectedHelper);
        // show overlay
        if (infoOverlay && overlayContent){
          overlayContent.innerHTML = `<p><strong>Type:</strong> ${target.userData.type}</p><p><strong>Name:</strong> ${target.userData.info?.name||target.userData.info?.code||'N/A'}</p>`;
          infoOverlay.classList.remove('hidden');
        }
      }
    } else {
      if (selectedHelper) { scene.remove(selectedHelper); selectedHelper = null; }
      if (infoOverlay) infoOverlay.classList.add('hidden');
    }
  });

  function findParent(obj: THREE.Object3D, list: THREE.Object3D[]) {
    let cur: any = obj;
    while (cur){ if (list.includes(cur)) return cur; cur = (cur.parent as any); }
    return null;
  }

  // animate
  let running = true;
  function animate(){
    if (!running) return;
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  // expose a dispose function
  function dispose(){
    running = false;
    try { window.removeEventListener('resize', onResize); } catch {}
    try { canvas.remove(); } catch {}
    // dispose three objects
    scene.traverse((o)=>{
      // dispose geometries/materials
      const m: any = (o as any).material;
      if (m) { if (Array.isArray(m)) m.forEach((x:any)=> x.dispose && x.dispose()); else m.dispose && m.dispose(); }
      const g: any = (o as any).geometry; if (g) g.dispose && g.dispose();
    });
    try { if (renderer) renderer.dispose(); } catch {}
  }

  return dispose;
}
