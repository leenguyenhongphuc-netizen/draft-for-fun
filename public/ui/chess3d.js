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

/** Dựng 1 chiến binh hoạt hình (có tay chân để chạy / chém). Đội trắng nhìn về -z, đội đen nhìn về +z. */
function limb(w, h, d, color, y) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(color)); m.position.y = y; return m; }
function humanoid(w, { legs = true } = {}) {
  const skin = 0xffdcbc, armor = w ? 0xf6eed8 : 0x3b3442, trim = w ? 0xf2c14e : 0xc23b1a, glow = w ? 0x6fe3ff : 0xff6a3d, cloth = w ? 0x4a86d8 : 0x7a1c2c;
  const rig = new THREE.Group();
  const pivot = (x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); rig.add(p); return p; };
  const o = { rig, armor, trim, glow, cloth, skin };
  if (legs) {
    o.legL = pivot(-0.1, 0.36); o.legR = pivot(0.1, 0.36);
    [o.legL, o.legR].forEach((l) => { l.add(limb(0.12, 0.3, 0.14, cloth, -0.15)); const boot = limb(0.14, 0.09, 0.2, trim, -0.33); boot.position.z = -0.03; l.add(boot); });
  }
  const tor = limb(0.36, 0.36, 0.22, armor, 0.54); rig.add(tor);
  const belt = limb(0.38, 0.07, 0.24, trim, 0.4); rig.add(belt);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), M(skin)); head.position.y = 0.88; rig.add(head);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), M(armor)); helm.position.y = 0.9; rig.add(helm);
  [-1, 1].forEach((d) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), M(glow, glow, 1.3)); e.position.set(d * 0.065, 0.87, -0.155); rig.add(e); });
  o.armL = pivot(-0.24, 0.7); o.armR = pivot(0.24, 0.7);
  [o.armL, o.armR].forEach((a) => { a.add(limb(0.1, 0.3, 0.1, armor, -0.14)); const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M(skin)); hand.position.y = -0.3; a.add(hand); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), M(trim)); a.add(sh); });
  o.head = head; o.helm = helm;
  return o;
}
const horns = (o, w, y = 0.98, spread = 0.1, hgt = 0.2) => { if (w) return; [-1, 1].forEach((d) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.05, hgt, 6), M(0xff6a3d, 0xff3c00, 0.8)); c.position.set(d * spread, y, 0); c.rotation.z = -d * 0.5; o.rig.add(c); }); };
const handItem = (arm, mesh, rx = 0) => { const g = new THREE.Group(); g.position.set(0, -0.3, -0.03); g.rotation.x = rx; g.add(mesh); arm.add(g); return g; };
const mesh = (geo, color, e = 0, ei = 0) => new THREE.Mesh(geo, M(color, e, ei));

