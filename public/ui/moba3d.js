// Phần vẽ 3D của Đấu Trường Pum: bản đồ dựng sẵn + nhân vật 3D nhẹ + một lớp hình phẳng gộp chung 1 lần vẽ.
import * as THREE from 'three';
import MODELS from './moba-models.js';

export const PIT = (52 * Math.PI) / 180, SP = Math.sin(PIT), CP = Math.cos(PIT);
export const TEAM = [['#3f8cff', '#2a5fd0'], ['#ff5a6e', '#cf3148']];
const IMG = './img/moba/';
/** Toạ độ sân (x, cao, z) -> mặt phẳng ảnh */
export const px = (x) => x;
export const py = (y, z) => y * CP - z * SP;

// ---------- Gộp hình khối ----------
const base = {
  s: (d) => new THREE.SphereGeometry(1, d ? 20 : 12, d ? 14 : 8),
  c: (d, p) => new THREE.CylinderGeometry(p[6], p[5], p[7], d ? 18 : 10),
  y: (d, p) => new THREE.CylinderGeometry(p[5], p[5], p[7], d ? 20 : 12),
  b: (d, p) => new THREE.BoxGeometry(p[5], p[6], p[7]),
  t: (d, p) => new THREE.TorusGeometry(p[5], p[6], d ? 8 : 6, d ? 24 : 14).rotateX(Math.PI / 2),
};
const D2R = Math.PI / 180;
function mergePart(part, team, fine) {
  const pos = [], nor = [], col = [], idx = []; let off = 0;
  for (const p of part.p) {
    const g = base[p[0]](fine, p), m = new THREE.Matrix4(), r = p[8] || [0, 0, 0];
    m.compose(new THREE.Vector3(p[2], p[3], p[4]), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * D2R, r[1] * D2R, r[2] * D2R)), p[0] === 's' ? new THREE.Vector3(p[5], p[6], p[7]) : new THREE.Vector3(1, 1, 1));
    g.applyMatrix4(m);
    const c = new THREE.Color(p[1] === '@' ? TEAM[team][0] : p[1] === '@2' ? TEAM[team][1] : p[1]);
    const P = g.attributes.position, N = g.attributes.normal, I = g.index;
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(c.r, c.g, c.b); }
    for (let i = 0; i < I.count; i++) idx.push(I.getX(i) + off);
    off += P.count; g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}
const geoCache = {};
const parts = (kind, team, fine) => (geoCache[kind + team] ||= MODELS[kind].parts.map((p) => ({ n: p.n, at: p.at || [0, 0, 0], g: mergePart(p, team, fine) })));

