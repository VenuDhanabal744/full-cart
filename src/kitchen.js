import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TOOLS } from './data.js';

const VIEW = { w: 8.9, h: 5.6, y: -0.3 }; // what the camera has to cover, in world units
const WHITE = '#fafafa', SHELL = '#e9eaec', GREY = '#a3a5a9', STEEL = '#c9cbce', DARK = '#1d2124';
const TOP = 1.05, DEEP = 1.25, LEFT = 5.8, RIGHT = 5.8; // counter height, depth and the length of each arm

// A white corner kitchen seen from above. Tools you pick get a glow and a name.
export function createKitchen(stage, { has, onToggle }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = stage.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  scene.add(new THREE.HemisphereLight('#ffffff', '#d3d5da', 1.15));
  const sun = new THREE.DirectionalLight('#ffffff', 1.45);
  sun.position.set(3, 12, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 30 });
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 6;
  sun.shadow.intensity = 0.35;
  scene.add(sun);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  camera.position.set(14, 12.4, 14);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  // --- building blocks; y is always the bottom of the shape
  let parent = scene;
  const add = (geo, color, x, y, z, { rx = 0, ry = 0, rz = 0, ...mat } = {}) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...mat }));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w, h, d, color, x, y, z, r = 0.03, o) => add(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), color, x, y + h / 2, z, o);
  const cyl = (rt, rb, h, color, x, y, z, o) => add(new THREE.CylinderGeometry(rt, rb, h, 48), color, x, y + h / 2, z, o);
  const dome = (r, squash, color, x, y, z, o) => { const m = add(new THREE.SphereGeometry(r, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), color, x, y, z, o); m.scale.y = squash; return m; };
  const dial = (r, color, x, y, z) => add(new THREE.CylinderGeometry(r, r, 0.04, 24), color, x, y, z, { rx: Math.PI / 2 });

  // --- the room: two walls, an L of cabinets and a shelf
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.5 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  for (const [w, x, z, ry] of [[RIGHT, RIGHT / 2, 0, 0], [LEFT, 0, LEFT / 2, Math.PI / 2]]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.5), new THREE.MeshBasicMaterial({ color: ry ? '#e9e9ed' : '#f6f6f8' }));
    wall.position.set(x, 1.25, z);
    wall.rotation.y = ry;
    scene.add(wall);
  }
  const CAB = '#d9dbdf', SEAM = '#8d9096';
  box(DEEP - 0.12, 0.14, LEFT - 0.04, '#b9bbc0', (DEEP - 0.12) / 2, 0, LEFT / 2, 0.01);
  box(RIGHT - 0.04, 0.14, DEEP - 0.12, '#b9bbc0', RIGHT / 2, 0, (DEEP - 0.12) / 2, 0.01);
  box(DEEP - 0.04, 0.84, LEFT - 0.02, SEAM, (DEEP - 0.04) / 2, 0.14, LEFT / 2, 0.01);
  box(RIGHT - 0.02, 0.84, DEEP - 0.04, SEAM, RIGHT / 2, 0.14, (DEEP - 0.04) / 2, 0.01);
  box(DEEP, 0.98, 0.04, CAB, DEEP / 2, 0, LEFT, 0.01);
  box(0.04, 0.98, DEEP, CAB, RIGHT, 0, DEEP / 2, 0.01);
  for (let i = 0; i < 2; i++) box(0.05, 0.82, 1.46, CAB, DEEP - 0.02, 0.15, 2.03 + i * 1.49, 0.01);
  for (let i = 0; i < 3; i++) box(1.48, 0.82, 0.05, CAB, 2.05 + i * 1.51, 0.15, DEEP - 0.02, 0.01);
  box(DEEP + 0.03, 0.07, LEFT + 0.04, WHITE, (DEEP + 0.03) / 2, 0.98, LEFT / 2, 0.02);
  box(RIGHT + 0.04, 0.07, DEEP + 0.03, WHITE, RIGHT / 2, 0.98, (DEEP + 0.03) / 2, 0.02);
  box(2.5, 0.07, 0.55, WHITE, 4.2, 2.18, 0.28, 0.02);

  // --- the glow behind a picked tool, softest at the edges
  const g2 = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }).getContext('2d');
  const fade = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, a] of [[0, 1], [0.45, 0.95], [0.62, 0.6], [0.8, 0.2], [1, 0]]) fade.addColorStop(at, `rgba(196,214,24,${a})`);
  g2.fillStyle = fade;
  g2.fillRect(0, 0, 128, 128);
  const glowMap = new THREE.CanvasTexture(g2.canvas);
  glowMap.colorSpace = THREE.SRGBColorSpace;

  const items = {};
  const tags = stage.querySelector('.tags');
  // Items are built facing +z; turn faces them away from the left wall instead.
  const item = (id, x, y, z, turn, build, spread = 1.75) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = turn;
    scene.add(g);
    parent = g;
    build();
    parent = scene;
    const meshes = [];
    // Drawn after the glow, which itself is drawn over the room.
    g.traverse((m) => { if (m.isMesh) { m.userData.item = id; m.renderOrder = 2; m.material.transparent = true; meshes.push(m); } });
    // Its outline on screen, for the glow, the name and near-miss taps.
    g.updateWorldMatrix(true, true);
    const b = new THREE.Box3().makeEmpty(), v = new THREE.Vector3();
    for (const m of meshes) {
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i += 3) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(camera.matrixWorldInverse));
    }
    const size = b.getSize(new THREE.Vector3()), mid = b.getCenter(new THREE.Vector3());
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
    glow.position.copy(mid).applyMatrix4(camera.matrixWorld);
    glow.scale.set(Math.max(size.x, 0.9) * spread, Math.max(size.y, 0.9) * spread, 1);
    glow.renderOrder = 1;
    scene.add(glow);
    const tag = tags.appendChild(Object.assign(document.createElement('span'), { textContent: TOOLS.find((t) => t.id === id).name }));
    items[id] = { g, meshes, glow, tag, mid, size, on: false, t: 0, kick: 0 };
  };
  const SIDE = Math.PI / 2;

  item('oven', DEEP, 0.1, 5, SIDE, () => {
    box(1.46, 0.88, 0.1, GREY, 0, 0, 0, 0.01);
    box(1.46, 0.26, 0.04, DARK, 0, 0.62, 0.05, 0.01);
    box(1.14, 0.42, 0.03, DARK, 0, 0.07, 0.05, 0.01, { roughness: 0.15 });
    box(1.24, 0.05, 0.05, WHITE, 0, 0.53, 0.14, 0.02);
    for (const x of [-0.56, 0.56]) box(0.05, 0.05, 0.1, WHITE, x, 0.53, 0.09, 0.01);
    box(0.3, 0.13, 0.03, WHITE, 0, 0.69, 0.07, 0.01);
    for (const x of [-0.45, 0.45]) dial(0.07, WHITE, x, 0.755, 0.09);
  });
  item('stove', DEEP / 2 + 0.02, TOP, 5.03, SIDE, () => {
    box(1.5, 0.04, 1.2, GREY, 0, 0, 0, 0.01, { roughness: 0.3 });
    for (const x of [-0.36, 0.36]) for (const z of [-0.28, 0.22]) cyl(0.22, 0.22, 0.012, WHITE, x, 0.04, z);
    for (let i = 0; i < 5; i++) cyl(0.022, 0.022, 0.012, DARK, -0.2 + i * 0.1, 0.04, 0.51);
  }, 1.5);
  item('airfryer', 0.62, TOP, 3.65, SIDE, () => {
    cyl(0.3, 0.38, 0.62, SHELL, 0, 0.03, 0, { roughness: 0.3 });
    cyl(0.34, 0.34, 0.03, DARK, 0, 0, 0);
    dome(0.3, 0.3, WHITE, 0, 0.65, 0, { roughness: 0.3 });
    box(0.44, 0.3, 0.1, WHITE, 0, 0.07, 0.31, 0.04);
    box(0.08, 0.24, 0.16, DARK, 0, 0.08, 0.43, 0.03);
    box(0.22, 0.2, 0.05, DARK, 0, 0.42, 0.31, 0.05, { rx: -0.13 });
    box(0.12, 0.05, 0.02, WHITE, 0, 0.53, 0.33, 0.01, { rx: -0.13 });
  });
  item('blender', 0.6, TOP, 2.6, SIDE, () => {
    cyl(0.18, 0.24, 0.26, SHELL, 0, 0, 0);
    dial(0.06, DARK, 0, 0.13, 0.22);
    cyl(0.23, 0.16, 0.5, '#e3e8ea', 0, 0.26, 0, { roughness: 0.1, opacity: 0.6 });
    for (const y of [0.4, 0.5, 0.6]) box(0.09, 0.015, 0.02, GREY, 0, y, 0.21, 0.005);
    cyl(0.24, 0.24, 0.07, DARK, 0, 0.76, 0);
    cyl(0.08, 0.09, 0.05, WHITE, 0, 0.83, 0);
    add(new THREE.TorusGeometry(0.15, 0.03, 12, 32), SHELL, 0.27, 0.53, 0);
  });
  item('toaster', 0.6, TOP, 1.6, SIDE, () => {
    box(0.72, 0.46, 0.42, SHELL, 0, 0.03, 0, 0.1, { roughness: 0.3 });
    box(0.66, 0.05, 0.38, DARK, 0, 0, 0, 0.02);
    for (const z of [-0.09, 0.09]) box(0.5, 0.01, 0.08, DARK, 0, 0.485, z, 0.004);
    box(0.06, 0.05, 0.12, DARK, 0.38, 0.32, 0, 0.02);
    dial(0.05, DARK, 0.22, 0.2, 0.22);
  });
  item('sheet', 0.42, TOP, 0.42, Math.PI / 4, () => {
    const lean = { rx: -0.2, metalness: 0.2, roughness: 0.4 };
    box(1.15, 0.8, 0.06, STEEL, 0, 0, 0, 0.05, lean);
    box(1.02, 0.67, 0.03, '#e2e4e6', 0, 0.065, 0.035, 0.03, lean);
  });
  item('microwave', 2.1, TOP, 0.6, 0, () => {
    box(1.2, 0.68, 0.74, SHELL, 0, 0.03, 0, 0.03);
    box(0.78, 0.5, 0.03, DARK, 0.14, 0.12, 0.37, 0.02, { roughness: 0.15 });
    box(0.2, 0.12, 0.03, DARK, -0.44, 0.52, 0.37, 0.01);
    box(0.16, 0.08, 0.03, WHITE, -0.44, 0.54, 0.38, 0.01);
    for (const y of [0.42, 0.32]) dial(0.035, GREY, -0.44, y, 0.38);
    dial(0.06, GREY, -0.44, 0.2, 0.38);
  });
  item('ricecooker', 3.25, TOP, 0.65, 0, () => {
    cyl(0.36, 0.32, 0.06, GREY, 0, 0, 0);
    cyl(0.38, 0.36, 0.34, WHITE, 0, 0.05, 0, { roughness: 0.3 });
    cyl(0.39, 0.39, 0.03, GREY, 0, 0.39, 0);
    dome(0.38, 0.5, WHITE, 0, 0.42, 0, { roughness: 0.3 });
    cyl(0.09, 0.1, 0.04, SHELL, 0, 0.59, 0);
    box(0.24, 0.22, 0.05, DARK, 0, 0.11, 0.36, 0.04);
    box(0.14, 0.08, 0.02, WHITE, 0, 0.21, 0.385, 0.01);
    add(new THREE.TorusGeometry(0.4, 0.025, 10, 40, Math.PI), DARK, 0, 0.4, 0, { rx: -1.35 });
  });
  item('slowcooker', 4.2, TOP, 0.65, 0, () => {
    const wide = (m) => { m.scale.x = 1.22; return m; };
    wide(cyl(0.33, 0.3, 0.38, STEEL, 0, 0.03, 0, { metalness: 0.3, roughness: 0.35 }));
    wide(cyl(0.35, 0.35, 0.05, DARK, 0, 0.4, 0));
    wide(dome(0.32, 0.38, '#dfe5e8', 0, 0.45, 0, { roughness: 0.1 }));
    cyl(0.05, 0.05, 0.06, DARK, 0, 0.56, 0);
    dial(0.07, WHITE, 0, 0.21, 0.33);
    for (const x of [-0.43, 0.43]) box(0.1, 0.05, 0.2, DARK, x, 0.3, 0, 0.02);
  });
  item('pressure', 5.2, TOP, 0.65, 0, () => {
    cyl(0.35, 0.35, 0.44, STEEL, 0, 0, 0, { metalness: 0.4, roughness: 0.3 });
    cyl(0.38, 0.38, 0.13, DARK, 0, 0.43, 0);
    dome(0.36, 0.25, DARK, 0, 0.56, 0);
    box(0.36, 0.08, 0.1, WHITE, 0, 0.63, 0, 0.03);
    box(0.3, 0.28, 0.05, DARK, 0, 0.08, 0.34, 0.03);
    box(0.2, 0.09, 0.02, WHITE, 0, 0.23, 0.365, 0.01);
  });
  item('pot', 3.6, 2.25, 0.3, 0, () => {
    cyl(0.3, 0.3, 0.36, STEEL, 0, 0, 0, { metalness: 0.4, roughness: 0.3 });
    cyl(0.32, 0.32, 0.04, SHELL, 0, 0.36, 0);
    dome(0.3, 0.2, SHELL, 0, 0.4, 0);
    cyl(0.05, 0.04, 0.06, DARK, 0, 0.45, 0);
    for (const x of [-0.36, 0.36]) box(0.14, 0.05, 0.16, DARK, x, 0.25, 0, 0.02);
  });
  item('pan', 4.75, 2.25, 0.3, 0.5, () => {
    cyl(0.36, 0.28, 0.12, DARK, 0, 0, 0);
    cyl(0.32, 0.32, 0.01, GREY, 0, 0.115, 0);
    box(0.58, 0.05, 0.1, DARK, 0.6, 0.07, 0, 0.02);
  });
  item('grill', 3.75, 0, 3.75, Math.PI / 4, () => {
    for (const [x, z] of [[-0.34, 0.24], [0.34, 0.24], [0, -0.34]]) cyl(0.03, 0.03, 0.62, GREY, x, 0, z);
    const bowl = dome(0.52, 0.75, DARK, 0, 0.92, 0);
    bowl.rotation.x = Math.PI;
    cyl(0.54, 0.54, 0.04, STEEL, 0, 0.91, 0);
    dome(0.52, 0.75, SHELL, 0, 0.95, 0, { roughness: 0.3 });
    box(0.26, 0.05, 0.06, DARK, 0, 1.36, 0, 0.02);
    dial(0.05, DARK, 0, 1.14, 0.49);
  });

  // --- camera: the whole kitchen always fits
  let w = 1, h = 1, unit = 1;
  const px = (x, y) => [w / 2 + x * unit, h / 2 - (y - VIEW.y) * unit];
  // Names go above their tool, or wherever nearby covers the fewest other names and tools.
  const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const placeTags = () => {
    const all = Object.values(items).map((i) => {
      const [x, y] = px(i.mid.x, i.mid.y), a = (i.size.x / 2) * unit, b = (i.size.y / 2) * unit;
      return { i, x, y, a, b, tw: i.tag.offsetWidth, th: i.tag.offsetHeight, body: [x - a, y - b, x + a, y + b] };
    });
    const placed = [];
    for (const o of all) {
      let best;
      for (const dy of [-o.b - o.th / 2 - 3, o.b + o.th / 2 + 3, -o.b, o.b * 0.6]) for (const k of [0, -0.4, 0.4, -0.8, 0.8]) {
        const cx = Math.min(w - o.tw / 2 - 4, Math.max(o.tw / 2 + 4, o.x + k * o.tw)), cy = o.y + dy;
        const r = [cx - o.tw / 2 - 2, cy - o.th / 2 - 2, cx + o.tw / 2 + 2, cy + o.th / 2 + 2];
        const cost = placed.reduce((n, p) => n + over(r, p) * 20, 0) + all.reduce((n, p) => n + over(r, p.body) * (p === o ? 0.5 : 5), 0) + Math.hypot(cx - o.x, cy - o.y + o.b) * 6;
        if (!best || cost < best.cost) best = { cost, cx, cy, r };
      }
      placed.push(best.r);
      o.i.tag.style.transform = `translate(${best.cx}px, ${best.cy}px) translate(-50%, -50%)`;
    }
  };
  const resize = () => {
    w = stage.clientWidth; h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    unit = Math.min(w / VIEW.w, h / VIEW.h);
    Object.assign(camera, { left: -w / 2 / unit, right: w / 2 / unit, top: h / 2 / unit + VIEW.y, bottom: -h / 2 / unit + VIEW.y });
    camera.updateProjectionMatrix();
    placeTags();
  };
  const watcher = new ResizeObserver(resize);
  watcher.observe(stage);
  resize();

  const ray = new THREE.Raycaster();
  const hit = (e) => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    ray.setFromCamera(new THREE.Vector2((x / r.width) * 2 - 1, 1 - (y / r.height) * 2), camera);
    const first = ray.intersectObjects(Object.values(items).flatMap((i) => i.meshes))[0];
    if (first) return first.object.userData.item;
    // Fingers are wider than a toaster on a phone, so a near miss counts.
    const near = Object.entries(items).map(([id, i]) => { const [a, b] = px(i.mid.x, i.mid.y); return [Math.hypot(a - x, b - y), id]; }).sort((a, b) => a[0] - b[0])[0];
    return near[0] < 26 ? near[1] : null;
  };
  let hover = null;
  canvas.onclick = (e) => { const id = hit(e); if (id) onToggle(id); };
  canvas.onpointermove = (e) => {
    if (e.pointerType !== 'mouse') return;
    items[hover]?.tag.classList.remove('hover');
    hover = hit(e);
    items[hover]?.tag.classList.add('hover');
    canvas.style.cursor = hover ? 'pointer' : '';
  };
  canvas.onpointerleave = () => { items[hover]?.tag.classList.remove('hover'); hover = null; };

  const timer = new THREE.Timer();
  timer.connect(document);
  renderer.setAnimationLoop((ms) => {
    timer.update(ms);
    const dt = Math.min(timer.getDelta(), 0.05);
    for (const i of Object.values(items)) {
      i.t += ((i.on ? 1 : 0) - i.t) * (calm ? 1 : 1 - Math.exp(-dt * 9));
      i.kick = Math.max(0, i.kick - dt * 3);
      i.g.scale.setScalar(1 + (calm ? 0 : Math.sin(i.kick * Math.PI) * 0.04));
      i.glow.material.opacity = i.t;
      i.glow.visible = i.t > 0.01;
    }
    renderer.render(scene, camera);
  });

  const set = (id, on) => {
    const i = items[id];
    if (on && !i.on) i.kick = 1;
    i.on = on;
    i.tag.classList.toggle('on', on);
  };
  for (const { id } of TOOLS) { set(id, has(id)); items[id].kick = 0; }

  return {
    set,
    dispose() {
      renderer.setAnimationLoop(null);
      watcher.disconnect();
      timer.dispose();
      glowMap.dispose();
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      scene.environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
