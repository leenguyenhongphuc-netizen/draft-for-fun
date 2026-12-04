// Giao diện 🐷 Phao Heo Xì Hơi — cảnh 3D (Three.js, low-poly): con sông uốn khúc, phao quay tròn,
// heo 3D ngồi quanh phao, camera bám phía sau. Mỗi màn có một chủ đề riêng (sông, rừng tre, hồ sen, biển, tuyết, núi lửa, đầm lầy, thác).
// Máy chủ phòng tính vật lý; máy này chỉ vẽ lại và đoán tiếp vị trí theo vận tốc để mượt.
import * as THREE from 'three';
import { makeCourse, obsPos, RR, seatAngle, lean, blowAngle, COOL_S } from '../game/hippo.js';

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
const SCENE_KINDS = { river: ['tree', 'tree', 'cliff'], bamboo: ['bamboo', 'bamboo', 'tree'], lotus: ['tree', 'lotus', 'lotus'], sea: ['palm', 'palm', 'cliff'], snow: ['snowpine', 'snowpine', 'cliff'], volcano: ['cone', 'cliff', 'cone'], swamp: ['dead', 'dead', 'tree'], falls: ['cliff', 'tree', 'pine', 'cliff'] };

function makeObstacle(o, M) {
  const g = new THREE.Group();
  const r = o.r;
  if (o.type === 'rock') { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), lam('rk', M.theme === 'volcano' ? 0x5a4a4a : 0x9a9a9a)); m.position.y = r * 0.3; g.add(m); }
  else if (o.type === 'log') { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, r * 3, 10), lam('lg', 0x8a5a2b)); m.rotation.z = Math.PI / 2; m.rotation.y = o.s % 3; m.position.y = r * 0.2; g.add(m); }
  else if (o.type === 'lily') { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.3, 14), lam('lp', 0x4fb86a)); m.position.y = 0.15; g.add(m); const f = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.9, 8), lam('lt', 0xff8fc0)); f.position.y = 0.7; g.add(f); }
  else if (o.type === 'buoy') { const a = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), lam('by', 0xff4d4d)); a.position.y = r * 0.6; g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r * 0.7, 0.35, 12), lam('bw', 0xffffff)); b.position.y = r * 0.6; g.add(b); }
  else if (o.type === 'jelly') { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam('jf', 0xff9ad0, { transparent: true, opacity: 0.85 })); m.position.y = 0.2; g.add(m); for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 1.4, 5), lam('jt', 0xff6fb5)); t.position.set(Math.cos(k * 1.26) * r * 0.5, -0.4, Math.sin(k * 1.26) * r * 0.5); g.add(t); } }
  else if (o.type === 'ice') { const m = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), lam('ic', 0xcfeeff, { transparent: true, opacity: 0.92 })); m.scale.y = 1.3; m.position.y = r * 0.5; g.add(m); }
  else if (o.type === 'lava') { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), new THREE.MeshLambertMaterial({ color: 0x3a2a2a, emissive: 0xff4a1a, emissiveIntensity: 0.7 })); m.position.y = r * 0.3; g.add(m); }
  else { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.8, 3, 10), lam('gy', 0xbfe6ff, { transparent: true, opacity: 0.8 })); m.position.y = 1.5; g.add(m); g.userData.geyser = true; }
  return g;
}

