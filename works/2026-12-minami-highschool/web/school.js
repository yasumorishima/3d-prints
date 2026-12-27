// 横浜市立南高校の模型を組み立てる。座標は校舎の向きに合わせた u(東寄り)・v(北寄り) のメートル。高さは標高から 60 m を引いた値。
export function buildSchool(THREE, data) {
  const root = new THREE.Group(), Y0 = 60, B = { u0: -128, u1: 220, v0: -108, v1: 132 };
  const D = data.dem;
  const raw = (u, v) => {
    const x = Math.min(D.nu - 1.001, Math.max(0, (u - D.u0) / D.step)), y = Math.min(D.nv - 1.001, Math.max(0, (v - D.v0) / D.step));
    const i = x | 0, j = y | 0, a = x - i, b = y - j, h = (p, q) => D.h[q * D.nu + p];
    return (1 - a) * (1 - b) * h(i, j) + a * (1 - b) * h(i + 1, j) + (1 - a) * b * h(i, j + 1) + a * b * h(i + 1, j + 1) - Y0;
  };
  // 野球場は掘り下げてある。A=バックネットの両角、E=青い壁の外野側の端（写真と航空写真から）
  const A3 = [88.8, -1.2], A1 = [100.2, -9.4], E1 = [135, -0.1], E3 = [84.3, 34.5], C1 = [192, 13.5], C3 = [80.2, 95.5], F0 = 2.9;
  const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L, L]; };
  // 壁の線に沿った s（端からの距離）と、外向きの w で場所を出す
  const rail = (a, b, sg) => { const d = unit(a, b); return (s, w) => [a[0] + d[0] * s + sg * d[1] * w, a[1] + d[1] * s - sg * d[0] * w]; };
  const S1 = rail(E1, A1, -1), S3 = rail(E3, A3, 1), SB = rail(A3, A1, 1), K1 = rail(E1, C1, 1), K3 = rail(E3, C3, -1);
  const LW = unit(E1, A1)[2], LB = unit(A3, A1)[2], L1 = unit(E1, C1)[2], L3 = unit(E3, C3)[2];
  const near = (f, L, u, v) => { const o = f(0, 0), d = f(1, 0), n = f(0, 1), x = u - o[0], y = v - o[1]; return [x * (d[0] - o[0]) + y * (d[1] - o[1]), x * (n[0] - o[0]) + y * (n[1] - o[1])]; };
  // レフトポールの脇の階段。校庭（東西の道の隅）から野球場の角へ下りる。ST は s=下りる向き、w=北向き（航空写真・空撮・測量の標高から）
  const TOP = [66.5, 91.9], FOOT = [77.3, 96.0], ST = rail(TOP, FOOT, -1), LS = unit(TOP, FOOT)[2], YT = 7.15, stairY = (s) => YT + (F0 - YT) * Math.min(1, Math.max(0, s / LS));
  const bank = (s, w) => { const t = Math.min(1, Math.max(0, (-w - 1.4) / 5)); return (stairY(s) + 0.25) * (1 - t) + YT * t; };
  const endK3 = (w) => { const a = ST(0, -1.2), b = ST(1, -1.2), f = (s) => { const q = K3(s, w); return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); }; return -f(0) / (f(1) - f(0)); };
  const yEnd = (w) => { const [s] = near(ST, LS, ...K3(endK3(w), w)); return stairY(s) + 0.28; };
  const END = [L3 - 2.8, endK3(2.9), endK3(5.7)];
  const inPoly = (p, u, v) => { let q = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > v) !== (p[j][1] > v) && u < (p[j][0] - p[i][0]) * (v - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) q = !q; return q; };
  const FIELD = [A3, A1, E1, C1, [189, 32], [183, 50], [175, 66], [163, 79], [150, 88], [135, 94], [118, 96.5], C3, E3];
  const pits = [FIELD, ...[[S1, LW], [S3, LW], [SB, LB], [K1, L1], [K3, L3]].map(([f, L]) => [f(-0.5, 0), f(L + 0.5, 0), f(L + 0.5, 3.7), f(-0.5, 3.7)]), ...[S1, S3].map((f) => [f(-0.4, 0), f(9.2, 0), f(9.2, 5.3), f(-0.4, 5.3)])];
  const rims = [[S1, LW], [S3, LW], [SB, LB], [K1, L1], [K3, L3]];
  const ground = (u, v) => {
    const h = raw(u, v); { const [s, w] = near(ST, LS, u, v); if (s > -0.2 && s < LS + 3 && Math.abs(w) < 1.6) return Math.min(h, stairY(s + 0.8) - 0.6 + (s > LS ? 0.6 : 0)); if (s > -0.2 && s < LS + 1 && w > -7 && w < 0 && near(K3, L3, u, v)[1] > -0.5) return near(K3, L3, u, v)[1] > 5.2 ? bank(s, w) - 0.12 : Math.min(h, F0); } if (u < 70 || u > 202 || v < -22 || v > 100) return h;
    for (const p of pits) if (inPoly(p, u, v)) return Math.min(h, F0);
    for (const [f, L] of rims) { const [s, w] = near(f, L, u, v); if (w > 0 && w < (L > 40 ? 5.6 : 7.6) && s > -0.5 && s < L + (L > 40 ? 0.5 : 4)) return L > 40 ? 7.1 : Math.min(h, 6.7); }
    let m = h; for (const [f, L] of rims) { const [s, w] = near(f, L, u, v); if (s > -3 && s < L + 3 && w > 0 && w < 10) m = Math.max(m, raw(...f(s, 10))); }
    return m;
  };
  // 駐車場とテニスコートの間の庭：芝生・歩道・道・生け垣・石・木（真上の拡大写真から。garden.py で作る）
  const GARDEN = {"lawn":[[101.9,-42.4],[118.4,-41.3],[122.8,-41.6],[126.5,-43.6],[129.7,-42.5],[129.7,-48.4],[129.9,-60.2],[130.0,-78.6],[124.9,-83.3],[117.1,-83.7],[112.4,-79.7],[106.6,-77.8],[96.3,-77.6],[90.1,-77.6],[89.1,-68.4],[89.6,-60.1],[89.8,-56.0],[91.7,-53.3],[92.2,-46.3],[94.7,-43.6]],"pave":[[101.9,-42.4],[118.4,-41.3],[122.8,-41.6],[126.5,-43.6],[129.8,-42.2],[129.3,-38.5],[118.9,-38.5],[110.7,-38.4],[100.9,-38.8],[94.9,-40.1],[90.6,-39.9],[86.7,-46.7],[87.4,-52.3],[87.7,-69.7],[89.6,-69.3],[89.6,-60.1],[89.8,-56.0],[91.7,-53.3],[92.2,-46.3],[94.7,-43.6]],"mouth":[[94.3,-43.8],[96.4,-46.3],[100.1,-49.5],[100.7,-50.5],[99.4,-51.2],[98.0,-50.4],[95.8,-48.1],[91.8,-46.3]],"ne":[[99.0,-49.4],[101.3,-49.7],[104.8,-49.0],[109.2,-48.6],[113.6,-48.0],[117.4,-47.5],[119.9,-47.0],[122.1,-45.8],[124.9,-43.9],[127.4,-42.6]],"south":[[99.7,-50.2],[99.9,-52.4],[99.6,-54.7],[99.3,-56.9],[98.9,-59.4],[98.7,-62.1],[98.1,-64.5],[97.1,-66.2],[95.2,-67.7],[93.3,-68.7],[91.4,-69.1],[89.4,-68.6]],"floor":[[109.7,-59.9],[117.3,-58.7],[119.0,-51.3],[121.3,-47.8],[125.5,-46.0],[129.7,-48.4],[129.9,-60.2],[130.0,-78.6],[124.9,-83.3],[117.1,-83.7],[112.4,-79.7],[106.6,-77.8],[96.3,-77.6],[90.1,-77.6],[89.1,-68.4],[93.6,-68.9],[99.9,-63.8],[105.8,-60.8]],"out":[[119.6,-46.1],[122.6,-44.4],[124.6,-41.2],[129.4,-41.2],[129.4,-44.6],[126.2,-45.4],[122.6,-47.4],[120,-47.9]],"hedges":[[[86.8,-39.8],[87.4,-44.3]],[[87.5,-52.8],[87.5,-56.0],[87.7,-59.3],[87.7,-63.0],[87.9,-65.9],[87.6,-69.8]],[[95.0,-43.4],[95.2,-44.8],[96.8,-46.0],[98.4,-47.4]],[[92.9,-46.6],[92.6,-48.0],[93.0,-49.4]],[[95.5,-48.4],[96.6,-49.0]],[[92.1,-50.7],[94.0,-50.9],[96.9,-50.2]],[[91.9,-52.7],[94.7,-52.6]],[[89.9,-57.0],[90.6,-55.6],[92.5,-55.3],[94.1,-55.8]],[[111.3,-45.7],[112.8,-46.1]]],"upper":[[77.6,-77.8],[95.1,-77.3],[105.4,-77.5],[110.7,-79.0],[114.6,-82.0],[117.1,-84.2],[124.6,-83.8],[125.6,-89.2],[119.1,-88.7],[114.4,-87.8],[110.2,-83.7],[106.3,-82.0],[96.6,-80.9],[79.3,-80.3]],"stone":[[96.5,-43.8],[94.3,-50.1],[105.1,-53.0],[112.3,-58.3],[115.8,-49.4],[118.6,-59.1]],"lamp":[[114.1,-41.9],[103.3,-50.8],[87.5,-55.9]],"trees":[[102.9,-43.7,6,0],[106.5,-42.8,6.4,0],[106.5,-46.0,5.2,1],[98.8,-44.9,3.6,0],[112.1,-43.3,5,1],[121.7,-43.5,5,1],[127.0,-46.9,5.6,1],[122.3,-52.9,5.4,1],[126.4,-55.5,5.4,1],[123.0,-58.4,5.6,1],[106.7,-51.2,4.8,1],[98.6,-52.7,4.4,1],[102.3,-52.3,3.4,0],[100.6,-59.3,4.4,0],[114.1,-60.0,4.4,1],[105.4,-62.0,4.4,1],[96.8,-62.3,5.4,0],[91.9,-64.1,4.8,1],[112.5,-64.2,4.2,0],[117.6,-66.1,5,0],[123.7,-64.0,5,1],[123.1,-67.4,5,0],[119.2,-70.8,5.6,0],[125.1,-71.3,6,1],[126.9,-74.8,6,0],[107.6,-66.7,6.4,0],[110.3,-69.9,6.6,0],[112.4,-74.2,6.6,0],[106.2,-71.1,6.4,0],[103.3,-67.7,5.4,0],[102.4,-71.7,5.4,1],[108.0,-75.2,6,0],[113.0,-78.0,4.8,0],[100.1,-75.2,5.4,0],[98.6,-69.9,5,1],[93.9,-72.1,5.4,0],[90.3,-71.1,4.6,0],[124.8,-79.8,6.4,0],[127.1,-76.9,5,1]]};
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, ...o });
  const canvas = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };

  // ---- 地面の絵 ----
  const r = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const R = 8, W = (B.u1 - B.u0) * R, H = (B.v1 - B.v0) * R;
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
    fill(data.yard, '#cdb79f'); g.save(); path(data.yard); g.clip(); for (let k = 0; k < 14; k++) { line([[84 + k * 5, -24], [81 + k * 5, 2]], '#e3d5c2', 0.22); line([[80, -40 + k * 5], [150, -26 + k * 5]], '#e3d5c2', 0.22); } g.restore();
    // グラウンド
    const main = [[-57, 90.5], [75.5, 95], [80.5, 60], [82, 24], [-88, 24], [-88.5, 28]];
    fill(main, '#bfbbb2');
    fill([[52, 93.5], [75, 94.5], [76, 68]], '#b9ab7a'); fill([[58, 95.6], [60, 93.6], [63.8, 91.4], [66.2, 89], [70, 86.5], [75, 85], [75, 95], [70, 96.8]], '#9da56c');
    line([[-57.5, 89], [-84, 42], [-86.5, 31]], '#c4826a', 3);
    fill([[-83.5, 42.5], [-78.5, 39.5], [-84, 30], [-89, 33]], '#58c3ae');
    line([[-53, 86], [53, 86], [53, 34], [-53, 34]], '#d2cec4', 0.3, true);
    g.beginPath(); g.arc(-29, 60, 26, Math.PI / 2, Math.PI * 1.5); g.arc(40, 60, 26, -Math.PI / 2, Math.PI / 2); g.closePath(); g.strokeStyle = '#f6f0e2'; g.lineWidth = 0.5; g.stroke();
    // 野球場
    for (const [f, L] of rims) fill([f(-1, -0.5), f(L + 1, -0.5), f(L + 1, L > 40 ? 5 : 9), f(-1, L > 40 ? 5 : 9)], L > 40 ? '#b9b19c' : '#cdb79f');
    fill(FIELD, '#9fb274');
    g.save(); path(FIELD); g.clip();
    const rad = Math.PI / 180, dir = (d, r) => [HOME[0] + r * Math.cos(d * rad), HOME[1] + r * Math.sin(d * rad)];
    g.beginPath(); g.arc(MOUND[0], MOUND[1], 29, 0, 7); g.fillStyle = '#a27a5c'; g.fill(); fill([dir(11, 0), dir(11, 99), [200, 0], [110, -22]], '#a27a5c'); fill([dir(101, 0), dir(101, 97), [78, 97], [78, 0]], '#a27a5c');
    fill([[80, -14], [136, -4], [136, 6], [118, 10], [96, 24], [86, 36], [80, 36]], '#a27a5c');
    line([[82, 88], [100, 91], [118, 91.5], [134, 89], [148, 83], [160, 74.5], [171, 62], [178, 48], [183, 30]], '#cfcaa6', 0.6);
    line([dir(11, 0), dir(11, 97)], '#fbf7ec', 0.4); line([dir(101, 0), dir(101, 96)], '#fbf7ec', 0.4);
    const f = dir(11, 27.43), t = dir(101, 27.43), s = dir(56, 38.79);
     for (const b of [f, s, t]) { g.save(); g.translate(...b); g.rotate(11 * rad); g.fillStyle = '#fff'; g.fillRect(-0.7, -0.7, 1.4, 1.4); g.restore(); }
    g.beginPath(); g.arc(MOUND[0], MOUND[1], 2.75, 0, 7); g.fillStyle = '#b08a6a'; g.fill();
    g.beginPath(); g.arc(HOME[0], HOME[1], 3.9, 0, 7); g.fillStyle = '#ab8464'; g.fill(); g.strokeStyle = '#fbf7ec'; g.lineWidth = 0.25; g.stroke();
    g.save(); g.translate(...HOME); g.rotate(56 * rad); g.fillStyle = '#fff'; g.fillRect(-0.35, -0.35, 0.7, 0.7); g.strokeStyle = '#fbf7ec'; g.lineWidth = 0.15; for (const y of [-1.85, 0.65]) g.strokeRect(-0.95, y, 1.85, 1.2); g.restore();
    // 白い囲い（青い壁のドアの前）と、ネクストバッターズサークル
    fill([[76.8, 95.4], [79.8, 91], [81.6, 90.6], [82.6, 93.4], [84.6, 95.9], [80, 97.2]], '#a27a5c');
    g.save(); for (const f of [S1, S3]) { line([f(10.5, 0), f(10.5, -4.2), f(16, -4.2), f(16, 0)], '#fbf7ec', 0.16); const n = f(31, -2.2); g.beginPath(); g.arc(n[0], n[1], 1.5, 0, 7); g.fillStyle = '#8f8a82'; g.fill(); g.beginPath(); g.arc(n[0], n[1], 0.9, 0, 7); g.strokeStyle = '#fbf7ec'; g.lineWidth = 0.14; g.stroke(); }
    g.restore(); g.restore();
    // テニスコートなど
    fill([[130, -41], [197, -41], [197, -79], [130, -79]], '#bccaa0');
    fill([[150, -2], [169.5, -1], [169.5, -36], [150, -36]], '#bccaa0');
    for (const [m, n] of [[138, -58], [154, -58], [170, -58], [186, -58], [159.7, -18.5]]) { const w = '#fdfbf2', u = m - 5.485, x = m + 5.485, b = n - 11.89, t = n + 11.89; fill([[u, b], [x, b], [x, t], [u, t]], '#82b894'); line([[u, b], [x, b], [x, t], [u, t]], w, 0.28, true); line([[u - 0.9, n], [x + 0.9, n]], '#4f6a58', 0.35); for (const v of [n - 6.4, n + 6.4]) line([[u + 1.37, v], [x - 1.37, v]], w, 0.22); line([[m, n - 6.4], [m, n + 6.4]], w, 0.22); }
    fill([[169.5, 5], [192, 6], [193, -37], [169.5, -37]], '#8d9a62');
    line([[171.5, 2.5], [190.5, 2.5], [190.5, -35], [171.5, -35]], '#e8ead4', 0.3, true); line([[171.5, -16.2], [190.5, -16.2]], '#e8ead4', 0.3); g.beginPath(); g.arc(181, 2.5, 7.5, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(181, -35, 7.5, 0, Math.PI); g.stroke();
    line(data.lane, '#a5a29b', 3.2);
    fill([[83, -38.6], [88, -38.6], [89, -47], [88, -70], [82.5, -72], [84, -60]], '#a5a29b'); fill([[86, -38.6], [92, -38.6], [92, -48], [87, -48]], '#a5a29b'); fill(GARDEN.lawn, '#a9ad70'); fill(GARDEN.floor, '#a89b6c'); fill(GARDEN.upper, '#a59b92');
    fill(GARDEN.mouth, '#a3917f'); fill(GARDEN.out, '#a3917f'); line(GARDEN.ne, '#a3917f', 1.7, false); line(GARDEN.south, '#a3917f', 1.3, false); line(GARDEN.south.slice(-5), '#a3917f', 1.9, false); fill(GARDEN.pave, '#a5a29b');
    fill([[108.5, -23], [132, -23], [132, -38], [108.5, -38]], '#b9ad7c');
  });
  tex.generateMipmaps = true;
  const cutsOf = (a, b, p, q, big, small) => { const o = []; for (let x = a; x < b - 1e-6;) { o.push(x); x += x >= p && x < q ? small : big; } o.push(b); return o; };
  const us = cutsOf(B.u0, B.u1, 64, 140, 2, 0.8), vs = [...cutsOf(B.v0, 86, -16, 40, 2, 0.8).slice(0, -1), ...cutsOf(86, B.v1, 86, 101, 2, 0.8)], nu = us.length - 1, nv = vs.length - 1, pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = us[i], v = vs[j];
    pos.push(u, ground(u, v), -v); uv.push((u - B.u0) / (B.u1 - B.u0), (v - B.v0) / (B.v1 - B.v0));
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
  const block = (wall0, roof, poly, y0, y1, rim = 0) => {
    const p = ccw(poly);
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = (y1 - y0) / 4.05, wall = wall0 === 'win' && (Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) || L < 4) ? 'end' : wall0;
      quad(wall, [a[0], y0, -a[1]], [b[0], y0, -b[1]], [b[0], y1, -b[1]], [a[0], y1, -a[1]], Math.max(1, Math.round(L / 8.5)), h, -h);
      if (rim) { const n = [(b[1] - a[1]) / L * -0.45, (b[0] - a[0]) / L * 0.45], c = [b[0] + n[0], b[1] + n[1]], d = [a[0] + n[0], a[1] + n[1]], yr = y1 + rim, P = (q, y) => [q[0], y, -q[1]];
        quad('rim', P(a, y1), P(b, y1), P(b, yr), P(a, yr)); quad('rim', P(c, y1), P(d, y1), P(d, yr), P(c, yr)); quad('rim', P(a, yr), P(b, yr), P(c, yr), P(d, yr)); } });
    top(roof, p, y1);
  };
  const low = (p) => { let m = 1e9; for (let i = 0; i < p.length; i++) for (let k = 0; k < 6; k++) { const a = p[i], b = p[(i + 1) % p.length]; m = Math.min(m, ground(a[0] + (b[0] - a[0]) * k / 6, a[1] + (b[1] - a[1]) * k / 6)); } return m - 0.5; };
  const G = 7.5; // 校舎の敷地の標高 67.5 m
  const bld = (p, h, o = {}) => block(o.wall || 'win', o.roof || 'roof', p, low(p), G + h, o.rim ?? 1);
  // 校舎（高さは地面から）
  // 後ろの長い 2 棟（6 階・約 26 m）は、西の棟が手前に 10 m 出ている。前の棟は約 14 m
  bld(r(-98, -80, -6, 11.5), 11.4, { rim: 4.2 }); block('plain', 'rim', r(-88.6, -88.1, -5.6, 6), G + 11.4, G + 15); block('plain', 'rim', r(-97.6, -80.4, 5.6, 6.1), G + 11.4, G + 14.4); bld(r(-80, -76, -4, 9), 10); bld(r(-76, -66, -20, -10), 12.2);
  bld([[-76, -10], [-66, -10], [-66, -2], [-58, -2], [-58, 10], [-76, 10]], 14);
  bld([[-66, -20], [-32, -20], [-32, 1], [-58, 1], [-58, -2], [-66, -2]], 25.2);
  bld(r(-58, -32, 1, 10), 21.5); bld(r(-32, 14, -10, 1.5), 25.3); bld(r(-12, -3, 1.5, 7.5), 25.3);
  bld(r(-37, -28, -8, -2), 31, { wall: 'plain', rim: 3.4 }); bld(r(-63.5, -53.5, -10, -2.5), 28.4, { wall: 'plain', rim: 0.3 });
  bld(r(-29, -20, -30, -19), 10.6, { rim: 4.2 }); bld(r(-29, -20, -19, -10), 7.5, { rim: 7.3 }); bld(r(3.4, 14, 1.5, 3.5), 13); bld(r(14, 24, -1.5, 9), 13); bld(r(24, 34, 0, 7), 18); bld(r(34, 41, 0, 7), 14);
  bld([[-50, -30], [-20, -30], [-20, -39], [-3, -39], [-3, -53], [22, -53], [22, -62], [-4, -62], [-4, -60], [-20, -60], [-20, -58], [-29, -58], [-29, -54.5], [-37, -54.5], [-37, -46], [-50, -46]], 12.9, { rim: 0.8 });
  bld(r(-3, 14, -53, -49.5), 4); bld(r(-92, -84, -16, -10), 2.5, { wall: 'plain', rim: 0.3 }); bld([[10, -62], [19, -62], [17.5, -67], [11.5, -67]], 7, { wall: 'plain', rim: 0.4 });
  for (const p of [r(108.5, 129, -22.6, -22.2), [[129, -22.6], [130.6, -20.4], [130.2, -20.1], [128.8, -22.2]], [[130.6, -20.4], [133.5, -19.7], [133.5, -19.3], [130.2, -20.1]]]) block('plain', 'rim', p, low(p), 9.4);
  bld(r(-52, -50, -47.5, -28), 13.9, { wall: 'plain', rim: 0 });
  // グラウンド側の低い棟と通路
  bld(r(-76, -58, 10, 19.5), 3.6); bld(r(-58, -50, 10, 19.5), 0.3, { rim: 3.6, wall: 'plain' }); bld(r(-50, -42, 10, 19.5), 0.2, { rim: 3.6, wall: 'plain', roof: 'leaf' }); bld(r(-42, -32, 10, 19.5), 4);
  bld(r(-29, -12, 1.5, 14), 5); bld(r(-29, -12, 14, 19.5), 3.6); bld(r(-12, 4.5, 7.5, 19.5), 4.6); bld(r(-3, 4.5, 1.5, 7.5), 0.6, { rim: 4 }); bld(r(10, 24, 11, 19.5), 3.4); bld(r(24, 33, 7, 18.5), 6); bld(r(33, 41, 7, 18.5), 3.6, { rim: 3.2 });
  // グラウンドのふちの低い立ち上がりと手すり
  block('plain', 'rim', r(-76, 68, 21.6, 22), 6, 8.3); block('gate', 'gate', r(-76, 68, 21.76, 21.82), 9, 9.08); for (let u = -76; u <= 68; u += 3) block('gate', 'gate', r(u, u + 0.07, 21.76, 21.82), 8.3, 9.05);
  // 体育館（白い屋根）と屋上プール
  bld(r(24, 72.8, -35.9, 0), 19.6, { wall: 'plain', roof: 'white', rim: 0 });
  bld(r(41, 72.8, 0, 18.7), 16.8, { wall: 'gym', roof: 'deck', rim: 1.4 });
  quad('gymS', [24, G, 36.25], [72.8, G, 36.25], [72.8, G + 19.6, 36.25], [24, G + 19.6, 36.25]);
  // 東側：外へ倒れた壁、波板のひさし、1 階の壁
  { const Q = (k, v0, v1, a, b, w = 1) => quad(k, [a[0], G + a[1], -v0], [b[0], G + b[1], -v0], [b[0], G + b[1], -v1], [a[0], G + a[1], -v1]);
    const face = (k, v0, v1, lo, hi, w) => quad(k, [lo[0], G + lo[1], -v0], [lo[0], G + lo[1], -v1], [hi[0], G + hi[1], -v1], [hi[0], G + hi[1], -v0], w);
    for (const [v0, v1, h] of [[-36, 0, 19.6], [0, 18.7, 18.2]]) {
      const hi = [75.9 - (h - 8.6) * 0.255, h]; face(v0 < 0 ? 'leanW' : 'lean', v0, v1, [75.9, 8.6], hi, v0 < 0 ? 4 : 2); face('ribs', v0, v1, [78.2, 4.2], [75.9, 8.6], (v1 - v0) / 0.9); face(v0 < 0 ? 'plain' : 'low1', v0, v1, [76.8, -1], [76.8, 4.6], 4); if (v0 < 0) { block('glass', 'glass', r(76.7, 76.87, -11, -1), G + 1.1, G + 3.1); for (let v = -32; v < -13; v += 5) block('glass', 'glass', r(76.7, 76.87, v, v + 2), G + 1.2, G + 2.9); } else block('glass', 'glass', r(76.7, 76.9, 0.8, 4.2), G - 0.2, G + 3.2);
      quad(h > 19 ? 'white' : 'deck', [72, G + h, -v0], [hi[0], G + h, -v0], [hi[0], G + h, -v1], [72, G + h, -v1]);
      quad('soffit', [76.8, G + 4.25, -v1], [78.2, G + 4.2, -v1], [78.2, G + 4.2, -v0], [76.8, G + 4.25, -v0]); }
    for (const [v, s, h] of [[-36, 1, 19.6], [18.7, -1, 18.2], [0, -1, 19.6]]) { const P = [[72.6, -1], [76.8, -1], [76.8, 4.2], [78.2, 4.2], [75.9, 8.6], [75.9 - (h - 8.6) * 0.255, h], [72.6, h]].map(([a, b]) => [a, G + b, -v]); for (const f of [[0, 1, 2], [0, 2, 4], [2, 3, 4], [0, 4, 5], [0, 5, 6]]) tri('plain', (s > 0 ? f : [...f].reverse()).map((i) => P[i])); } }
  for (const o of [33, 41.3, 49.6, 57.9, 66.2]) for (const x of [0, 2.7]) block('roof', 'blueK', r(o + x, o + x + 1, -3.6, -2.6), G + 19.5, G + 20.1);
  top('water', ccw(r(45, 70, 3, 15.5)), G + 16.95);
  // 屋上の設備
  for (const [u, v, w, d, y] of [[-17, -4, 5, 2, 25.3], [-7, -2.5, 4, 5, 25.3], [-59, -14, 5, 3.5, 25.2], [-26, -51, 5, 4, 12.9], [-10, -45, 9, 3, 12.9], [-89, 8.7, 9, 3, 11.4]]) block('plain', 'roof', r(u - w / 2, u + w / 2, v - d / 2, v + d / 2), G + y, G + y + 1.8);
  const shedRoof = (u0, u1, v0, v1, ur, hl, hr, hm) => { const y = Math.min(ground(u0, v0), ground(u1, v1)), Z = [v0, v1], prof = [[u0, hl], [ur, hm], [u1, hr]]; block('plain', 'white', r(u0 + 0.3, u1 - 0.3, v0 + 0.3, v1 - 0.3), y - 1, y + Math.min(hl, hr) - 0.1);
    for (let i = 0; i < 2; i++) { const [a, h] = prof[i], [b, k] = prof[i + 1]; quad('white', [a, y + h, -v0], [b, y + k, -v0], [b, y + k, -v1], [a, y + h, -v1]); quad('shed', [a, y + h - 0.25, -v0], [b, y + k - 0.25, -v0], [b, y + k, -v0], [a, y + h, -v0]); quad('shed', [b, y + k - 0.25, -v1], [a, y + h - 0.25, -v1], [a, y + h, -v1], [b, y + k, -v1]);
      const m = Math.min(hl, hr) - 0.1; quad('plain', [a, y + m, -v0 - 0.3], [b, y + m, -v0 - 0.3], [b, y + k - 0.2, -v0 - 0.3], [a, y + h - 0.2, -v0 - 0.3]); quad('plain', [b, y + m, -v1 + 0.3], [a, y + m, -v1 + 0.3], [a, y + h - 0.2, -v1 + 0.3], [b, y + k - 0.2, -v1 + 0.3]); }
    quad('shed', [u0, y + hl, -v0], [u0, y + hl, -v1], [u0, y + hl - 0.25, -v1], [u0, y + hl - 0.25, -v0]); quad('shed', [u1, y + hr, -v1], [u1, y + hr, -v0], [u1, y + hr - 0.25, -v0], [u1, y + hr - 0.25, -v1]); };
  shedRoof(101.4, 110, -38.8, -22.5, 109, 3.6, 5.4, 5.6); shedRoof(133.7, 145, -38.8, -22, 135, 4.6, 3.4, 5);
  // まわりの建物。校内の小さな建物は明るく
  for (const [b, t, p] of data.houses) {
    const cu = p.reduce((s, q) => s + q[0], 0) / p.length, cv = p.reduce((s, q) => s + q[1], 0) / p.length;
    if ([[97.6, -23.2], [15.7, -50], [-42, -45], [-25.8, -57.2], [-89.4, 4.4], [-16.9, -14]].some(([a, b]) => Math.hypot(cu - a, cv - b) < 1)) continue; const front = cu > 0 && cu < 22 && cv < -60 && cv > -71; const inside = front || cu > -95 && cu < 150 && cv > -40 && cv < 40; if (inside && cu > -25 && cu < 60 && cv < 0) { if (t - Y0 > 15) continue; }
    if (Math.hypot(cu + 89.5, cv - 56.4) < 3) { block('plain', 'shed', p, low(p), low(p) + 4); continue; }
    if (Math.hypot(cu - 72.5, cv - 24) < 4 || cu > 100 && cu < 147 && cv > -40 && cv < -21) continue;
    block(front ? 'win' : inside ? 'plain' : 'house', front ? 'roof' : inside ? 'white' : 'houseTop', p, low(p), t - Y0, front ? 0.8 : 0);
  }

  // ---- 野球場：青い壁・くりぬいたベンチ・観客席（写真のとおり） ----
  const DK = 6.2, seg = (f, s0, s1, w0, w1) => [f(s0, w0), f(s1, w0), f(s1, w1), f(s0, w1)];
  const chain = [], AI = [[9.6, 16.8], [18.2, 23.7], [25.1, 32], [33.4, 35.8]];
  for (const [f, one] of [[S1, true], [S3, false]]) { const DUG = one ? [18, 29.6] : [17.5, 28.8];
    for (const s of [DUG[0], DUG[1] - 0.12]) block('blueD', 'blueD', seg(f, s, s + 0.12, 0.03, 2.4), F0 - 0.3, F0 + 2.2);
    // 下の段（中をくりぬくので 3 つに分ける）。s 0〜9.2 はフィールドへ下りる階段
    for (const [s0, s1] of [[9.2, DUG[0]], [DUG[1], LW]]) block('blue', 'step', seg(f, s0, s1, 0, 1.6), F0 - 0.6, DK);
    block('blue', 'step', seg(f, DUG[0], DUG[1], 0, 2.4), F0 + 2.15, DK); block('blueD', 'step', seg(f, DUG[0], DUG[1], 2.3, 2.6), F0 - 0.6, DK - 0.1);
    block('soffit', 'soffit', seg(f, DUG[0], DUG[1], 0.05, 2.3), F0 - 0.5, F0 + 0.04);
    block('bench', 'bench', seg(f, DUG[0] + 0.4, DUG[1] - 0.4, 1.5, 2.0), F0 + 0.38, F0 + 0.5); block('bench', 'bench', seg(f, DUG[0] + 0.4, DUG[1] - 0.4, 2.12, 2.2), F0 + 0.6, F0 + 1.05);
    for (let s = DUG[0] + 0.7; s < DUG[1]; s += 1.4) block('blueD', 'blueD', seg(f, s, s + 0.1, 1.6, 1.9), F0, F0 + 0.4);
    block('green', 'green', seg(f, DUG[0] + 1, DUG[1], 0.1, 0.17), F0 + 0.85, F0 + 0.95); for (let s = DUG[0] + 1; s <= DUG[1]; s += 1.15) block('green', 'green', seg(f, s, s + 0.07, 0.1, 0.17), F0, F0 + 0.9);
    // 壁のドア 3 つと、バックネット側のクッション
    for (const [a, b, h, k] of [[2.2, 3.5, 2.1, 'teal'], [6.4, 8.1, 2.2, 'glass'], [11.9, 14.1, 2.2, 'blueD']]) block(k, k, seg(f, a, b, -0.06, 0.1), F0, F0 + h);
    for (let s = DUG[1] + 0.05; s < LW - 0.3; s += 1.45) block('pad', 'pad', seg(f, s, Math.min(LW - 0.05, s + 1.38), -0.16, 0.05), F0 + 0.1, DK - 0.35);
    // 階段の囲い
    block('blue', 'blue', seg(f, 0, 9.2, 0, 0.35), F0 - 0.6, DK + 0.1); block('blue', 'blue', seg(f, 0, 9.2, 4.6, 4.9), F0 - 0.6, 8.2); block('blue', 'blue', seg(f, 0, 0.35, 0, 4.9), F0 - 0.6, DK + 0.9);
    for (let k = 0; k < 14; k++) block('step', 'step', seg(f, 2.2 + k * 0.5, 9.2, 0.35, 4.6), F0 - 0.6 + k * 0.236, F0 + (k + 1) * 0.236);
    // 段と長いす。一塁側は通路で 3 つに分かれ、三塁側は続いている
    for (let k = 0; k < 3; k++) { const w = 1.6 + k * 1.05, y = DK + 0.38 * (k + 1); block('step', 'step', seg(f, 9.2, LW, w, w + 1.05), F0 - 0.6 + (k ? 1 : 3.6), y);
      for (const [a, b] of AI) for (let s = a; s < b - 0.5; s += 2.8) block('bench', 'bench', seg(f, s, Math.min(b, s + 2.74), w + 0.35, w + 0.72), y + 0.3, y + 0.42);
      for (const s of [17.5, 24.4, 32.7]) block('step', 'step', seg(f, s - 0.55, s + 0.55, w + 0.55, w + 1.05), y - 0.1, y + 0.19); }
    for (const [a, b] of [[9.2, 16.9], [18.1, 23.8], [25, 32.1], [33.3, LW + 1.2]]) block('blue', 'blue', seg(f, a, b, 4.75, 4.95), F0, 8.35);
    { const n = 16; for (let i = 0; i < n; i++) { const a = (LW + 3) * i / n, b = (LW + 3) * (i + 1) / n, h = (s) => Math.max(raw(...f(s, 7.5)), DK + 0.9) + 0.05, p = (s, w) => { const q = f(s, w); return [q[0], h(s), -q[1]]; }, q = [p(a, 4.9), p(b, 4.9), p(b, 7.6), p(a, 7.6)]; if (one) quad('pave', q[1], q[0], q[3], q[2]); else quad('pave', ...q); } }
    chain.push([f(0, 0.12), f(LW, 0.12)]);
    // 外野側の、斜めの青い石積み
    const [g, L] = one ? [K1, L1] : [K3, L3], n = 24, P = (s, w, y) => { const q = g(s, w); return [q[0], y, -q[1]]; };
    for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n, ya = 7.15, yb = 7.15, e = one ? [L, L, L] : END, A = e.map((x) => x * i / n), Z = e.map((x) => x * (i + 1) / n), f = (y, w, k) => (one || k < n - 2 ? y : y + (yEnd(w) - y) * (k - n + 2) / 2), t = [P(A[0], 0, F0 - 0.5), P(Z[0], 0, F0 - 0.5), P(Z[1], 2.9, f(yb + 0.15, 2.9, i + 1)), P(A[1], 2.9, f(ya + 0.15, 2.9, i))], u = [t[3], t[2], P(Z[2], 5.7, f(yb + 0.12, 5.7, i + 1)), P(A[2], 5.7, f(ya + 0.12, 5.7, i))]; if (!one) { const d = (q) => [q[0], q[1] - 2.2, q[2]]; quad('cap', u[2], u[3], d(u[3]), d(u[2])); quad('cap', u[3], u[2], d(u[2]), d(u[3])); }
      if (one) { quad('stone', ...t, (b - a) / 2.4, 2); quad('cap', ...u); } else { quad('stone', t[1], t[0], t[3], t[2], (b - a) / 2.4, 2); quad('cap', u[1], u[0], u[3], u[2]); } }
  }
  // レフトポールの脇の階段
  { const n = 26, P = (s, w, y) => { const q = ST(s, w); return [q[0], y, -q[1]]; }, both = (k, a, b, c, d) => { quad(k, a, b, c, d); quad(k, d, c, b, a); };
    for (let k = 0; k < n; k++) block('step', 'step', seg(ST, LS * k / n, LS * (k + 1) / n, -1.2, 1.2), stairY(LS * k / n) - 1.1, YT - (YT - F0) * (k + 1) / n + 0.02), block('gate', 'gate', seg(ST, LS * (k + 1) / n - 0.09, LS * (k + 1) / n + 0.005, -1.19, 1.19), YT - (YT - F0) * (k + 1) / n - 0.05, YT - (YT - F0) * (k + 1) / n + 0.035);
    // 北側の壁は角まで高く、その先で下がる。南側の壁は斜めの石積みの端につながる
    block('blue', 'pave', seg(ST, -0.2, LS + 0.3, 1.2, 1.45), F0 - 0.8, YT + 0.55); { const m = 12; for (let k = 0; k < m; k++) { const a = LS * k / m, b = LS * (k + 1) / m, ya = stairY(a) + 0.3, yb = stairY(b) + 0.3; both('blue', P(a, -1.2, F0 - 1), P(b, -1.2, F0 - 1), P(b, -1.2, yb), P(a, -1.2, ya)); both('blue', P(a, -1.45, F0 - 1), P(b, -1.45, F0 - 1), P(b, -1.45, yb), P(a, -1.45, ya)); quad('white', P(a, -1.45, ya), P(b, -1.45, yb), P(b, -1.2, yb), P(a, -1.2, ya)); } const c = LS; both('blue', P(c, -1.45, F0 - 1), P(c, -1.2, F0 - 1), P(c, -1.2, F0 + 0.3), P(c, -1.45, F0 + 0.3)); }
    const N = ST(LS + 0.3, 1.32), X = [88, 98], V = (q, y) => [q[0], y, -q[1]]; both('blue', V(N, F0 - 0.8), V(X, F0 - 0.8), V(X, 4.1), V(N, YT + 0.5));
    const a = K3(END[0], 0), b = K3(END[1], 2.9); both('blue', V(b, F0 - 0.8), V(a, F0 - 0.8), V(a, F0), V(b, yEnd(2.9))); }
  // バックネットの下の壁と段、放送席の小屋（緑の屋根）
  block('blue', 'step', seg(SB, 0, LB, 0, 1.6), F0 - 0.6, DK); for (let s = 0.1; s < LB - 0.3; s += 1.4) block('pad', 'pad', seg(SB, s, Math.min(LB - 0.05, s + 1.33), -0.16, 0.05), F0 + 0.1, DK - 0.35);
  block('step', 'step', seg(SB, -1, LB + 1, 1.6, 4.75), F0, DK + 0.38); for (let k = 0; k < 3; k++) for (const [a, b] of [[-0.6 - k * 0.4, 3], [11.2, LB + 0.6 + k * 0.4]]) block('bench', 'bench', seg(SB, a, b, 1.95 + k * 1.05, 2.32 + k * 1.05), DK + 0.68 + k * 0.38, DK + 0.8 + k * 0.38);
  for (let k = 1; k < 3; k++) for (const [a, b] of [[-1.6, 3.2], [11, LB + 1.6]]) block('step', 'step', seg(SB, a, b, 1.6 + k * 1.05, 4.75), DK, DK + 0.38 * (k + 1));
  block('pave', 'pave', seg(SB, -5, LB + 5, 4.75, 7.8), 4, 7.14);
  { const a = SB(2.2, 4.4), b = SB(4, 4.4), P = (q, y) => [q[0], y, -q[1]]; quad('sbo', P(a, DK + 2.2), P(b, DK + 2.2), P(b, DK + 3.9), P(a, DK + 3.9)); quad('board', P(b, DK + 2.2), P(a, DK + 2.2), P(a, DK + 3.9), P(b, DK + 3.9)); }
  // 弓道場の南の塀：低い白い壁と縦の格子
  { const y = ground(121, -38.5); block('plain', 'rim', r(110, 133.7, -38.6, -38.3), y - 1, y + 0.6); for (let u = 110.2; u < 133.6; u += 0.8) block('gate', 'gate', r(u, u + 0.45, -38.5, -38.42), y + 0.6, y + 2.3); }
  block('plain', 'teal', seg(SB, 4.6, 9, 1.9, 4.6), DK, DK + 2.6); block('glass', 'teal', seg(SB, 5, 8.6, 1.84, 1.9), DK + 1.1, DK + 2); block('teal', 'teal', seg(SB, 4.3, 9.3, 1.5, 4.9), DK + 2.6, DK + 2.75);
  chain.push([SB(0, 0.12), SB(LB, 0.12)]);
  // スコアボード（左中間の奥）
  { const f = rail([140, 92.3], [127.5, 95.2], 1), y = F0; block('board', 'board', seg(f, 0.8, 11.8, 0.5, 0.75), y + 1.4, y + 4.2); block('board', 'board', seg(f, 6.6, 9.1, 0.5, 0.75), y + 4.2, y + 6.3);
    const a = f(0.8, 0.48), b = f(11.8, 0.48); quad('score', [b[0], y + 1.4, -b[1]], [a[0], y + 1.4, -a[1]], [a[0], y + 4.2, -a[1]], [b[0], y + 4.2, -b[1]]); const p = f(6.6, 0.48), q = f(9.1, 0.48); quad('sbo', [q[0], y + 4.2, -q[1]], [p[0], y + 4.2, -p[1]], [p[0], y + 6.3, -p[1]], [q[0], y + 6.3, -q[1]]);
    for (const s of [1.5, 4.5, 7.8, 11]) block('green', 'green', seg(f, s, s + 0.2, 0.75, 0.95), y - 0.4, y + 4); }
  // 駐車場の西のふちの花だん
  for (let k = 0; k < 11; k++) { const u = 33.5 + 0.2 * k * 0.6 - (k > 7 ? (k - 7) * -1 : 0), v = -46 - k * 2.4, y = ground(u, v); block('plain', 'leaf', r(u - 0.45, u + 0.45, v - 0.8, v + 0.8), y - 0.2, y + 0.6); }
  // 庭の生け垣・植え込み・石
  GARDEN.hedges.forEach((q, n) => { const w = n < 2 ? 0.4 : 0.5, h = n < 2 ? 0.75 : 0.5; for (let i = 0; i + 1 < q.length; i++) { const a = q[i], b = q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = rail(a, b, 1), y = Math.min(ground(...a), ground(...b)), z = Math.max(ground(...a), ground(...b)); block('leaf', 'leaf', [f(-0.25, -w), f(L + 0.25, -w), f(L + 0.25, w), f(-0.25, w)], y - 0.3, z + h); } });
  for (const [u, v] of GARDEN.stone) { const y = ground(u, v), w = 0.6; block('roof', 'roof', [[u - w, v - w * 0.4], [u - w * 0.3, v - w * 0.8], [u + w * 0.7, v - w * 0.6], [u + w, v + w * 0.3], [u + w * 0.2, v + w * 0.8], [u - w * 0.8, v + w * 0.5]], y - 0.3, y + 0.55); }
  // 駐車場の車（写真で車があった区画）と正門の門
  for (const [v, us] of [[-42.5, [39.3, 41.9, 44.5, 47.1, 49.7, 65, 67.5, 78]], [-52.8, [52.3, 54.9, 57.5, 62.7, 65.3, 67.9, 70.5, 73.1, 75.7, 78.3]], [-58.8, [52.3, 57.5, 67.9]], [-70.3, [70.5, 81]]]) us.forEach((u, i) => { const y = ground(u, v), k = ['carW', 'carW', 'carD', 'carB', 'carW', 'carR'][(i * 5 + Math.round(-v)) % 6]; block(k, k, r(u - 0.85, u + 0.85, v - 2.1, v + 2.1), y - 0.2, y + 0.85); block('glass', k, r(u - 0.75, u + 0.75, v - 1.3, v + 1), y + 0.85, y + 1.45); });
  for (let v = -87.6; v < -80.4; v += 0.6) { const y = ground(104.5, v); block('gate', 'gate', r(104.45, 104.6, v, v + 0.12), y - 0.3, y + 1.4); } { const y = ground(104.5, -84); block('gate', 'gate', r(104.42, 104.62, -87.7, -80.4), y + 1.35, y + 1.5); }
  for (const v of [-88.2, -80]) { const y = ground(104.5, v); block('plain', 'rim', r(103.9, 105.1, v - 0.5, v + 0.5), y - 1, y + 1.9); }

  // 校舎の外壁：白い柱と梁の格子の奥に窓。妻側は灰色の壁を白い枠で囲む
  const cell = canvas(128, 128, (g) => { g.fillStyle = '#eef0ef'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#b9c0c3'; g.fillRect(16, 14, 112, 100); g.fillStyle = '#4c5d68'; g.fillRect(20, 20, 104, 52); g.fillStyle = '#8fa3ad'; g.fillRect(20, 20, 104, 12); g.fillStyle = '#e4e8e8'; g.fillRect(68, 20, 5, 52); g.fillRect(20, 72, 104, 36); g.fillStyle = '#fbfcfb'; g.fillRect(0, 0, 14, 128); g.fillStyle = '#9da6aa'; g.fillRect(14, 0, 3, 128); });
  const end = canvas(128, 128, (g) => { g.fillStyle = '#cfcfcb'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#bdbdb8'; g.fillRect(0, 0, 128, 2); g.fillRect(0, 0, 2, 128); });
  const lean = canvas(256, 256, (g) => { g.fillStyle = '#979191'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c9d9e6'; g.fillRect(0, 0, 34, 256); });
  const leanW = canvas(256, 256, (g) => { g.fillStyle = '#eef1f2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c9d9e6'; g.fillRect(0, 0, 34, 256); for (const x of [62, 126, 190]) { g.fillStyle = '#fff'; g.fillRect(x - 3, 217, 34, 28); g.fillStyle = '#5d7078'; g.fillRect(x, 220, 28, 22); } });
  const ribs = canvas(32, 32, (g) => { g.fillStyle = '#e6eaec'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#c3cbcf'; g.fillRect(0, 0, 9, 32); });
  const low1 = canvas(128, 128, (g) => { g.fillStyle = '#ebe9e2'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#5a6870'; g.fillRect(40, 44, 48, 40); });
  // 体育館の南面（49 m × 20.5 m）：柱、2 段の大きな窓、小さな窓、1 階の開いた所
  const gymS = canvas(1024, 430, (g, W, H) => { const k = W / 49, Y = (y) => H - y * k, B = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x * k, Y(y + h), w * k, h * k); }; B(0, 0, 49, 21, '#f2f3f1');
    for (let n = 0; n < 5; n++) { const o = 0.4 + n * 8.3; if (n % 2 === 0) { B(o + 0.3, 0, 7.6, 3.4, '#30363a'); for (const x of [0.4, 4.3]) { B(o + x, 4.8, 3.5, 0.7, '#4a565d'); for (const y of [8.2, 13]) { B(o + x, y, 3.5, 3.9, '#c3cacd'); B(o + x, y + 1.1, 3.5, 2.6, '#7b9599'); B(o + x, y + 1.1, 3.5, 0.12, '#f4f5f4'); } } } else { B(o + 1, 0, 6, 3, '#3d454a'); for (const x of [1.5, 5.3]) for (const y of [9.4, 14.2]) B(o + x, y, 1.2, 1.4, '#6f858c'); } B(o - 0.35, 0, 0.4, 19.6, '#ffffff'); B(o + 0.05, 0, 0.12, 19.6, '#c3c9cb'); }
    B(41.9, 0, 0.4, 19.6, '#ffffff'); B(42.5, 3, 2.2, 15, '#a9b3b9'); B(43, 0, 4.5, 2.8, '#3d454a'); B(0, 19.9, 49, 0.6, '#ffffff'); });
  const stone = canvas(128, 128, (g) => { g.fillStyle = '#6f97c6'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#4f74a3'; g.lineWidth = 4; for (let y = 0; y < 4; y++) for (let x = -1; x < 3; x++) g.strokeRect(x * 64 + (y % 2) * 32, y * 32, 64, 32); });
  const score = canvas(704, 180, (g) => { g.fillStyle = '#2f6b45'; g.fillRect(0, 0, 704, 180); g.strokeStyle = '#eef3ea'; g.lineWidth = 3; g.strokeRect(2, 2, 700, 176); g.fillStyle = '#f4f7ef'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; for (const y of [48, 114]) { g.beginPath(); g.moveTo(0, y); g.lineTo(704, y); g.stroke(); } ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '計'].forEach((t, i) => { const x = 104 + i * 54.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 180); g.stroke(); g.fillText(t, x + 27, 37); }); });
  const sbo = canvas(128, 108, (g) => { g.fillStyle = '#3d7d55'; g.fillRect(0, 0, 128, 108); g.font = 'bold 28px sans-serif'; g.fillStyle = '#fff'; [['S', '#f0a03c', 2], ['B', '#37b3a4', 3], ['O', '#b8424a', 2]].forEach(([t, k, n], i) => { g.fillStyle = '#fff'; g.fillText(t, 8, 32 + i * 34); g.fillStyle = k; for (let j = 0; j < n; j++) { g.beginPath(); g.arc(52 + j * 28, 22 + i * 34, 10, 0, 7); g.fill(); } }); });
  const gym = canvas(128, 128, (g) => { g.fillStyle = '#e4ebee'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#d3dde2'; g.fillRect(0, 0, 5, 128); });
  for (const t of [cell, gym, end, leanW, lean, ribs, low1, stone]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const mats = { win: std({ map: cell }), end: std({ map: end }), lean: std({ map: lean }), leanW: std({ map: leanW }), ribs: std({ map: ribs }), low1: std({ map: low1 }), gymS: std({ map: gymS }), stone: std({ map: stone, side: THREE.DoubleSide }), cap: std({ color: 0xbfbcb4, side: THREE.DoubleSide }), score: std({ map: score }), sbo: std({ map: sbo }), pave: std({ color: 0xcdb79f }), blueK: std({ color: 0x4a4f55 }), blue: std({ color: 0x4f8fd0 }), blueD: std({ color: 0x2c5a94 }), pad: std({ color: 0x3f9ed2 }), teal: std({ color: 0x3f9c86 }), green: std({ color: 0x4f9a7c }), board: std({ color: 0x3a7350 }), soffit: std({ color: 0x8c8f92 }), leaf: std({ color: 0x6f9150 }), gym: std({ map: gym }), plain: std({ color: 0xe9eef2 }), rim: std({ color: 0xf2f6fa }), roof: std({ color: 0xa3a4a6 }), white: std({ color: 0xfbfbf8 }), carW: std({ color: 0xf4f4f2 }), carD: std({ color: 0x3b3f45 }), carB: std({ color: 0x46607f }), carR: std({ color: 0x9c3a35 }), glass: std({ color: 0x2c343a }), gate: std({ color: 0x6d7276 }), shed: std({ color: 0x77787a }), bench: std({ color: 0x7fb2ea }), step: std({ color: 0xbfbcb4 }), deck: std({ color: 0xe9e4d8 }), water: std({ color: 0x35b4c4, roughness: 0.25 }), house: std({ color: 0xdcd7cc }), houseTop: std({ color: 0xc9c4b9 }) };
  for (const k in bags) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bags[k].p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(bags[k].t, 2)); g.computeVertexNormals(); add(g, mats[k]); }

  // ---- 台の側面 ----
  const side = [], ring = []; const base = -9;
  for (const u of us) ring.push([u, B.v0]); for (const v of vs.slice(1)) ring.push([B.u1, v]); for (const u of [...us].reverse().slice(1)) ring.push([u, B.v1]); for (const v of [...vs].reverse().slice(1, -1)) ring.push([B.u0, v]);
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], p = [a[0], base, -a[1]], q = [b[0], base, -b[1]], s = [b[0], ground(...b), -b[1]], t = [a[0], ground(...a), -a[1]]; side.push(...p, ...q, ...s, ...p, ...s, ...t); });
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(side, 3)); sg.computeVertexNormals(); add(sg, std({ color: 0x7b2234 }), false);

  // ---- ネット ----
  const mesh = canvas(64, 64, (g) => { g.strokeStyle = 'rgba(58,110,104,.5)'; g.lineWidth = 1.5; g.strokeRect(0, 0, 64, 64); g.fillStyle = 'rgba(90,140,134,.07)'; g.fillRect(0, 0, 64, 64); }); mesh.wrapS = mesh.wrapT = THREE.RepeatWrapping;
  const netMat = new THREE.MeshBasicMaterial({ map: mesh, transparent: true, side: THREE.DoubleSide, depthWrite: false }), chainTex = canvas(64, 64, (g) => { g.strokeStyle = 'rgba(70,140,110,.75)'; g.lineWidth = 3; for (let i = -64; i < 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } }), chainW = (chainTex.wrapS = chainTex.wrapT = THREE.RepeatWrapping), chainMat = new THREE.MeshBasicMaterial({ map: chainTex, transparent: true, side: THREE.DoubleSide, depthWrite: false }), post = [];
  const net = (pts, h, topY, o = {}) => { const ground0 = ground, base = o.base, st = o.step || 6; { const ground = base === undefined ? ground0 : () => base; const p = [], t = []; let run = 0;
    for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / st));
      for (let j = 0; j < k; j++) { const q = (x) => [a[0] + (b[0] - a[0]) * x / k, a[1] + (b[1] - a[1]) * x / k], c = q(j), d = q(j + 1), yc = ground(...c), yd = ground(...d), hc = topY ? topY - yc : h, hd = topY ? topY - yd : h, w = L / k / 1.5, H2 = (hc + hd) / 3;
        p.push(c[0], yc, -c[1], d[0], yd, -d[1], d[0], yd + hd, -d[1], c[0], yc, -c[1], d[0], yd + hd, -d[1], c[0], yc + hc, -c[1]); t.push(run, 0, run + w, 0, run + w, H2, run, 0, run + w, H2, run, H2); run += w; post.push([c[0], yc, c[1], hc, o.pole, o.r]); } }
    const e = pts[pts.length - 1]; post.push([e[0], ground(...e), e[1], topY ? topY - ground(...e) : h, o.pole, o.r]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.computeVertexNormals(); root.add(new THREE.Mesh(g, o.mat || netMat)); } };
  const bars = [], bar = (p, y, col, r0 = 1) => { for (let i = 0; i + 1 < p.length; i++) bars.push([p[i], p[i + 1], y, col, r0]); }, rail2 = [], silver = 0xa9b4be, gp = 0x4f8f72, screen = new THREE.MeshBasicMaterial({ color: 0x3d7d66, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
  // 観客席の前の金網（約 1.9 m）と、その上の高いネット
  for (const p of chain) { net(p, 1.9, 0, { base: DK, step: 2, pole: gp, r: 0.28, mat: chainMat }); const [a, b] = p, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L * 0.04, (b[0] - a[0]) / L * 0.04]; rail2.push([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]); }
  const FN = [S3(30, 6), S3(30, 0.5), S3(LW, 0.5), SB(LB, 0.5), S1(30, 0.5), S1(30, 6)]; net(FN, 0, 18.3, { base: DK, step: 4.5, pole: silver, r: 0.8 }); bar(FN, 18.3, silver);
  for (const f of [S1, S3]) { const q = [f(30, 6), f(0, 6)]; net(q, 0, 17.7, { base: DK, step: 6, pole: silver, r: 0.7 }); bar(q, 17.7, silver); }
  for (const [g, L] of [[K1, L1], [K3, L3]]) { const q = [g(0, 4.4), g(g === K3 ? endK3(4.4) - 5 : L, 4.4)]; net(q, 0, 17, { base: 7.1, step: 8, pole: gp, r: 0.8 }); bar(q, 17, gp); } net([K1(0, 3.1), K1(L1, 3.1)], 1.6, 0, { base: 7.2, step: 3, pole: gp, r: 0.35, mat: chainMat }); bar([K1(0, 3.1), K1(L1, 3.1)], 8.8, gp, 0.7);
  for (const p of rail2) { const g = new THREE.BufferGeometry(), o = []; const s = bags.tmp; bags.tmp = undefined; block('tmp', 'tmp', p, DK + 1.86, DK + 1.96); g.setAttribute('position', new THREE.Float32BufferAttribute(bags.tmp.p, 3)); g.computeVertexNormals(); delete bags.tmp; add(g, mats.green); }
  // 階段の囲い
  for (const f of [S1, S3]) net([f(9.2, 4.7), f(0, 4.7), f(0, 0.2)], 1.6, 0, { base: DK + 0.9, step: 3, pole: gp });
  // 外野：緑の幕と、高さ約 14 m の柱
  const OF = [ST(LS + 0.4, 1.3), [80.6, 95.7], [118, 97.3], [127.2, 96.1], [140.7, 92.9], [151, 88.7], [164, 79.6], [176, 66.3], [184, 50.3], [190, 32], C1]; net(OF, 14, 0, { step: 9.5, pole: gp }); net(OF, 3.8, 0, { step: 9.5, pole: gp, mat: screen }); bar(OF, F0 + 7, 0xf4f6f4, 1.3); bar(OF, F0 + 14, gp);
  net([[-79, 21], [-99, 23], [-99, 44], [-97.5, 51], [-86, 64], [-69, 79], [-61, 92], [69, 96.4], [76.6, 98]], 8, 0, { step: 7, pole: 0x8fa35a }); net([[-86, 64], [-69, 79], [-61, 92], [54, 94.8], [59.5, 93.3], [63.5, 91.2], [66, 88.9]], 2.3, 0, { step: 7, mat: screen, pole: 0x8fa35a }); net([[-104, 20], [-108, 39], [-106, 48], [-101, 62], [-89, 79]], 2);
  net([[130, -41.5], [197, -41.5], [197, -80], [130, -80], [130, -41.5]], 4); net([[149, -1], [149, -37], [193, -37], [192, 6], [169.5, 5], [169.5, -37]], 4); net([[149, -1], [169.5, 0]], 4);
  net([[-104, 14], [-104, -5]], 1.8);
  { const o = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.12, 0.12), std({}), bars.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), k = new THREE.Color(); bars.forEach(([a, b, y, col, z], i) => { const dx = b[0] - a[0], dz = a[1] - b[1]; m.compose(new THREE.Vector3((a[0] + b[0]) / 2, y, -(a[1] + b[1]) / 2), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-dz, dx)), new THREE.Vector3(Math.hypot(dx, dz), z, z)); o.setMatrixAt(i, m); o.setColorAt(i, k.set(col)); }); root.add(o); }
  const pg = new THREE.CylinderGeometry(0.16, 0.16, 1, 6); pg.translate(0, 0.5, 0);
  const pi = new THREE.InstancedMesh(pg, std({}), post.length), M = new THREE.Matrix4(), pc = new THREE.Color();
  post.forEach((q, i) => pi.setMatrixAt(i, M.makeScale(q[5] || 1, q[3], q[5] || 1).setPosition(q[0], q[1], -q[2]))); post.forEach((q, i) => pi.setColorAt(i, pc.set(q[4] ?? 0x3f6f6b))); pi.castShadow = true; root.add(pi);

  // ---- 照明とサッカーゴール、校舎の丸屋根 ----
  const lamp = std({ color: 0xf2f4f5 }), pole = std({ color: 0x8b9296 }), box = (w, h, d, m, u, y, v, a = 0) => { const o = add(new THREE.BoxGeometry(w, h, d), m); o.position.set(u, y, -v); o.rotation.y = a; return o; };
  // テニスコートの照明：4 灯が 6 本（影の先から位置と高さを出した）と、コートの間の日よけ
  for (const u of [145.7, 161.7, 177.7]) for (const v of [-60.5, -78.3]) { const y = ground(u, v); box(0.22, 7, 0.22, pole, u, y + 3.5, v); box(1.9, 0.12, 0.12, pole, u, y + 7, v); box(0.12, 0.12, 1.9, pole, u, y + 7, v); for (const [a, b] of [[0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9]]) box(0.75, 0.35, 0.75, lamp, u + a, y + 7, v + b); }
  for (const [u, v] of GARDEN.lamp) { const y = ground(u, v); box(0.14, 4.5, 0.14, pole, u, y + 2.25, v); box(0.5, 0.25, 0.5, pole, u, y + 4.6, v); }
  { const y = ground(156, -39); box(5.6, 0.12, 2.4, std({ color: 0x3f8f78 }), 156, y + 2.5, -38.7); for (const u of [153.4, 158.6]) for (const v of [-37.7, -39.7]) box(0.1, 2.5, 0.1, pole, u, y + 1.25, v); }
  for (const [u, v, a] of [[82.5, 31, 1.45], [83.5, 13, 1.45], [113.4, -10.1, 0.27 + Math.PI], [129.9, -5.8, 0.27 + Math.PI]]) { const y = 7, k = 13.4, o = new THREE.Group(); const m = (g, t, x, h, z) => { const e = new THREE.Mesh(g, t); e.position.set(x, h, z); e.castShadow = true; o.add(e); };
    m(new THREE.CylinderGeometry(0.16, 0.24, k, 8), pole, 0, k / 2, 0); m(new THREE.BoxGeometry(2.6, 0.12, 0.7), pole, 0, k - 0.9, 0); m(new THREE.BoxGeometry(2.6, 0.1, 0.1), pole, 0, k, 0);
    for (const h of [k - 0.5, k + 0.4]) for (const x of [-1, 0, 1]) { const g = new THREE.CylinderGeometry(0.38, 0.24, 0.5, 10); g.rotateX(Math.PI / 2 + 0.35); m(g, lamp, x, h, 0.3); } o.position.set(u, y, -v); o.rotation.y = a; root.add(o); }
  for (const p of [[HOME[0] + 95 * Math.cos(0.192) - 1.5, HOME[1] + 95 * Math.sin(0.192) - 0.3], [HOME[0] - 95 * Math.sin(0.192) + 0.6, HOME[1] + 95 * Math.cos(0.192) - 1.2]]) { const o = add(new THREE.CylinderGeometry(0.14, 0.14, 6.5, 8), std({ color: 0xd9b23a })); o.position.set(p[0], F0 + 3.25, -p[1]); }
  // 体育館わきの、上へ開いた円い塔（らせん階段）
  { const y = 3, h = 11, wall = std({ color: 0xd9d6cd, side: THREE.DoubleSide }); const o = add(new THREE.CylinderGeometry(4.4, 3.1, h, 28, 1, true), wall); o.position.set(73.3, y + h / 2, -24.6); const q = add(new THREE.CylinderGeometry(4, 3, h, 28, 1, true), wall); q.position.copy(o.position); const t = add(new THREE.RingGeometry(4, 4.4, 28), wall); t.rotation.x = -Math.PI / 2; t.position.set(73.3, y + h, -24.6); const e = add(new THREE.CircleGeometry(3.9, 28), std({ color: 0x8f8f8a })); e.rotation.x = -Math.PI / 2; e.position.set(73.3, y + h - 1.6, -24.6); }
  for (const u of [-53, 53]) { const y = ground(u, 60); for (const v of [56.3, 63.7]) box(0.25, 2.4, 0.25, lamp, u, y + 1.2, v); box(0.25, 0.25, 7.6, lamp, u, y + 2.4, 60); }
  const dome = add(new THREE.SphereGeometry(3, 20, 10, 0, 7, 0, Math.PI / 2), std({ color: 0xa9aaa5 })); dome.position.set(-16.5, G + 5, -9);

  // ---- 木 ----
  const T = [...data.trees.filter(([u, v]) => !(inPoly(GARDEN.lawn, u, v) || inPoly(GARDEN.pave, u, v) || inPoly(GARDEN.upper, u, v) || (u > 126 && u < 131 && v < -40 && v > -78))), ...GARDEN.trees].map((q) => { const [u, v] = q; if (u === 77 && v === 98.5) return [77, 100.6, 5, q[3]]; const k = (z) => inPoly(FIELD, HOME[0] + (u - HOME[0]) * z, HOME[1] + (v - HOME[1]) * z); return !k(1) && k(0.955) ? [HOME[0] + (u - HOME[0]) * 1.045, HOME[1] + (v - HOME[1]) * 1.045, q[2], q[3]] : q; }).filter(([u, v]) => !inPoly(FIELD, u, v) && !(u > 100 && u < 146 && v > -39 && v < -22) && ![[S1, LW], [S3, LW], [SB, LB], [K1, L1], [K3, L3]].some(([f, L]) => { const [s, w] = near(f, L, u, v); return s > -1 && s < L + 1 && w > -1 && w < 5.4; })), crown = new THREE.IcosahedronGeometry(1, 1), stem = new THREE.CylinderGeometry(0.25, 0.32, 1, 5); stem.translate(0, 0.5, 0);
  const ci = new THREE.InstancedMesh(crown, std({ flatShading: true }), T.length), si = new THREE.InstancedMesh(stem, std({ color: 0x6d5640 }), T.length), col = new THREE.Color();
  T.forEach(([u, v, h, k], i) => { const y = ground(u, v), z = (i * 7919 % 97) / 97, w = h * (0.36 + z * 0.12);
    si.setMatrixAt(i, M.makeScale(1, h * 0.5, 1).setPosition(u, y, -v)); ci.setMatrixAt(i, M.makeScale(w, h * 0.4, w).setPosition(u, y + h * 0.65, -v));
    ci.setColorAt(i, col.set(['#5f7f45', '#8a8f45', '#b5653a'][k]).offsetHSL(0, 0, (z - 0.5) * 0.07)); });
  ci.castShadow = si.castShadow = true; ci.receiveShadow = true; root.add(si, ci);

  const spot = (name, u, v, h) => ({ name, at: new THREE.Vector3(u, ground(u, v) + h, -v) });
  return { root, bounds: B, spots: [spot('野球場', 130, 52, 4), spot('校舎', -20, -4, 27), spot('体育館', 48, -20, 22), spot('グラウンド', -4, 57, 4), spot('テニスコート', 164, -56, 6), spot('入口', 106, -84, 5), spot('プール', 58, 9, 20)] };
}
