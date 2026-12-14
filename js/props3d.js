/* =========================================================================
   3D PROPS: single pieces from the hero scene (assets/hero/luca.glb) dropped into empty
   spots on other pages (About, Now, Mooore work, the footer).
   Markup: <div class="props3d" data-props="sign 1 0 0 -0.3; cone 0.6 1.2 -0.2 0.4"></div>
   Each item is "key scale x y yaw": keys are sign, cone, barrier, stop (the stop sign without
   its "digital designer" text). Every piece is scaled to 1 unit tall before its own scale.
   ========================================================================= */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { prepMaterials } from './logo3d.js';

const SETS = {
  sign: /^(Cylinder(001)?|Curve006)$/,
  cone: /^(Cone|Cube|Torus001)$/,
  barrier: /^(Cube00[3-8]|Cylinder00[2-6])$/,
  stop: /^(Cube001|Cylinder007)$/, // the stop sign, its text meshes (Text, Text001) left out
};

let modelP;
const loadModel = () => (modelP ||= new GLTFLoader()
  .loadAsync(new URL('../assets/hero/luca.glb', import.meta.url).href)
  .then((g) => { prepMaterials(g.scene); g.scene.updateMatrixWorld(true); return g.scene; }));

// one piece, centred on its own middle and scaled to 1 unit tall
function buildPiece(model, key) {
  const inner = new THREE.Group();
  model.children.filter((o) => o.isMesh && SETS[key].test(o.name)).forEach((o) => inner.add(o.clone()));
  const box = new THREE.Box3().setFromObject(inner);
  const c = box.getCenter(new THREE.Vector3());
  inner.children.forEach((m) => m.position.sub(c));
  inner.scale.setScalar(1 / (box.max.y - box.min.y || 1));
  return inner;
}

const parse = (spec) => spec.split(';').map((s) => s.trim().split(/\s+/)).filter((a) => SETS[a[0]])
  .map(([key, scale = 1, x = 0, y = 0, yaw = 0]) => ({ key, scale: +scale, x: +x, y: +y, yaw: +yaw }));

export async function mountProps(el, { reduce = false } = {}) {
  const items = parse(el.dataset.props || '');
  if (!items.length) return;
  const model = await loadModel();

  const canvas = document.createElement('canvas');
  el.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  // the same light as the hero
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdedad2, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(-2, 6, 5);
  scene.add(sun);

  // each item: an outer group for its place, the piece inside moves (float, hover)
  const root = new THREE.Group();
  scene.add(root);
  const placed = items.map((it, i) => {
    const outer = new THREE.Group();
    outer.position.set(it.x, it.y, 0);
    outer.scale.setScalar(it.scale);
    outer.rotation.y = it.yaw;
    const piece = buildPiece(model, it.key);
    const mover = new THREE.Group();
    mover.add(piece);
    outer.add(mover);
    root.add(outer);
    return { outer, mover, meshes: piece.children, phase: i * 1.9, s: { dx: 0, dy: 0, spin: 0, lift: 0, scale: 1 } };
  });
  root.updateMatrixWorld(true);

  // sample the drawn geometry so the camera frames what is actually there
  const pts = [];
  placed.forEach((p) => p.meshes.forEach((m) => {
    const pos = m.geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 300));
    for (let i = 0; i < pos.count; i += step) pts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld));
  }));
  const sphere = new THREE.Sphere().setFromPoints(pts);

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  const dir = new THREE.Vector3(0, -0.12, 1).normalize(); // straight on, a little from below, like the hero
  const fill = 0.86;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = 24;
    camera.position.copy(sphere.center).addScaledVector(dir, sphere.radius * 6);
    camera.lookAt(sphere.center);
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const bounds = () => {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      const v = new THREE.Vector3();
      pts.forEach((p) => { v.copy(p).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); });
      return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, hw: (x1 - x0) / 2, hh: (y1 - y0) / 2 };
    };
    const b0 = bounds();
    const k = Math.max(b0.hw, b0.hh) / fill;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(12)) * k));
    camera.updateProjectionMatrix();
    const b1 = bounds();
    camera.setViewOffset(w, h, (b1.cx * w) / 2, (-b1.cy * h) / 2, w, h);
    render();
  }

  // hover: the piece under the pointer drifts away from it and turns a little, then eases back
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered = null;
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(placed.flatMap((p) => p.meshes), false)[0];
    return hit ? { p: placed.find((p) => p.meshes.includes(hit.object)), point: hit.point } : null;
  };
  const away = (p, point) => {
    if (reduce) return;
    const local = p.outer.worldToLocal(point.clone());
    const len = Math.hypot(local.x, local.y) || 1;
    gsap.to(p.s, { dx: (-local.x / len) * 0.08, dy: (-local.y / len) * 0.08, spin: local.x > 0 ? -0.25 : 0.25, duration: 0.9, ease: 'power3.out', overwrite: true });
  };
  const settle = (p) => p && !reduce && gsap.to(p.s, { dx: 0, dy: 0, spin: 0, duration: 1.2, ease: 'power3.out', overwrite: true });
  canvas.addEventListener('pointermove', (e) => {
    const h = pick(e);
    const p = h ? h.p : null;
    if (p !== hovered) { settle(hovered); hovered = p; }
    if (h) away(h.p, h.point);
  });
  canvas.addEventListener('pointerleave', () => { settle(hovered); hovered = null; });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const h = pick(e);
    if (!h) return;
    away(h.p, h.point);
    gsap.delayedCall(0.6, () => settle(h.p));
  });

  function render() {
    const t = performance.now() / 1000;
    placed.forEach((p) => {
      const bob = reduce ? 0 : Math.sin(t * 0.8 + p.phase) * 0.03;
      const sway = reduce ? 0 : Math.sin(t * 0.5 + p.phase) * 0.12;
      p.mover.position.set(p.s.dx, p.s.dy + p.s.lift + bob, 0);
      p.mover.rotation.set(0, sway + p.s.spin, 0);
      p.mover.scale.setScalar(p.s.scale);
    });
    renderer.render(scene, camera);
  }

  // draw only while on screen; the pieces drop in the first time they're seen
  let visible = false, shown = false;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !shown) {
      shown = true;
      if (!reduce) placed.forEach((p, i) => gsap.fromTo(p.s, { lift: 0.5, scale: 0.6 }, { lift: 0, scale: 1, duration: 1.4, ease: 'elastic.out(1, 0.5)', delay: 0.1 + i * 0.14 }));
    }
  }).observe(canvas);
  gsap.ticker.add(() => { if (visible) render(); });
  new ResizeObserver(resize).observe(canvas);
  resize();
}