function buildPiece(type, w) {
  const g = new THREE.Group();
  const anim = { legs: [], arms: [] };
  let sc = 0.9;
  if (type === 'N') {
    // Kỵ sĩ: ngựa chiến + hiệp sĩ cầm thương
    const horse = new THREE.Group(); g.add(horse); anim.rig = horse;
    const hc = w ? 0xfaf4e4 : 0x2c2430, mane = w ? 0xf2c14e : 0xff6a3d;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.5, 4, 10), M(hc)); body.rotation.x = Math.PI / 2; body.position.y = 0.5; horse.add(body);
    [[-0.1, -0.22], [0.1, -0.22], [-0.1, 0.22], [0.1, 0.22]].forEach(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 0.42, z); p.add(limb(0.08, 0.4, 0.08, hc, -0.2)); const hf = limb(0.1, 0.06, 0.1, 0x222222, -0.42); p.add(hf); horse.add(p); anim.legs.push(p); });
    const neck = limb(0.13, 0.4, 0.15, hc, 0.78); neck.position.z = -0.3; neck.rotation.x = -0.5; horse.add(neck);
    const hd = limb(0.14, 0.16, 0.3, hc, 0.98); hd.position.z = -0.46; hd.rotation.x = 0.35; horse.add(hd);
    [-1, 1].forEach((d) => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, w ? 0.1 : 0.2, 5), M(w ? hc : 0xff6a3d, w ? 0 : 0xff3c00, w ? 0 : 0.8)); ear.position.set(d * 0.05, 1.13, -0.4); horse.add(ear); });
    const man = limb(0.05, 0.36, 0.05, mane, 0.88); man.position.z = -0.22; man.rotation.x = -0.5; horse.add(man);
    const tail = limb(0.07, 0.3, 0.07, mane, 0.45); tail.position.z = 0.4; tail.rotation.x = 0.7; horse.add(tail);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), M(w ? 0x6fe3ff : 0xff6a3d, w ? 0x6fe3ff : 0xff6a3d, 1.3)); eye.position.set(0.075, 1.0, -0.5); horse.add(eye); const eye2 = eye.clone(); eye2.position.x = -0.075; horse.add(eye2);
    const rd = humanoid(w, { legs: false }); rd.rig.position.set(0, 0.5, 0.06); rd.rig.scale.setScalar(0.85); horse.add(rd.rig);
    const lance = new THREE.Group(); lance.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), 0x8a5a2e)); const tip = mesh(new THREE.ConeGeometry(0.05, 0.2, 6), 0xdddddd); tip.position.y = 0.65; lance.add(tip);
    const li = handItem(rd.armR, lance, -1.2); li.position.y = -0.28;
    horns(rd, w, 1.0, 0.1, 0.2);
    anim.arms = [rd.armL, rd.armR]; anim.weapon = rd.armR; anim.fall = horse; sc = 0.95;
  } else {
    const o = humanoid(w, { legs: type !== 'B' && type !== 'Q' });
    g.add(o.rig); anim.rig = o.rig; anim.legs = [o.legL, o.legR].filter(Boolean); anim.arms = [o.armL, o.armR]; anim.weapon = o.armR; anim.fall = o.rig;
    if (type === 'P') {
      const spear = new THREE.Group(); spear.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 6), 0x8a5a2e)); const tip = mesh(new THREE.ConeGeometry(0.04, 0.16, 6), 0xe8e8e8); tip.position.y = 0.55; spear.add(tip);
      handItem(o.armR, spear, -1.4);
      const sh = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 14), o.trim); sh.rotation.z = Math.PI / 2; sh.position.set(-0.07, -0.18, -0.03); o.armL.add(sh);
      horns(o, w); sc = 0.85;
    } else if (type === 'R') {
      o.rig.scale.set(1.3, 1.1, 1.3);
      [-1, 1].forEach((d) => { const pd = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), M(o.armor)); pd.position.set(d * 0.25, 0.74, 0); o.rig.add(pd); });
      const ham = new THREE.Group(); ham.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 6), 0x7a4a22)); const hd = mesh(new THREE.BoxGeometry(0.3, 0.2, 0.2), o.trim); hd.position.y = 0.42; ham.add(hd);
      handItem(o.armR, ham, -1.2);
      const bw = mesh(new THREE.BoxGeometry(0.4, 0.18, 0.4), o.armor); bw.position.y = 1.05; o.rig.add(bw);
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => { const m = mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), o.armor); m.position.set(a * 0.15, 1.18, b * 0.15); o.rig.add(m); });
      horns(o, w, 1.1, 0.16, 0.26); sc = 0.78;
    } else if (type === 'B') {
      const robe = mesh(new THREE.CylinderGeometry(0.17, 0.3, 0.52, 14), o.cloth); robe.position.y = 0.3; o.rig.add(robe);
      const hat = mesh(new THREE.ConeGeometry(0.2, 0.42, 12), o.cloth); hat.position.y = 1.15; o.rig.add(hat);
      const brim = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 14), o.trim); brim.position.y = 0.97; o.rig.add(brim);
      const staff = new THREE.Group(); staff.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), 0x8a5a2e)); const orb = mesh(new THREE.SphereGeometry(0.09, 10, 8), o.glow, o.glow, 1.3); orb.position.y = 0.62; staff.add(orb);
      handItem(o.armR, staff, -1.3); horns(o, w, 0.99, 0.12, 0.16); sc = 0.88;
    } else if (type === 'Q') {
      const dress = mesh(new THREE.CylinderGeometry(0.16, 0.36, 0.58, 16), o.cloth); dress.position.y = 0.3; o.rig.add(dress);
      const tr = mesh(new THREE.TorusGeometry(0.3, 0.03, 6, 20), w ? 0xffe27a : o.glow, w ? 0xffd23c : o.glow, 0.9); tr.rotation.x = Math.PI / 2; tr.position.y = 1.35; o.rig.add(tr);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const sp = mesh(new THREE.ConeGeometry(0.035, 0.16, 5), o.trim); sp.position.set(Math.cos(a) * 0.13, 1.08, Math.sin(a) * 0.13); o.rig.add(sp); }
      const sword = new THREE.Group(); sword.add(mesh(new THREE.BoxGeometry(0.05, 0.7, 0.02), 0xeaf6ff, o.glow, 0.5)); const gd = mesh(new THREE.BoxGeometry(0.18, 0.04, 0.05), o.trim); gd.position.y = -0.36; sword.add(gd);
      handItem(o.armR, sword, -1.35).position.y = -0.28; horns(o, w, 1.0, 0.12, 0.2); sc = 0.98;
    } else if (type === 'K') {
      o.rig.scale.set(1.15, 1.15, 1.15);
      const cape = mesh(new THREE.BoxGeometry(0.4, 0.62, 0.03), o.cloth); cape.position.set(0, 0.5, 0.14); cape.rotation.x = 0.12; o.rig.add(cape);
      const cr = mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.12, 8), 0xf2c14e); cr.position.y = 1.05; o.rig.add(cr);
      [-1, 0, 1].forEach((d) => { const sp = mesh(new THREE.ConeGeometry(0.04, 0.14, 5), 0xf2c14e); sp.position.set(d * 0.12, 1.17, 0); o.rig.add(sp); });
      const ht = mesh(new THREE.TorusGeometry(0.28, 0.03, 6, 20), w ? 0xffe27a : o.glow, w ? 0xffd23c : o.glow, 0.9); ht.rotation.x = Math.PI / 2; ht.position.y = 1.5; o.rig.add(ht);
      const sword = new THREE.Group(); sword.add(mesh(new THREE.BoxGeometry(0.09, 0.9, 0.025), 0xeaf6ff, o.glow, 0.5)); const gd = mesh(new THREE.BoxGeometry(0.26, 0.05, 0.06), o.trim); gd.position.y = -0.46; sword.add(gd);
      handItem(o.armR, sword, -1.35).position.y = -0.28; horns(o, w, 1.0, 0.14, 0.26); sc = 0.9;
    }
  }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; g.add(sh);
  sc *= 1.15; g.scale.setScalar(sc);
  const bd = new THREE.Sprite(badgeMat(type, w)); bd.scale.set(0.62 / sc, 0.62 / sc, 1); bd.position.y = BADGE_Y[type] / sc; bd.renderOrder = 10; g.add(bd);
  g.userData = { type, w, anim, sc };
  g.rotation.y = w ? 0 : Math.PI;
  return g;
}