// ---------- Dựng màn chơi ----------
function buildCourse(scene, C) {
  const M = C.M;
  const grp = new THREE.Group();
  const R = rngf(C.seed * 3 + 1);
  scene.background = col(M.sky);
  const night = M.theme === 'swamp';
  scene.fog = new THREE.Fog(col(M.fog), night ? 60 : 40, night ? 190 : 210);
  if (S.hemi) { S.hemi.intensity = night ? 2.1 : 1.1; S.hemi.color.set(night ? 0xbfd0ff : 0xffffff); S.sun.intensity = night ? 1.6 : 1.2; S.sun.color.set(night ? 0xcad8ff : 0xffffff); S.lantern.visible = night; }
  const ribbon = (l1, l2, y, material, step = 2, vscale = 1 / 6) => {
    const pos = [], uv = [], idx = [];
    const cnt = Math.floor(C.total / step);
    for (let i = 0; i <= cnt; i++) {
      const s = i * step, a = C.at(s, l1), b = C.at(s, l2);
      pos.push(a.x, y, -a.y, b.x, y, -b.y); uv.push(0, s * vscale, 1, s * vscale);
      if (i < cnt) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  };
  const ripple = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,210,255,.8)'; g.lineWidth = 5; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(10 + k * 24, 12 + (k % 2) * 30); g.quadraticCurveTo(40 + k * 22, 40, 20 + k * 25, 90 + (k % 3) * 10); g.stroke(); } }, [1, 1]);
  const half = M.W / 2;
  const water = ribbon(-half - 1, half + 1, 0, new THREE.MeshLambertMaterial({ color: col(M.water), map: ripple, side: THREE.DoubleSide }));
  grp.add(water);
  const bankMat = new THREE.MeshLambertMaterial({ color: col(M.bank), side: THREE.DoubleSide });
  grp.add(ribbon(half, half + 70, 0.5, bankMat), ribbon(-half - 70, -half, 0.5, bankMat));
  const edgeMat = new THREE.MeshLambertMaterial({ color: M.theme === 'snow' ? 0xdbe9f7 : M.theme === 'volcano' ? 0x2a1f1f : 0x5a8a45, side: THREE.DoubleSide });
  grp.add(ribbon(half - 0.3, half + 1.2, 0.9, edgeMat), ribbon(-half - 1.2, -half + 0.3, 0.9, edgeMat));
  // Cảnh hai bờ
  const kinds = SCENE_KINDS[M.theme];
  for (let s = 6; s < C.total - 4; s += 5 + R() * 4) {
    [-1, 1].forEach((side) => {
      if (R() < 0.35) return;
      const kind = kinds[Math.floor(R() * kinds.length)];
      const t = tree(kind, R);
      if (kind === 'lotus') { const pw = C.at(s, side * (half - 2.2 - R() * 2)); t.position.set(pw.x, 0.05, -pw.y); }
      else { const p = C.at(s, side * (half + 3 + R() * 26)); t.position.set(p.x, 0.5, -p.y); }
      t.rotation.y = R() * 6.28; grp.add(t);
    });
  }
  if (M.theme === 'swamp') { // đom đóm
    for (let k = 0; k < 70; k++) { const p = C.at(R() * C.total, (R() * 2 - 1) * (half + 14)); const f = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0xe8ff8a })); f.position.set(p.x, 1 + R() * 4, -p.y); f.userData.fly = R() * 6; const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: 0xd8ff7a, transparent: true, opacity: 0.55, depthWrite: false })); halo.scale.setScalar(2.2); f.add(halo); grp.add(f); }
  }
  // Cổng checkpoint + vạch đích
  const gate = (s, color, label, checker) => {
    const g = new THREE.Group();
    const a = C.at(s, -half), b = C.at(s, half), m = C.at(s, 0);
    [a, b].forEach((p) => { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 8, 8), lam('gp', color)); post.position.set(p.x, 4, -p.y); g.add(post); });
    const beamTex = checker ? canvasTex(256, 32, (c) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 16, j * 16, 16, 16); } }) : null;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(M.W + 1, 1.8, 0.6), beamTex ? new THREE.MeshLambertMaterial({ map: beamTex }) : lam('gb', color));
    beam.position.set(m.x, 7.8, -m.y); beam.rotation.y = m.h + Math.PI / 2 - Math.PI / 2; beam.rotation.y = m.h; g.add(beam);
    const lab = labelSprite(label, false); lab.scale.set(8, 2, 1); lab.position.set(m.x, 10.6, -m.y); g.add(lab);
    return g;
  };
  C.cps.forEach((cp, k) => grp.add(gate(cp, 0xffd54f, `✓ Checkpoint ${k + 1}`, false)));
  grp.add(gate(C.L, 0xffffff, '🏁 ĐÍCH', true));
  if (M.theme === 'falls') { const rb = new THREE.Mesh(new THREE.TorusGeometry(18, 1.2, 8, 40, Math.PI), new THREE.MeshBasicMaterial({ color: 0xff9ad0, transparent: true, opacity: 0.55 })); const e = C.at(C.L + 10, 0); rb.position.set(e.x, 0, -e.y); rb.rotation.y = e.h + Math.PI / 2; grp.add(rb); }
  // Vật cản
  const obsMeshes = C.obs.map((o) => { const m = makeObstacle(o, M); grp.add(m); return m; });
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
      a.userData = { c, k, lat: ((k % 3) - 1) * (half * 0.45) };
      grp.add(a); arrows.push(a);
    }
  });
  scene.add(grp);
  return { grp, obsMeshes, whirlMeshes, arrows, ripple };
}

