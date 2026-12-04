// Giao diện 🐷 Phao Heo Xì Hơi — cảnh 3D (Three.js, low-poly): con sông uốn khúc, phao quay tròn,
// heo 3D ngồi quanh phao, camera bám phía sau. Mỗi màn có một chủ đề riêng (sông, rừng tre, hồ sen, biển, tuyết, núi lửa, đầm lầy, thác).
// Máy chủ phòng tính vật lý; máy này chỉ vẽ lại và đoán tiếp vị trí theo vận tốc để mượt.
import * as THREE from 'three';
import { makeCourse, obsPos, RR, seatAngle, lean, blowAngle, COOL_S } from '../game/hippo.js';

const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

const TINTS = [0xffb3c7, 0xffd1a6, 0xbfe0ff, 0xd9c6ff];
let ui = null, raf = 0, live = null, S = null;

export function reset() {
  cancelAnimationFrame(raf); raf = 0;
  if (S) { try { S.renderer.dispose(); } catch { /* bỏ qua */ } S = null; }
  ui = null; live = null;
}

// ---------- tiện ích ----------
const col = (c) => new THREE.Color(c);
const mats = {};
const lam = (key, color, opts = {}) => (mats[key + color + (opts.transparent ? 't' : '')] ||= new THREE.MeshLambertMaterial({ color, ...opts }));
function rngf(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function labelSprite(text, mine) {
  const t = canvasTex(256, 64, (g, w, h) => {
    g.fillStyle = mine ? '#ff4f6d' : 'rgba(255,255,255,.93)';
    g.beginPath(); if (g.roundRect) g.roundRect(8, 8, w - 16, h - 16, 24); else g.rect(8, 8, w - 16, h - 16); g.fill();
    g.fillStyle = mine ? '#fff' : '#5b3030'; g.font = '800 30px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(text).slice(0, 14), w / 2, h / 2 + 2);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  sp.scale.set(2.8, 0.7, 1); sp.renderOrder = 10;
  return sp;
}
const puffTex = () => (mats.puffTex ||= canvasTex(128, 128, (g) => {
  // Đám khói: vài cục tròn mềm chồng nhau, viền hơi xám cho có khối
  [[64, 70, 40], [38, 74, 28], [92, 72, 30], [54, 46, 26], [80, 48, 24]].forEach(([x, y, r]) => {
    const gr = g.createRadialGradient(x, y, r * 0.15, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(235,242,250,0.7)'); gr.addColorStop(1, 'rgba(220,230,240,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  });
}));

// ---------- Heo 3D (mặt hướng +X) ----------
function makePig(tint) {
  const g = new THREE.Group();
  const skin = lam('pig', tint), dark = lam('pigd', 0xe58aa5), black = lam('blk', 0x222222), white = lam('wht', 0xffffff);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.78, 14, 10), skin); body.scale.set(1.05, 0.92, 1.1); body.position.y = 0.72; g.add(body);
  const head = new THREE.Group(); head.position.set(0.7, 1.05, 0); g.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 10), skin));
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.3, 14), dark); snout.rotation.z = Math.PI / 2; snout.position.set(0.52, -0.06, 0); head.add(snout);
  [-0.1, 0.1].forEach((z) => { const n = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), black); n.position.set(0.68, -0.06, z); head.add(n); });
  [-0.24, 0.24].forEach((z) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), white); e.position.set(0.4, 0.18, z); head.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), black); p.position.set(0.47, 0.18, z * 1.05); head.add(p);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 8), dark); ear.position.set(-0.05, 0.5, z * 1.2); ear.rotation.x = z > 0 ? -0.5 : 0.5; head.add(ear);
  });
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 6, 10), dark); tail.position.set(-0.85, 0.8, 0); tail.rotation.y = Math.PI / 2; g.add(tail);
  [[-0.35, 0.34], [-0.35, -0.34], [0.3, 0.38], [0.3, -0.38]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.4, 8), dark); l.position.set(x, 0.2, z); g.add(l); });
  g.userData.head = head;
  return g;
}

