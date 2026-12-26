// Phần vẽ 3D của Đấu Trường Pum: sân 3D ánh sáng nướng sẵn (scripts/moba3d/bake.py), máy quay chéo có chiều sâu,
// nhân vật có bóng đổ, và một lớp hiệu ứng gộp chung vài lần vẽ cho nhẹ máy.
import * as THREE from 'three';
import { MAP2, mapOf } from '../game/moba-map.js';

export const TEAM = [['#3f8cff', '#2a5fd0'], ['#ff5a6e', '#cf3148'], ['#ffb21f', '#d98612']];
const IMG = './img/moba/';
// Máy quay nhìn chéo: đường đi luôn chạy từ góc dưới trái (nhà mình) lên góc trên phải (nhà địch), đội nào cũng vậy
const YAW = (37 * Math.PI) / 180, PIT = (52 * Math.PI) / 180, FOV = 33;
export const ZOOM = [16, 20, 24]; // số ô sân thấy được theo chiều cao màn hình: gần, vừa, xa
const SP = Math.sin(PIT), CP = Math.cos(PIT), CY = Math.cos(YAW), SY = Math.sin(YAW);
/** Xoay một hướng trên sân đi góc a. Nhà đội nào cũng được xoay về góc dưới trái màn hình (góc a lấy từ khuôn sân) */
const spin = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); return { x: x * c - z * s, z: x * s + z * c }; };
/** Hướng trên màn hình (phải, xuống) -> hướng trên sân; a: góc xoay của đội mình */
export const toWorld = (dx, dy, a) => spin(dx * CY - dy * SY, dx * SY + dy * CY, a);
/** Ngược lại: điểm trên sân -> điểm trên bản đồ nhỏ, cùng chiều với màn hình */
export const toMini = (x, z, a) => { const p = spin(x, z, -a); return { x: p.x * CY + p.z * SY, y: p.z * CY - p.x * SY }; };
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

// ---------- Chất liệu ----------
const FOG = 'varying float vF; uniform float fd; vec3 fogy(vec3 c){ return mix(c, vec3(.34,.56,.74), clamp((vF-fd)/34.,0.,.55)); }';
const time = { value: 0 }, fogAt = { value: 27 }; // sương bắt đầu từ sau chỗ máy quay nhìn, nên lùi máy quay ra xa vẫn trong
const staticMat = (wind) => new THREE.ShaderMaterial({ uniforms: { t: time, fd: fogAt }, vertexShader: `attribute vec3 vc; varying vec3 c; uniform float t; ${FOG}
  void main(){ c=vc; vec4 p=vec4(position,1.);
  #ifdef USE_INSTANCING
  p=instanceMatrix*p; ${wind ? 'float w=position.y*position.y*.011; p.x+=sin(t*1.3+instanceMatrix[3].x*.7+instanceMatrix[3].z)*w; p.z+=cos(t*1.1+instanceMatrix[3].x)*w*.7;' : ''}
  #endif
  vec4 v=modelViewMatrix*p; vF=-v.z; gl_Position=projectionMatrix*v; }`, fragmentShader: `varying vec3 c; ${FOG} void main(){ gl_FragColor=vec4(fogy(c),1.); }` });
