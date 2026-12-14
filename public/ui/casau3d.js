// Cá Sấu Cắn Tay 3D (phong cách quán rượu tối như video mẫu): bàn gỗ tròn dưới đèn treo,
// MÁY HÀM kim loại có răng dính máu và bàn phím 24 nút, các nhân vật ngồi quanh bàn, bàn tay thò vào bấm.
// Low-poly, chỉ vẽ khi có chuyển động.
import * as THREE from 'three';

const mats = new Map();
const M = (color, o = {}) => {
  const k = color + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.1, ...o }));
  return mats.get(k);
};
const METAL = (c = 0x6d7482) => M(c, { roughness: 0.5, metalness: 0.2 });
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
export const TINTS = [0xe8a07a, 0xe9c46a, 0x7fb4e6, 0xb79cf0, 0x86d3a0];
const SHIRT = [0xd9505f, 0xe0a32e, 0x3f7fc2, 0x7e5fc9, 0x3fa56b];
const COLS = 6, ROWS = 4, DX = 1.06, DZ = 1.1;
const OPEN = 0.82;                                   // góc há miệng (rad)
const keyPos = (i) => new THREE.Vector3((i % COLS - (COLS - 1) / 2) * DX, 1.5, ((i / COLS | 0) - (ROWS - 1) / 2) * DZ + 0.25);

/** Canvas tạo đúng cỡ cuối ngay từ đầu (tránh lỗi texture bất biến của WebGL) */
function canvasTex(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { c, t, key: '' };
}
function drawKey(L, txt, mode) {
  const key = txt + mode; if (L.key === key) return; L.key = key;
  const g = L.c.getContext('2d'); g.clearRect(0, 0, 96, 96);
  const col = mode === 'done' ? '#7dffa8' : mode === 'trap' ? '#ff6b6b' : '#ffb347';
  g.shadowColor = col; g.shadowBlur = 14; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = (/[\u{1F300}-\u{1FAFF}]/u.test(txt) ? '700 54px' : '800 50px') + ' system-ui, sans-serif';
  g.fillText(txt, 48, 52); L.t.needsUpdate = true;
}
function drawName(L, name, avatar, hands, alive, me) {
  const key = [name, avatar, hands, alive, me].join('|'); if (L.key === key) return; L.key = key;
  const g = L.c.getContext('2d'); g.clearRect(0, 0, 320, 96);
  g.fillStyle = alive ? 'rgba(25,15,10,.82)' : 'rgba(60,60,70,.8)';
  g.beginPath(); if (g.roundRect) g.roundRect(6, 8, 308, 80, 28); else g.rect(6, 8, 308, 80); g.fill();
  g.strokeStyle = me ? '#ffd45e' : 'rgba(255,255,255,.25)'; g.lineWidth = 4; g.stroke();
  g.font = '800 34px system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff';
  g.fillText(avatar, 22, 50);
  g.font = '800 28px system-ui, sans-serif'; g.fillText(String(name).slice(0, 8), 70, 38);
  g.font = '700 26px system-ui, sans-serif';
  g.fillText(alive ? [0, 1].map((k) => (k < hands ? '✋' : '🩹')).join(' ') : '👻 hồn ma', 70, 68);
  L.t.needsUpdate = true;
}

function makeArm(tint, sleeve) {
  const g = new THREE.Group(), skin = M(tint, { roughness: 0.7 }), dark = M(new THREE.Color(tint).multiplyScalar(0.8).getHex(), { roughness: 0.7 });
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), skin); palm.scale.set(1, 0.42, 1.05); g.add(palm);
  [[-0.33, 0.62], [-0.11, 0.8], [0.11, 0.8], [0.33, 0.62]].forEach(([x, len], k) => {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, len * 0.7, 4, 8), k === 1 || k === 2 ? skin : dark);
    f.rotation.x = Math.PI / 2; f.position.set(x, 0.02, -0.62 - len * 0.22); g.add(f);
  });
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 4, 8), skin); th.rotation.set(Math.PI / 2, 0, -0.9); th.position.set(0.5, 0, -0.2); g.add(th);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.35, 12), M(0xf3efe6)); cuff.rotation.x = Math.PI / 2; cuff.position.z = 0.62; g.add(cuff);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 4.5, 12), M(sleeve)); arm.rotation.x = Math.PI / 2; arm.position.z = 2.9; g.add(arm);
  return g;
}