// ---------- Cảnh theo chủ đề ----------
function tree(kind, R) {
  const g = new THREE.Group();
  const h = 3 + R() * 3;
  if (kind === 'pine' || kind === 'snowpine') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, h * 0.4, 6), lam('tr', 0x7a5230)); trunk.position.y = h * 0.2; g.add(trunk);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.8 - k * 0.45, 2 + R() * 0.4, 8), lam('pn', kind === 'snowpine' ? 0xeaf6ff : 0x2e8b57)); c.position.y = h * 0.4 + k * 1.2; g.add(c); }
  } else if (kind === 'palm') {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, h * 1.3, 6), lam('pl', 0xb08a52)); t.position.y = h * 0.65; t.rotation.z = (R() - 0.5) * 0.4; g.add(t);
    for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3, 4), lam('lf', 0x3fbf5a)); l.position.set(Math.cos(k) * 1.1, h * 1.3, Math.sin(k) * 1.1); l.rotation.set(Math.sin(k) * 1.1, 0, -Math.cos(k) * 1.1); g.add(l); }
  } else if (kind === 'bamboo') {
    for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 7 + R() * 3, 6), lam('bb', k % 2 ? 0x7cc26a : 0x5fae52)); b.position.set(R() * 1.5 - 0.75, 4, R() * 1.5 - 0.75); b.rotation.z = (R() - 0.5) * 0.12; g.add(b); }
  } else if (kind === 'dead') {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.4, h * 1.2, 6), lam('dt', 0x3b2f2a)); t.position.y = h * 0.6; g.add(t);
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2, 5), lam('dt', 0x3b2f2a)); b.position.set(0, h * (0.6 + k * 0.2), 0); b.rotation.z = (k % 2 ? 1 : -1); g.add(b); }
  } else if (kind === 'cone') {
    const c = new THREE.Mesh(new THREE.ConeGeometry(2.4 + R() * 1.5, 5 + R() * 4, 7), lam('vc', 0x3a2a2a)); c.position.y = 2.5; g.add(c);
    const glow = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.2, 7), new THREE.MeshBasicMaterial({ color: 0xff6a2a })); glow.position.y = 6.6; g.add(glow);
  } else if (kind === 'cliff') {
    const c = new THREE.Mesh(new THREE.BoxGeometry(4 + R() * 3, 9 + R() * 8, 4 + R() * 3), lam('cl', 0x8a8f7a)); c.position.y = 5; c.rotation.y = R() * 3; g.add(c);
  } else if (kind === 'lotus') {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.12, 14), lam('lp', 0x4fb86a)); d.position.y = 0.1; g.add(d);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.9, 8), lam('lt', 0xff8fc0)); f.position.y = 0.6; g.add(f);
  } else {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, h * 0.6, 6), lam('tr', 0x7a5230)); t.position.y = h * 0.3; g.add(t);
    const c = new THREE.Mesh(new THREE.SphereGeometry(1.8 + R() * 0.8, 8, 6), lam('lv', 0x4cbf5a)); c.position.y = h * 0.8; g.add(c);
  }
  return g;
}
const SCENE_KINDS = { river: ['tree', 'tree', 'cliff'], bamboo: ['bamboo', 'bamboo', 'tree'], lotus: ['tree', 'lotus', 'lotus'], sea: ['palm', 'palm', 'cliff'], snow: ['snowpine', 'snowpine', 'cliff'], volcano: ['cone', 'cliff', 'cone'], swamp: ['dead', 'dead', 'tree'], falls: ['cliff', 'tree', 'pine', 'cliff'], desert: ['palm', 'cliff', 'palm', 'dead'], candy: ['lotus', 'tree', 'lotus', 'palm'] };

function makeObstacle(o, M) {      // M: vùng (biome) chứa vật cản
  const g = new THREE.Group();
  const r = o.r;
  if (o.type === 'rock') { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), lam('rk', M.theme === 'volcano' ? 0x5a4a4a : 0x9a9a9a)); m.position.y = r * 0.3; g.add(m); }
  else if (o.type === 'log') { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, r * 3, 10), lam('lg', 0x8a5a2b)); m.rotation.z = Math.PI / 2; m.rotation.y = o.s % 3; m.position.y = r * 0.2; g.add(m); }
  else if (o.type === 'lily') { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.3, 14), lam('lp', 0x4fb86a)); m.position.y = 0.15; g.add(m); const f = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.9, 8), lam('lt', 0xff8fc0)); f.position.y = 0.7; g.add(f); }
  else if (o.type === 'buoy') { const a = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), lam('by', 0xff4d4d)); a.position.y = r * 0.6; g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r * 0.7, 0.35, 12), lam('bw', 0xffffff)); b.position.y = r * 0.6; g.add(b); }
  else if (o.type === 'jelly') { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam('jf', 0xff9ad0, { transparent: true, opacity: 0.85 })); m.position.y = 0.2; g.add(m); for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 1.4, 5), lam('jt', 0xff6fb5)); t.position.set(Math.cos(k * 1.26) * r * 0.5, -0.4, Math.sin(k * 1.26) * r * 0.5); g.add(t); } }
  else if (o.type === 'spike') {      // bóng gai: cầu đen đầy gai nhọn đỏ, nhìn là biết đau
    const body = new THREE.Mesh(new THREE.SphereGeometry(r * 0.62, 10, 8), lam('spb', 0x2b2330)); body.position.y = r * 0.55; g.add(body);
    const cone = new THREE.ConeGeometry(r * 0.16, r * 0.7, 6);
    for (let k = 0; k < 18; k++) { const a = Math.acos(1 - 2 * (k + 0.5) / 18), b = k * 2.4; const sp = new THREE.Mesh(cone, lam('sps', k % 3 ? 0xd8dce8 : 0xff4d4d)); const dir = new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); sp.position.set(dir.x * r * 0.8, r * 0.55 + dir.y * r * 0.8, dir.z * r * 0.8); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); g.add(sp); }
    g.userData.spin = 0.6;
  }
  else if (o.type === 'ice') { const m = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), lam('ic', 0xcfeeff, { transparent: true, opacity: 0.92 })); m.scale.y = 1.3; m.position.y = r * 0.5; g.add(m); }
  else if (o.type === 'lava') { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), new THREE.MeshLambertMaterial({ color: 0x3a2a2a, emissive: 0xff4a1a, emissiveIntensity: 0.7 })); m.position.y = r * 0.3; g.add(m); }
  else { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.8, 3, 10), lam('gy', 0xbfe6ff, { transparent: true, opacity: 0.8 })); m.position.y = 1.5; g.add(m); g.userData.geyser = true; }
  return g;
}

