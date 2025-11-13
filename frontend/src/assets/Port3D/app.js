import { portData } from './data.js';
import { buildProceduralLayout } from './layout.js';
import { createScene } from './scene.js';
import { applyCameraLimits, autoCenterCamera } from './camera.js';
import { addDock } from './dock.js';
import { addWarehouse } from './warehouse.js';
import { addYard } from './yard.js';
import { addWater, addAsphalt } from './ground.js';
import { setupLighting } from './lighting.js';
import { addVessel } from './vessel.js';

const container = document.getElementById('viewport');
const ctx = createScene(container);

applyCameraLimits(ctx.camera, ctx.controls);

const layout = buildProceduralLayout(portData);

// 1) Água
addWater(ctx.scene, layout.water);

// 2) Docks
layout.docks.forEach(d => addDock(ctx.scene, d));

// 3) Asfalto
addAsphalt(ctx.scene, layout.asphalt);

// 4) Yards
layout.yards.forEach(y => addYard(ctx.scene, y));

// 5) Warehouses
layout.warehouses.forEach(w => addWarehouse(ctx.scene, w));

// 6) Câmara centrada
autoCenterCamera(ctx, layout);

// 7) Render
ctx.start();

// 8) Iluminação
setupLighting(ctx.scene, layout);

// 9) Vessels
layout.vessels.forEach(v => addVessel(ctx.scene, v));