// ---------- Lớp hình phẳng ----------
const CELL = { white: [0, 0, 1], soft: [1, 0, 1], disc: [2, 0, 1], star: [3, 0, 1], heart: [4, 0, 1], drop: [5, 0, 1], arrow: [6, 0, 1], spark: [7, 0, 1], bub: [0, 1, 1], swirl: [1, 1, 1], ring: [0, 4, 4], zone: [4, 4, 4], fish: [2, 1, 2], fruit: [4, 1, 2], line: [6, 1, 1], plus: [7, 1, 1] };
'0123456789'.split('').forEach((d, i) => { CELL['d' + d] = [i % 8, 3 + 0, 1]; });
CELL.d8 = [6, 2, 1]; CELL.d9 = [7, 2, 1];
function atlas(onLoad) {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = 8 * S; const g = c.getContext('2d');
  const at = (k, fn) => { const [x, y, n] = CELL[k]; g.save(); g.beginPath(); g.rect(x * S, y * S, n * S, n * S); g.clip(); g.translate((x + n / 2) * S, (y + n / 2) * S); g.scale((n * S) / 100, (n * S) / 100); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; fn(); g.restore(); };
  const circ = (r) => { g.beginPath(); g.arc(0, 0, r, 0, 7); };
  at('white', () => g.fillRect(-60, -60, 120, 120));
  at('soft', () => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 47); q.addColorStop(0, '#fff'); q.addColorStop(0.45, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-50, -50, 100, 100); });
  at('disc', () => { circ(45); g.fill(); });
  const starP = (n, a, b) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, t = (i * Math.PI) / n - Math.PI / 2; g.lineTo(Math.cos(t) * r, Math.sin(t) * r); } g.closePath(); };
  at('star', () => { starP(5, 40, 20); g.lineJoin = 'round'; g.lineWidth = 9; g.stroke(); g.fill(); });
  at('spark', () => { starP(4, 46, 9); g.fill(); });
  at('heart', () => { g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-62, -4, -34, -46, 0, -16); g.bezierCurveTo(34, -46, 62, -4, 0, 38); g.fill(); });
  at('drop', () => { g.beginPath(); g.moveTo(0, -44); g.bezierCurveTo(8, -16, 32, 0, 32, 16); g.arc(0, 14, 32, 0, Math.PI); g.bezierCurveTo(-32, 0, -8, -16, 0, -44); g.fill(); });
  at('arrow', () => { g.beginPath(); g.moveTo(-42, -45); g.lineTo(42, 0); g.lineTo(-42, 45); g.lineTo(-20, 0); g.closePath(); g.fill(); });
  at('bub', () => { circ(40); g.lineWidth = 7; g.stroke(); g.beginPath(); g.arc(-14, -16, 9, 0, 7); g.fill(); });
  at('swirl', () => { g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (let t = 0; t < 12; t += 0.2) g.lineTo(Math.cos(t) * t * 3.2, Math.sin(t) * t * 3.2); g.stroke(); });
  at('line', () => { const q = g.createLinearGradient(0, -45, 0, 45); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.14, 'rgba(255,255,255,.35)'); q.addColorStop(0.86, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = q; g.fillRect(-60, -45, 120, 90); });
  at('plus', () => { g.fillRect(-12, -38, 24, 76); g.fillRect(-38, -12, 76, 24); });
  at('ring', () => { circ(46); g.lineWidth = 2.4; g.stroke(); circ(43.5); g.globalAlpha = 0.25; g.lineWidth = 3; g.stroke(); });
  at('zone', () => { const q = g.createRadialGradient(0, 0, 18, 0, 0, 46); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,.55)'); g.fillStyle = q; circ(46); g.fill(); g.lineWidth = 3; g.stroke(); });
  for (let d = 0; d < 10; d++) at('d' + d, () => { g.font = '900 104px "Baloo 2", Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = 'rgba(50,22,50,.9)'; g.strokeText(String(d), 0, 5); g.fillText(String(d), 0, 5); });
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.flipY = false; t.premultiplyAlpha = true;
  const img = (k, src) => { const i = new Image(); i.onload = () => { const [x, y, n] = CELL[k]; const s = Math.min((n * S - 8) / i.width, (n * S - 8) / i.height); g.drawImage(i, (x + n / 2) * S - (i.width * s) / 2, (y + n / 2) * S - (i.height * s) / 2, i.width * s, i.height * s); t.needsUpdate = true; onLoad?.(); }; i.src = IMG + src; };
  img('fish', 'ic_meo1.webp'); img('fruit', 'fruit.webp');
  return t;
}
class Batch {
  constructor(max, tex, order, uni) {
    this.max = max; this.n = 0; const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 8); this.uv = new Float32Array(max * 8); this.col = new Float32Array(max * 16);
    const idx = new Uint16Array(max * 6); for (let i = 0; i < max; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    const A = (k, a, s) => { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; };
    this.a = [A('pos', this.pos, 2), A('uvq', this.uv, 2), A('col', this.col, 4)]; g.setIndex(new THREE.BufferAttribute(idx, 1));
    this.g = g;
    const mat = new THREE.ShaderMaterial({ uniforms: { cam: uni, map: { value: tex } }, transparent: order > 0, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec2 pos; attribute vec2 uvq; attribute vec4 col; uniform vec4 cam; varying vec2 u; varying vec4 c; void main(){ u=uvq; c=col; gl_Position=vec4((pos-cam.xy)/cam.zw,0.,1.); }',
      fragmentShader: 'uniform sampler2D map; varying vec2 u; varying vec4 c; void main(){ vec4 t=texture2D(map,u); gl_FragColor=vec4(t.rgb*c.rgb*c.a,t.a*c.a); }' });
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order;
  }
  begin() { this.n = 0; }
  /** Vẽ 1 ô ảnh tại (x,y) trên mặt phẳng ảnh; w,h là bề rộng cao; r góc xoay */
  add(k, x, y, w, h, c, a = 1, r = 0) {
    if (this.n >= this.max || a <= 0.004) return;
    const i = this.n++, C = CELL[k], e = 0.012, u0 = (C[0] + e) / 8, v0 = (C[1] + e) / 8, u1 = (C[0] + C[2] - e) / 8, v1 = (C[1] + C[2] - e) / 8, cs = Math.cos(r) / 2, sn = Math.sin(r) / 2, P = this.pos, o = i * 8;
    P[o] = x - w * cs + h * sn; P[o + 1] = y - w * sn - h * cs; P[o + 2] = x + w * cs + h * sn; P[o + 3] = y + w * sn - h * cs;
    P[o + 4] = x + w * cs - h * sn; P[o + 5] = y + w * sn + h * cs; P[o + 6] = x - w * cs - h * sn; P[o + 7] = y - w * sn + h * cs;
    this.uv.set([u0, v1, u1, v1, u1, v0, u0, v0], o);
    for (let q = 0; q < 4; q++) { const b = i * 16 + q * 4; this.col[b] = c[0]; this.col[b + 1] = c[1]; this.col[b + 2] = c[2]; this.col[b + 3] = a; }
  }
  /** Bốn góc bất kỳ (dùng cho dải ngắm nằm trên mặt đất) */
  quad(k, pts, c, a) { const i = this.n; this.add(k, 0, 0, 1, 1, c, a); if (this.n > i) this.pos.set(pts, i * 8); }
  num(v, x, y, s, c, a) { const t = String(v), w = s * 0.56; for (let i = 0; i < t.length; i++) this.add('d' + t[i], x + (i - (t.length - 1) / 2) * w, y, s, s, c, a); }
  end() { this.g.setDrawRange(0, this.n * 6); const m = [8, 8, 16]; this.a.forEach((b, i) => { b.clearUpdateRanges?.(); b.addUpdateRange?.(0, this.n * m[i]); b.needsUpdate = true; }); }
}
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

// ---------- Sân khấu (dùng lại qua các ván) ----------
let S = null;
export async function stage() {
  if (S) return S;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
  renderer.setClearColor('#7cc75d'); renderer.domElement.className = 'mb-cv';
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-10, 10, 6, -6, 1, 300);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a6d8', 2.1));
  const sun = new THREE.DirectionalLight('#fff1d6', 1.9); sun.position.set(-6, 10, 5); scene.add(sun);
  const L = new THREE.TextureLoader();
  let wait = 0, done = () => {}; const ready = new Promise((r) => { done = r; }); const load = (n) => { wait++; const t = L.load(IMG + n, () => { if (!--wait) done(); }, undefined, () => { if (!--wait) done(); }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; return t; };
  for (let i = 0; i < 3; i++) {
    const t = load(`map${i}.webp`); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(88 / 3, (88 * 1396) / 6144 / SP).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, depthWrite: false }));
    m.position.x = (i - 1) * (88 / 3); m.renderOrder = -10; scene.add(m);
  }
  // Công trình: ảnh dựng sẵn đặt trên tấm đứng, giấu/hiện nhân vật phía sau đúng chỗ
  const board = (tex, w, h, cy) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h / CP).translate(0, cy / CP, 0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35 })); m.renderOrder = 1; scene.add(m); return m; };
  const tex = { tower: [load('tower_b.webp'), load('tower_r.webp')], nexus: [load('nexus_b.webp'), load('nexus_r.webp')], rubble: load('rubble.webp') };
  const builds = [0, 1].flatMap((team) => [10, 21, 30.5].map((x, i) => { const X = (team ? 1 : -1) * x, m = i < 2 ? board(tex.tower[team], 4, 6, 1.55) : board(tex.nexus[team], 6, 7, 1.35), r = board(tex.rubble, 4, 3, 0.3); m.position.x = r.position.x = X; r.visible = false; if (i === 2) r.scale.setScalar(1.5); return { m, r, x: X }; }));
  const camU = { value: new THREE.Vector4(0, 0, 10, 6) }, at = atlas();
  const low = new Batch(500, at, -5, camU), top = new Batch(1600, at, 50, camU); scene.add(low.mesh, top.mesh);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), hot = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.45 });
  S = { renderer, scene, cam, low, top, builds, ready, mat, hot, dpr: 0, W: 0, H: 0, vw: 20, vh: 12, cx: 0, cy: 0,
    size(W, H, dpr) {
      this.W = W; this.H = H; this.dpr = dpr; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
      this.vh = Math.min(19, Math.max(11.6, 21.5 / (W / H))); this.vw = (this.vh * W) / H;
      cam.left = -this.vw / 2; cam.right = this.vw / 2; cam.top = this.vh / 2; cam.bottom = -this.vh / 2; cam.updateProjectionMatrix();
    },
    look(cx, cy) {
      const mx = 44 - this.vw / 2, my = 9.95 - this.vh / 2; this.cx = Math.max(-mx, Math.min(mx, cx)); this.cy = Math.max(-my, Math.min(my, cy));
      cam.position.set(this.cx, CP * this.cy + SP * 80, -SP * this.cy + CP * 80); cam.rotation.set(-PIT, 0, 0); camU.value.set(this.cx, this.cy, this.vw / 2, this.vh / 2);
    },
    unit(kind, team) {
      const fine = kind === 'heo' || kind === 'meo', g = new THREE.Group(), body = new THREE.Group(); g.add(body);
      const p = {}; parts(kind, team, fine).forEach((q) => { const m = new THREE.Mesh(q.g, mat); m.position.set(...q.at); m.renderOrder = 2; body.add(m); p[q.n] = m; });
      const k = fine ? 1.02 : 1; g.scale.setScalar(k); scene.add(g);
      return { g, body, p, kind, team, remove: () => scene.remove(g), flash: (on) => { if (this_hot(p) !== on) for (const m of Object.values(p)) m.material = on ? hot : mat; } };
    },
    draw() { renderer.render(scene, cam); },
  };
  const this_hot = (p) => p.body.material === hot;
  return S;
}