const hideBadge = (m) => m.children.forEach((c) => { if (c.isSprite) c.visible = false; });
const home = (m) => (m.userData.w ? 0 : Math.PI);
const faceTo = (m, dx, dz) => { m.rotation.y = Math.atan2(-dx, -dz); };
/** Tư thế: ph = pha chạy (rad), swing = 0..1 chiêu chém, fall = 0..1 ngã */
function pose(m, ph, swing = -1, fall = 0) {
  const a = m.userData.anim, k = ph == null ? 0 : Math.sin(ph);
  if (a.legs.length === 2) { a.legs[0].rotation.x = k * 0.9; a.legs[1].rotation.x = -k * 0.9; }
  else if (a.legs.length === 4) { a.legs[0].rotation.x = k * 0.8; a.legs[3].rotation.x = k * 0.8; a.legs[1].rotation.x = -k * 0.8; a.legs[2].rotation.x = -k * 0.8; }
  if (a.arms.length) { a.arms[0].rotation.x = -k * 0.7 - (ph == null ? 0 : 0.2); a.arms[1].rotation.x = k * 0.7; }
  if (swing >= 0) {
    const u = Math.min(1, swing), raise = Math.min(1, u / 0.4), hit = Math.max(0, Math.min(1, (u - 0.4) / 0.18)), rec = Math.max(0, (u - 0.7) / 0.3);
    a.weapon.rotation.x = (-2.7 * raise + 3.3 * hit) * (1 - rec) + 0.6 * rec * 0;
    a.rig.rotation.x = -0.35 * Math.min(1, hit) * (1 - rec);
  } else if (a.weapon && ph == null) a.weapon.rotation.x = 0;
  a.rig.position.y = ph == null ? 0 : Math.abs(k) * 0.07;
  if (fall > 0) { const f = a.fall; f.rotation.x = 1.5 * (1 - Math.pow(1 - fall, 2)); f.position.y = 0.05 * fall; }
}

