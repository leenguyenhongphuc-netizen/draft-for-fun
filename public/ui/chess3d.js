// Cờ Vua 3D: đảo thần tiên, bàn cờ cổ, hai đội quân hoạt hình (Thiên thần ánh sáng vs Quỷ dung nham).
// Nhẹ cho điện thoại: low-poly, không đổ bóng thật (chỉ bóng giả), chỉ vẽ khi có chuyển động hoặc khi chạm.
import * as THREE from 'three';

const LT = 0xf2e9d3, DK = 0x5b4636;
const mats = new Map();
const M = (color, emissive = 0, ei = 0) => {
  const k = color + '|' + emissive + '|' + ei;
  if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity: ei }));
  return mats.get(k);
};
const lathe = (pts, seg = 14) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Dựng 1 quân (đơn vị: 1 ô = 1). Đội trắng nhìn về -z, đội đen nhìn về +z. */
function buildPiece(type, w) {
  const g = new THREE.Group();
  const body = w ? 0xf6eed8 : 0x3b3442, trim = w ? 0xf2c14e : 0xc23b1a, glow = w ? 0x6fe3ff : 0xff6a3d;
  const mb = M(body), mt = M(trim), mg = M(glow, glow, 1.2);
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  add(new THREE.CylinderGeometry(0.34, 0.38, 0.1, 16), mt, 0, 0.05, 0);
  const eyes = (y, z, s = 0.035) => { add(new THREE.SphereGeometry(s, 8, 6), mg, -0.075, y, z); add(new THREE.SphereGeometry(s, 8, 6), mg, 0.075, y, z); };
  const horns = (y, spread, h) => [-1, 1].forEach((d) => { const c = add(new THREE.ConeGeometry(0.06, h, 6), M(0xff6a3d, 0xff3c00, 0.8), d * spread, y, 0); c.rotation.z = -d * 0.45; });
  const halo = (y) => { const t = add(new THREE.TorusGeometry(0.3, 0.035, 6, 20), w ? M(0xffe27a, 0xffd23c, 0.9) : M(0xff6a3d, 0xff3c00, 1), 0, y, 0); t.rotation.x = Math.PI / 2; };
  if (type === 'P') {
    add(lathe([[0.01, 0.1], [0.27, 0.1], [0.2, 0.32], [0.13, 0.52], [0.01, 0.52]]), mb);
    add(new THREE.SphereGeometry(0.2, 14, 10), mb, 0, 0.7, 0);
    eyes(0.72, -0.17);
    if (!w) horns(0.88, 0.1, 0.2);
    else { const t = add(new THREE.TorusGeometry(0.19, 0.03, 6, 16), mt, 0, 0.62, 0); t.rotation.x = Math.PI / 2; }
  } else if (type === 'R') {
    add(new THREE.CylinderGeometry(0.26, 0.31, 0.62, 14), mb, 0, 0.41, 0);
    add(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 14), mt, 0, 0.78, 0);
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => add(new THREE.BoxGeometry(0.15, 0.16, 0.15), mb, a * 0.2, 0.92, b * 0.2));
    add(new THREE.OctahedronGeometry(0.09), mg, 0, 0.5, -0.27);
    if (!w) [-1, 1].forEach((d) => { const c = add(new THREE.ConeGeometry(0.06, 0.26, 5), M(0xff6a3d, 0xff3c00, 0.8), d * 0.3, 0.65, 0); c.rotation.z = -d * 0.7; });
  } else if (type === 'N') {
    add(lathe([[0.01, 0.1], [0.28, 0.1], [0.2, 0.3], [0.15, 0.5], [0.01, 0.5]]), mb);
    const neck = add(new THREE.BoxGeometry(0.28, 0.52, 0.3), mb, 0, 0.74, -0.04); neck.rotation.x = -0.3;
    add(new THREE.BoxGeometry(0.25, 0.27, 0.48), mb, 0, 1.0, -0.2);
    add(new THREE.BoxGeometry(0.2, 0.19, 0.18), mt, 0, 0.93, -0.46);
    add(new THREE.BoxGeometry(0.07, 0.34, 0.2), mt, 0, 0.9, 0.12);                 // bờm
    [-1, 1].forEach((d) => { const c = add(new THREE.ConeGeometry(0.06, w ? 0.2 : 0.32, 5), w ? mb : M(0xff6a3d, 0xff3c00, 0.8), d * 0.09, 1.22, -0.1); c.rotation.z = -d * (w ? 0.15 : 0.35); });
    eyes(1.04, -0.43, 0.03);
  } else if (type === 'B') {
    add(lathe([[0.01, 0.1], [0.3, 0.1], [0.18, 0.4], [0.12, 0.68], [0.01, 0.68]]), mb);
    const t = add(new THREE.TorusGeometry(0.16, 0.035, 6, 16), mt, 0, 0.7, 0); t.rotation.x = Math.PI / 2;
    const h = add(new THREE.SphereGeometry(0.2, 14, 10), mb, 0, 0.98, 0); h.scale.set(0.95, 1.4, 0.95);
    add(new THREE.SphereGeometry(0.08, 8, 6), mg, 0, 1.36, 0);
    if (!w) horns(1.2, 0.14, 0.22);
    else add(new THREE.BoxGeometry(0.05, 0.3, 0.05), mt, 0, 1.02, -0.17);
  } else if (type === 'Q' || type === 'K') {
    const tall = type === 'K' ? 1.0 : 0.92;
    add(lathe([[0.01, 0.1], [0.33, 0.1], [0.2, 0.42], [0.14, 0.72], [0.22, tall], [0.01, tall]]), mb);
    const r = add(new THREE.TorusGeometry(0.2, 0.04, 6, 18), mt, 0, tall + 0.02, 0); r.rotation.x = Math.PI / 2;
    if (type === 'Q') {
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; add(new THREE.ConeGeometry(0.06, 0.26, 5), mt, Math.cos(a) * 0.2, tall + 0.16, Math.sin(a) * 0.2); }
      add(new THREE.SphereGeometry(0.1, 10, 8), mg, 0, tall + 0.1, 0);
      halo(tall + 0.62);
    } else {
      add(new THREE.BoxGeometry(0.1, 0.46, 0.1), mt, 0, tall + 0.3, 0);
      add(new THREE.BoxGeometry(0.32, 0.1, 0.1), mt, 0, tall + 0.4, 0);
      add(new THREE.OctahedronGeometry(0.07), mg, 0, tall + 0.62, 0);
      halo(tall + 0.85);
      if (!w) horns(tall + 0.1, 0.17, 0.3);
    }
    add(new THREE.SphereGeometry(0.05, 6, 6), mg, -0.1, 0.6, -0.17); add(new THREE.SphereGeometry(0.05, 6, 6), mg, 0.1, 0.6, -0.17);
  }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; g.add(sh);
  g.scale.setScalar(0.92);
  g.userData = { type, w };
  if (!w) g.rotation.y = Math.PI;
  return g;
}

