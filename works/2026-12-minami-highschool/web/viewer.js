// 模型を画面に出して、回す・近づく・場所へ移る。動いたときだけ描く。
import { buildSchool } from './school.js';
export function mountSchool(THREE, OrbitControls, box, data) {
  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; ren.shadowMap.needsUpdate = true;
  ren.domElement.setAttribute('aria-label', '横浜市立南高校の 3D 模型'); ren.domElement.setAttribute('role', 'img'); box.prepend(ren.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 5, 2500), { root, spots, bounds } = buildSchool(THREE, data); scene.add(root);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcbb9a0, 1.7));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.9); sun.position.set(-150, 260, 210); sun.target.position.set(45, 0, -20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.5;
  Object.assign(sun.shadow.camera, { left: -215, right: 215, top: 190, bottom: -190, near: 10, far: 700 }); scene.add(sun, sun.target);
  const ctl = new OrbitControls(cam, ren.domElement); ctl.enablePan = true; ctl.screenSpacePanning = false; ctl.enableDamping = true; ctl.minDistance = 38; ctl.maxDistance = 1100; ctl.maxPolarAngle = 1.48;
  ctl.enableZoom = true; ren.domElement.style.touchAction = 'pan-y';
  // 二本指（パソコンは右ボタン）でなぞると、見る場所が地面に沿ってずれる。模型の内側（ふちから 25 m）で止める
  const keep = () => { const t = ctl.target, x = Math.min(bounds.u1 - 25, Math.max(bounds.u0 + 25, t.x)), z = Math.min(-bounds.v0 - 25, Math.max(25 - bounds.v1, t.z)); cam.position.x += x - t.x; cam.position.z += z - t.z; t.x = x; t.z = z; };
  for (const t of ['touchstart', 'touchmove']) ren.domElement.addEventListener(t, (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
  // 画面の縦スクロールを邪魔しないよう、ホイールは Ctrl を押したときだけ
  ren.domElement.addEventListener('wheel', (e) => { if (!e.ctrlKey) e.stopImmediatePropagation(); }, { capture: true });
  const views = { all: [[46, 4, -8], [-0.32, 0.92], 1], field: [[112, 4, -12], [2.32, 1.08], 0.27], school: [[0, 12, 8], [-0.45, 1.05], 0.56], gate: [[88, 4, 74], [0.25, 0.95], 0.3], top: [[46, 4, -12], [0, 0.02], 0.92] };
  let fly = null, raf = 0; const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 名札は前のものほど優先（重なると後ろのものを隠す）
  const order = ['野球場', '校舎', 'グラウンド', '入口'], rank = (s) => (order.indexOf(s.name) + 1) || 9;
  const tags = [...spots].sort((a, b) => rank(a) - rank(b)).map((s) => { const e = document.createElement('span'); e.textContent = s.name; e.className = 'tag'; box.append(e); return { ...s, e }; }), P = new THREE.Vector3();
  const fit = () => Math.max(250, 420 / cam.aspect) / 0.573 + 90;
  const place = (k) => { const [t, [az, po], z] = views[k], d = Math.min(1090, fit() * z); return { t: new THREE.Vector3(...t), p: new THREE.Vector3().setFromSphericalCoords(d, po, az).add(new THREE.Vector3(...t)) }; };
  const draw = (now) => { raf = 0;
    if (fly) { const a = Math.min(1, (now - fly.t0) / 900), k = a * a * (3 - 2 * a); ctl.target.lerpVectors(fly.a.t, fly.b.t, k); cam.position.lerpVectors(fly.a.p, fly.b.p, k); if (a >= 1) fly = null; else ask(); }
    ctl.update(); keep(); cam.updateMatrixWorld(); ren.render(scene, cam);
    const w = box.clientWidth, h = box.clientHeight, used = [];
    for (const g of tags) { P.copy(g.at).project(cam); const x = (P.x + 1) / 2 * w, y = (1 - P.y) / 2 * h, r = g.name.length * 7 + 8; const hit = used.some((o) => Math.abs(o[0] - x) < o[2] + r && Math.abs(o[1] - y) < 23) || x < r || x > w - r || y < 16 || y > h - 60;
      g.e.style.opacity = hit ? 0 : 1; g.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; if (!hit) used.push([x, y, r]); } };
  const ask = () => { raf ||= requestAnimationFrame(draw); };
  ctl.addEventListener('change', ask); ctl.addEventListener('start', () => { fly = null; });
  const go = (k) => { const b = place(k); if (quiet) { ctl.target.copy(b.t); cam.position.copy(b.p); } else fly = { a: { t: ctl.target.clone(), p: cam.position.clone() }, b, t0: performance.now() }; ask(); };
  const zoom = (f) => { fly = null; const v = cam.position.clone().sub(ctl.target); v.setLength(Math.min(1090, Math.max(38, v.length() * f))); cam.position.copy(ctl.target).add(v); ask(); };
  // 裏に回している間にブラウザが描画を打ち切ることがある。戻ったら影から描き直す
  ren.domElement.addEventListener('webglcontextrestored', () => { ren.shadowMap.needsUpdate = true; ask(); });
  let first = true, was = 0; const ro = new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const now = fit();
    // 縦横を変えたら、見えている広さが同じになるように距離を合わせる
    if (!first && was !== now) { if (fly) { ctl.target.copy(fly.b.t); cam.position.copy(fly.b.p); } zoom(now / was); } was = now;
    if (first) { first = false; const b = place('all'); ctl.target.copy(b.t); cam.position.copy(b.p); } ask(); }); ro.observe(box);
  return { go, zoom, info: ren.info, dispose() { ro.disconnect(); cancelAnimationFrame(raf); ctl.dispose(); tags.forEach((g) => g.e.remove()); ren.domElement.remove();
    // 形・材料・絵・影も手放す（ページを何度行き来しても、端末のメモリにたまらないように）
    scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); });
    sun.dispose(); ren.dispose(); ren.forceContextLoss(); } };
}
