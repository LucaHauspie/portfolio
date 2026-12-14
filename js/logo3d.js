/* =========================================================================
   LOGO 3D — the "LUCA" scene from Blender (assets/hero/luca.glb) in the home hero.
   Exported from TwoJeys_Source/portfolio.blend (meshes only). The two gradient materials
   are node setups in Blender, so they're rebuilt here with the same ramp values.
   Hover a piece (the word, the sign, the cone, the barrier) and it moves a little.
   ========================================================================= */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Blender colour ramp values are linear, like three's shader colours
const lin = (r, g, b) => `vec3(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)})`;

// glTF is Y-up: Blender's object-space (x, y, z) arrives as (x, z, -y)
const GRADIENTS = {
  // LUCA_Yellow_Gradient: Object Y, mapped 0 → 0.091, orange to yellow
  luca: `
    float t = clamp(-vObj.z / 0.091, 0.0, 1.0);
    diffuseColor.rgb = mix(${lin(0.807, 0.366, 0.042)}, ${lin(0.871, 1.0, 0.102)}, t);`,
  // Cone_Stripes: Object Z, mapped -0.99 → 0.99, constant ramp red / white
  cone: `
    float t = clamp((vObj.y + 0.99) / 1.98, 0.0, 1.0);
    vec3 red = ${lin(0.888, 0.089, 0.011)};
    vec3 white = ${lin(0.913, 0.913, 0.888)};
    diffuseColor.rgb = t < 0.22 ? red : t < 0.36 ? white : t < 0.55 ? red : t < 0.68 ? white : red;`,
};
function gradient(mat, code) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n{${code}\n}`);
  };
  mat.customProgramCacheKey = () => code;
  mat.needsUpdate = true;
}

// which meshes move together (three strips the dots from Blender names: "Cube.003" → "Cube003")
const PIECES = [
  { key: 'word', match: /^Curve(001|005)?$/, amp: 0.06, lift: 0.14 },
  { key: 'sign', match: /^(Cylinder(001)?|Curve006)$/, amp: 1.4, lift: 0.1, spin: true },
  { key: 'cone', match: /^(Cone|Cube|Torus001)$/, amp: 0.35, lift: 0.2 },
  { key: 'barrier', match: /^Cube00[3-8]$/, amp: 0.14, lift: 0.18 },
];

export async function createLogo(canvas, { reduce = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping; // Blender view transform: Standard
  

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdedad2, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(-2, 6, 5); // the point light in the .blend sits above and in front
  scene.add(sun);

  const gltf = await new GLTFLoader().loadAsync(new URL('../assets/hero/luca.glb', import.meta.url).href);
  const model = gltf.scene;

  model.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (/LUCA_Yellow_Gradient/.test(m.name)) gradient(m, GRADIENTS.luca);
    else if (/Cone_Stripes/.test(m.name)) gradient(m, GRADIENTS.cone);
    else if (/SVGMat/.test(m.name)) { m.color.set(0x000000); m.roughness = 0.6; } // Diffuse BSDF in Blender, black
  });

  // centre the model on the origin
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);
  const root = new THREE.Group();
  root.add(model);
  scene.add(root);
  root.updateMatrixWorld(true);

  // one pivot per piece, at the piece's own centre, so it moves around itself
  const pieces = PIECES.map((def) => {
    const meshes = model.children.filter((o) => def.match.test(o.name));
    if (!meshes.length) return null;
    const b = new THREE.Box3();
    meshes.forEach((o) => b.expandByObject(o));
    const pivot = new THREE.Group();
    pivot.position.copy(b.getCenter(new THREE.Vector3()));
    root.add(pivot);
    pivot.updateMatrixWorld(true);
    meshes.forEach((o) => pivot.attach(o));
    // the sign spins around its own face; the rest rock in the screen plane
    let axis = new THREE.Vector3(0, 0, 1);
    if (def.spin) {
      const disc = meshes.find((o) => /^Cylinder$/.test(o.name)) || meshes[0];
      axis = new THREE.Vector3(0, 1, 0).applyQuaternion(disc.getWorldQuaternion(new THREE.Quaternion())).normalize();
    }
    return { ...def, pivot, meshes, axis, rest: pivot.position.clone(), s: { a: 0, lift: 0, scale: 1, dx: 0, dy: 0 } };
  }).filter(Boolean);
  const pieceOf = (obj) => pieces.find((p) => p.meshes.some((m) => m === obj || m.getObjectById(obj.id)));

  // camera: from the front like Camera.001 in the .blend, framed so the model fills the canvas
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const dir = new THREE.Vector3(0.16, 0.08, 1).normalize(); // a little from the right and above
  const size = box.getSize(new THREE.Vector3());
  const dist = size.length() * 2.2;
  const corners = [];
  [box.min.x, box.max.x].forEach((x) => [box.min.y, box.max.y].forEach((y) => [box.min.z, box.max.z].forEach((z) =>
    corners.push(new THREE.Vector3(x, y, z).sub(center)))));
  const fill = () => (innerWidth < 720 ? 1 : 0.9); // phones: the logo runs edge to edge
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.copy(dir).multiplyScalar(dist);
    camera.lookAt(0, 0, 0);
    camera.fov = 30;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    let mx = 0, my = 0;
    corners.forEach((c) => { const p = c.clone().project(camera); mx = Math.max(mx, Math.abs(p.x)); my = Math.max(my, Math.abs(p.y)); });
    const k = Math.max(mx, my) / fill();
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(15)) * k));
    camera.updateProjectionMatrix();
    render();
  }

  // hover: raycast the pieces; the hovered one drifts a little away from the pointer and eases back after
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered = null;
  const tilt = { x: 0, y: 0 };
  const PUSH = 0.05;
  const away = (p, point) => {
    if (reduce) return;
    const local = root.worldToLocal(point.clone());
    let dx = p.rest.x - local.x, dy = p.rest.y - local.y;
    const len = Math.hypot(dx, dy) || 1;
    gsap.to(p.s, { dx: (dx / len) * PUSH, dy: (dy / len) * PUSH, duration: 0.9, ease: 'power3.out', overwrite: true });
  };
  const settle = (p) => {
    if (reduce || !p) return;
    gsap.to(p.s, { dx: 0, dy: 0, duration: 1.2, ease: 'power3.out', overwrite: true });
  };
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(pieces.flatMap((p) => p.meshes), true)[0];
  };
  canvas.addEventListener('pointermove', (e) => {
    const hit = pick(e);
    const p = hit ? pieceOf(hit.object) : null;
    if (p !== hovered) { settle(hovered); hovered = p; canvas.style.cursor = p ? 'pointer' : ''; }
    if (p) away(p, hit.point);
    if (!reduce) gsap.to(tilt, { x: ndc.y * 0.05, y: ndc.x * 0.08, duration: 1.4, ease: 'power3.out', overwrite: true });
  });
  canvas.addEventListener('pointerleave', () => {
    settle(hovered);
    hovered = null;
    canvas.style.cursor = '';
    gsap.to(tilt, { x: 0, y: 0, duration: 1.4, ease: 'power3.out', overwrite: true });
  });
  // touch: a tap nudges the piece under the finger, then it drifts back
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const hit = pick(e);
    if (!hit) return;
    const p = pieceOf(hit.object);
    away(p, hit.point);
    gsap.delayedCall(0.6, () => settle(p));
  });

  const q = new THREE.Quaternion();
  function render() {
    const t = performance.now() / 1000;
    pieces.forEach((p, i) => {
      // a slow float, each piece on its own phase, plus the hover move
      const bob = reduce ? 0 : Math.sin(t * 0.8 + i * 1.7) * 0.012;
      p.pivot.position.set(p.rest.x + p.s.dx, p.rest.y + p.s.lift + p.s.dy + bob, p.rest.z);
      p.pivot.quaternion.copy(q.setFromAxisAngle(p.axis, p.s.a));
      p.pivot.scale.setScalar(p.s.scale);
    });
    root.rotation.set(-tilt.x, tilt.y, 0);
    renderer.render(scene, camera);
  }

  // only draw while the hero is on screen
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  gsap.ticker.add(() => { if (visible) render(); });

  new ResizeObserver(resize).observe(canvas);
  resize();

  return {
    // intro: the pieces drop in one after the other
    intro() {
      if (reduce) return;
      pieces.forEach((p, i) => {
        gsap.fromTo(p.s, { lift: 0.6, scale: 0.6 }, { lift: 0, scale: 1, duration: 1.4, ease: 'elastic.out(1, 0.5)', delay: 0.1 + i * 0.12 });
      });
    },
  };
}