const pos = (sq) => new THREE.Vector3((sq & 7) - 3.5, 0.06, (sq >> 3) - 3.5);
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function create(host, { onPick }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  const MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBILE ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement;
  cv.className = 'ch3-cv';
  host.appendChild(cv);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fdcf6);
  scene.fog = new THREE.Fog(0xb7e6fa, 24, 55);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.05));
  const sun = new THREE.DirectionalLight(0xfff0cc, 1.15); sun.position.set(5, 10, 6); scene.add(sun);

  // --- nước, đảo, bàn
  const water = new THREE.Mesh(new THREE.CircleGeometry(70, 32), M(0x3fa7d6)); water.rotation.x = -Math.PI / 2; water.position.y = -1.1; scene.add(water);
  const isle = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 11.5, 1.2, 32), M(0x77b857)); isle.position.y = -0.7; scene.add(isle);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 12.4, 0.9, 32), M(0x8a6b4a)); rim.position.y = -1.0; scene.add(rim);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.3, 9.4), M(0xe9d8a6)); slab.position.y = -0.12; scene.add(slab);
  [[0, 4.35, 9.4, 0.7], [0, -4.35, 9.4, 0.7]].forEach(([x, z, w, d]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), M(0xd8b765)); b.position.set(x, 0, z); scene.add(b); });
  [[4.35, 0], [-4.35, 0]].forEach(([x, z]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 8), M(0xd8b765)); b.position.set(x, 0, z); scene.add(b); });
  const tiles = [];
  for (let sq = 0; sq < 64; sq++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.12, 0.99), new THREE.MeshLambertMaterial({ color: LT }));
    const p = pos(sq); m.position.set(p.x, 0, p.z); m.userData = { sq, base: (((sq >> 3) + (sq & 7)) % 2) ? DK : LT };
    m.material.color.setHex(m.userData.base);
    scene.add(m); tiles.push(m);
  }
  // --- cảnh quan: cột đá, pha lê, cây đỏ/xanh, đá tảng
  const R = rng(7);
  const crystal = new THREE.OctahedronGeometry(0.32);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + R() * 0.3, r = 7.6 + R() * 0.8, h = 2 + R() * 2.2;
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, h, 0.7), M(0xe8e2d0)); p.position.set(Math.cos(a) * r, h / 2 - 0.2, Math.sin(a) * r); scene.add(p);
    const c = new THREE.Mesh(crystal, M(0x6fe3ff, 0x6fe3ff, 0.9)); c.position.set(p.position.x, h + 0.2, p.position.z); c.scale.y = 1.6; scene.add(c);
  }
  for (let i = 0; i < 14; i++) {
    const a = R() * Math.PI * 2, r = 6.2 + R() * 3.4, red = R() < 0.55;
    const x = Math.cos(a) * r, z = Math.sin(a) * r, s = 0.8 + R() * 0.7;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.14 * s, 1.1 * s, 6), M(0x6b4a2e)); tr.position.set(x, 0.35 * s, z); scene.add(tr);
    const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62 * s, 0), M(red ? 0xb8344a : 0x58a845)); lf.position.set(x, 1.1 * s, z); scene.add(lf);
    const lf2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42 * s, 0), M(red ? 0xd04862 : 0x74c25a)); lf2.position.set(x + 0.2 * s, 1.55 * s, z - 0.1 * s); scene.add(lf2);
  }
  for (let i = 0; i < 9; i++) {
    const a = R() * Math.PI * 2, r = 6 + R() * 4, s = 0.4 + R() * 0.8;
    const k = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), M(0x9a8b7a)); k.scale.y = 0.6; k.position.set(Math.cos(a) * r, s * 0.2, Math.sin(a) * r); k.rotation.y = R() * 3; scene.add(k);
  }

  // --- quân, dấu chỉ ô đi, hạt
  const piecesG = new THREE.Group(); scene.add(piecesG);
  const hintsG = new THREE.Group(); scene.add(hintsG);
  let pieces = new Map();         // sq -> group
  const anims = [], parts = [];
  let raf = 0, dirty = true, w = 300, h = 300, first = true;
  let yaw = 0, pitch = 0.9, baseYaw = 0;
  const tgt = new THREE.Vector3(0, 0.3, 0.2);

  function place() {
    const asp = w / Math.max(1, h), dist = 17.5 / Math.min(1, asp);
    const a = baseYaw + yaw;
    camera.position.set(tgt.x + Math.sin(a) * Math.cos(pitch) * dist, tgt.y + Math.sin(pitch) * dist, tgt.z + Math.cos(a) * Math.cos(pitch) * dist);
    camera.aspect = asp; camera.lookAt(tgt); camera.updateProjectionMatrix();
  }
  function resize() {
    const r = host.getBoundingClientRect(); w = Math.max(60, Math.round(r.width)); h = Math.max(60, Math.round(r.height));
    renderer.setSize(w, h, false); place(); dirty = true; kick();
  }
  const ro = new ResizeObserver(resize); ro.observe(host);

  const spawnParts = (sq, color) => {
    const p0 = pos(sq); p0.y = 0.6;
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.07 + Math.random() * 0.06), M(color, color, 0.8));
      m.position.copy(p0);
      m.userData = { v: new THREE.Vector3((Math.random() - 0.5) * 3, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 3), life: 0.8 };
      scene.add(m); parts.push(m);
    }
  };

  function frame(now) {
    raf = 0;
    const t = now / 1000;
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i], k = Math.min(1, Math.max(0, (t - a.t0) / a.dur));
      if (a.kind === 'move') {
        const e = ease(k), m = a.m;
        m.position.x = a.from.x + (a.to.x - a.from.x) * e; m.position.z = a.from.z + (a.to.z - a.from.z) * e;
        m.position.y = 0.06 + Math.sin(Math.PI * k) * a.hop;
        const sq = k > 0.85 ? 1 - Math.sin((k - 0.85) / 0.15 * Math.PI) * 0.12 : 1;
        m.scale.set(0.92 / Math.sqrt(sq), 0.92 * sq, 0.92 / Math.sqrt(sq));
      } else if (a.kind === 'die') {
        if (k > 0) { a.m.scale.setScalar(Math.max(0.001, 0.92 * (1 - k))); a.m.rotation.y += 0.25; a.m.position.y = 0.06 + k * 0.6; }
        if (!a.fired && k > 0) { a.fired = true; spawnParts(a.sq, a.color); }
      }
      if (k >= 1) {
        if (a.kind === 'move') { a.m.position.copy(a.to); a.m.scale.setScalar(0.92); if (a.done) a.done(); }
        if (a.kind === 'die') { piecesG.remove(a.m); }
        anims.splice(i, 1);
      }
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const m = parts[i], u = m.userData; u.life -= 0.016; u.v.y -= 9 * 0.016;
      m.position.addScaledVector(u.v, 0.016); m.rotation.x += 0.2; m.scale.setScalar(Math.max(0.01, u.life));
      if (u.life <= 0) { scene.remove(m); parts.splice(i, 1); }
    }
    renderer.render(scene, camera); dirty = false;
    if (anims.length || parts.length) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  /** Đồng bộ bàn cờ: b = mảng 64 ô ('P','p',…, ''), kèm ô chọn / ô đi được / nước vừa đi / ô Vua bị chiếu */
  function setBoard(b, o = {}) {
    baseYaw = o.flip ? Math.PI : 0;
    const t = performance.now() / 1000;
    // 1. giữ nguyên quân không đổi
    const oldLeft = [], newLeft = [], next = new Map();
    pieces.forEach((m, sq) => { if ((b[sq] || '') === (m.userData.w ? m.userData.type : m.userData.type.toLowerCase())) next.set(sq, m); else oldLeft.push([sq, m]); });
    for (let sq = 0; sq < 64; sq++) if (b[sq] && !next.has(sq)) newLeft.push(sq);
    const instant = first || (oldLeft.length + newLeft.length > 6);
    // 2. ghép quân đã đi (cùng loại, cùng màu, gần nhất)
    const key = (m) => (m.userData.w ? m.userData.type : m.userData.type.toLowerCase());
    const leftNew = [];
    newLeft.forEach((sq) => {
      let bi = -1, bd = 1e9;
      oldLeft.forEach(([osq, m], i) => { if (m && key(m) === b[sq]) { const d = Math.hypot((osq & 7) - (sq & 7), (osq >> 3) - (sq >> 3)); if (d < bd) { bd = d; bi = i; } } });
      if (bi >= 0) {
        const [osq, m] = oldLeft[bi]; oldLeft[bi] = [osq, null]; next.set(sq, m);
        if (instant) m.position.copy(pos(sq)); else anims.push({ kind: 'move', m, from: m.position.clone(), to: pos(sq), t0: t, dur: 0.3 + Math.min(0.3, bd * 0.06), hop: m.userData.type === 'N' ? 0.95 : 0.3 + bd * 0.04 });
      } else leftNew.push(sq);
    });
    // 3. còn lại: tốt phong cấp (tốt cũ chạy tới rồi đổi thân) hoặc quân mới
    leftNew.forEach((sq) => {
      const white = b[sq] === b[sq].toUpperCase();
      const pi = oldLeft.findIndex(([, m]) => m && m.userData.type === 'P' && m.userData.w === white);
      const nm = buildPiece(b[sq].toUpperCase(), white); nm.position.copy(pos(sq)); next.set(sq, nm);
      if (pi >= 0 && !instant) {
        const [osq, pm] = oldLeft[pi]; oldLeft[pi] = [osq, null];
        nm.visible = false; piecesG.add(nm);
        anims.push({ kind: 'move', m: pm, from: pm.position.clone(), to: pos(sq), t0: t, dur: 0.5, hop: 0.4, done: () => { piecesG.remove(pm); nm.visible = true; nm.scale.setScalar(0.1); anims.push({ kind: 'move', m: nm, from: pos(sq), to: pos(sq), t0: performance.now() / 1000, dur: 0.35, hop: 0.25 }); spawnParts(sq, 0xffe27a); } });
      } else { piecesG.add(nm); }
    });
    // 4. quân bị ăn: biến mất sau khi quân kia tới
    oldLeft.forEach(([sq, m]) => {
      if (!m) return;
      if (instant) piecesG.remove(m);
      else anims.push({ kind: 'die', m, sq, t0: t + 0.3, dur: 0.35, color: m.userData.w ? 0x6fe3ff : 0xff6a3d });
    });
    pieces = next; first = false;
    // 5. tô màu ô
    const mv = new Set(o.moves || []);
    tiles.forEach((m) => {
      const sq = m.userData.sq; let c = m.userData.base;
      const mix = (c1, c2, f) => new THREE.Color(c1).lerp(new THREE.Color(c2), f);
      let col = new THREE.Color(c);
      if (o.last && (sq === o.last[0] || sq === o.last[1])) col = mix(c, 0xf0c040, 0.5);
      if (sq === o.sel) col = new THREE.Color(0xffe066);
      if (sq === o.check) col = new THREE.Color(0xff4d4d);
      m.material.color.copy(col);
    });
    // 6. chấm ô đi được
    while (hintsG.children.length) hintsG.remove(hintsG.children[0]);
    mv.forEach((sq) => {
      const cap = !!b[sq];
      const m = new THREE.Mesh(cap ? new THREE.TorusGeometry(0.38, 0.05, 6, 20) : new THREE.CylinderGeometry(0.15, 0.15, 0.05, 14), cap ? M(0xff4d4d, 0xff2020, 0.8) : M(0x35d07f, 0x35d07f, 0.7));
      const p = pos(sq); m.position.set(p.x, cap ? 0.16 : 0.1, p.z); if (cap) m.rotation.x = Math.PI / 2; hintsG.add(m);
    });
    dirty = true; place(); kick();
  }

  // --- chạm để chọn, kéo để xoay
  let down = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, moved: false, yaw, pitch }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) > 7) down.moved = true;
    if (down.moved) { yaw = Math.max(-1, Math.min(1, down.yaw - dx * 0.006)); pitch = Math.max(0.45, Math.min(1.25, down.pitch + dy * 0.004)); place(); dirty = true; kick(); }
  });
  cv.addEventListener('pointerup', (e) => {
    const d = down; down = null; if (!d || d.moved) return;
    const r = cv.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects([...tiles, ...piecesG.children], true)[0];
    if (!hit) return;
    let o = hit.object;
    while (o && !(o.userData && o.userData.sq != null) && o.parent !== piecesG) o = o.parent;
    let sq = o && o.userData ? o.userData.sq : null;
    if (sq == null && o) pieces.forEach((m, s) => { if (m === o) sq = s; });
    if (sq != null) onPick(sq);
  });

  /** Toạ độ % trong khung của ô sq (để đặt hiệu ứng 2D chồng lên) */
  function project(sq) {
    const v = pos(sq); v.y = 0.7; v.project(camera);
    return { x: (v.x * 0.5 + 0.5) * 100, y: (-v.y * 0.5 + 0.5) * 100 };
  }
  function dispose() {
    cancelAnimationFrame(raf); ro.disconnect();
    renderer.dispose(); cv.remove();
  }
  resize();
  return { setBoard, project, resize, dispose, canvas: cv };
}