function makeChar(seat) {
  const g = new THREE.Group();
  const shirt = M(SHIRT[seat % 5]), skin = M(0xf1c9a5, { roughness: 0.8 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 1.0, 2.0, 12), shirt); body.position.y = 0.8; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.66, 16, 12), skin); head.position.y = 2.2; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), M([0x3a2a20, 0xe2b04a, 0x8a4a2a, 0x222233, 0xb0602a][seat % 5])); hair.position.y = 2.25; g.add(hair);
  [-1, 1].forEach((d) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), M(0x1a1a22)); eye.position.set(d * 0.23, 2.22, 0.6); g.add(eye);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), M(0xf08a8a)); ch.position.set(d * 0.38, 2.04, 0.5); ch.scale.z = 0.5; g.add(ch);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.0, 4, 8), shirt); arm.position.set(d * 0.95, 1.2, 0.55); arm.rotation.x = -1.15; g.add(arm);
  });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.05), M(0x8a3a3a)); mouth.position.set(0, 1.98, 0.64); g.add(mouth);
  // hai bàn tay đặt trên bàn (mất tay thì thành băng gạc)
  const hands = [-1, 1].map((d) => {
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), skin); hand.position.set(d * 0.65, 0.92, 1.55); g.add(hand);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.32, 10), M(0xffffff)); band.position.copy(hand.position); band.visible = false; g.add(band);
    return { hand, band };
  });
  const L = canvasTex(320, 96);
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: L.t, transparent: true, depthTest: false })); label.scale.set(3.3, 0.99, 1); label.position.y = 3.55; label.renderOrder = 5; g.add(label);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.07, 6, 24), M(0xffb347, { emissive: 0xffa030, emissiveIntensity: 1.2 })); ring.rotation.x = Math.PI / 2; ring.position.y = -0.2; ring.visible = false; g.add(ring);
  return { g, body, head, hands, L, ring, base: 0, shake: 0 };
}

