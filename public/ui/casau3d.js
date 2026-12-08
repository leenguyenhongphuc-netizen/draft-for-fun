// Cá Sấu Cắn Tay 3D: đầm lầy hoàng hôn, cá sấu hoạt hình há miệng, 24 phím thép trong miệng,
// bàn tay thò vào bấm, hàm trên sập xuống khi trúng bẫy. Low-poly, chỉ vẽ khi có chuyển động.
import * as THREE from 'three';

const mats = new Map();
const M = (color, emissive = 0, ei = 0) => {
  const k = color + '|' + emissive + '|' + ei;
  if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity: ei }));
  return mats.get(k);
};
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
export const TINTS = [0xffb3c7, 0xffd08a, 0xa8d8ff, 0xc9b6ff, 0xa6e6b8];
const GREEN = 0x4cc46a, GREEN_D = 0x2f9a52;
const COLS = 6, ROWS = 4, DX = 1.08, DZ = 1.12;
const OPEN = 0.95;                       // góc há miệng (rad)
const keyPos = (i) => new THREE.Vector3((i % COLS - (COLS - 1) / 2) * DX, 0.5, ((i / COLS | 0) - (ROWS - 1) / 2) * DZ + 0.15);

function labelTex() {
  const c = document.createElement('canvas'); c.width = 96; c.height = 96;   // tạo đúng cỡ cuối ngay từ đầu (tránh lỗi texture WebGL)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return { c, t, txt: '' };
}
function drawLabel(L, txt, fg, bg) {
  const key = txt + fg + bg; if (L.key === key) return false; L.key = key;
  const g = L.c.getContext('2d'); g.clearRect(0, 0, 96, 96);
  if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(48, 48, 40, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = (txt.length > 1 && !/[\u{1F300}-\u{1FAFF}]/u.test(txt) ? '800 44px' : '800 52px') + ' system-ui, sans-serif';
  g.fillText(txt, 48, 52); L.t.needsUpdate = true; return true;
}

function makeHand(tint) {
  const g = new THREE.Group();
  const skin = M(tint), dark = M(new THREE.Color(tint).multiplyScalar(0.82).getHex());
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), skin); palm.scale.set(1, 0.42, 1.05); g.add(palm);
  [[-0.33, 0.62], [-0.11, 0.8], [0.11, 0.8], [0.33, 0.62]].forEach(([x, len], k) => {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, len * 0.7, 4, 8), k === 1 || k === 2 ? skin : dark);
    f.rotation.x = Math.PI / 2; f.position.set(x, 0.02, -0.62 - len * 0.22); g.add(f);
  });
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 4, 8), skin); th.rotation.set(Math.PI / 2, 0, -0.9); th.position.set(0.5, 0, -0.2); g.add(th);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.35, 12), M(0xffffff)); cuff.rotation.x = Math.PI / 2; cuff.position.z = 0.62; g.add(cuff);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 4.5, 12), M(0x6f7bd9)); arm.rotation.x = Math.PI / 2; arm.position.z = 2.9; g.add(arm);
  return g;
}