// ---------- Dựng hành trình ----------
const EDGE = { snow: 0xdbe9f7, volcano: 0x2a1f1f, desert: 0xd9b36a, candy: 0xff9ec7 };
const zcol = (B, key) => { const k = `zc${key}${B.id}`; return (mats[k] ||= col(key === 'edge' ? (EDGE[B.theme] || 0x5a8a45) : B[key])); };
const mixCol = (m, key, out) => out.copy(zcol(m.a, key)).lerp(zcol(m.b, key), m.t);

function buildCourse(scene, C) {
  const grp = new THREE.Group();
  const R = rngf(C.seed * 3 + 1);
  scene.fog = new THREE.Fog(col(C.zones[0].B.fog), 40, 210);
  const tmp = new THREE.Color();
  // Dải ruy-băng chạy dọc sông; bề rộng và màu thay đổi theo từng vùng (pha trộn mượt ở ranh giới)
  const ribbon = (f1, f2, y, material, key, step = 2, vscale = 1 / 6) => {
    const pos = [], uv = [], idx = [], cl = [];
    const cnt = Math.floor(C.total / step);
    for (let i = 0; i <= cnt; i++) {
      const s = i * step, a = C.at(s, f1(s)), b = C.at(s, f2(s));
      pos.push(a.x, y, -a.y, b.x, y, -b.y); uv.push(0, s * vscale, 1, s * vscale);
      const m = C.zmix(s); mixCol(m, key, tmp); cl.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b);
      if (i < cnt) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  };
  const ripple = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,210,255,.8)'; g.lineWidth = 5; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(10 + k * 24, 12 + (k % 2) * 30); g.quadraticCurveTo(40 + k * 22, 40, 20 + k * 25, 90 + (k % 3) * 10); g.stroke(); } }, [1, 1]);
  const H = (s) => C.half(s);
  grp.add(ribbon((s) => -H(s) - 1, (s) => H(s) + 1, 0, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, map: ripple, side: THREE.DoubleSide }), 'water'));
  const bankMat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide });
  grp.add(ribbon((s) => H(s), (s) => H(s) + 70, 0.5, bankMat, 'bank'), ribbon((s) => -H(s) - 70, (s) => -H(s), 0.5, bankMat, 'bank'));
  grp.add(ribbon((s) => H(s) - 0.3, (s) => H(s) + 1.2, 0.9, bankMat, 'edge'), ribbon((s) => -H(s) - 1.2, (s) => -H(s) + 0.3, 0.9, bankMat, 'edge'));
  // Cảnh hai bờ theo từng vùng
  for (let s = 6; s < C.total - 4; s += 5 + R() * 4) {
    const B = C.zones[C.zi(s)].B, kinds = SCENE_KINDS[B.theme], half = H(s);
    [-1, 1].forEach((side) => {
      if (R() < 0.35) return;
      const kind = kinds[Math.floor(R() * kinds.length)];
      const t = tree(kind, R);
      if (kind === 'lotus') { const pw = C.at(s, side * (half - 2.2 - R() * 2)); t.position.set(pw.x, 0.05, -pw.y); }
      else { const p = C.at(s, side * (half + 3 + R() * 26)); t.position.set(p.x, 0.5, -p.y); }
      t.rotation.y = R() * 6.28; grp.add(t);
    });
  }
  // Đom đóm ở các vùng đầm lầy
  C.zones.filter((z) => z.B.theme === 'swamp').forEach((z) => {
    for (let k = 0; k < Math.round(z.len / 7); k++) { const p = C.at(z.s0 + R() * z.len, (R() * 2 - 1) * (z.half + 14)); const f = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0xe8ff8a })); f.position.set(p.x, 1 + R() * 4, -p.y); f.userData.fly = R() * 6; const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: 0xd8ff7a, transparent: true, opacity: 0.55, depthWrite: false })); halo.scale.setScalar(2.2); f.add(halo); grp.add(f); }
  });
  // Cổng checkpoint (mỗi ranh giới vùng) + vạch đích
  const gate = (s, color, label, checker) => {
    const g = new THREE.Group(), hw = H(s);
    const a = C.at(s, -hw), b = C.at(s, hw), m = C.at(s, 0);
    [a, b].forEach((p) => { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 8, 8), lam('gp', color)); post.position.set(p.x, 4, -p.y); g.add(post); });
    const beamTex = checker ? canvasTex(256, 32, (c) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 16, j * 16, 16, 16); } }) : null;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 1, 1.8, 0.6), beamTex ? new THREE.MeshLambertMaterial({ map: beamTex }) : lam('gb', color));
    beam.position.set(m.x, 7.8, -m.y); beam.rotation.y = m.h; g.add(beam);
    const lab = labelSprite(label, false); lab.scale.set(8, 2, 1); lab.position.set(m.x, 10.6, -m.y); g.add(lab);
    return g;
  };
  C.cps.forEach((cp, k) => { const B = C.zones[k + 1].B; grp.add(gate(cp, 0xffd54f, `${B.icon} ${B.name}`, false)); });
  grp.add(gate(C.L, 0xffffff, '🏁 ĐÍCH', true));
  if (C.zones[C.zones.length - 1].B.theme === 'falls') { const rb = new THREE.Mesh(new THREE.TorusGeometry(18, 1.2, 8, 40, Math.PI), new THREE.MeshBasicMaterial({ color: 0xff9ad0, transparent: true, opacity: 0.55 })); const e = C.at(C.L + 10, 0); rb.position.set(e.x, 0, -e.y); rb.rotation.y = e.h + Math.PI / 2; grp.add(rb); }
  // Cầu tàu xuất phát phía sau phao: heo xếp hàng ở đây rồi nhảy lên phao
  const p0 = C.at(C.s0);
  const pier = new THREE.Group();
  const len = 3.2 + 1.7 * Math.max(0, C.n - 1) + 2.4;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.3, 4.4), lam('pier', 0xb98450)); deck.position.set(-(RR + 0.6 + len / 2), 0.5, 0); pier.add(deck);
  for (let k = 0; k < 4; k++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 4.4), lam('pierl', 0x8f6234)); pl.position.set(-(RR + 1.2 + k * len / 4), 0.5, 0); pier.add(pl); }
  [-1, 1].forEach((sd) => [0.1, 0.5, 0.9].forEach((f) => { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.6, 6), lam('pierp', 0x6e4a28)); post.position.set(-(RR + 0.6 + len * f), 0.2, sd * 2.1); pier.add(post); }));
  pier.position.set(p0.x, 0, -p0.y); pier.rotation.y = p0.h; grp.add(pier);
  // Vật cản
  const obsMeshes = C.obs.map((o) => { const m = makeObstacle(o, C.zones[o.z].B); grp.add(m); return m; });
  // Xoáy nước
  const whirlMeshes = C.whirls.map((w) => {
    const g = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CircleGeometry(w.r, 28), new THREE.MeshBasicMaterial({ color: 0x0b4a7a, transparent: true, opacity: 0.4 })); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.06; g.add(disc);
    for (let k = 0; k < 3; k++) { const arc = new THREE.Mesh(new THREE.RingGeometry(w.r * (0.35 + k * 0.22), w.r * (0.35 + k * 0.22) + 0.35, 20, 1, 0, 3.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65, side: THREE.DoubleSide })); arc.rotation.x = -Math.PI / 2; arc.position.y = 0.09; arc.rotation.z = k * 2.1; g.add(arc); }
    const p = C.at(w.s, w.l); g.position.set(p.x, 0, -p.y); grp.add(g);
    return { g, dir: w.dir };
  });
  // Dòng chảy: mũi tên trôi
  const arrows = [];
  C.cur.forEach((c) => {
    for (let k = 0; k < 6; k++) {
      const geo = new THREE.ConeGeometry(0.9, 2.2, 3); geo.rotateZ(-Math.PI / 2);                       // mũi nhọn hướng +X
      const a = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c.a > 0 ? 0xfff59d : 0xff9a9a, transparent: true, opacity: 0.7 }));
      a.userData = { c, k, lat: ((k % 3) - 1) * (C.zones[c.z].half * 0.45) };
      grp.add(a); arrows.push(a);
    }
  });
  scene.add(grp);
  return { grp, obsMeshes, whirlMeshes, arrows, ripple };
}