export function create(host, { onPick }) {
  const MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  const renderer = new THREE.WebGLRenderer({ antialias: !MOBILE, alpha: false, powerPreference: MOBILE ? 'low-power' : 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBILE ? 1.25 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const cv = renderer.domElement; cv.className = 'cs3-cv'; host.appendChild(cv);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x120b08);
  scene.fog = new THREE.Fog(0x120b08, 17, 40);
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 80);
  scene.add(new THREE.HemisphereLight(0xffe2c0, 0x3a2418, 1.15));
  const lamp = new THREE.PointLight(0xffc27a, 150, 30, 1.5); lamp.position.set(0, 7.2, 0); scene.add(lamp);
  const rim = new THREE.PointLight(0x6a8cff, 18, 24, 1.8); rim.position.set(-7, 5, -8); scene.add(rim);
  const glowL = new THREE.PointLight(0xff3b3b, 9, 7, 1.6); glowL.position.set(0, 1.8, 0.4); scene.add(glowL);

  // --- quán rượu: sàn, tường tối, đèn treo, bàn gỗ tròn
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 28), M(0x1c120d)); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.4; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 20, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a1a12, side: THREE.BackSide, roughness: 1 })); wall.position.y = 6; scene.add(wall);
  const woodTex = (() => {
    const T = canvasTex(512, 512), g = T.c.getContext('2d');
    g.fillStyle = '#6b4226'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.14)' : 'rgba(255,200,140,.07)'; g.fillRect(0, i * 32, 512, 32); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 32, 512, 2); }
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(30,12,4,${Math.random() * 0.18})`; g.fillRect(Math.random() * 512, Math.random() * 512, 18 + Math.random() * 60, 1.5); }
    T.t.wrapS = T.t.wrapT = THREE.RepeatWrapping; T.t.needsUpdate = true; return T.t;
  })();
  const table = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.2, 0.7, 40), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.75 })); table.position.y = -0.38; scene.add(table);
  const tRim = new THREE.Mesh(new THREE.TorusGeometry(8.2, 0.22, 8, 48), M(0x3a2214)); tRim.rotation.x = Math.PI / 2; tRim.position.y = -0.03; scene.add(tRim);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.2, 3, 12), M(0x2e1a10)); leg.position.y = -2; scene.add(leg);
  // đèn treo + dây
  const shade = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.0, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0x1b4d3a, side: THREE.DoubleSide, roughness: 0.6 })); shade.position.y = 8.2; scene.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a8 })); bulb.position.y = 7.6; scene.add(bulb);
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 8, 4), M(0x111111)); wire.position.y = 12; scene.add(wire);
  // nến + cốc trên mép bàn cho có không khí quán
  const candles = [];
  [[-5.4, -3.3], [5.5, -3.0], [-3.6, 5.0]].forEach(([x, z]) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.7, 8), M(0xf3e6c8)); c.position.set(x, 0.35, z); scene.add(c);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb347 })); f.position.set(x, 0.86, z); f.scale.y = 1.6; scene.add(f); candles.push(f);
  });
  [[5.2, 3.8], [-6.2, 1.2]].forEach(([x, z]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.6, 10), M(0xcfa05a, { metalness: 0.4, roughness: 0.4 })); m.position.set(x, 0.3, z); scene.add(m);
  });

  // --- MÁY HÀM kim loại
  const croc = new THREE.Group(); scene.add(croc);
  const base = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.5, 7.4), METAL(0x454a56)); base.position.y = 0.2; croc.add(base);
  const lower = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.9, 6.6), METAL()); lower.position.y = 0.75; croc.add(lower);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.14, 5.7), M(0x1d1e26, { roughness: 0.9 })); panel.position.set(0, 1.22, 0.25); croc.add(panel);
  const mouthWall = M(0x4d0f1c, { roughness: 0.9 });
  [-1, 1].forEach((d) => { const w = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8, 5.9), METAL(0x596070)); w.position.set(d * 3.7, 1.5, 0.25); croc.add(w); });
  const back = new THREE.Mesh(new THREE.BoxGeometry(7.4, 1.8, 0.4), mouthWall); back.position.set(0, 2.0, -2.85); croc.add(back);
  // răng: trắng ngà, đầu răng dính máu
  const toothGeo = new THREE.ConeGeometry(0.2, 0.62, 6), tipGeo = new THREE.ConeGeometry(0.1, 0.2, 6);
  const toothM = M(0xf1ecd8, { roughness: 0.5 }), bloodM = M(0xb3121f, { roughness: 0.4, emissive: 0x330000, emissiveIntensity: 0.4 });
  const teeth = (parent, y, up) => {
    const add = (x, z) => {
      const t = new THREE.Mesh(toothGeo, toothM), tip = new THREE.Mesh(tipGeo, bloodM);
      t.position.set(x, y, z); tip.position.set(x, y + (up ? 0.22 : -0.22), z);
      if (!up) { t.rotation.x = Math.PI; tip.rotation.x = Math.PI; }
      parent.add(t); parent.add(tip);
    };
    for (let k = 0; k < 9; k++) add(-3.6 + k * 0.9, 3.25);
    for (let k = 0; k < 6; k++) { add(-3.95, -2.1 + k * 1.0 + 0.5); add(3.95, -2.1 + k * 1.0 + 0.5); }
  };
  teeth(lower, 1.5, true);
  // vết máu ở mép
  for (let k = 0; k < 7; k++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.2 + Math.random() * 0.25, 10), bloodM); s.rotation.x = -Math.PI / 2; s.position.set(-3.4 + Math.random() * 6.8, 1.3, 2.7 + Math.random() * 0.4); croc.add(s); }
  // piston thuỷ lực + ống dẫn phía sau
  [-1, 1].forEach((d) => {
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.6, 10), METAL(0x777f8c)); p1.position.set(d * 4.4, 1.7, -2.6); p1.rotation.x = 0.35; croc.add(p1);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 8), METAL(0xc9ced6)); p2.position.set(d * 4.4, 2.5, -2.9); p2.rotation.x = 0.35; croc.add(p2);
  });
  const jaw = new THREE.Group(); jaw.position.set(0, 1.35, -3.15); croc.add(jaw);          // bản lề phía sau
  const upBox = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.95, 6.6), METAL()); upBox.position.set(0, 0.48, 3.3); jaw.add(upBox);
  const upPlate = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.3, 6.0), METAL(0x4b5160)); upPlate.position.set(0, 1.05, 3.2); jaw.add(upPlate);
  for (let k = 0; k < 6; k++) { [-1, 1].forEach((d) => { const r = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), METAL(0xaab0bb)); r.position.set(d * 3.7, 0.98, 0.7 + k * 1.0); jaw.add(r); }); }
  for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.8, 5), METAL(0x353943)); sp.position.set(-3.2 + k * 1.6, 1.55, 2.6); jaw.add(sp); }
  const upHolder = new THREE.Group(); upHolder.position.set(0, 0, 3.3); jaw.add(upHolder);
  teeth(upHolder, 0.0, false); upHolder.children.forEach((t) => { t.position.z -= 0.15; t.position.y -= 0.08; });
  // mắt đỏ phát sáng
  const eyes = [-1, 1].map((d) => {
    const e = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.22, 0.12), new THREE.MeshBasicMaterial({ color: 0xff3a2a })); e.position.set(d * 2.2, 0.95, 5.55); e.rotation.z = -d * 0.25; jaw.add(e); return e;
  });

  // --- 24 phím đen, số hổ phách phát sáng
  const keysG = new THREE.Group(); croc.add(keysG);
  const keyGeo = new THREE.BoxGeometry(0.9, 0.34, 0.9), labelGeo = new THREE.PlaneGeometry(0.76, 0.76);
  const keys = [];
  for (let i = 0; i < 24; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: 0x3b3e4a, roughness: 0.5, metalness: 0.2, emissive: 0x000000 });
    const m = new THREE.Mesh(keyGeo, mat); const p = keyPos(i); m.position.copy(p); m.userData.i = i; keysG.add(m);
    const L = canvasTex(96, 96);
    const lab = new THREE.Mesh(labelGeo, new THREE.MeshBasicMaterial({ map: L.t, transparent: true, depthWrite: false }));
    lab.rotation.x = -Math.PI / 2; lab.position.y = 0.18; m.add(lab);
    drawKey(L, String(i + 1), '');
    keys.push({ m, L, y: p.y, target: p.y, st: '' });
  }

  // --- nhân vật ngồi quanh bàn, tay, hạt
  const chars = new Map();             // seat -> char
  const hands = [], parts = [];
  let raf = 0, w = 300, h = 240, chomps = [], shake = 0, glow = false, scared = false, lastTs = 0, jawOpen = OPEN, activeSeat = -1;

  function place() {
    const asp = w / Math.max(1, h);
    const dist = Math.max(13.5, 11.2 / asp);
    const pit = 0.66;
    camera.position.set(0, Math.sin(pit) * dist + 1.4, Math.cos(pit) * dist + 0.8);
    camera.aspect = asp; camera.lookAt(0, 1.5, -1.6); camera.updateProjectionMatrix();
  }
  function resize() { const r = host.getBoundingClientRect(); w = Math.max(60, Math.round(r.width)); h = Math.max(60, Math.round(r.height)); renderer.setSize(w, h, false); place(); kick(); }
  const ro = new ResizeObserver(resize); ro.observe(host);

  const burst = (p0, color, n = 14) => {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.08 + Math.random() * 0.07), new THREE.MeshBasicMaterial({ color })); m.position.copy(p0);
      m.userData = { v: new THREE.Vector3((Math.random() - 0.5) * 4, 2.5 + Math.random() * 3, (Math.random() - 0.5) * 4), life: 0.9 };
      scene.add(m); parts.push(m);
    }
  };

  /** Bàn tay của người chơi bấm phím i (trap=true thì hàm sập xuống). Người của mình: tay từ phía camera; người khác: tay từ phía nhân vật đó. */
  function hand(i, seat, trap) {
    const c = chars.get(seat);
    const hd = makeArm(TINTS[seat % 5], SHIRT[seat % 5]); scene.add(hd);
    const from = c ? new THREE.Vector3(c.g.position.x * 0.5, 4, c.g.position.z * 0.5) : null;
    hands.push({ g: hd, i, trap, seat, from, t0: performance.now() / 1000, fired: false });
    if (c && trap) c.shake = 1.1;
    kick();
  }
  function chomp() { chomps.push(performance.now() / 1000); shake = 0.55; kick(); }

  function frame(now) {
    raf = 0;
    const t = now / 1000, dt = Math.min(0.05, lastTs ? t - lastTs : 0.016); lastTs = t;
    let busy = false;
    keys.forEach((k, idx) => {
      const d = k.target - k.m.position.y;
      if (Math.abs(d) > 0.003) { k.m.position.y += d * Math.min(1, dt * 14); busy = true; }
      const pulse = glow && k.st === '' ? 0.5 + 0.5 * Math.sin(t * 5 + idx * 0.4) : 0;
      const e = k.m.material.emissive;
      if (k.st === 'boom') e.setRGB(0.55 + 0.4 * Math.sin(t * 22), 0.04, 0.04);
      else if (k.st === 'done') e.setRGB(0.02, 0.16, 0.06);
      else e.setRGB(pulse * 0.28, pulse * 0.17, pulse * 0.02);
    });
    if (glow) busy = true;
    candles.forEach((f, n) => { f.scale.y = 1.5 + Math.sin(t * 9 + n * 2) * 0.25; f.position.x += 0; });
    let open = scared ? OPEN - 0.14 + Math.sin(t * 30) * 0.03 : OPEN;
    for (let c = chomps.length - 1; c >= 0; c--) {
      const el = t - chomps[c];
      if (el > 0.9) { chomps.splice(c, 1); continue; }
      const k = el < 0.12 ? el / 0.12 : el < 0.5 ? 1 : 1 - (el - 0.5) / 0.4;
      open = OPEN * (1 - ease(clamp01(k))) + 0.02; busy = true;
    }
    jawOpen += (open - jawOpen) * Math.min(1, dt * (chomps.length ? 40 : 10));
    jaw.rotation.x = -jawOpen;
    eyes.forEach((e) => { e.material.color.setHex(scared ? 0xffd03a : 0xff3a2a); e.scale.y = scared ? 1.6 : 1 + 0.15 * Math.sin(t * 3); });
    if (shake > 0) { shake = Math.max(0, shake - dt); croc.position.set((Math.random() - 0.5) * shake * 0.5, (Math.random() - 0.5) * shake * 0.3, 0); busy = true; } else croc.position.set(0, 0, 0);
    // nhân vật: nhún nhẹ, người đang tới lượt có vòng sáng; bị cắn thì giật mình
    chars.forEach((c, seat) => {
      const act = seat === activeSeat;
      c.ring.visible = act && c.alive;
      if (c.ring.visible) c.ring.rotation.z = t * 1.5;
      c.g.position.y = c.base + (c.alive ? (act ? Math.abs(Math.sin(t * 5)) * 0.12 : Math.sin(t * 1.6 + seat) * 0.03) : 0.6 + Math.sin(t * 2 + seat) * 0.15);
      if (c.shake > 0) { c.shake = Math.max(0, c.shake - dt); c.g.rotation.z = Math.sin(t * 40) * 0.12 * c.shake; c.head.position.y = 2.2 + Math.sin(t * 30) * 0.08 * c.shake; busy = true; } else c.g.rotation.z = 0;
      if (c.alive ? act : true) busy = true;
    });
    for (let n = hands.length - 1; n >= 0; n--) {
      const H = hands[n], el = t - H.t0, p = keyPos(H.i);
      const hover = new THREE.Vector3(p.x, 2.6, p.z + 0.55), press = new THREE.Vector3(p.x, 1.95, p.z + 0.35);
      const start = H.from ? H.from.clone() : new THREE.Vector3(p.x * 1.6, 4.4, p.z + 9);
      let pos = hover, pitch = 0.35;
      if (el < 0.38) { const k = ease(el / 0.38); pos = start.clone().lerp(hover, k); pitch = 0.1 + 0.25 * k; }
      else if (el < 0.52) { const k = (el - 0.38) / 0.14; pos = hover.clone().lerp(press, k); pitch = 0.35 + 0.2 * k; }
      else if (H.trap) {
        if (!H.fired) { H.fired = true; chomp(); burst(press, 0xe0182d, 20); burst(press, 0xffffff, 8); }
        const k = clamp01((el - 0.62) / 0.7); pos = press.clone(); pos.y += k * 3.4; pos.z += k * 4; pitch = 0.55 + k * 2.4; H.g.rotation.z = k * 3;
        if (el > 1.4) { scene.remove(H.g); hands.splice(n, 1); continue; }
      } else {
        if (!H.fired) { H.fired = true; burst(press, 0xffb347, 6); }
        const k = clamp01((el - 0.6) / 0.4); pos = press.clone().lerp(start, ease(k)); pitch = 0.55 - 0.4 * k;
        if (el > 1.05) { scene.remove(H.g); hands.splice(n, 1); continue; }
      }
      H.g.position.copy(pos); H.g.rotation.x = pitch;
      if (H.from) H.g.lookAt(pos.x * 2 - start.x, pos.y - 0.4, pos.z * 2 - start.z), H.g.rotateY(Math.PI);
      busy = true;
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const m = parts[i], u = m.userData; u.life -= dt; u.v.y -= 9 * dt; m.position.addScaledVector(u.v, dt); m.rotation.x += 0.2; m.scale.setScalar(Math.max(0.01, u.life));
      if (u.life <= 0) { scene.remove(m); parts.splice(i, 1); } else busy = true;
    }
    glowL.intensity = 7 + (glow ? 3 * Math.sin(t * 4) : 0) + (jawOpen < 0.3 ? 6 : 0);
    lamp.intensity = 146 + Math.sin(t * 2.1) * 3;
    renderer.render(scene, camera);
    if (busy) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  function arrange(list) {
    // người khác ngồi thành vòng cung phía xa bàn (người của mình là cánh tay góc nhìn thứ nhất)
    const others = list.filter((p) => !p.me);
    const n = others.length;
    const present = new Set(others.map((p) => p.seat));
    chars.forEach((c, seat) => { if (!present.has(seat)) { scene.remove(c.g); chars.delete(seat); } });
    others.forEach((p, k) => {
      let c = chars.get(p.seat);
      if (!c) { c = makeChar(p.seat); scene.add(c.g); chars.set(p.seat, c); }
      const spread = n === 1 ? 0 : 1.15, ang = n === 1 ? 0 : -spread / 2 + (spread * k) / (n - 1);   // 0 = ngay phía xa
      const R = 9.9;
      c.g.position.set(Math.sin(ang) * R, 0, -Math.cos(ang) * R + 0.3); c.base = 0;
      c.g.rotation.y = Math.PI + ang;                           // mặt hướng vào giữa bàn
      c.g.rotation.order = 'YXZ';
      c.alive = p.alive; c.me = false;
      drawName(c.L, p.name, p.avatar, p.hands, p.alive, false);
      c.hands.forEach((hh, j) => { const lost = j >= p.hands; hh.hand.visible = !lost && p.alive; hh.band.visible = lost; });
      c.g.traverse((o) => { if (o.material && o.material.transparent !== undefined && !o.isSprite) { o.material.opacity = p.alive ? 1 : 0.45; o.material.transparent = !p.alive; } });
    });
  }

  /** pressed/peek/flash/glow/scared: như trước · players: [{seat,name,avatar,hands,alive,me}] · active: ghế đang tới lượt */
  function setState({ pressed, peek, flash, glow: g, scared: sc, players, active }) {
    const known = new Set(peek || []);
    keys.forEach((k, i) => {
      const done = !!pressed[i], boom = !!(flash && flash.has(i)), trap = known.has(i) && !done;
      k.st = boom ? 'boom' : done ? 'done' : trap ? 'trap' : '';
      k.target = done ? k.y - 0.24 : k.y;
      k.m.material.color.setHex(done ? 0x1f3a2a : boom ? 0x7a1a22 : trap ? 0x6a2c32 : 0x3b3e4a);
      drawKey(k.L, boom || trap ? '🪤' : done ? '✓' : String(i + 1), done ? 'done' : boom || trap ? 'trap' : '');
    });
    glow = !!g; scared = !!sc; activeSeat = active == null ? -1 : active;
    if (players) arrange(players);
    kick();
  }

  // --- chạm phím để bấm
  let down = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  cv.style.touchAction = 'manipulation';
  cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointerup', (e) => {
    const d = down; down = null; if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) return;
    const r = cv.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(keys.map((k) => k.m), false)[0];
    if (hit) onPick(hit.object.userData.i);
  });

  function dispose() { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); cv.remove(); }
  resize();
  return { setState, hand, chomp, resize, dispose, canvas: cv };
}