const groundMat = (tex) => new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, fd: fogAt }, depthTest: false, depthWrite: false, vertexShader: `varying vec2 u; ${FOG} void main(){ u=uv; vec4 v=modelViewMatrix*vec4(position,1.); vF=-v.z; gl_Position=projectionMatrix*v; }`, fragmentShader: `uniform sampler2D map; varying vec2 u; ${FOG} void main(){ gl_FragColor=vec4(fogy(texture2D(map,u).rgb),1.); }` });
// Nhân vật: sáng mềm một phía, viền sáng quanh người để nổi khỏi nền
const unitMat = (hot, al = 1) => new THREE.ShaderMaterial({ transparent: al < 1, uniforms: { hot: { value: hot }, al: { value: al } }, vertexShader: 'attribute vec3 vc; attribute float ao; varying vec3 c; varying vec3 n; varying vec3 e; varying float o; void main(){ c=vc; o=ao; n=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); e=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: 'varying vec3 c; varying vec3 n; varying vec3 e; varying float o; uniform float hot; uniform float al; void main(){ vec3 N=normalize(n); float d=dot(N,vec3(.572,.759,.312))*.5+.5; vec3 L=mix(vec3(.5,.46,.72),vec3(1.12,1.06,.96),smoothstep(.22,.86,d)); L*=mix(.55,1.,o); float r=pow(1.-max(dot(N,e),0.),3.); vec3 q=c*L+vec3(1.,.96,.86)*r*.42*smoothstep(.3,.9,d+N.y*.3); gl_FragColor=vec4(mix(q,vec3(1.,.93,.88),hot),al); }' });
// Bóng đổ thật của nhân vật: ép phẳng hình xuống đất theo hướng nắng, chỗ chồng nhau không bị đậm gấp đôi
const shadeMat = () => new THREE.ShaderMaterial({ transparent: false, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp, side: THREE.DoubleSide,
  vertexShader: 'void main(){ vec4 w=modelMatrix*vec4(position,1.); w.x-=.754*w.y; w.z-=.411*w.y; w.y=.05; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'void main(){ gl_FragColor=vec4(.035,.02,.1,.46); }' });

// ---------- Mô hình ----------
let BIN = null;
const lazy = (o, k, f) => (o[k] ||= f());
async function loadBin() {
  const r = await fetch(IMG + 'moba.bin.gz'); let b = await r.arrayBuffer(); if (new Uint8Array(b, 0, 1)[0] === 31) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); // máy chủ có thể đã tự giải nén
  const n = new DataView(b).getUint32(0, true); BIN = { h: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, o: 4 + n, s: {}, u: {} };
}
function geo(e, team) {
  const g = new THREE.BufferGeometry(), P = new Int16Array(BIN.b, BIN.o + e.p, e.n * 3), f = new Float32Array(e.n * 3), k = e.s / 32767; for (let i = 0; i < f.length; i++) f[i] = P[i] * k;
  g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(BIN.b, BIN.o + e.i, e.t), 1));
  const c = new Uint8Array(e.n * 4);
  if (e.c != null) { const s = new Uint8Array(BIN.b, BIN.o + e.c, e.n * 3); for (let i = 0; i < e.n; i++) c.set([s[i * 3], s[i * 3 + 1], s[i * 3 + 2], 255], i * 4); } else {
    const s = new Uint8Array(BIN.b, BIN.o + e.q, e.n * 5), T = TEAM[team].map((h) => rgb(h).map((v) => v * 255)), ao = new Uint8Array(e.n * 4), N = new Int8Array(BIN.b, BIN.o + e.nr, e.n * 3), nn = new Int8Array(e.n * 4);
    for (let i = 0; i < e.n; i++) { const F = s[i * 5 + 3]; c.set(F ? T[F - 1] : [s[i * 5], s[i * 5 + 1], s[i * 5 + 2]], i * 4); ao[i * 4] = s[i * 5 + 4]; nn.set([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], i * 4); }
    g.setAttribute('ao', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(ao, 4), 1, 0, true)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nn, 4), 3, 0, true));
  }
  g.setAttribute('vc', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(c, 4), 3, 0, true)); return g;
}
const sgeo = (k) => lazy(BIN.s, k, () => geo(BIN.h.m[k][0]));
const uparts = (k, t) => lazy(BIN.u, k + t, () => BIN.h.m[k].map((e) => ({ n: e.name, at: e.at, g: geo(e, t) })));