/** Trời, sương mù và ánh sáng đổi dần theo vùng phao đang đi qua (đầm lầy là ban đêm) */
function envUpdate(s, dt, instant) {
  const C = S.C, m = C.zmix(Math.max(0, s)), e = S.env;
  const k = instant ? 1 : Math.min(1, dt * 2.5);
  mixCol(m, 'sky', e.sky); mixCol(m, 'fog', e.fog);
  const night = (m.a.theme === 'swamp' ? 1 - m.t : 0) + (m.b.theme === 'swamp' ? m.t : 0);
  e.n += (night - e.n) * k;
  S.scene.background.lerp(e.sky, k); S.scene.fog.color.lerp(e.fog, k);
  S.scene.fog.near = 40 + 20 * e.n; S.scene.fog.far = 210 - 20 * e.n;
  S.hemi.intensity = 1.1 + 1.0 * e.n; S.hemi.color.setRGB(1 - 0.25 * e.n, 1 - 0.18 * e.n, 1);
  S.sun.intensity = 1.2 + 0.4 * e.n; S.lantern.visible = e.n > 0.05; S.lantern.intensity = 90 * e.n;
}

// ---------- Khởi tạo ----------
function build(board, ctx) {
  board.innerHTML = `
    <div class="hp-stage">
      <canvas class="hp-cv"></canvas>
      <div class="hp-top"><div class="hp-map"></div><div class="hp-time"></div></div>
      <div class="hp-prog"><i></i><b>🏁</b></div>
      <div class="hp-count"></div>
      <div class="hp-hint"></div>
    </div>
    <div class="hp-ctrl"><button class="hp-puff"><span class="hp-arrow">⬆</span><span class="hp-txt">XÌ HƠI!</span><i class="hp-cd"></i></button></div>`;
  const u = {
    board, ctx, stage: board.querySelector('.hp-stage'), cv: board.querySelector('.hp-cv'), mapEl: board.querySelector('.hp-map'), time: board.querySelector('.hp-time'),
    prog: board.querySelector('.hp-prog i'), progBox: board.querySelector('.hp-prog'), marks: [], count: board.querySelector('.hp-count'), hint: board.querySelector('.hp-hint'),
    ctrl: board.querySelector('.hp-ctrl'), puff: board.querySelector('.hp-puff'), arrow: board.querySelector('.hp-arrow'), cd: board.querySelector('.hp-cd'), lastCd: -1, shake: 0,
  };
  u.puff.addEventListener('pointerdown', (e) => { e.preventDefault(); doPuff(ctx); });
  return u;
}