// ---------- Khởi tạo ----------
function build(board, ctx) {
  board.innerHTML = `
    <div class="hp-stage">
      <canvas class="hp-cv"></canvas>
      <div class="hp-top"><div class="hp-map"></div><div class="hp-time"></div></div>
      <div class="hp-prog"><i></i><u></u><u></u><b>🏁</b></div>
      <div class="hp-count"></div>
      <div class="hp-hint"></div>
    </div>
    <div class="hp-ctrl"><button class="hp-puff"><span class="hp-arrow">⬆</span><span class="hp-txt">XÌ HƠI!</span><i class="hp-cd"></i></button></div>`;
  const u = {
    board, ctx, stage: board.querySelector('.hp-stage'), cv: board.querySelector('.hp-cv'), mapEl: board.querySelector('.hp-map'), time: board.querySelector('.hp-time'),
    prog: board.querySelector('.hp-prog i'), marks: [...board.querySelectorAll('.hp-prog u')], count: board.querySelector('.hp-count'), hint: board.querySelector('.hp-hint'),
    ctrl: board.querySelector('.hp-ctrl'), puff: board.querySelector('.hp-puff'), arrow: board.querySelector('.hp-arrow'), cd: board.querySelector('.hp-cd'), lastCd: -1, shake: 0,
  };
  u.puff.addEventListener('pointerdown', (e) => { e.preventDefault(); doPuff(ctx); });
  return u;
}

function initThree() {
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ canvas: ui.cv, antialias: !mobile, alpha: false, powerPreference: mobile ? 'low-power' : 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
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
  S = { hemi, sun, lantern, renderer, scene, camera, raft, pigs: [], labels: [], spr, course: null, C: null, key: '', cam: { x: 0, y: 0, ang: 0, init: false }, lastT: performance.now(), prevPuff: [], mark: null };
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
  S.pigs = []; S.labels = [];
  for (let i = 0; i < ht.n; i++) {
    const pig = makePig(TINTS[i % 4]);
    const phi = seatAngle(i, ht.n);
    pig.position.set(Math.cos(phi) * (RR - 0.5), 0.75, -Math.sin(phi) * (RR - 0.5));
    pig.rotation.y = phi + lean(i);
    S.raft.add(pig); S.pigs.push(pig);
    const pl = live && live.seats && live.seats[ht.order[i]];
    const mine = i === ht.mine;
    const lb = labelSprite(mine ? 'BẠN' : (pl ? pl.name : ''), mine); lb.position.set(pig.position.x * 1.5, 3.0, pig.position.z * 1.5); S.raft.add(lb); S.labels.push(lb);
    if (mine) { const mk = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.7, 4), new THREE.MeshBasicMaterial({ color: 0xff4f6d })); mk.rotation.x = Math.PI; mk.position.set(pig.position.x, 2.55, pig.position.z); S.raft.add(mk); S.mark = mk; }
  }
  const M = C.M;
  ui.mapEl.textContent = `${M.icon} ${M.name} ${'★'.repeat(M.stars)}`;
  ui.marks.forEach((u, k) => { u.style.left = ((C.cps[k] / C.L) * 100).toFixed(1) + '%'; });
  S.cam.init = false;
}