export function create(host, { onPick }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  const MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBILE ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement; cv.className = 'cs3-cv'; host.appendChild(cv);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2e7d6b);
  scene.fog = new THREE.Fog(0x2e7d6b, 22, 48);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x2a5a66, 1.0));
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.0); sun.position.set(-4, 9, 7); scene.add(sun);
  const glowL = new THREE.PointLight(0xff5577, 1.6, 9); glowL.position.set(0, 2.2, 0.2); scene.add(glowL);

  // --- đầm lầy: nước, lá sen, lau sậy
  const water = new THREE.Mesh(new THREE.CircleGeometry(40, 28), M(0x3fb5a0)); water.rotation.x = -Math.PI / 2; water.position.y = -0.55; scene.add(water);
  let seed = 11; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 12; i++) {
    const a = R() * Math.PI * 2, r = 6.5 + R() * 5;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.7 + R() * 0.5, 0.7, 0.06, 14), M(0x5fcf7a)); pad.position.set(Math.cos(a) * r, -0.5, Math.sin(a) * r); scene.add(pad);
    if (R() < 0.4) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), M(0xff8fb8)); fl.position.set(pad.position.x, -0.3, pad.position.z); scene.add(fl); }
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + R() * 0.3, r = 9 + R() * 3, h = 1.6 + R() * 1.4;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, h, 5), M(0x6b8f3a)); s.position.set(Math.cos(a) * r, h / 2 - 0.5, Math.sin(a) * r); scene.add(s);
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.4, 3, 6), M(0x8a5a2e)); t.position.set(s.position.x, h - 0.3, s.position.z); scene.add(t);
  }

  // --- cá sấu
  const croc = new THREE.Group(); scene.add(croc);
  const lower = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.9, 6.4), M(GREEN)); lower.position.y = 0; croc.add(lower);
  const belly = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.5, 6.8), M(GREEN_D)); belly.position.y = -0.55; croc.add(belly);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.12, 5.8), M(0x8d1b38, 0x40081a, 0.5)); floor.position.set(0, 0.45, 0.1); croc.add(floor);
  const wallMat = M(0x5d1228);
  [[-3.6, 0], [3.6, 0]].forEach(([x]) => { const w = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 5.8), wallMat); w.position.set(x, 0.75, 0.1); croc.add(w); });
  const back = new THREE.Mesh(new THREE.BoxGeometry(7.1, 1.6, 0.3), wallMat); back.position.set(0, 1.1, -2.85); croc.add(back);
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.06, 5.0), M(0xd9486a)); tongue.position.set(0, 0.52, 0.1); croc.add(tongue);
  const toothGeo = new THREE.ConeGeometry(0.17, 0.5, 6);
  const toothM = M(0xffffff, 0xffffff, 0.15);
  const teeth = (parent, y, up) => {
    const add = (x, z) => { const t = new THREE.Mesh(toothGeo, toothM); t.position.set(x, y, z); if (!up) t.rotation.x = Math.PI; parent.add(t); };
    for (let k = 0; k < 9; k++) add(-3.5 + k * 0.875, 3.05);
    for (let k = 0; k < 6; k++) { add(-3.75, -2 + k * 1.0 + 0.4); add(3.75, -2 + k * 1.0 + 0.4); }
  };
  teeth(lower, 0.68, true);
  const jaw = new THREE.Group(); jaw.position.set(0, 0.95, -3.1); croc.add(jaw);     // bản lề phía sau
  const upBox = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.9, 6.4), M(GREEN)); upBox.position.set(0, 0.45, 3.2); jaw.add(upBox);
  const upSkin = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.3, 6.0), M(GREEN_D)); upSkin.position.set(0, 0.95, 3.1); jaw.add(upSkin);
  const upHolder = new THREE.Group(); upHolder.position.set(0, 0, 3.2); jaw.add(upHolder);
  teeth(upHolder, -0.62, false); upHolder.children.forEach((t) => { t.position.z -= 0.15; t.position.y = -0.14; });
  [-1, 1].forEach((d) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), M(0x9be18a)); eye.position.set(d * 2.55, 1.15, 0.9); jaw.add(eye);
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), M(0xffffff)); white.position.set(d * 2.55, 1.3, 1.15); jaw.add(white);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), M(0x2a1a3a)); pupil.position.set(d * 2.55, 1.32, 1.58); jaw.add(pupil); pupil.userData.eye = d;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), M(0x1f6e42)); nose.position.set(d * 0.9, 1.1, 6.0); jaw.add(nose);
  });
  const pupils = jaw.children.filter((c) => c.userData.eye);

  // --- 24 phím + nhãn
  const keysG = new THREE.Group(); croc.add(keysG);
  const keyGeo = new THREE.BoxGeometry(0.88, 0.32, 0.88);
  const labelGeo = new THREE.PlaneGeometry(0.74, 0.74);
  const keys = [];
  for (let i = 0; i < 24; i++) {
    const mat = new THREE.MeshLambertMaterial({ color: 0xdfe3f0, emissive: 0x000000 });
    const m = new THREE.Mesh(keyGeo, mat); const p = keyPos(i); m.position.copy(p); m.userData.i = i; keysG.add(m);
    const L = labelTex();
    const lab = new THREE.Mesh(labelGeo, new THREE.MeshBasicMaterial({ map: L.t, transparent: true, depthWrite: false }));
    lab.rotation.x = -Math.PI / 2; lab.position.y = 0.17; m.add(lab);
    drawLabel(L, String(i + 1), '#3a3050', '');
    keys.push({ m, L, y: p.y, target: p.y, st: '' });
  }

  // --- tay + hạt
  const hands = [], parts = [];
  let raf = 0, w = 300, h = 240, chomps = [], shake = 0, glow = false, scared = false, lastTs = 0;
  let jawOpen = OPEN;

  function place() {
    const asp = w / Math.max(1, h);
    const dist = Math.max(12.4, 10.2 / asp);
    const pit = 0.8;
    camera.position.set(0, Math.sin(pit) * dist + 1.1, Math.cos(pit) * dist + 0.4);
    camera.aspect = asp; camera.lookAt(0, 1.5, -0.2); camera.updateProjectionMatrix();
  }
  function resize() { const r = host.getBoundingClientRect(); w = Math.max(60, Math.round(r.width)); h = Math.max(60, Math.round(r.height)); renderer.setSize(w, h, false); place(); kick(); }
  const ro = new ResizeObserver(resize); ro.observe(host);

  const burst = (p0, color, n = 14) => {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.08 + Math.random() * 0.07), M(color, color, 0.8)); m.position.copy(p0);
      m.userData = { v: new THREE.Vector3((Math.random() - 0.5) * 4, 2.5 + Math.random() * 3, (Math.random() - 0.5) * 4), life: 0.9 };
      scene.add(m); parts.push(m);
    }
  };

  /** Bàn tay của người chơi bấm phím i (trap=true thì hàm sập xuống) */
  function hand(i, seat, trap) {
    const hd = makeHand(TINTS[seat % TINTS.length]); scene.add(hd);
    hands.push({ g: hd, i, trap, t0: performance.now() / 1000, fired: false });
    kick();
  }
  function chomp() { chomps.push(performance.now() / 1000); shake = 0.5; kick(); }

  function frame(now) {
    raf = 0;
    const t = now / 1000, dt = Math.min(0.05, lastTs ? t - lastTs : 0.016); lastTs = t;
    let busy = false;
    // phím lún xuống / nổi lên, phát sáng khi tới lượt mình
    keys.forEach((k, idx) => {
      const d = k.target - k.m.position.y;
      if (Math.abs(d) > 0.003) { k.m.position.y += d * Math.min(1, dt * 14); busy = true; }
      const pulse = glow && k.st === '' ? 0.18 + 0.14 * Math.sin(t * 5 + idx * 0.4) : 0;
      k.m.material.emissive.setRGB(k.st === 'boom' ? 0.6 + 0.3 * Math.sin(t * 22) : pulse * 2, k.st === 'boom' ? 0.05 : pulse * 1.6, k.st === 'boom' ? 0.05 : pulse * 0.3);
    });
    if (glow) busy = true;
    // hàm: há miệng, sập xuống khi cắn
    let open = scared ? OPEN - 0.18 + Math.sin(t * 30) * 0.03 : OPEN;
    for (let c = chomps.length - 1; c >= 0; c--) {
      const el = t - chomps[c];
      if (el > 0.9) { chomps.splice(c, 1); continue; }
      const k = el < 0.14 ? el / 0.14 : el < 0.5 ? 1 : 1 - (el - 0.5) / 0.4;
      open = OPEN * (1 - ease(clamp01(k))) + 0.02;
      busy = true;
    }
    jawOpen += (open - jawOpen) * Math.min(1, dt * (chomps.length ? 40 : 10));
    jaw.rotation.x = -jawOpen;
    pupils.forEach((p) => { p.position.x = p.userData.eye * 2.55 + Math.sin(t * 1.3) * 0.06; p.scale.setScalar(scared ? 0.6 : 1); });
    if (shake > 0) { shake = Math.max(0, shake - dt); croc.position.set((Math.random() - 0.5) * shake * 0.5, (Math.random() - 0.5) * shake * 0.3, 0); busy = true; } else croc.position.set(0, 0, 0);
    // tay
    for (let n = hands.length - 1; n >= 0; n--) {
      const H = hands[n], el = t - H.t0, p = keyPos(H.i);
      const hover = new THREE.Vector3(p.x, 1.35, p.z + 0.55), press = new THREE.Vector3(p.x, 0.82, p.z + 0.35), start = new THREE.Vector3(p.x * 1.6, 3.6, p.z + 9);
      let pos = hover, pitch = 0.35;
      if (el < 0.38) { const k = ease(el / 0.38); pos = start.clone().lerp(hover, k); pitch = 0.1 + 0.25 * k; }
      else if (el < 0.52) { const k = (el - 0.38) / 0.14; pos = hover.clone().lerp(press, k); pitch = 0.35 + 0.2 * k; }
      else if (H.trap) {
        // trúng bẫy: hàm sập xuống, tay bị hất văng
        if (!H.fired) { H.fired = true; chomp(); burst(press, 0xff4d5e, 18); burst(press, 0xffffff, 8); }
        const k = clamp01((el - 0.62) / 0.7); pos = press.clone(); pos.y += k * 3.4; pos.z += k * 4; pitch = 0.55 + k * 2.4; H.g.rotation.z = k * 3;
        if (el > 1.4) { scene.remove(H.g); hands.splice(n, 1); continue; }
      } else {
        if (!H.fired) { H.fired = true; burst(press, 0xffe27a, 6); }
        const k = clamp01((el - 0.6) / 0.4); pos = press.clone().lerp(start, ease(k)); pitch = 0.55 - 0.4 * k;
        if (el > 1.05) { scene.remove(H.g); hands.splice(n, 1); continue; }
      }
      H.g.position.copy(pos); H.g.rotation.x = pitch; busy = true;
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const m = parts[i], u = m.userData; u.life -= dt; u.v.y -= 9 * dt; m.position.addScaledVector(u.v, dt); m.rotation.x += 0.2; m.scale.setScalar(Math.max(0.01, u.life));
      if (u.life <= 0) { scene.remove(m); parts.splice(i, 1); } else busy = true;
    }
    glowL.intensity = 1.2 + (glow ? 0.5 * Math.sin(t * 4) : 0);
    renderer.render(scene, camera);
    if (busy) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  /** pressed: mảng 0/1 · peek: các ô đã soi thấy là bẫy · flash: Set ô bẫy vừa lộ · glow: tới lượt mình · scared: đang bị hù */
  function setState({ pressed, peek, flash, glow: g, scared: sc }) {
    const known = new Set(peek || []);
    keys.forEach((k, i) => {
      const done = !!pressed[i], boom = !!(flash && flash.has(i)), trap = known.has(i) && !done;
      const st = boom ? 'boom' : done ? 'done' : trap ? 'trap' : '';
      k.st = st;
      k.target = done ? k.y - 0.22 : k.y;
      k.m.material.color.setHex(done ? 0x4fa86f : boom ? 0xff4d5e : trap ? 0xff9aa8 : 0xdfe3f0);
      drawLabel(k.L, boom || trap ? '🪤' : done ? '✓' : String(i + 1), done ? '#ffffff' : '#3a3050', '');
    });
    glow = !!g; scared = !!sc; kick();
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