function initThree() {
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ canvas: ui.cv, antialias: !mobile, alpha: false, powerPreference: mobile ? 'low-power' : 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xa8e0ff);
  const camera = new THREE.PerspectiveCamera(58, 1, 0.5, 600);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x88aa88, 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(40, 80, 30); scene.add(sun);
  const raft = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.TorusGeometry(RR - 0.5, 0.55, 12, 36), new THREE.MeshLambertMaterial({ color: 0xff8a50 })); tube.rotation.x = Math.PI / 2; tube.position.y = 0.4; raft.add(tube);
  for (let k = 0; k < 12; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.58, 8, 6), new THREE.MeshLambertMaterial({ color: k % 2 ? 0xffffff : 0xff5252 })); const a = (k / 12) * Math.PI * 2; b.position.set(Math.cos(a) * (RR - 0.5), 0.4, Math.sin(a) * (RR - 0.5)); b.scale.set(0.85, 0.55, 0.85); raft.add(b); }
  const lantern = new THREE.PointLight(0xfff0b0, 90, 40, 1.6); lantern.position.set(0, 4, 0); lantern.visible = false; raft.add(lantern);
  scene.add(raft);
  const spr = [];
  for (let k = 0; k < 90; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false })); s.visible = false; s.userData = { life: 0, max: 1, v: new THREE.Vector3() }; scene.add(s); spr.push(s); }
  S = { env: { sky: new THREE.Color(), fog: new THREE.Color(), n: 0 }, camK: 0, landed: [], zoneK: -1, hemi, sun, lantern, renderer, scene, camera, raft, pigs: [], labels: [], spr, course: null, C: null, key: '', cam: { x: 0, y: 0, ang: 0, init: false }, lastT: performance.now(), prevPuff: [], mark: null };
}

function setupCourse(ht) {
  const key = `${ht.map}:${ht.seed}:${ht.n}`;
  if (S.key === key) return;
  S.key = key;
  if (S.course) { S.scene.remove(S.course.grp); S.course = null; }
  const C = makeCourse(ht.map, ht.seed, ht.n);
  S.C = C; S.course = buildCourse(S.scene, C);
  S.pigs.forEach((p) => S.raft.remove(p)); S.labels.forEach((l) => S.raft.remove(l));
  if (S.mark) { S.raft.remove(S.mark); S.mark = null; }
  S.pigs = []; S.labels = []; S.landed = []; S.zoneK = -1; S.camK = 0;
  for (let i = 0; i < ht.n; i++) {
    const pig = makePig(TINTS[i % 4]);
    const phi = seatAngle(i, ht.n);
    pig.position.set(Math.cos(phi) * (RR - 0.5), 0.75, -Math.sin(phi) * (RR - 0.5));
    pig.userData.seat = { x: pig.position.x, z: pig.position.z, yaw: phi + lean(i) + Math.PI };      // mông quay ra ngoài => xì ra từ mông, mặt hướng vào tâm phao
    pig.rotation.y = pig.userData.seat.yaw;
    S.raft.add(pig); S.pigs.push(pig);
    const pl = live && live.seats && live.seats[ht.order[i]];
    const mine = i === ht.mine;
    const lb = labelSprite(mine ? 'BẠN' : (pl ? pl.name : ''), mine); lb.position.set(pig.position.x * 1.5, 3.0, pig.position.z * 1.5); S.raft.add(lb); S.labels.push(lb);
    if (mine) { const mk = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.7, 4), new THREE.MeshBasicMaterial({ color: 0xff4f6d })); mk.rotation.x = Math.PI; mk.position.set(pig.position.x, 2.55, pig.position.z); S.raft.add(mk); S.mark = mk; }
  }
  ui.progBox.querySelectorAll('u').forEach((u) => u.remove());
  ui.marks = C.cps.map((cp) => { const u = document.createElement('u'); u.style.left = ((cp / C.L) * 100).toFixed(1) + '%'; ui.progBox.appendChild(u); return u; });
  envUpdate(C.s0, 0, true);
  S.cam.init = false;
}