// ---------- Lớp hiệu ứng ----------
const GW = 8, GH = 17; // lưới ô ảnh
const CELL = { white: [0, 0, 1], soft: [1, 0, 1], disc: [2, 0, 1], star: [3, 0, 1], heart: [4, 0, 1], drop: [5, 0, 1], arrow: [6, 0, 1], spark: [7, 0, 1], bub: [0, 1, 1], swirl: [1, 1, 1], fish: [2, 1, 2], flash: [4, 1, 2], line: [6, 1, 1], plus: [7, 1, 1], streak: [0, 2, 1], puff: [1, 2, 1], d8: [6, 2, 1], d9: [7, 2, 1], ring: [0, 4, 4], zone: [4, 4, 4], slash: [0, 8, 4], crack: [4, 8, 4], carrot: [0, 12, 2], flame: [2, 12, 2], meteor: [4, 12, 2], pot: [6, 12, 2] };
// Hàng cuối: ảnh trang bị, để món nào phát huy tác dụng thì hiện đúng món đó trên sân
const IT = ['kiem', 'dien', 'gang', 'nanh', 'ot', 'gay', 'sach', 'giap', 'lua', 'tim', 'rua', 'giay', 'bua', 'kem', 'tieu'];
IT.forEach((k, i) => { CELL['it_' + k] = [i % 8, 14 + (i >> 3), 1]; }); 'page crumb hex paw flake shard egg web'.split(' ').forEach((k, i) => { CELL[k] = [i, 16, 1]; });
'01234567'.split('').forEach((d, i) => { CELL['d' + d] = [i, 3, 1]; });
function atlas() {
  const S = 128, c = document.createElement('canvas'); c.width = GW * S; c.height = GH * S; const g = c.getContext('2d');
  const at = (k, fn) => { const [x, y, n] = CELL[k]; g.save(); g.beginPath(); g.rect(x * S, y * S, n * S, n * S); g.clip(); g.translate((x + n / 2) * S, (y + n / 2) * S); g.scale((n * S) / 100, (n * S) / 100); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; fn(); g.restore(); };
  const circ = (r) => { g.beginPath(); g.arc(0, 0, r, 0, 7); }, rad = (r0, r1, ...st) => { const q = g.createRadialGradient(0, 0, r0, 0, 0, r1); st.forEach(([p, a]) => q.addColorStop(p, `rgba(255,255,255,${a})`)); return q; };
  at('white', () => g.fillRect(-60, -60, 120, 120));
  at('soft', () => { g.fillStyle = rad(0, 47, [0, 1], [0.45, 0.6], [1, 0]); g.fillRect(-50, -50, 100, 100); });
  at('disc', () => { circ(45); g.fill(); });
  const starP = (n, a, b) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, t = (i * Math.PI) / n - Math.PI / 2; g.lineTo(Math.cos(t) * r, Math.sin(t) * r); } g.closePath(); };
  at('star', () => { starP(5, 40, 20); g.lineJoin = 'round'; g.lineWidth = 9; g.stroke(); g.fill(); });
  at('spark', () => { starP(4, 46, 9); g.fill(); });
  at('flash', () => { g.fillStyle = rad(0, 48, [0, 1], [0.22, 0.75], [0.5, 0.2], [1, 0]); g.fillRect(-50, -50, 100, 100); g.fillStyle = rad(0, 48, [0, 1], [0.6, 0.9], [1, 0]); for (let i = 0; i < 9; i++) { g.save(); g.rotate(i * 0.698 + (i % 3) * 0.13); g.beginPath(); g.moveTo(0, -3.6); g.lineTo(i % 2 ? 47 : 33, 0); g.lineTo(0, 3.6); g.fill(); g.restore(); } });
  at('heart', () => { g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-62, -4, -34, -46, 0, -16); g.bezierCurveTo(34, -46, 62, -4, 0, 38); g.fill(); });
  at('drop', () => { g.beginPath(); g.moveTo(0, -44); g.bezierCurveTo(8, -16, 32, 0, 32, 16); g.arc(0, 14, 32, 0, Math.PI); g.bezierCurveTo(-32, 0, -8, -16, 0, -44); g.fill(); });
  at('arrow', () => { g.beginPath(); g.moveTo(-42, -45); g.lineTo(42, 0); g.lineTo(-42, 45); g.lineTo(-20, 0); g.closePath(); g.fill(); });
  at('bub', () => { g.fillStyle = rad(20, 44, [0, 0], [0.7, 0.18], [1, 0.75]); circ(44); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-17, -21, 11, 6, -0.7, 0, 7); g.fill(); });
  at('swirl', () => { g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (let t = 0; t < 12; t += 0.2) g.lineTo(Math.cos(t) * t * 3.2, Math.sin(t) * t * 3.2); g.stroke(); });
  at('puff', () => { for (const [x, y, r] of [[0, 4, 30], [-18, 8, 20], [19, 7, 21], [-6, -16, 20], [12, -12, 18]]) { const q = g.createRadialGradient(x, y, r * 0.2, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.75, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-50, -50, 100, 100); } });
  at('streak', () => { for (let x = -48; x < 48; x++) { const k = (x + 48) / 96, h = 4 + 40 * k ** 0.8, q = g.createLinearGradient(0, -h, 0, h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, `rgba(255,255,255,${k ** 1.6})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x, -h, 1.15, h * 2); } });
  at('line', () => { const q = g.createLinearGradient(0, -45, 0, 45); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.14, 'rgba(255,255,255,.4)'); q.addColorStop(0.86, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = q; g.fillRect(-60, -45, 120, 90); });
  at('plus', () => { g.fillRect(-12, -38, 24, 76); g.fillRect(-38, -12, 76, 24); });
  at('ring', () => { g.fillStyle = rad(37, 46, [0, 0], [0.7, 0.32], [1, 0.5]); circ(46); g.arc(0, 0, 37, 0, 7, true); g.fill(); circ(45.6); g.lineWidth = 1.9; g.stroke(); });
  at('zone', () => { g.fillStyle = rad(10, 46, [0, 0.14], [0.7, 0.3], [1, 0.7]); circ(46); g.fill(); circ(45.2); g.lineWidth = 2; g.stroke(); g.globalAlpha = 0.5; circ(33); g.lineWidth = 0.9; g.setLineDash([5, 4]); g.stroke(); });
  // vệt chém hình lưỡi liềm, đầu sắc đuôi nhạt
  at('slash', () => { for (let i = 0; i < 150; i++) { const k = i / 149, a = -2.1 + k * 2.9, w = 25 * Math.sin(Math.min(1, k * 1.04) * Math.PI) ** 0.6 * (0.3 + 0.7 * k); const q = g.createLinearGradient(47 - w, 0, 47.5, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.7, `rgba(255,255,255,${0.42 * k})`); q.addColorStop(0.93, `rgba(255,255,255,${k ** 0.8})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.rotate(a); g.fillStyle = q; g.fillRect(47 - w, -0.75, w + 1, 1.5); g.restore(); } });
  at('crack', () => { let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; g.fillStyle = rad(0, 30, [0, 0.75], [1, 0]); circ(30); g.fill(); g.lineCap = 'round'; const go = (x, y, a, l, w) => { for (let i = 0; i < l; i++) { const nx = x + Math.cos(a) * 6, ny = y + Math.sin(a) * 6; g.lineWidth = Math.max(0.4, w * (1 - i / l)); g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); if (R() < 0.32 && w > 1.2) go(nx, ny, a + (R() - 0.5) * 2, l - i - 2, w * 0.6); x = nx; y = ny; a += (R() - 0.5) * 0.9; } }; for (let i = 0; i < 11; i++) go(0, 0, i * 0.571 + R() * 0.3, 7, 3.4); });
  at('page', () => { g.beginPath(); g.moveTo(-36, -26); g.quadraticCurveTo(-16, -40, 0, -26); g.quadraticCurveTo(16, -40, 36, -26); g.lineTo(36, 30); g.quadraticCurveTo(16, 16, 0, 30); g.quadraticCurveTo(-16, 16, -36, 30); g.closePath(); g.fill(); g.strokeStyle = 'rgba(120,85,200,.9)'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 30); for (const y of [-12, 0, 12]) { g.moveTo(-27, y); g.lineTo(-8, y); g.moveTo(8, y); g.lineTo(27, y); } g.stroke(); });
  at('crumb', () => { g.fillStyle = '#e0a45c'; g.beginPath(); for (const [x, y] of [[-34, -18], [-8, -38], [26, -28], [38, 6], [12, 36], [-26, 28]]) g.lineTo(x, y); g.closePath(); g.fill(); g.fillStyle = '#7a4526'; for (const [x, y] of [[-10, -12], [14, -6], [-6, 14], [16, 16]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
  at('hex', () => { const P = (r) => { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * 1.0472) * r, Math.sin(i * 1.0472) * r); g.closePath(); }; P(44); g.globalAlpha = 0.75; g.fill(); g.globalAlpha = 1; g.lineWidth = 6; g.stroke(); P(24); g.strokeStyle = 'rgba(60,120,70,.75)'; g.lineWidth = 5; g.stroke(); g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(Math.cos(i * 1.0472) * 24, Math.sin(i * 1.0472) * 24); g.lineTo(Math.cos(i * 1.0472) * 44, Math.sin(i * 1.0472) * 44); } g.stroke(); });
  at('paw', () => { g.beginPath(); g.ellipse(0, 16, 22, 26, 0, 0, 7); g.fill(); for (const [x, y] of [[-24, -20], [0, -30], [24, -20]]) { g.beginPath(); g.ellipse(x, y, 9, 12, 0, 0, 7); g.fill(); } });
  at('flake', () => { g.lineCap = 'round'; g.lineWidth = 8; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * 1.0472); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -42); g.moveTo(-13, -36); g.lineTo(0, -23); g.lineTo(13, -36); g.stroke(); g.restore(); } });
  at('shard', () => { g.beginPath(); for (const [x, y] of [[-30, -34], [22, -40], [38, 4], [6, 40], [-34, 18]]) g.lineTo(x, y); g.closePath(); g.fill(); g.strokeStyle = 'rgba(70,40,60,.85)'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -34); g.lineTo(0, -8); g.lineTo(-8, 10); g.lineTo(8, 34); g.stroke(); });
  at('egg', () => { const q = g.createRadialGradient(-10, -14, 4, 0, 4, 44); q.addColorStop(0, '#fffbe0'); q.addColorStop(0.45, '#ffd84a'); q.addColorStop(1, '#f09a22'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 4, 32, 40, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; starP(5, 15, 7); g.fill(); });
  at('web', () => { g.lineWidth = 5; g.lineCap = 'round'; for (const r of [16, 30, 44]) { g.beginPath(); g.arc(0, 0, r, -0.7, 0.7); g.stroke(); } });
  for (let d = 0; d < 10; d++) at('d' + d, () => { g.font = '900 104px "Baloo 2", Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = 'rgba(50,22,50,.9)'; g.strokeText(String(d), 0, 5); g.fillText(String(d), 0, 5); });
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.flipY = false; t.premultiplyAlpha = true; let up = 0; const soon = () => { clearTimeout(up); up = setTimeout(() => { t.needsUpdate = true; }, 120); }; // gộp: ảnh về dồn dập thì chỉ nạp lên máy vẽ một lần
  for (const [k, f] of [['fish', 'meo1'], ['carrot', 'tho1'], ['flame', 'cao1'], ['meteor', 'cao3'], ['pot', 'gau1'], ...IT.map((k) => ['it_' + k, k])]) { const i = new Image(); i.onload = () => { const [x, y, n] = CELL[k], s = Math.min((n * S - 8) / i.width, (n * S - 8) / i.height); g.drawImage(i, (x + n / 2) * S - (i.width * s) / 2, (y + n / 2) * S - (i.height * s) / 2, i.width * s, i.height * s); soon(); }; i.src = IMG + (k.startsWith('it_') ? k : `ic_${f}`) + '.webp'; }
  return t;
}
const V = { r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, -1] }; // phải, lên, tới của máy quay
class Batch { // a (độ đậm) âm = cộng sáng (phát sáng), dương = phủ màu thường
  constructor(max, tex, order, depth) {
    this.max = max; this.n = 0; this.pos = new Float32Array(max * 12); this.uv = new Float32Array(max * 8); this.col = new Float32Array(max * 16);
    const idx = new Uint16Array(max * 6); for (let i = 0; i < max; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    const ix = new THREE.BufferAttribute(idx, 1); // 3 bộ đệm xoay vòng: không ghi đè lên bộ nhớ mà chip đồ hoạ còn đang đọc, tránh khựng hình
    this.ring = [0, 1, 2].map(() => { const g = new THREE.BufferGeometry(), A = (k, a, s) => { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; }; const a = [A('position', this.pos, 3), A('uvq', this.uv, 2), A('col', this.col, 4)]; g.setIndex(ix); return { g, a }; }); this.f = 0;
    const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex } }, transparent: order > 0, depthTest: depth, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec2 uvq; attribute vec4 col; varying vec2 u; varying vec4 c; void main(){ u=uvq; c=col; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform sampler2D map; varying vec2 u; varying vec4 c; void main(){ vec4 t=texture2D(map,u); float a=abs(c.a); gl_FragColor=vec4(t.rgb*c.rgb*a, c.a<0.?t.a*a*.5:t.a*a); }' });
    this.mesh = new THREE.Mesh(this.ring[0].g, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order;
  }
  k = 1; // phóng to thanh máu, con số khi máy quay lùi xa
  begin() { this.n = 0; }
  /** Bốn góc bất kỳ: trái dưới, phải dưới, phải trên, trái trên */
  quad(k, p, c, a) {
    if (this.n >= this.max || Math.abs(a) <= 0.004) return; const i = this.n++, C = CELL[k], e = 0.012, u0 = (C[0] + e) / GW, v0 = (C[1] + e) / GH, u1 = (C[0] + C[2] - e) / GW, v1 = (C[1] + C[2] - e) / GH;
    this.pos.set(p, i * 12); const U = this.uv, o = i * 8; U[o] = u0; U[o + 1] = v1; U[o + 2] = u1; U[o + 3] = v1; U[o + 4] = u1; U[o + 5] = v0; U[o + 6] = u0; U[o + 7] = v0;
    for (let q = 0; q < 4; q++) { const b = i * 16 + q * 4; this.col[b] = c[0]; this.col[b + 1] = c[1]; this.col[b + 2] = c[2]; this.col[b + 3] = a; }
  }
  /** Ô ảnh luôn quay mặt về máy quay; ox, oy: lệch theo chiều ngang, dọc màn hình */
  add(k, x, y, z, w, h, c, a = 1, r = 0, ox = 0, oy = 0) {
    w *= this.k; h *= this.k; ox *= this.k; oy *= this.k; const cs = Math.cos(r) / 2, sn = Math.sin(r) / 2, R = V.r, Q = V.u, p = tmp; let j = 0;
    for (const [sx, sy] of CORNER) { const lx = ox + sx * w * cs - sy * h * sn, ly = oy + sx * w * sn + sy * h * cs; p[j++] = x + R[0] * lx + Q[0] * ly; p[j++] = y + Q[1] * ly; p[j++] = z + R[2] * lx + Q[2] * ly; }
    this.quad(k, p, c, a);
  }
  /** Ô ảnh nằm trên mặt đất; rot: hướng trên sân */
  flat(k, x, z, w, d, c, a = 1, rot = 0, y = 0.05, tilt = 0) {
    const cs = Math.cos(rot) / 2, sn = Math.sin(rot) / 2, p = tmp; let j = 0;
    for (const [sx, sy] of CORNER) { p[j++] = x + sx * w * cs + sy * d * sn; p[j++] = y + sy * tilt; p[j++] = z + sx * w * sn - sy * d * cs; }
    this.quad(k, p, c, a);
  }
  /** Vệt kéo từ (điểm đuôi) tới (điểm đầu), bản rộng luôn quay về máy quay */
  beam(k, x0, y0, z0, x1, y1, z1, w, c, a) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, F = V.f; let nx = dy * F[2] - dz * F[1], ny = dz * F[0] - dx * F[2], nz = dx * F[1] - dy * F[0]; const l = Math.hypot(nx, ny, nz) || 1, s = w / 2 / l; nx *= s; ny *= s; nz *= s;
    this.quad(k, [x0 - nx, y0 - ny, z0 - nz, x1 - nx, y1 - ny, z1 - nz, x1 + nx, y1 + ny, z1 + nz, x0 + nx, y0 + ny, z0 + nz], c, a);
  }
  num(v, x, y, z, s, c, a, ox = 0, oy = 0) { const t = String(v), w = s * 0.56; for (let i = 0; i < t.length; i++) this.add('d' + t[i], x, y, z, s, s, c, a, 0, ox + (i - (t.length - 1) / 2) * w, oy); }
  end() { const { g, a } = this.ring[(this.f = (this.f + 1) % 3)]; this.mesh.geometry = g; g.setDrawRange(0, this.n * 6); const m = [12, 8, 16]; a.forEach((b, i) => { b.clearUpdateRanges?.(); b.addUpdateRange?.(0, this.n * m[i]); b.needsUpdate = true; }); }
}
const CORNER = [[-1, -1], [1, -1], [1, 1], [-1, 1]], tmp = new Float32Array(12);

// ---------- Sân khấu (dùng lại qua các ván) ----------
let S = null, making = null;
/** Máy quay phòng chờ, trùng với scripts/moba3d/lobby.py */
const SCALE = { mel: 1.12, ran: 1.12, nam: 1.2, cua: 1.15 };
const LOB = { pos: [0, 3.1, 13.5], at: [0, 1.5, 0], fov: 26, asp: 3 };
export const stage = () => (S ? Promise.resolve(S) : (making ||= make().catch((e) => { making = null; throw e; })));
async function make() {
  await loadBin();
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false, stencil: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor('#2f6f55'); renderer.domElement.className = 'mb-cv';
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 2, 4, 90), L = new THREE.TextureLoader();
    const flat = staticMat(false), wind = staticMat(true), sh = shadeMat(), mat = unitMat(0), hot = unitMat(0.36), dim = unitMat(0.12, 0.62);
  const solo = (k, x, z, s = 1, shadow = false, to = scene) => { const g = new THREE.Group(), m = new THREE.Mesh(sgeo(k), flat); g.add(m); if (shadow) { const q = new THREE.Mesh(m.geometry, sh); q.renderOrder = -4; q.frustumCulled = false; g.add(q); } g.position.set(x, 0, z); g.scale.setScalar(s); to.add(g); return g; };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  /** Dựng một sân: nền, cây đá, công trình. Sân chữ Y chỉ tải khi có người chơi 1v1v1 */
  const mkArena = (map, layout, ground) => {
    const G = new THREE.Group(); let wait = 0, done = () => {}; const ready = new Promise((r) => { done = r; }); scene.add(G);
    for (const [n, w, d, x, z, o] of ground) { wait++; const end = () => { if (!--wait) done(); }, t = L.load(IMG + n, end, undefined, end); t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), groundMat(t)); m.position.set(x, 0, z); m.renderOrder = o; G.add(m); }
    // Cây đá: chia ô vuông, ô nào ngoài màn hình thì khỏi vẽ
    for (const [k, arr] of Object.entries(layout)) {
      if (!arr.length) continue; if (k === 'bridge') { solo(k, 0, 0, 1, false, G).children[0].renderOrder = -6; continue; }
      const by = new Map(), wd = map === MAP2 ? 99 : 18, wx = map === MAP2 ? 13 : 18; arr.forEach((q) => { const c = Math.floor((q[0] + 60) / wx) + 100 * Math.floor((q[1] + 99) / wd); if (!by.has(c)) by.set(c, []); by.get(c).push(q); });
      for (const L2 of by.values()) { const m = new THREE.InstancedMesh(sgeo(k), /tree|pine|tuft|bush|reed/.test(k) ? wind : flat, L2.length); L2.forEach(([x, z, s, r], i) => m.setMatrixAt(i, M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(Y, r), new THREE.Vector3(s, s, s)))); m.computeBoundingSphere(); G.add(m); }
    }
    const T = 'bry', builds = map.builds.map((b) => { const nx = b.tower < 0, m = solo((nx ? 'nexus_' : 'tower_') + T[b.team], b.x, b.z, nx ? 1.1 : 1.12, true, G), r = solo('rubble', b.x, b.z, nx ? 1.6 : 1.1, false, G); r.visible = false; return { ...b, nx, m, r }; });
    const fount = Array.from({ length: map.n }, (_, t) => { const p = map.pos(t, map.fount, 0); return Object.assign(solo('fount_' + T[t], p.x, p.z, 1.15, true, G), { px: p.x, pz: p.z }); }), fruit = map.fruits.map((f) => solo('fruit', f.x, f.z, 1.1, true, G));
    return { map, G, ready, builds, fount, fruit };
  };
  const arenas = {}, arena = (ffa) => (arenas[ffa ? 1 : 0] ||= ffa ? mkArena(mapOf(true), BIN.h.layout3, [['y_out.webp', 120, 112, -6, 0, -11], ...[0, 1, 2, 3].map((i) => [`y${i}.webp`, 31, 36, -6 + (i % 2 ? 15.5 : -15.5), i > 1 ? 18 : -18, -10])]) : mkArena(MAP2, BIN.h.layout, [['g_out.webp', 124, 60, 0, 0, -11], ...[0, 1, 2].map((i) => [`g${i}.webp`, 88 / 3, 22, (i - 1) * (88 / 3), 0, -10])]));
  const at = atlas(), low = new Batch(500, at, -5, false), fx = new Batch(1200, at, 40, true), top = new Batch(1000, at, 50, false); scene.add(low.mesh, fx.mesh, top.mesh);
  const X3 = new THREE.Vector3();
  S = { renderer, scene, cam, low, fx, top, lite: 0, rot: 0,
    /** Đổi sân; trả về lời hứa khi nền đã tải xong */
    arena(ffa) { const A = arena(ffa); for (const q of Object.values(arenas)) q.G.visible = q === A; Object.assign(this, { map: A.map, builds: A.builds, fount: A.fount, fruit: A.fruit }); return A.ready; },
    pool: {}, dpr: 0, W: 0, H: 0, vw: 24, cx: 0, cz: 0, team: 0, zoom: 1,
    size(W, H, dpr) { this.W = W; this.H = H; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); this.dpr = dpr; const z = ZOOM[this.zoom], vh = Math.min(z * 1.32, Math.max(z, (z * 1.78) / (W / H))); top.k = (z / 11.8) ** 0.7; this.vw = (vh * W) / H; this.dist = fogAt.value = vh / 2 / Math.tan((FOV * Math.PI) / 360); cam.aspect = W / H; cam.updateProjectionMatrix(); },
    side(v) { this.team = v; this.rot = this.map.rot(v); for (const b of this.builds) b.m.rotation.y = -this.rot - YAW; }, // công trình luôn quay mặt về phía người chơi
    look(x, z, y = 0.6) {
      if (this.map === MAP2) { x = Math.max(-34, Math.min(34, x)); z = Math.max(-6.6, Math.min(6.6, z)); } else { const r = Math.hypot(x, z); if (r > 28) { x *= 28 / r; z *= 28 / r; } }
      this.cx = x; this.cz = z; const f = spin(SY, -CY, this.rot), r = spin(CY, SY, this.rot), D = this.dist;
      V.r = [r.x, 0, r.z]; V.u = [f.x * SP, CP, f.z * SP]; V.f = [f.x * CP, -SP, f.z * CP];
      cam.position.set(x - V.f[0] * D, y - V.f[1] * D, z - V.f[2] * D); cam.up.set(0, 1, 0); cam.lookAt(x, y, z);
    },
    /** Điểm trên sân -> điểm ảnh trong khung trận */
    at(x, y, z) { X3.set(x, y, z).project(cam); return { x: ((X3.x + 1) / 2) * this.W, y: ((1 - X3.y) / 2) * this.H }; },
    // ---- Phòng chờ: cảnh riêng, tướng đứng trên bục, phông dựng sẵn bằng Blender ----
    lobby(on, W = this.W, H = this.H, dpr = this.dpr) {
      const L2 = this.lob ||= mkLobby(L, renderer); if (on) { L2.scene.add(low.mesh, fx.mesh, top.mesh); } else { scene.add(low.mesh, fx.mesh, top.mesh); return; }
      renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); this.W = W; this.H = H; this.dpr = dpr; top.k = 1; L2.cam.aspect = W / H; const sh = Math.round(W * (0.5 - this.mid)); L2.cam.setViewOffset(W, H, sh, 0, W, H);
    },
    mid: 0.5, // tâm bục nằm ở đâu theo chiều ngang màn hình (0 trái, 1 phải)
    lobbyLook() { V.r = [1, 0, 0]; const p = LOB.pos[1] - LOB.at[1], d = LOB.pos[2], l = Math.hypot(p, d); V.f = [0, -p / l, -d / l]; V.u = [0, d / l, -p / l]; },
    lobbyAt(x, y, z) { X3.set(x, y, z).project(this.lob.cam); return { x: ((X3.x + 1) / 2) * this.W, y: ((1 - X3.y) / 2) * this.H }; },
    lobbyDraw(t) { time.value = t; renderer.render(this.lob.scene, this.lob.cam); },
    unit(kind, team, inLobby = false) {
      const home = inLobby ? this.lob.scene : scene, L = (this.pool[kind + team] ||= []); if (L.length) { const u = L.pop(); u.home = home; u.g.visible = true; u.g.scale.setScalar(SCALE[kind] || 1.16); u.shade(!this.lite); u.flash(false); home.add(u.g); return u; } // dùng lại lính cũ, khỏi dựng mới mỗi đợt
      const sh2 = [];
      const g = new THREE.Group(), body = new THREE.Group(), p = {}; g.add(body);
      uparts(kind, team).forEach((q) => { const m = new THREE.Mesh(q.g, mat), s = new THREE.Mesh(q.g, sh); m.position.set(...q.at); m.renderOrder = 2; s.renderOrder = -4; s.frustumCulled = false; m.add(s); sh2.push(s); body.add(m); p[q.n] = m; });
      g.scale.setScalar(SCALE[kind] || 1.16); home.add(g);
      const u = { g, body, p, kind, team, home, remove() { if (!u.home) return; u.home.remove(g); u.home = null; L.push(u); }, shade: (on) => { const w = on || (kind !== 'mel' && kind !== 'ran'); if (sh2[0].visible !== w) sh2.forEach((q) => { q.visible = w; }); }, flash: (on, ghost) => { const w = on ? hot : ghost ? dim : mat; if (u.p.body.material !== w) for (const m of Object.values(p)) m.material = w; } }; u.shade(!this.lite); return u;
    },
    /** Vật dựng tạm trên sân (tường băng, ổ trứng): L = [[x, z, cỡ, cao, xoay], ...] vẽ mỗi khung, thiếu thì dựng thêm, thừa thì ẩn */
    prop(k, L, lob) { const P = ((this.props ||= {})[k + (lob ? '~' : '')] ||= []); while (P.length < L.length) { const g = solo(k, 0, 0, 1, true); if (lob) this.lob.scene.add(g); P.push(g); } P.forEach((g, i) => { const q = L[i]; g.visible = !!q; if (q) { g.position.set(q[0], 0, q[1]); g.scale.set(q[2], q[2] * q[3], q[2]); g.rotation.y = q[4]; } }); },
    draw(t) { time.value = t; renderer.render(scene, cam); },
  };
  S.arena(false); renderer.compile(scene, cam); // dịch sẵn mọi chất liệu, khỏi khựng ở cú đánh đầu tiên
  return S;
}
function mkLobby(L, renderer) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(LOB.fov, 2, 2, 80); cam.position.set(...LOB.pos); cam.lookAt(...LOB.at); scene.add(cam);
  const D = 60, h = 2 * D * Math.tan((LOB.fov * Math.PI) / 360), t = L.load(IMG + 'lobby.webp'); const m = new THREE.Mesh(new THREE.PlaneGeometry(h * LOB.asp, h), new THREE.ShaderMaterial({ uniforms: { map: { value: t } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D map; varying vec2 u; void main(){ gl_FragColor=vec4(texture2D(map,u).rgb,1.); }' }));
  t.anisotropy = 4; m.position.z = -D; m.renderOrder = -30; m.frustumCulled = false; cam.add(m); return { scene, cam };
}