let lastPuffAt = 0;
function doPuff(ctx) {
  const t = performance.now();
  if (t - lastPuffAt < 100) return;
  lastPuffAt = t;
  ctx.socket.emit('act', { a: 'puff' });
  ctx.sfx.select();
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
  if (ph === 'count') return '🐷 Ngồi vào chỗ! Cả đội chuẩn bị xì hơi';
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
  const C = S.C, M = C.M, snap = live.snap, r = snap.r || [0, 0, 0, 0, 0, 0];
  const racing = phaseOf() === 'race' && live.state === 'playing';
  const e = racing ? Math.min(0.3, (now - live.recvAt) / 1000) : 0;
  const x = r[0] + r[3] * e, y = r[1] + r[4] * e, th = r[2] + r[5] * e;
  const el = (snap.el || 0) + e;
  const t = now / 1000;
  S.raft.position.set(x, 0.1 + Math.sin(t * 2.2) * 0.07, -y);
  S.raft.rotation.set(Math.sin(t * 1.7) * 0.02, th, -r[5] * 0.06);
  S.pigs.forEach((pig, i) => {
    const puffing = snap.puff && snap.puff[i];
    const head = pig.userData.head;
    head.scale.x += ((puffing ? 1.25 : 1) - head.scale.x) * 0.4; head.scale.y = head.scale.z = head.scale.x;
    if (puffing && !S.prevPuff[i]) spawnPuff(pig, i, th);
    S.prevPuff[i] = puffing;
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
  if (M.theme === 'swamp') S.course.grp.children.forEach((o) => { if (o.userData && o.userData.fly !== undefined) o.position.y += Math.sin(t * 2 + o.userData.fly) * 0.01; });
  if (S.mark) S.mark.position.y = 2.55 + Math.sin(t * 5) * 0.12;
  // Camera bám phía sau theo hướng sông, mượt dần
  const pr = C.at(Math.max(0, Math.min(C.total - 2, snap.s || 0)), 0);
  let da = pr.h - S.cam.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  S.cam.ang = S.cam.init ? S.cam.ang + da * Math.min(1, dt * 2.6) : pr.h;
  const fx = Math.cos(S.cam.ang), fy = Math.sin(S.cam.ang);
  const tx = x - fx * 10.5, ty = y - fy * 10.5;
  if (!S.cam.init) { S.cam.x = tx; S.cam.y = ty; S.cam.init = true; }
  S.cam.x += (tx - S.cam.x) * Math.min(1, dt * 5); S.cam.y += (ty - S.cam.y) * Math.min(1, dt * 5);
  const shake = ui.shake > 0 ? (ui.shake -= dt) * 0.6 : 0;
  S.camera.position.set(S.cam.x + (Math.random() - 0.5) * shake, 8 + (Math.random() - 0.5) * shake, -S.cam.y);
  S.camera.lookAt(x + fx * 7, 0, -(y + fy * 7));
  hud(snap, th, el, now);
}

function spawnPuff(pig, i, th) {
  const wp = new THREE.Vector3(); pig.getWorldPosition(wp);
  const b = blowAngle(i, live.ht.n, th);
  const dir = new THREE.Vector3(Math.cos(b), 0, -Math.sin(b));
  for (let k = 0; k < 6; k++) {
    const sp = S.spr.find((q) => q.userData.life <= 0); if (!sp) return;
    const side = (Math.random() - 0.5) * 1.2;
    sp.visible = true;
    sp.position.copy(wp).addScaledVector(dir, 1.0 + k * 0.25); sp.position.y += 1.15;
    const u = sp.userData;
    u.v.copy(dir).multiplyScalar(5 + Math.random() * 3);
    u.v.x += -dir.z * side * 3; u.v.z += dir.x * side * 3; u.v.y = 0.8 + Math.random() * 1.2;     // tản ra hai bên và bay lên nhẹ
    u.life = u.max = 0.55 + Math.random() * 0.3; u.base = 0.5 + k * 0.1;
    sp.material.rotation = Math.random() * 6.28; sp.scale.setScalar(u.base); sp.material.opacity = 0.9;
  }
}

function hud(snap, th, el, now) {
  const C = S.C, M = C.M;
  const left = Math.max(0, Math.ceil(M.time - el));
  const ph = phaseOf();
  ui.time.textContent = ph === 'count' ? '⏱ —' : `⏱ ${left}s`;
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
  if (cd !== ui.lastCd) {
    ui.lastCd = cd;
    if (cd > 0) { ui.count.textContent = cd; ui.count.classList.remove('pop'); void ui.count.offsetWidth; ui.count.classList.add('pop'); ui.ctx.sfx.select(); }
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
  if (ev.what === 'wall') { ctx.sfx.select(); if (ui) ui.shake = 0.2; }
  if (ev.what === 'cp') { ctx.sfx.coin(); ctx.toast(`✓ Qua checkpoint ${ev.n}!`); }
  if (ev.what === 'win') {
    ctx.bigText(ev.last ? '👑 PHÁ ĐẢO RỒI!!' : '🏆 QUA MÀN!', true); ctx.confetti(); ctx.sfx.win();
    const pr = ctx.store.get('hippo', { cleared: 0 });
    pr.cleared = Math.max(pr.cleared || 0, ev.map + 1);
    ctx.store.set('hippo', pr);
  }
  if (ev.what === 'lose') { ctx.bigText('⏰ HẾT GIỜ!', false); ctx.sfx.lose(); }
}