let lastPuffAt = 0;
function doPuff(ctx) {
  const t = performance.now();
  if (t - lastPuffAt < 100) return;
  lastPuffAt = t;
  ctx.socket.emit('act', { a: 'puff' });
  if (phaseOf() === 'race' && t - (ui.myFartAt || 0) > COOL_S * 1000 - 40) { ui.myFartAt = t; ctx.sfx.fart(1, 0.9 + Math.random() * 0.2); }
  if (ui) { ui.puff.classList.add('go'); clearTimeout(ui.puffT); ui.puffT = setTimeout(() => ui && ui.puff.classList.remove('go'), 110); ui.cdAt = t; }
}
const keyDown = (e) => {
  if (!ui || !live || !document.body.contains(ui.cv) || e.repeat) return;
  if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') { e.preventDefault(); doPuff(ui.ctx); }
};
window.addEventListener('keydown', keyDown);

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const ht = s.ht;
  if (!ht || s.state === 'waiting') { reset(); board.className = 'hidden'; board.innerHTML = ''; ctx.banner('', false); return; }
  board.className = 'dicebet hippo';
  if (!ui || !board.contains(ui.cv)) { reset(); ui = build(board, ctx); }
  ui.ctx = ctx;
  live = { ht, seats: s.seats, mine: ht.mine, state: s.state, snap: ht.snap || {}, recvAt: performance.now() };
  if (!S) { try { initThree(); } catch (e) { console.error(e); ui.hint.textContent = 'Máy này chưa vẽ được 3D 😢'; return; } }
  setupCourse(ht);
  S.doneFrames = 0;
  if (!raf) raf = requestAnimationFrame(frame);
  const ph = phaseOf();
  ui.ctrl.classList.toggle('hidden', !(s.state === 'playing' && ph !== 'done') || ht.mine < 0);
  ctx.banner(bannerText(s, ht, ph), true);
}
const phaseOf = () => (live.snap && live.snap.ph) || live.ht.phase;
function bannerText(s, ht, ph) {
  if (s.state !== 'playing' || ph === 'done') return '🏁 Xong màn rồi, xem kết quả nha';
  if (ph === 'count') return '🐷 Từng chú heo nhảy lên phao… sắp xuất phát!';
  if (ht.mine < 0) return '👀 Đang xem cả đội đẩy phao';
  return '💨 Mũi tên = hướng phao trôi khi bạn xì';
}

function fit() {
  const r = ui.stage.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  const pr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1.4e6 / Math.max(1, w * h)));
  if (S.w !== w || S.h !== h) { S.w = w; S.h = h; S.renderer.setPixelRatio(pr); S.renderer.setSize(w, h, false); S.camera.aspect = w / h; S.camera.updateProjectionMatrix(); }
}

function frame() {
  raf = 0;
  if (!ui || !S || !live || !document.body.contains(ui.cv)) return;
  fit();
  const now = performance.now();
  const dt = Math.min(0.1, (now - S.lastT) / 1000); S.lastT = now;
  update(now, dt);
  S.renderer.render(S.scene, S.camera);
  if ((live.state === 'playing' && phaseOf() !== 'done') || S.doneFrames++ < 60) raf = requestAnimationFrame(frame);
}