// --- Biểu tượng quân nổi trên đầu để nhìn là biết quân gì (vẽ từ SVG quân cờ của bản 2D)
let ICONS = null;
export const setIcons = (P) => { ICONS = P; };
const badgeCache = new Map();
function badgeMat(type, w) {
  const k = type + (w ? 'w' : 'b');
  if (badgeCache.has(k)) return badgeCache.get(k);
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 128;
  const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
  badgeCache.set(k, mat);
  if (ICONS && ICONS[type]) {
    const bg = w ? '#fbf3dc' : '#3b3442', bd = w ? '#f2c14e' : '#ff6a3d', fg = w ? '#2a3a6a' : '#ffd9c4';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="128" height="128"><circle cx="50" cy="50" r="46" fill="${bg}" stroke="${bd}" stroke-width="7"/><g fill="${fg}" stroke="${fg}" stroke-width="1" transform="translate(50 52) scale(.72) translate(-50 -50)">${ICONS[type]}</g></svg>`;
    const img = new Image();
    img.onload = () => { const c = tex.image; c.width = c.height = 128; c.getContext('2d').drawImage(img, 0, 0, 128, 128); tex.needsUpdate = true; window.dispatchEvent(new Event('ch3d-tex')); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  return mat;
}
const BADGE_Y = { P: 1.3, R: 1.6, N: 1.7, B: 1.6, Q: 1.75, K: 1.95 };

const pos = (sq) => new THREE.Vector3((sq & 7) - 3.5, 0.06, (sq >> 3) - 3.5);
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function create(host, { onPick }) {
  const MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  const renderer = new THREE.WebGLRenderer({ antialias: !MOBILE, alpha: false, powerPreference: MOBILE ? 'low-power' : 'high-performance' });
  // Số điểm ảnh phải vẽ có trần (điện thoại ~0,8 triệu) và tự hạ thêm khi máy vẽ không kịp
  let quality = 1, slowN = 0;
  const BUDGET = MOBILE ? 0.8e6 : 2e6;
  const pixelRatio = () => Math.max(0.55, Math.min(window.devicePixelRatio || 1, MOBILE ? 1.4 : 2, Math.sqrt(BUDGET / Math.max(1, w * h))) * quality);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBILE ? 1.2 : 2));   // resize() đặt lại đúng theo kích thước
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement;
  cv.className = 'ch3-cv';
  host.appendChild(cv);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fdcf6);
  scene.fog = new THREE.Fog(0xb7e6fa, 24, 55);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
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
  let yaw = 0, pitch = 0.82, baseYaw = 0;
  const tgt = new THREE.Vector3(0, 0.3, 0.2);

  function place() {
    const asp = w / Math.max(1, h), dist = 15.5 / Math.min(1, asp);
    const a = baseYaw + yaw;
    camera.position.set(tgt.x + Math.sin(a) * Math.cos(pitch) * dist, tgt.y + Math.sin(pitch) * dist, tgt.z + Math.cos(a) * Math.cos(pitch) * dist);
    camera.aspect = asp; camera.lookAt(tgt); camera.updateProjectionMatrix();
  }
  function resize() {
    const r = host.getBoundingClientRect(); w = Math.max(60, Math.round(r.width)); h = Math.max(60, Math.round(r.height));
    renderer.setPixelRatio(pixelRatio()); renderer.setSize(w, h, false); place(); dirty = true; kick();
  }
  const ro = new ResizeObserver(resize); ro.observe(host);
  const onTex = () => { dirty = true; kick(); }; window.addEventListener('ch3d-tex', onTex);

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
      const a = anims[i], el = t - a.t0;
      if (el < 0) continue;
      if (a.kind === 'move') {
        const m = a.m, dx = a.to.x - a.from.x, dz = a.to.z - a.from.z, len = Math.hypot(dx, dz) || 1;
        if (!a.started) { a.started = true; if (len > 0.01) faceTo(m, dx, dz); }
        if (!a.victim) {
          const k = Math.min(1, el / a.dur), e = ease(k);
          m.position.x = a.from.x + dx * e; m.position.z = a.from.z + dz * e;
          m.position.y = 0.06 + Math.sin(Math.PI * k) * a.hop;
          pose(m, k < 1 ? el * 16 : null);
          if (k >= 1) { m.position.copy(a.to); m.rotation.y = home(m); pose(m, null); if (a.done) a.done(); anims.splice(i, 1); }
        } else {
          // chạy tới sát đối thủ → vung vũ khí → đối thủ ngã → bước vào ô
          const ux = dx / len, uz = dz / len, stop = Math.max(0, len - 0.85);
          const d1 = 0.22 + stop * 0.07, dA = 0.62, dS = 0.2;
          const sp = new THREE.Vector3(a.from.x + ux * stop, 0.06, a.from.z + uz * stop);
          if (el < d1) { const k = ease(el / d1); m.position.set(a.from.x + ux * stop * k, 0.06, a.from.z + uz * stop * k); pose(m, el * 16); }
          else if (el < d1 + dA) { m.position.copy(sp); const u = (el - d1) / dA; pose(m, null, u); const v = a.victim; if (u > 0.5 && !a.hit) { a.hit = true; spawnParts(a.vsq, a.vcolor); } if (u > 0.45) { v.userData.hitU = Math.min(1, (u - 0.45) / 0.55); hideBadge(v); } }
          else if (el < d1 + dA + dS) { const k = ease((el - d1 - dA) / dS); m.position.set(sp.x + (a.to.x - sp.x) * k, 0.06, sp.z + (a.to.z - sp.z) * k); pose(m, el * 16); }
          else { m.position.copy(a.to); m.rotation.y = home(m); pose(m, null); piecesG.remove(a.victim); if (a.done) a.done(); anims.splice(i, 1); }
          if (a.victim && a.victim.userData.hitU != null) { const f = a.victim.userData.hitU; pose(a.victim, null, -1, f); a.victim.position.y = 0.06 - 0.12 * f; if (f > 0.85) a.victim.scale.setScalar(a.victim.userData.sc * Math.max(0.01, 1 - (f - 0.85) / 0.15)); }
        }
      } else if (a.kind === 'die') {
        const k = Math.min(1, el / a.dur);
        hideBadge(a.m); pose(a.m, null, -1, k); if (k > 0.8) a.m.scale.setScalar(a.m.userData.sc * Math.max(0.01, 1 - (k - 0.8) / 0.2));
        if (!a.fired) { a.fired = true; spawnParts(a.sq, a.color); }
        if (k >= 1) { piecesG.remove(a.m); anims.splice(i, 1); }
      }
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const m = parts[i], u = m.userData; u.life -= 0.016; u.v.y -= 9 * 0.016;
      m.position.addScaledVector(u.v, 0.016); m.rotation.x += 0.2; m.scale.setScalar(Math.max(0.01, u.life));
      if (u.life <= 0) { scene.remove(m); parts.splice(i, 1); }
    }
    const r0 = performance.now();
    renderer.render(scene, camera); dirty = false;
    // Vẽ chậm liên tục (>28ms/khung) thì hạ độ nét một nấc cho máy yếu đỡ giật
    if (performance.now() - r0 > 28 && quality > 0.6 && ++slowN >= 4) { slowN = 0; quality = Math.max(0.6, quality - 0.15); resize(); } else if (performance.now() - r0 <= 28) slowN = 0;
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
        if (instant) m.position.copy(pos(sq));
        else {
          // ô đích đang có quân địch → chạy tới, chém, hạ gục
          const vi = oldLeft.findIndex(([vsq, vm]) => vm && vsq === sq);
          const A = { kind: 'move', m, from: m.position.clone(), to: pos(sq), t0: t, dur: 0.3 + Math.min(0.3, bd * 0.06), hop: m.userData.type === 'N' ? 0.25 : 0.05 };
          if (vi >= 0) { const vm = oldLeft[vi][1]; oldLeft[vi] = [sq, null]; A.victim = vm; A.vsq = sq; A.vcolor = vm.userData.w ? 0x6fe3ff : 0xff6a3d; }
          anims.push(A);
        }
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
        anims.push({ kind: 'move', m: pm, from: pm.position.clone(), to: pos(sq), t0: t, dur: 0.5, hop: 0.4, done: () => { piecesG.remove(pm); nm.visible = true; spawnParts(sq, 0xffe27a); spawnParts(sq, 0xffffff); } });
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
    cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('ch3d-tex', onTex);
    renderer.dispose(); cv.remove();
  }
  resize();
  return { setBoard, project, resize, dispose, canvas: cv };
}
