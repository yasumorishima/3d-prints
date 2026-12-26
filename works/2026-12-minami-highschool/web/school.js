// 横浜市立南高校の模型を組み立てる。座標は校舎の向きに合わせた u(東寄り)・v(北寄り) のメートル。高さは標高から 60 m を引いた値。
export function buildSchool(THREE, data) {
  const root = new THREE.Group(), Y0 = 60, B = { u0: -128, u1: 220, v0: -108, v1: 132 };
  const D = data.dem;
  const ground = (u, v) => {
    const x = Math.min(D.nu - 1.001, Math.max(0, (u - D.u0) / D.step)), y = Math.min(D.nv - 1.001, Math.max(0, (v - D.v0) / D.step));
    const i = x | 0, j = y | 0, a = x - i, b = y - j, h = (p, q) => D.h[q * D.nu + p];
    return (1 - a) * (1 - b) * h(i, j) + a * (1 - b) * h(i + 1, j) + (1 - a) * b * h(i, j + 1) + a * b * h(i + 1, j + 1) - Y0;
  };
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, ...o });
  const canvas = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };

  // ---- 地面の絵 ----
  const r = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const R = 6, W = (B.u1 - B.u0) * R, H = (B.v1 - B.v0) * R;
  const HOME = [97.6, 0.1], MOUND = [107.5, 16];
  const tex = canvas(W, H, (g) => {
    g.setTransform(R, 0, 0, -R, -B.u0 * R, B.v1 * R); g.lineJoin = g.lineCap = 'round';
    const path = (p, close = true) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); if (close) g.closePath(); };
    const fill = (p, c) => { path(p); g.fillStyle = c; g.fill(); };
    const line = (p, c, w, close = false) => { path(p, close); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
    g.fillStyle = '#d3cfc4'; g.fillRect(B.u0, B.v0, B.u1 - B.u0, B.v1 - B.v0);
    for (const [w, p] of data.roads) line(p, '#ece8de', w + 3);
    for (const [w, p] of data.roads) line(p, '#a9a69f', w);
    fill(data.campus, '#8fa36a');
    line(data.drive, '#b4b0a7', 6.5);
    // 校舎のまわりの舗装と駐車場
    fill([[-101, 24], [82, 24], [84, -3], [80, -38], [88, -42], [88, -66], [34, -70], [24, -66], [-10, -66], [-52, -52], [-80, -24], [-101, -8]], '#c9c4b8');
    fill([[-2, -39], [30, -37], [34, -44], [30, -62], [38, -72], [40, -80], [36, -83], [24, -76], [22, -52], [-2, -48]], '#b79c86');
    line(data.walk, '#dcd7ca', 3.4);
    line([[60, -75.5], [75, -78], [98, -78], [112, -80], [123, -87]], '#b0a295', 2);
    fill(data.lot, '#a5a29b'); fill(data.slope, '#cfccc2');
    fill([[39.5, -58], [43.5, -54.8], [47.5, -58], [43.5, -61.2]], '#93a670');
    for (const [y0, y1, p, q] of [[-45, -40, 38, 51], [-45, -40, 61, 80], [-55.5, -50, 51, 80], [-61.5, -56, 51, 80], [-72.5, -68, 64, 83]]) for (let u = p; u <= q; u += 2.6) line([[u, y0], [u, y1]], '#d9a96a', 0.2);
    // 横断歩道へ下りる階段
    fill(data.steps, '#dedad0'); for (let u = 19.5; u < 37.5; u += 0.9) line([[u, -83.4], [u, -78.6]], '#aaa59a', 0.22);
    for (const [u, v0, v1] of [[15.8, -96, -88.5], [117.5, -103, -94]]) for (let v = v0; v < v1; v += 1.1) line([[u - 1.7, v], [u + 1.7, v]], '#f4f2ea', 0.5);
    fill([[-19, -10], [23, -10], [23, -38], [-2, -40], [-19, -30]], '#b79c86'); fill(r(-12, 0, -19, -11), '#93a670');
    line(data.back, '#a5a29b', 4.8); fill([[-101, 23], [-77, 21], [-77, 12], [-101, 12]], '#a5a29b'); fill([[-64, -30], [-52, -30], [-52, -48], [-60, -42]], '#a5a29b');
    fill(data.yard, '#c2ae92');
    // グラウンド
    const main = [[-57, 90.5], [75.5, 95], [80.5, 60], [82, 24], [-88, 24], [-88.5, 28]];
    fill(main, '#d9cdb2');
    fill([[52, 93.5], [75, 94.5], [76, 68]], '#b9ab7a');
    line([[-57.5, 89], [-84, 42], [-86.5, 31]], '#c4826a', 3);
    fill([[-83.5, 42.5], [-78.5, 39.5], [-84, 30], [-89, 33]], '#58c3ae');
    line([[-53, 86], [53, 86], [53, 34], [-53, 34]], '#e4d9c0', 0.3, true);
    g.beginPath(); g.arc(-29, 60, 26, Math.PI / 2, Math.PI * 1.5); g.arc(40, 60, 26, -Math.PI / 2, Math.PI / 2); g.closePath(); g.strokeStyle = '#f6f0e2'; g.lineWidth = 0.5; g.stroke();
    // 野球場
    const field = [[87, -2], [99.5, -9], [192, 13.5], [189, 32], [183, 50], [175, 66], [163, 79], [150, 88], [135, 94], [118, 96.5], [80.5, 95.5], [82.5, 45]];
    fill(field, '#b3b083');
    g.save(); path(field); g.clip();
    const rad = Math.PI / 180, dir = (d, r) => [HOME[0] + r * Math.cos(d * rad), HOME[1] + r * Math.sin(d * rad)];
    g.beginPath(); g.arc(MOUND[0], MOUND[1], 29, 0, 7); g.fillStyle = '#ab8869'; g.fill(); line([dir(11, 0), dir(11, 97)], '#ab8869', 9); line([dir(101, 0), dir(101, 96)], '#ab8869', 9); fill([dir(101, 0), dir(101, 97), [78, 97], [78, 0]], '#ab8869');
    fill([[80, -12], [130, -12], [118, 4], [96, 24], [80, 24]], '#ab8869');
    line([[82, 88], [100, 91], [118, 91.5], [134, 89], [148, 83], [160, 74.5], [171, 62], [178, 48], [183, 30]], '#cfcaa6', 0.6);
    line([dir(11, 0), dir(11, 97)], '#fbf7ec', 0.4); line([dir(101, 0), dir(101, 96)], '#fbf7ec', 0.4);
    const f = dir(11, 27.43), t = dir(101, 27.43), s = dir(56, 38.79);
     for (const b of [f, s, t]) { g.save(); g.translate(...b); g.rotate(11 * rad); g.fillStyle = '#fff'; g.fillRect(-0.7, -0.7, 1.4, 1.4); g.restore(); }
    g.beginPath(); g.arc(MOUND[0], MOUND[1], 2.75, 0, 7); g.fillStyle = '#c3a283'; g.fill();
    g.beginPath(); g.arc(HOME[0], HOME[1], 3.9, 0, 7); g.fillStyle = '#b89474'; g.fill(); g.strokeStyle = '#fbf7ec'; g.lineWidth = 0.25; g.stroke();
    g.save(); g.translate(...HOME); g.rotate(11 * rad); g.fillStyle = '#fff'; g.fillRect(-0.5, -0.5, 1, 1); g.strokeStyle = '#fbf7ec'; g.lineWidth = 0.18;
    g.restore(); g.restore();
    // テニスコートなど
    fill([[130, -41], [197, -41], [197, -79], [130, -79]], '#bccaa0');
    fill([[150, -2], [169.5, -1], [169.5, -36], [150, -36]], '#bccaa0');
    for (const [m, n] of [[138, -58], [154, -58], [170, -58], [186, -58], [159.7, -18.5]]) { const w = '#fdfbf2', u = m - 5.485, x = m + 5.485, b = n - 11.89, t = n + 11.89; fill([[u, b], [x, b], [x, t], [u, t]], '#82b894'); line([[u, b], [x, b], [x, t], [u, t]], w, 0.28, true); line([[u - 0.9, n], [x + 0.9, n]], '#4f6a58', 0.35); for (const v of [n - 6.4, n + 6.4]) line([[u + 1.37, v], [x - 1.37, v]], w, 0.22); line([[m, n - 6.4], [m, n + 6.4]], w, 0.22); }
    fill([[169.5, 5], [192, 6], [193, -37], [169.5, -37]], '#8d9a62');
    line([[171.5, 2.5], [190.5, 2.5], [190.5, -35], [171.5, -35]], '#e8ead4', 0.3, true); line([[171.5, -16.2], [190.5, -16.2]], '#e8ead4', 0.3); g.beginPath(); g.arc(181, 2.5, 7.5, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(181, -35, 7.5, 0, Math.PI); g.stroke();
    line(data.lane, '#a5a29b', 3.2);
    fill([[108.5, -23], [132, -23], [132, -38], [108.5, -38]], '#b9ad7c');
  });
  tex.generateMipmaps = true;
  const nu = 174, nv = 120, pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = B.u0 + (B.u1 - B.u0) * i / nu, v = B.v0 + (B.v1 - B.v0) * j / nv;
    pos.push(u, ground(u, v), -v); uv.push(i / nu, j / nv);
    if (i < nu && j < nv) { const a = j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); }
  }
  const land = new THREE.BufferGeometry();
  land.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); land.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); land.setIndex(idx); land.computeVertexNormals();
  const add = (g, m, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; root.add(o); return o; };
  add(land, std({ map: tex }), true);

  // ---- 面をためて、材料ごとに 1 つの形にする ----
  const bags = {};
  const tri = (k, p, q) => { const b = (bags[k] ||= { p: [], t: [] }); p.forEach((x, i) => { b.p.push(...x); b.t.push(...(q ? q[i] : [0, 0])); }); };
  const quad = (k, a, b, c, d, w = 1, h = 1, t0 = 0) => tri(k, [a, b, c, a, c, d], [[0, t0], [w, t0], [w, t0 + h], [0, t0], [w, t0 + h], [0, t0 + h]]);
  const ccw = (p) => (p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) < 0 ? [...p].reverse() : p);
  const top = (k, p, y) => { const v = p.map((q) => new THREE.Vector2(...q)); for (const f of THREE.ShapeUtils.triangulateShape(v, [])) tri(k, f.map((i) => [p[i][0], y, -p[i][1]])); };
  // y0=下、y1=屋上。窓は屋上から下へ 1 階 3.7 m ずつ数える
  const block = (wall, roof, poly, y0, y1, rim = 0) => {
    const p = ccw(poly);
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = (y1 - y0) / 3.7;
      quad(wall, [a[0], y0, -a[1]], [b[0], y0, -b[1]], [b[0], y1, -b[1]], [a[0], y1, -a[1]], Math.max(1, Math.round(L / 3.4)), h, -h);
      if (rim) { const n = [(b[1] - a[1]) / L * -0.45, (b[0] - a[0]) / L * 0.45], c = [b[0] + n[0], b[1] + n[1]], d = [a[0] + n[0], a[1] + n[1]], yr = y1 + rim, P = (q, y) => [q[0], y, -q[1]];
        quad('rim', P(a, y1), P(b, y1), P(b, yr), P(a, yr)); quad('rim', P(c, y1), P(d, y1), P(d, yr), P(c, yr)); quad('rim', P(a, yr), P(b, yr), P(c, yr), P(d, yr)); } });
    top(roof, p, y1);
  };
  const low = (p) => { let m = 1e9; for (let i = 0; i < p.length; i++) for (let k = 0; k < 6; k++) { const a = p[i], b = p[(i + 1) % p.length]; m = Math.min(m, ground(a[0] + (b[0] - a[0]) * k / 6, a[1] + (b[1] - a[1]) * k / 6)); } return m - 0.5; };
  const G = 7.5; // 校舎の敷地の標高 67.5 m
  const bld = (p, h, o = {}) => block(o.wall || 'win', o.roof || 'roof', p, low(p), G + h, o.rim ?? 1);
  // 校舎（高さは地面から）
  bld(r(-98, -80, -6, 11.5), 14);
  bld([[-76, -20], [-66, -20], [-66, -2], [-58, -2], [-58, 10], [-76, 10]], 14);
  bld([[-66, -19.5], [-32, -19.5], [-32, 1], [-58, 1], [-58, -2], [-66, -2]], 20);
  bld(r(-58, -32, 1, 7), 8); bld(r(-58, -32, 7, 10), 20);
  bld(r(-32, 14, -10, 1.5), 23.5); bld(r(-12, -3, 1.5, 7.5), 23.5);
  bld(r(-37, -28, -8, -2), 28, { wall: 'plain' }); bld(r(-66, -54, -10, -2.5), 23.5, { wall: 'plain' });
  bld(r(-29, -20, -30, -10), 15); bld(r(3.4, 14, 1.5, 3.5), 13); bld(r(14, 24, -1.5, 9), 14); bld(r(24, 34, 0, 7), 18.5); bld(r(34, 41, 0, 7), 14);
  bld([[-50, -30], [-20, -30], [-20, -39], [-3, -39], [-3, -60], [-20, -60], [-20, -58], [-29, -58], [-29, -54], [-38, -54], [-38, -46], [-50, -46]], 22);
  bld(r(-3, 22, -62, -53), 13); bld(r(-3, 14, -53, -49.5), 4); bld(r(-92, -84, -16, -10), 2.5, { wall: 'plain', rim: 0.3 });
  for (const p of [r(108.5, 129, -22.6, -22.2), [[129, -22.6], [130.6, -20.4], [130.2, -20.1], [128.8, -22.2]], [[130.6, -20.4], [133.5, -19.7], [133.5, -19.3], [130.2, -20.1]]]) block('plain', 'rim', p, low(p), 9.4);
  bld(r(-52, -50, -46, -28), 22, { wall: 'plain', rim: 0 });
  // グラウンド側の低い棟と通路
  bld(r(-76, -58, 10, 20), 4.6); bld(r(-58, 3.4, 10, 20), 6); bld(r(-32, 3.4, 1.5, 10), 6); bld(r(24, 41, 7, 18.5), 6); bld(r(-76, 71, 20, 23), 4.6);
  // 体育館（白い屋根）と屋上プール
  bld(r(24, 75.6, -36, 0), 20.5, { wall: 'gym', roof: 'white', rim: 0 });
  bld(r(41, 75.6, 0, 18.7), 17, { wall: 'gym', roof: 'deck', rim: 1.4 });
  top('water', ccw(r(45, 70, 3, 15.5)), G + 17.15);
  // 屋上の設備
  for (const [u, v, w, d, y] of [[-20, -5, 6, 2, 23.5], [-9, -4, 3, 5, 23.5], [-59, -14, 5, 3.5, 20], [-28, -50, 5, 5, 22], [-10, -45, 9, 3, 22], [-92, 3, 5, 5, 14]]) block('plain', 'roof', r(u - w / 2, u + w / 2, v - d / 2, v + d / 2), G + y, G + y + 1.8);
  // まわりの建物。校内の小さな建物は明るく
  for (const [b, t, p] of data.houses) {
    const cu = p.reduce((s, q) => s + q[0], 0) / p.length, cv = p.reduce((s, q) => s + q[1], 0) / p.length;
    const front = cu > 0 && cu < 22 && cv < -60 && cv > -71; const inside = front || cu > -95 && cu < 150 && cv > -40 && cv < 40; if (inside && cu > -25 && cu < 60 && cv < 0) { if (t - Y0 > 15) continue; }
    if (Math.hypot(cu + 89.5, cv - 56.4) < 3) { block('plain', 'shed', p, low(p), low(p) + 4); continue; }
    if (Math.hypot(cu - 72.5, cv - 24) < 4) { const c = (q) => Array.from({ length: 20 }, (_, i) => [72.5 + q * Math.cos(i * Math.PI / 10), 24 + q * Math.sin(i * Math.PI / 10)]); block('plain', 'white', c(4.4), low(p), t - Y0); top('house', ccw(c(3)), t - Y0 + 0.05); continue; }
    block(inside ? 'plain' : 'house', front ? 'roof' : inside ? 'white' : 'houseTop', p, low(p), t - Y0, front ? 0.8 : 0);
  }

  // 野球場の観客席：ネットの外側に長いすが 3 列。三塁側はバックネット裏へ回り込み、一塁側は通路で 3 つに分かれる
  const off = (p, w) => p.map((q, i) => { const n = [i ? [p[i - 1], q] : null, i + 1 < p.length ? [q, p[i + 1]] : null].filter(Boolean).map(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; }), m = n.length > 1 ? [n[0][0] + n[1][0], n[0][1] + n[1][1]] : [n[0][0] * 2, n[0][1] * 2], k = 2 * w / (m[0] * n[0][0] + m[1] * n[0][1]) / 1; return [q[0] + m[0] * k / 2, q[1] + m[1] * k / 2]; });
  const RN = (s) => [100 + 0.957 * s, -10.7 + 0.288 * s];
  for (const p of [[[85.3, 25], [88.5, -2.5], [91.4, -4.6]], [[96.5, -8.2], [100, -10.7], RN(1.6)], [RN(3.6), RN(10)], [RN(11.4), RN(17)], [RN(18.4), RN(27)]]) for (let k = 0; k < 3; k++) {
    const strip = (w0, w1, kind, y0, y1) => { const i0 = off(p, w0), i1 = off(p, w1); for (let i = 0; i + 1 < p.length; i++) { const q = [i0[i], i0[i + 1], i1[i + 1], i1[i]]; block(kind, kind, q, y0 ?? low(q) - 1, y1); } };
    const y = 5.9 + k * 0.7, w = 1.3 + k; strip(w, w + 1, 'step', null, y); strip(w + 0.4, w + 0.85, 'bench', y, y + 0.45); }
  // 駐車場の車（写真で車があった区画）と正門の門
  for (const [v, us] of [[-42.5, [39.3, 41.9, 44.5, 47.1, 49.7, 65, 67.5, 78]], [-52.8, [52.3, 54.9, 57.5, 62.7, 65.3, 67.9, 70.5, 73.1, 75.7, 78.3]], [-58.8, [52.3, 57.5, 67.9]], [-70.3, [70.5, 81]]]) us.forEach((u, i) => { const y = ground(u, v), k = ['carW', 'carW', 'carD', 'carB', 'carW', 'carR'][(i * 5 + Math.round(-v)) % 6]; block(k, k, r(u - 0.85, u + 0.85, v - 2.1, v + 2.1), y - 0.2, y + 0.85); block('glass', k, r(u - 0.75, u + 0.75, v - 1.3, v + 1), y + 0.85, y + 1.45); });
  for (let v = -87.6; v < -80.4; v += 0.6) { const y = ground(104.5, v); block('gate', 'gate', r(104.45, 104.6, v, v + 0.12), y - 0.3, y + 1.4); } { const y = ground(104.5, -84); block('gate', 'gate', r(104.42, 104.62, -87.7, -80.4), y + 1.35, y + 1.5); }
  for (const v of [-88.2, -80]) { const y = ground(104.5, v); block('plain', 'rim', r(103.9, 105.1, v - 0.5, v + 0.5), y - 1, y + 1.9); }

  const cell = canvas(128, 128, (g) => { g.fillStyle = '#f3f1eb'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#64757f'; g.fillRect(14, 30, 100, 58); g.fillStyle = '#93a5ad'; g.fillRect(14, 30, 100, 16); g.fillStyle = '#eceae3'; g.fillRect(62, 30, 4, 58); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, 9, 128); g.fillStyle = '#d2cfc6'; g.fillRect(9, 0, 3, 128); g.fillStyle = '#dedbd2'; g.fillRect(12, 122, 116, 6); });
  const gym = canvas(128, 128, (g) => { g.fillStyle = '#e4ebee'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#d3dde2'; g.fillRect(0, 0, 5, 128); });
  for (const t of [cell, gym]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const mats = { win: std({ map: cell }), gym: std({ map: gym }), plain: std({ color: 0xece7dc }), rim: std({ color: 0xf6f3ea }), roof: std({ color: 0xb9b6ae }), white: std({ color: 0xfbfbf8 }), carW: std({ color: 0xf4f4f2 }), carD: std({ color: 0x3b3f45 }), carB: std({ color: 0x46607f }), carR: std({ color: 0x9c3a35 }), glass: std({ color: 0x2c343a }), gate: std({ color: 0x6d7276 }), shed: std({ color: 0x77787a }), bench: std({ color: 0xe8edf2 }), step: std({ color: 0xbfbcb4 }), deck: std({ color: 0xe9e4d8 }), water: std({ color: 0x35b4c4, roughness: 0.25 }), house: std({ color: 0xdcd7cc }), houseTop: std({ color: 0xc9c4b9 }) };
  for (const k in bags) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bags[k].p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(bags[k].t, 2)); g.computeVertexNormals(); add(g, mats[k]); }

  // ---- 台の側面 ----
  const side = [], ring = []; const n = 80, base = -9;
  for (let i = 0; i < n; i++) ring.push([B.u0 + (B.u1 - B.u0) * i / n, B.v0]); for (let i = 0; i < n; i++) ring.push([B.u1, B.v0 + (B.v1 - B.v0) * i / n]);
  for (let i = 0; i < n; i++) ring.push([B.u1 - (B.u1 - B.u0) * i / n, B.v1]); for (let i = 0; i < n; i++) ring.push([B.u0, B.v1 - (B.v1 - B.v0) * i / n]);
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], p = [a[0], base, -a[1]], q = [b[0], base, -b[1]], s = [b[0], ground(...b), -b[1]], t = [a[0], ground(...a), -a[1]]; side.push(...p, ...q, ...s, ...p, ...s, ...t); });
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(side, 3)); sg.computeVertexNormals(); add(sg, std({ color: 0x7b2234 }), false);

  // ---- ネット ----
  const mesh = canvas(64, 64, (g) => { g.strokeStyle = 'rgba(38,104,100,.75)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); g.fillStyle = 'rgba(70,140,134,.16)'; g.fillRect(0, 0, 64, 64); }); mesh.wrapS = mesh.wrapT = THREE.RepeatWrapping;
  const netMat = new THREE.MeshBasicMaterial({ map: mesh, transparent: true, side: THREE.DoubleSide, depthWrite: false }), post = [];
  const net = (pts, h, topY) => { const p = [], t = []; let run = 0;
    for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 6));
      for (let j = 0; j < k; j++) { const q = (x) => [a[0] + (b[0] - a[0]) * x / k, a[1] + (b[1] - a[1]) * x / k], c = q(j), d = q(j + 1), yc = ground(...c), yd = ground(...d), hc = topY ? topY - yc : h, hd = topY ? topY - yd : h, w = L / k / 1.5, H2 = (hc + hd) / 3;
        p.push(c[0], yc, -c[1], d[0], yd, -d[1], d[0], yd + hd, -d[1], c[0], yc, -c[1], d[0], yd + hd, -d[1], c[0], yc + hc, -c[1]); t.push(run, 0, run + w, 0, run + w, H2, run, 0, run + w, H2, run, H2); run += w; post.push([c[0], yc, c[1], hc]); } }
    const e = pts[pts.length - 1]; post.push([e[0], ground(...e), e[1], topY ? topY - ground(...e) : h]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); root.add(new THREE.Mesh(g, netMat)); };
  net([[87.8, 4], [88.5, -2.5], [100, -10.7], [107, -8.6]], 0, 16.6);
  net([[80, 96.5], [82, 60], [84, 36], [87.8, 4]], 0, 13.3); net([[107, -8.6], [134, -0.5], [193, 13]], 0, 13.3);
  // 観客席の両はしの、ネットで囲った所
  net([[128, -2.6], [134.5, -0.7], [135.4, -4], [128.9, -5.9], [128, -2.6]], 3.2); net([[80.3, 26.5], [84.6, 26.5], [84.2, 31.5], [79.9, 31.5], [80.3, 26.5]], 3.2);
  net([[80, 96.5], [118, 97.5], [135, 95.5], [151, 89], [164, 80], [176, 66.5], [184, 50.5], [190, 32], [193, 13]], 5);
  net([[-79, 21], [-99, 23], [-99, 44], [-97.5, 51], [-86, 64], [-69, 79], [-61, 92], [80, 96.5]], 5); net([[-104, 20], [-108, 39], [-106, 48], [-101, 62], [-89, 79]], 2);
  net([[130, -41.5], [197, -41.5], [197, -80], [130, -80], [130, -41.5]], 4); net([[149, -1], [149, -37], [193, -37], [192, 6], [169.5, 5], [169.5, -37]], 4); net([[149, -1], [169.5, 0]], 4);
  net([[108.5, -38.2], [132.8, -38.2]], 2.5); net([[-104, 14], [-104, -5]], 1.8);
  const pg = new THREE.CylinderGeometry(0.16, 0.16, 1, 6); pg.translate(0, 0.5, 0);
  const pi = new THREE.InstancedMesh(pg, std({ color: 0x3f6f6b }), post.length), M = new THREE.Matrix4();
  post.forEach((q, i) => pi.setMatrixAt(i, M.makeScale(1, q[3], 1).setPosition(q[0], q[1], -q[2]))); pi.castShadow = true; root.add(pi);

  // ---- 照明とサッカーゴール、校舎の丸屋根 ----
  const lamp = std({ color: 0xf2f4f5 }), pole = std({ color: 0x8b9296 }), box = (w, h, d, m, u, y, v, a = 0) => { const o = add(new THREE.BoxGeometry(w, h, d), m); o.position.set(u, y, -v); o.rotation.y = a; return o; };
  for (const [u, v, h, a] of [[82.5, 31, 0, 1.5], [85, 13, 0, 1.5], [115.8, -9.5, 0, 0.27], [132.3, -5.2, 0, 0.27], [146, -58, 9, 1.57], [162, -58, 9, 1.57], [178, -58, 9, 1.57]]) { const y = ground(u, v), k = h || 16.5 - y; box(0.35, k, 0.35, pole, u, y + k / 2, v, a); box(3, 1.3, 0.5, lamp, u, y + k, v, a); }
  for (const u of [-53, 53]) { const y = ground(u, 60); for (const v of [56.3, 63.7]) box(0.25, 2.4, 0.25, lamp, u, y + 1.2, v); box(0.25, 0.25, 7.6, lamp, u, y + 2.4, 60); }
  const dome = add(new THREE.SphereGeometry(3, 20, 10, 0, 7, 0, Math.PI / 2), std({ color: 0xa9aaa5 })); dome.position.set(-16.5, G + 6, -12.5);

  // ---- 木 ----
  const T = data.trees, crown = new THREE.IcosahedronGeometry(1, 1), stem = new THREE.CylinderGeometry(0.25, 0.32, 1, 5); stem.translate(0, 0.5, 0);
  const ci = new THREE.InstancedMesh(crown, std({ flatShading: true }), T.length), si = new THREE.InstancedMesh(stem, std({ color: 0x6d5640 }), T.length), col = new THREE.Color();
  T.forEach(([u, v, h, k], i) => { const y = ground(u, v), z = (i * 7919 % 97) / 97, w = h * (0.36 + z * 0.12);
    si.setMatrixAt(i, M.makeScale(1, h * 0.5, 1).setPosition(u, y, -v)); ci.setMatrixAt(i, M.makeScale(w, h * 0.4, w).setPosition(u, y + h * 0.65, -v));
    ci.setColorAt(i, col.set(['#5f7f45', '#8a8f45', '#b5653a'][k]).offsetHSL(0, 0, (z - 0.5) * 0.07)); });
  ci.castShadow = si.castShadow = true; ci.receiveShadow = true; root.add(si, ci);

  const spot = (name, u, v, h) => ({ name, at: new THREE.Vector3(u, ground(u, v) + h, -v) });
  return { root, bounds: B, spots: [spot('野球場', 130, 52, 4), spot('校舎', -20, -4, 27), spot('体育館', 48, -20, 22), spot('グラウンド', -4, 57, 4), spot('テニスコート', 164, -56, 6), spot('入口', 106, -84, 5), spot('プール', 58, 9, 20)] };
}