function update(now, dt) {
  const C = S.C, snap = live.snap, r = snap.r || [C.at(C.s0).x, C.at(C.s0).y, C.at(C.s0).h, 0, 0, 0];
  const ph = phaseOf();
  const racing = ph === 'race' && live.state === 'playing';
  const e = racing ? Math.min(0.3, (now - live.recvAt) / 1000) : 0;
  const x = r[0] + r[3] * e, y = r[1] + r[4] * e, th = r[2] + r[5] * e;
  const el = (snap.el || 0) + e;
  const t = now / 1000;
  const n = live.ht.n;
  // Hoạt cảnh mở màn: từng chú heo nhảy từ cầu tàu lên phao (mỗi chú cách nhau 1 giây), rồi mới đếm 3-2-1
  const tl = ph === 'count' ? live.ht.startAt - Date.now() : -1;
  S.dip = Math.max(0, (S.dip || 0) - dt * 2.2);
  S.raft.position.set(x, 0.1 + Math.sin(t * 2.2) * 0.07 - S.dip * 0.22, -y);
  S.raft.rotation.set(Math.sin(t * 1.7) * 0.02, th, -r[5] * 0.06);
  S.pigs.forEach((pig, i) => {
    const puffing = snap.puff && snap.puff[i];
    const head = pig.userData.head, sd = pig.userData.seat;
    head.scale.x += ((puffing ? 1.25 : 1) - head.scale.x) * 0.4; head.scale.y = head.scale.z = head.scale.x;
    if (puffing && !S.prevPuff[i]) spawnPuff(pig, i, th);
    S.prevPuff[i] = puffing;
    // vị trí: trên cầu tàu -> bay một vòng cung -> ngồi vào chỗ
    const u = ph === 'count' ? (3000 + (n - i) * 1000 - tl) / 900 : 1;
    const bx = -(RR + 0.6 + 1.6 + 1.7 * i), bz = 0;
    const k = smooth(u), arc = u > 0 && u < 1 ? Math.sin(Math.PI * u) * 3.2 : 0;
    pig.position.set(bx + (sd.x - bx) * k, 0.75 + arc, bz + (sd.z - bz) * k);
    let dy = sd.yaw; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI;                     // góc ngồi, thu về (-π, π]
    pig.rotation.y = dy * k;                                                                   // trên cầu tàu mặt hướng về phía phao
    pig.rotation.z = u > 0 && u < 1 ? Math.sin(Math.PI * u) * -0.35 : 0;
    const land = u >= 1 ? Math.max(0, 1 - (u - 1) * 3.5) : 0;                                  // dẹp nhẹ lúc tiếp đất
    pig.scale.set(1 + land * 0.18, 1 - land * 0.28, 1 + land * 0.18);
    if (u < 0) pig.position.y += Math.abs(Math.sin(t * 5 + i * 1.7)) * 0.12;                   // đang chờ: nhún nhảy
    if (ph === 'count' && u >= 1 && !S.landed[i]) { S.landed[i] = true; S.dip = 1; ui.ctx.sfx.pop(); }
    if (u < 1) S.landed[i] = false;
    const lb = S.labels[i], kk = 1 + 0.5 * k;
    if (lb) lb.position.set(pig.position.x * kk, pig.position.y + 2.2 + 0.8 * k, pig.position.z * kk);
    if (S.mark && i === live.ht.mine) S.mark.position.set(pig.position.x, pig.position.y + 1.8 + 0.2 * k + Math.sin(t * 5) * 0.12, pig.position.z);
  });
  S.spr.forEach((sp) => {
    const u = sp.userData; if (u.life <= 0) { sp.visible = false; return; }
    u.life -= dt; const k = Math.max(0, u.life / u.max);
    u.v.multiplyScalar(1 - dt * 2.2); sp.position.addScaledVector(u.v, dt);
    sp.scale.setScalar((u.base || 0.6) + (1 - k) * 1.3); sp.material.opacity = Math.min(0.85, k * 1.1);
  });
  S.course.obsMeshes.forEach((m, k) => {
    const o = C.obs[k], p = obsPos(C, o, el);
    const bob = o.type === 'jelly' || o.type === 'buoy' ? Math.sin(t * 2 + k) * 0.25 : 0;
    m.position.set(p.x, bob, -p.y);
    if (m.userData.spin) m.rotation.y = t * m.userData.spin + k;
    if (m.userData.geyser) m.scale.y = 0.6 + 0.5 * (0.5 + 0.5 * Math.sin(t * 3 + k * 2));
  });
  S.course.whirlMeshes.forEach((w) => { w.g.rotation.y += dt * 1.6 * -w.dir; });
  S.course.arrows.forEach((a) => {
    const { c, k, lat } = a.userData;
    const len = c.s1 - c.s0;
    const f = (((t * 6 * Math.sign(c.a) + (k * len) / 6) % len) + len) % len;
    const p = C.at(c.s0 + f, lat);
    a.position.set(p.x, 0.15, -p.y);
    a.rotation.set(0, p.h + (c.a > 0 ? 0 : Math.PI), 0);                                         // nằm phẳng, chỉ theo chiều dòng chảy
  });
  S.course.ripple.offset.y -= dt * 0.35;
  if (C.zones.some((z) => z.B.theme === 'swamp')) S.course.grp.children.forEach((o) => { if (o.userData && o.userData.fly !== undefined) o.position.y += Math.sin(t * 2 + o.userData.fly) * 0.01; });
  // Camera bám phía sau theo hướng sông, mượt dần. Lúc mở màn lùi xa để thấy cầu tàu và heo nhảy.
  const pr = C.at(Math.max(0, Math.min(C.total - 2, snap.s || C.s0)), 0);
  let da = pr.h - S.cam.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  S.cam.ang = S.cam.init ? S.cam.ang + da * Math.min(1, dt * 2.6) : pr.h;
  S.camK += ((ph === 'count' ? 0 : 1) - S.camK) * Math.min(1, dt * 1.6);
  const back = 10.5 + (1 - S.camK) * 8, up = 8 + (1 - S.camK) * 4.5, ahead = 7 - (1 - S.camK) * 9;
  const fx = Math.cos(S.cam.ang), fy = Math.sin(S.cam.ang);
  const tx = x - fx * back, ty = y - fy * back;
  if (!S.cam.init) { S.cam.x = tx; S.cam.y = ty; S.cam.init = true; }
  S.cam.x += (tx - S.cam.x) * Math.min(1, dt * 5); S.cam.y += (ty - S.cam.y) * Math.min(1, dt * 5);
  const shake = ui.shake > 0 ? (ui.shake -= dt) * 0.6 : 0;
  S.camera.position.set(S.cam.x + (Math.random() - 0.5) * shake, up + (Math.random() - 0.5) * shake, -S.cam.y);
  S.camera.lookAt(x + fx * ahead, 0, -(y + fy * ahead));
  envUpdate(snap.s || C.s0, dt, false);
  hud(snap, th, el, now);
}

function spawnPuff(pig, i, th) {
  const wp = new THREE.Vector3(); pig.getWorldPosition(wp);
  const b = blowAngle(i, live.ht.n, th);
  const dir = new THREE.Vector3(Math.cos(b), 0, -Math.sin(b));           // hướng xì = hướng mông của heo
  const mine = i === live.ht.mine;
  if (!(mine && performance.now() - (ui.myFartAt || 0) < 700)) ui.ctx.sfx.fart(mine ? 1 : 0.7, 0.8 + i * 0.12 + Math.random() * 0.1);
  for (let k = 0; k < 6; k++) {
    const sp = S.spr.find((q) => q.userData.life <= 0); if (!sp) return;
    const side = (Math.random() - 0.5) * 1.2;
    sp.visible = true;
    sp.material.color.set(0xeef2b8);                                       // khói hơi ngả vàng xanh
    sp.position.copy(wp).addScaledVector(dir, 0.95 + k * 0.25); sp.position.y += 0.85;
    const u = sp.userData;
    u.v.copy(dir).multiplyScalar(5 + Math.random() * 3);
    u.v.x += -dir.z * side * 3; u.v.z += dir.x * side * 3; u.v.y = 0.8 + Math.random() * 1.2;     // tản ra hai bên và bay lên nhẹ
    u.life = u.max = 0.55 + Math.random() * 0.3; u.base = 0.5 + k * 0.1;
    sp.material.rotation = Math.random() * 6.28; sp.scale.setScalar(u.base); sp.material.opacity = 0.9;
  }
}

function hud(snap, th, el, now) {
  const C = S.C, M = C.M;
  const left = Math.max(0, Math.ceil(C.time - el));
  const ph = phaseOf();
  const zk = C.zi(snap.s || C.s0), zb = C.zones[zk].B;
  if (S.zoneK !== zk) { S.zoneK = zk; ui.mapEl.textContent = `${zb.icon} ${zb.name} · ${zk + 1}/${C.zones.length}`; }
  ui.time.textContent = ph === 'count' ? '⏱ —' : `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  ui.time.classList.toggle('hurry', left <= 20 && ph === 'race');
  ui.prog.style.width = Math.min(100, ((snap.s || 0) / C.L) * 100).toFixed(1) + '%';
  const i = live.ht.mine;
  if (i >= 0) {
    // Mũi tên chỉ hướng phao sẽ trôi khi MÌNH xì, so với hướng sông phía trước
    const rel = blowAngle(i, live.ht.n, th) + Math.PI - S.cam.ang;
    ui.arrow.style.transform = `rotate(${(-rel).toFixed(3)}rad)`;
    ui.cd.style.transform = `scaleX(${Math.max(0, 1 - (now - (ui.cdAt || 0)) / (COOL_S * 1000)).toFixed(2)})`;
  }
  const cd = ph === 'count' ? Math.ceil((live.ht.startAt - Date.now()) / 1000) : 0;
  const shown = cd > 0 && cd <= 3 ? cd : 0;                                  // 3 giây cuối mới đếm số, trước đó là hoạt cảnh nhảy lên phao
  if (shown !== ui.lastCd) {
    ui.lastCd = shown;
    if (shown > 0) { ui.count.textContent = shown; ui.count.classList.remove('pop'); void ui.count.offsetWidth; ui.count.classList.add('pop'); ui.ctx.sfx.select(); }
    else if (ph === 'race' && el < 1.3) { ui.count.textContent = 'XÌ!'; ui.count.classList.remove('pop'); void ui.count.offsetWidth; ui.count.classList.add('pop'); }
    else ui.count.textContent = '';
  }
  if (ph === 'race' && el >= 1.3 && ui.count.textContent === 'XÌ!') ui.count.textContent = '';
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'ht') return;
  if (ev.snap && live) { live.snap = ev.snap; live.recvAt = performance.now(); }
  if (ev.what === 'go') { ctx.sfx.bigCombo(); ctx.toast('🐷 Xì hơi nào cả đội!'); }
  if (ev.what === 'hit') { ctx.sfx.pass(); if (ui) ui.shake = 0.35; }
  if (ev.what === 'spike') { ctx.sfx.lose(); ctx.toast(`💥 Dính gai! Phao bị xì hơi, mất ${ev.pen} giây`); if (ui) ui.shake = 0.7; }
  if (ev.what === 'whirl') { ctx.sfx.deselect(); ctx.toast('🌀 Dính xoáy nước! Xì mạnh để thoát ra'); }
  if (ev.what === 'wall') { ctx.sfx.select(); if (ui) ui.shake = 0.2; }
  if (ev.what === 'cp') { ctx.sfx.coin(); const zb = S && S.C && S.C.zones[ev.z]; ctx.toast(zb ? `${zb.B.icon} Vào ${zb.B.name}!` : `✓ Qua checkpoint ${ev.n}!`); }
  if (ev.what === 'win') {
    ctx.bigText(ev.last ? '👑 PHÁ ĐẢO RỒI!!' : '🏆 QUA MÀN!', true); ctx.confetti(); ctx.sfx.win();
    const pr = ctx.store.get('hippoJ', { cleared: 0 });
    pr.cleared = Math.max(pr.cleared || 0, ev.map + 1);
    ctx.store.set('hippoJ', pr);
  }
  if (ev.what === 'lose') { ctx.bigText('⏰ HẾT GIỜ!', false); ctx.sfx.lose(); }
}
