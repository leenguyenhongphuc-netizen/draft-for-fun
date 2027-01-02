// Phần vẽ 3D của Biệt Đội Pum: phố Ngã Tư và Nông Trại (ô gạch lặp × ánh sáng nướng sẵn), nhân vật cầm súng, súng trên tay, và lớp hiệu ứng.
// Dựng từ scripts/fps3d (level.py, units.py, tiles.py, signs.cjs).
import * as THREE from 'three';
import { floorAt, ray } from '../game/fps-map.js';
import { SIDE, isMelee, isNade } from '../game/fps.js';
import { MAPS } from '../game/fps-san.js';

const IMG = './img/fps/', V = '?v=10', ver = (f) => (/^level|lm_(mo|bien|me)\./.test(f) ? '?v=14' : /_(gau|hoc|vien|trai|cang)\./.test(f) ? '?v=12' : /_(dai|nga|pho|ga|mua|st)\./.test(f) ? '?v=9' : V);
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const COL = [['#3f8cff', '#2a5fd0'], ['#ff5a6e', '#cf3148'], ['#c23ad6', '#7d1f9c']]; // xanh, đỏ, tím của zombie
const SC = 0.74; // nhân vật dựng cao ~2,35 → 1,75 mét
const sunAt = (p, q) => { const a = (p * Math.PI) / 180, b = (q * Math.PI) / 180, v = [Math.sin(a) * Math.sin(b), Math.cos(a), Math.sin(a) * Math.cos(b)], l = Math.hypot(...v); return v.map((x) => x / l); };
/** Trời của từng sân: hướng nắng, màu sương xa, màu trời thấp và cao, màu quầng nắng */
const SKY = { mua: { sun: sunAt(42, 32), fog: [0.76, 0.88, 1], lo: [0.86, 0.95, 1], hi: [0.32, 0.62, 0.97], glow: [1, 0.88, 0.6], cl: [1, 1, 0.98] }, nga: { sun: sunAt(44, 38), fog: [0.7, 0.86, 0.98], lo: [0.8, 0.93, 1], hi: [0.33, 0.64, 0.97], glow: [1, 0.86, 0.55], cl: [1, 0.99, 0.96] }, trai: { sun: sunAt(56, -52), fog: [1, 0.8, 0.7], lo: [1, 0.8, 0.62], hi: [0.5, 0.52, 0.88], glow: [1, 0.72, 0.4], cl: [1, 0.86, 0.8] },
  dai: { sun: sunAt(50, -30), fog: [0.8, 0.89, 1], lo: [0.86, 0.94, 1], hi: [0.36, 0.6, 0.95], glow: [1, 0.92, 0.75], cl: [1, 1, 1] }, hoc: { sun: sunAt(42, 150), fog: [0.78, 0.9, 0.96], lo: [1, 0.94, 0.8], hi: [0.36, 0.7, 0.96], glow: [1, 0.88, 0.55], cl: [1, 0.97, 0.92] },
  cang: { sun: sunAt(44, 38), fog: [0.72, 0.89, 0.98], lo: [0.84, 0.96, 1], hi: [0.2, 0.58, 0.95], glow: [1, 0.9, 0.62], cl: [1, 1, 0.98] },
  vien: { sun: sunAt(48, -35), fog: [0.36, 0.32, 0.68], lo: [0.55, 0.36, 0.72], hi: [0.13, 0.13, 0.42], glow: [0.95, 0.95, 0.8], cl: [0.42, 0.34, 0.66], star: 1 },
  keo: { sun: sunAt(44, -40), fog: [1, 0.86, 0.92], lo: [1, 0.9, 0.93], hi: [0.45, 0.66, 0.98], glow: [1, 0.9, 0.7], cl: [1, 0.96, 0.98] }, ruong: { sun: sunAt(54, 52), fog: [0.98, 0.92, 0.74], lo: [1, 0.93, 0.72], hi: [0.36, 0.68, 0.93], glow: [1, 0.84, 0.46], cl: [1, 0.97, 0.88] }, bay: { sun: sunAt(48, -130), fog: [0.8, 0.88, 1], lo: [0.9, 0.93, 1], hi: [0.28, 0.55, 0.96], glow: [1, 0.9, 0.66], cl: [1, 1, 1] },
  pho: { sun: sunAt(58, -48), fog: [1, 0.85, 0.76], lo: [1, 0.86, 0.7], hi: [0.46, 0.6, 0.94], glow: [1, 0.78, 0.42], cl: [1, 0.92, 0.88] }, ga: { sun: sunAt(46, 35), fog: [0.78, 0.89, 0.99], lo: [0.87, 0.95, 1], hi: [0.3, 0.62, 0.95], glow: [1, 0.88, 0.6], cl: [1, 1, 0.98] }, mo: { sun: sunAt(50, 62), fog: [1, 0.82, 0.74], lo: [1, 0.86, 0.72], hi: [0.4, 0.5, 0.93], glow: [1, 0.8, 0.45], cl: [1, 0.9, 0.9] }, bien: { sun: sunAt(42, 24), fog: [0.74, 0.9, 1], lo: [0.84, 0.96, 1], hi: [0.16, 0.5, 0.95], glow: [1, 0.93, 0.7], cl: [1, 1, 1] }, me: { sun: sunAt(33, -38), fog: [0.9, 0.9, 1], lo: [1, 0.93, 0.95], hi: [0.3, 0.58, 0.97], glow: [1, 0.9, 0.7], cl: [1, 0.98, 1] }, deo: { sun: sunAt(52, -36), fog: [0.84, 0.9, 1], lo: [1, 0.92, 0.94], hi: [0.32, 0.55, 0.96], glow: [1, 0.86, 0.66], cl: [1, 0.98, 1] },
  gau: { sun: sunAt(45, 120), fog: [0.86, 0.85, 1], lo: [1, 0.88, 0.94], hi: [0.48, 0.66, 0.98], glow: [1, 0.9, 0.7], cl: [1, 0.98, 1] } };
const SUN = [...SKY.nga.sun], sunU = { value: new THREE.Vector3(...SUN) }, fogU = { value: new THREE.Vector3(...SKY.nga.fog) };
const FOG = 'varying float vF; uniform vec3 FC; vec3 fogy(vec3 c){ return mix(c, FC, clamp((vF-24.)/110.,0.,.5)); }';
const TONE = 'vec3 tone(vec3 c){ float p=max(c.r,max(c.g,c.b)); return p>.72? c*(1.-.0784/(p-.44))/p : c; }';
// Mặt lớn: ô gạch × màu × ánh sáng nướng (tính trong không gian tuyến tính cho nắng ra nắng)
const tileMat = (map, lm, k) => new THREE.ShaderMaterial({ uniforms: { FC: fogU, map: { value: map }, lm: { value: lm }, k: { value: k } }, vertexShader: `attribute vec2 l; attribute vec3 vc; varying vec2 u; varying vec2 w; varying vec3 c; uniform float k; ${FOG} void main(){ u=uv*k; w=l; c=vc; vec4 v=modelViewMatrix*vec4(position,1.); vF=-v.z; gl_Position=projectionMatrix*v; }`,
  fragmentShader: `uniform sampler2D map; uniform sampler2D lm; varying vec2 u; varying vec2 w; varying vec3 c; ${FOG} ${TONE} void main(){ vec3 a=texture2D(map,u).rgb*c, L=texture2D(lm,w).rgb; gl_FragColor=vec4(fogy(sqrt(tone(a*a*L*L*4.))),1.); }` });
const propMat = () => new THREE.ShaderMaterial({ uniforms: { FC: fogU }, side: THREE.DoubleSide, vertexShader: `attribute vec3 vc; varying vec3 c; ${FOG} void main(){ c=vc; vec4 v=modelViewMatrix*vec4(position,1.); vF=-v.z; gl_Position=projectionMatrix*v; }`, fragmentShader: `varying vec3 c; ${FOG} void main(){ gl_FragColor=vec4(fogy(c),1.); }` });
/** Nhân vật và súng: nắng một phía, trời hắt, bóng khuất, viền màu đội; lit: đang đứng ngoài nắng (1) hay trong bóng (0) */
const unitMat = (gun) => new THREE.ShaderMaterial({ uniforms: { lit: { value: 1 }, hot: { value: 0 }, rim: { value: new THREE.Vector3(1, 0.95, 0.85) }, rk: { value: 0.35 }, zo: { value: 0 }, fd: { value: 1 }, sun: gun ? { value: new THREE.Vector3(...SUN) } : sunU },
  vertexShader: 'attribute vec3 vc; attribute float ao; varying vec3 c; varying vec3 n; varying vec3 e; varying float o; void main(){ c=vc; o=ao; n=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); e=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec3 c; varying vec3 n; varying vec3 e; varying float o; uniform float lit; uniform float hot; uniform vec3 rim; uniform float rk; uniform float zo; uniform float fd; uniform vec3 sun;
  void main(){ if(fd<1.){ vec2 b=mod(floor(gl_FragCoord.xy),4.); float r=mod(b.x*5.+b.y*9.+mod(b.x*b.y,2.)*6.,16.)/16.; if(r>=fd) discard; } vec3 N=normalize(n), E=normalize(e); float d=dot(N,sun); vec3 k=c; if(zo>0.){ float g=dot(c,vec3(.35,.45,.2)), v=smoothstep(.16,.3,min(c.r,c.b)-c.g); vec3 z=g>.1? vec3(.56,.93,.40)*(.2+g*.84) : vec3(.26,.08,.36); k=mix(c, mix(z,c*vec3(.86,1.,.95),v), zo); } vec3 a=k*k; float s=smoothstep(-.12,.75,d)*lit;
  vec3 L=mix(vec3(.30,.27,.42),vec3(.62,.70,.95),N.y*.5+.5)*mix(.78,1.,lit)*o + vec3(1.35,1.16,.86)*s*mix(.6,1.,o) + vec3(.16,.12,.08)*(1.-o)*.5;
  float f=pow(1.-max(dot(N,E),0.),3.), h=pow(max(dot(N,normalize(sun+E)),0.),${gun ? '46.' : '22.'})*${gun ? '.55' : '.12'}*(.25+.75*lit)*o; vec3 q=a*L+rim*f*rk+h;
  float p=max(q.r,max(q.g,q.b)); if(p>.72) q*=(1.-.0784/(p-.44))/p; gl_FragColor=vec4(mix(sqrt(q),vec3(1.,.95,.9),hot),1.); }` });
const skyMat = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: 0 }, sun: sunU, lo: { value: new THREE.Vector3(...SKY.nga.lo) }, hi: { value: new THREE.Vector3(...SKY.nga.hi) }, glow: { value: new THREE.Vector3(...SKY.nga.glow) }, cl: { value: new THREE.Vector3(...SKY.nga.cl) }, star: { value: 0 } }, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=vec4(q.xy,q.w*.999999,q.w); }',
  fragmentShader: `varying vec3 d; uniform float t; uniform vec3 sun; uniform vec3 lo; uniform vec3 hi; uniform vec3 glow; uniform vec3 cl; uniform float star; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(lo,hi,pow(y,.55)); float s=max(dot(v,sun),0.); c+=glow*(pow(s,260.)*1.2+pow(s,14.)*.16);
  if(v.y>.02){ vec2 p=v.xz/(v.y+.16)*1.25+t*.006; float n=ns(p)*.55+ns(p*2.1+7.)*.28+ns(p*4.3)*.17, m=smoothstep(.52,.66,n)*smoothstep(.02,.16,v.y), g=smoothstep(.52,.86,ns(p+vec2(.12,.1))*.6+n*.45); c=mix(c,mix(cl,cl*vec3(.80,.88,1.),g),m*mix(.94,.5,star)); }
  if(star>0.&&v.y>.05){ vec2 q=v.xz/(v.y+.35)*26., i=floor(q), f=fract(q)-.5; float r=h(i); c+=step(.9,r)*smoothstep(.16,.0,length(f-(vec2(h(i+3.),h(i+7.))-.5)*.6))*(.6+.4*sin(t*2.+r*90.))*smoothstep(.05,.3,v.y); c+=vec3(1.,.97,.82)*smoothstep(.9972,.9978,s); } gl_FragColor=vec4(c,1.); }` });

// ---------- Tải ----------
async function bin(f) {
  const r = await fetch(IMG + f + ver(f)); if (!r.ok) throw new Error(f); let b = await r.arrayBuffer(); if (new Uint8Array(b, 0, 1)[0] === 31) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(b).getUint32(0, true); return { h: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, o: 4 + n };
}
const u8n = (a, n) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, 4), n, 0, true);
/** Màu 3 kênh đệm thành 4 cho máy vẽ đọc nhanh */
const pad3 = (s, n) => { const c = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { c[i * 4] = s[i * 3]; c[i * 4 + 1] = s[i * 3 + 1]; c[i * 4 + 2] = s[i * 3 + 2]; c[i * 4 + 3] = 255; } return c; };
const pos = (B, e) => { const P = new Int16Array(B.b, B.o + e.p, e.n * 3), f = new Float32Array(e.n * 3), k = e.s / 32767; for (let i = 0; i < f.length; i++) f[i] = P[i] * k; return new THREE.BufferAttribute(f, 3); };
/** Hình của một phần nhân vật hoặc súng; fur, team, dark: màu thay vào chỗ đánh dấu */
function partGeo(B, e, fur, team, dark) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', pos(B, e)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(B.b, B.o + e.i, e.t), 1));
  const q = new Uint8Array(B.b, B.o + e.q, e.n * 8), N = new Int8Array(B.b, B.o + e.nr, e.n * 3), c = new Uint8Array(e.n * 4), ao = new Uint8Array(e.n * 4), nn = new Int8Array(e.n * 4), F = [null, fur, team, dark].map((h) => h && rgb(h).map((v) => v * 255));
  for (let i = 0; i < e.n; i++) { const o = i * 8, w = F[q[o + 3]]; c.set(w || [q[o], q[o + 1], q[o + 2]], i * 4); ao[i * 4] = q[o + 4]; nn.set([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], i * 4); }
  g.setAttribute('vc', u8n(c, 3)); g.setAttribute('ao', u8n(ao, 1)); g.setAttribute('normal', u8n(nn, 3)); return g;
}

// ---------- Lớp hiệu ứng: ô ảnh nhỏ gộp chung một lần vẽ ----------
const CELL = ['soft', 'flash', 'star', 'puff', 'streak', 'ring', 'hole', 'spark', 'heart', 'seed', 'blob', 'white', 'smoke', 'leaf', 'cross', 'dot'];
function atlas() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S * 4; const g = c.getContext('2d'), rad = (r0, r1, ...st) => { const q = g.createRadialGradient(0, 0, r0, 0, 0, r1); st.forEach(([p, a]) => q.addColorStop(p, `rgba(255,255,255,${a})`)); return q; };
  const at = (k, fn) => { const i = CELL.indexOf(k); g.save(); g.beginPath(); g.rect((i % 4) * S, (i >> 2) * S, S, S); g.clip(); g.translate(((i % 4) + 0.5) * S, ((i >> 2) + 0.5) * S); g.scale(S / 100, S / 100); g.fillStyle = g.strokeStyle = '#fff'; fn(); g.restore(); };
  const starP = (n, a, b) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, t = (i * Math.PI) / n - Math.PI / 2; g.lineTo(Math.cos(t) * r, Math.sin(t) * r); } g.closePath(); };
  at('soft', () => { g.fillStyle = rad(0, 47, [0, 1], [0.45, 0.6], [1, 0]); g.fillRect(-50, -50, 100, 100); });
  at('blob', () => { g.fillStyle = rad(0, 46, [0, 0.8], [0.5, 0.55], [1, 0]); g.fillRect(-50, -50, 100, 100); });
  at('flash', () => { g.fillStyle = rad(0, 48, [0, 1], [0.24, 0.85], [0.5, 0.25], [1, 0]); g.fillRect(-50, -50, 100, 100); g.fillStyle = rad(0, 48, [0, 1], [0.6, 0.9], [1, 0]); for (let i = 0; i < 9; i++) { g.save(); g.rotate(i * 0.698 + (i % 3) * 0.13); g.beginPath(); g.moveTo(0, -5); g.lineTo(i % 2 ? 47 : 33, 0); g.lineTo(0, 5); g.fill(); g.restore(); } });
  at('star', () => { starP(5, 40, 20); g.lineJoin = 'round'; g.lineWidth = 9; g.stroke(); g.fill(); }); at('spark', () => { starP(4, 46, 9); g.fill(); });
  at('puff', () => { for (const [x, y, r] of [[0, 4, 30], [-18, 8, 20], [19, 7, 21], [-6, -16, 20], [12, -12, 18]]) { const q = g.createRadialGradient(x, y, r * 0.2, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.75, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-50, -50, 100, 100); } });
  at('smoke', () => { for (const [x, y, r] of [[0, 0, 34], [-14, 8, 26], [15, 6, 25], [-6, -14, 24], [12, -12, 22]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-50, -50, 100, 100); } });
  at('streak', () => { for (let x = -48; x < 48; x++) { const k = (x + 48) / 96, h = 5 + 38 * k ** 0.8, q = g.createLinearGradient(0, -h, 0, h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, `rgba(255,255,255,${k ** 1.4})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x, -h, 1.15, h * 2); } });
  at('ring', () => { g.fillStyle = rad(24, 47, [0, 0], [0.6, 0.3], [0.88, 1], [1, 0]); g.fillRect(-50, -50, 100, 100); });
  at('hole', () => { g.fillStyle = 'rgba(255,255,255,.4)'; starP(9, 40, 27); g.fill(); g.fillStyle = rad(0, 22, [0, 1], [0.75, 0.95], [1, 0]); g.fillRect(-50, -50, 100, 100); });
  at('heart', () => { g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-62, -4, -34, -46, 0, -16); g.bezierCurveTo(34, -46, 62, -4, 0, 38); g.fill(); });
  at('seed', () => { g.beginPath(); g.moveTo(0, -40); g.bezierCurveTo(34, -4, 26, 38, 0, 40); g.bezierCurveTo(-26, 38, -34, -4, 0, -40); g.fill(); });
  at('leaf', () => { g.beginPath(); g.moveTo(-42, 26); g.bezierCurveTo(-34, -36, 20, -44, 42, -28); g.bezierCurveTo(34, 26, -10, 44, -42, 26); g.fill(); });
  at('white', () => g.fillRect(-60, -60, 120, 120)); at('dot', () => { g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); }); at('cross', () => { g.fillRect(-12, -38, 24, 76); g.fillRect(-38, -12, 76, 24); });
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.premultiplyAlpha = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
const tmp = new Float32Array(12);
class Sprites { // a âm = cộng sáng, dương = phủ thường
  constructor(max, tex, order) {
    this.max = max; this.n = 0; const idx = new Uint16Array(max * 6); for (let i = 0; i < max; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); const ix = new THREE.BufferAttribute(idx, 1);
    this.pos = new Float32Array(max * 12); this.uv = new Float32Array(max * 8); this.col = new Float32Array(max * 16); this.f = 0; this.R = [1, 0, 0]; this.Q = [0, 1, 0]; this.F = [0, 0, -1];
    this.ring = [0, 1, 2].map(() => { const g = new THREE.BufferGeometry(), a = [['position', this.pos, 3], ['uvq', this.uv, 2], ['col', this.col, 4]].map(([k, d, s]) => { const b = new THREE.BufferAttribute(d, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; }); g.setIndex(ix); return { g, a }; }); // xoay vòng 3 bộ đệm, tránh khựng hình
    this.mesh = new THREE.Mesh(this.ring[0].g, new THREE.ShaderMaterial({ uniforms: { map: { value: tex } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec2 uvq; attribute vec4 col; varying vec2 u; varying vec4 c; void main(){ u=uvq; c=col; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D map; varying vec2 u; varying vec4 c; void main(){ vec4 t=texture2D(map,u); float a=abs(c.a); gl_FragColor=vec4(t.rgb*c.rgb*a, c.a<0.?0.:t.a*a); }' }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = order;
  }
  quad(k, p, c, a) { if (this.n >= this.max || Math.abs(a) < 0.004) return; const i = this.n++, C = CELL.indexOf(k), e = 0.004, u0 = (C % 4) / 4 + e, v0 = (C >> 2) / 4 + e, u1 = u0 + 0.25 - e * 2, v1 = v0 + 0.25 - e * 2; this.pos.set(p, i * 12); this.uv.set([u0, v1, u1, v1, u1, v0, u0, v0], i * 8); for (let q = 0; q < 4; q++) { const b = i * 16 + q * 4; this.col[b] = c[0]; this.col[b + 1] = c[1]; this.col[b + 2] = c[2]; this.col[b + 3] = a; } }
  /** Ô ảnh quay mặt về máy quay */
  add(k, x, y, z, w, h, c, a = 1, r = 0) { const cs = Math.cos(r) / 2, sn = Math.sin(r) / 2, { R, Q } = this; let j = 0; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const lx = sx * w * cs - sy * h * sn, ly = sx * w * sn + sy * h * cs; tmp[j++] = x + R[0] * lx + Q[0] * ly; tmp[j++] = y + R[1] * lx + Q[1] * ly; tmp[j++] = z + R[2] * lx + Q[2] * ly; } this.quad(k, tmp, c, a); }
  /** Ô ảnh dán lên mặt phẳng vuông góc trục ax (0 x, 1 y, 2 z) */
  decal(k, x, y, z, ax, s, w, c, a = 1, r = 0) { const cs = (Math.cos(r) * w) / 2, sn = (Math.sin(r) * w) / 2, o = s * 0.012; let j = 0; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const u = sx * cs - sy * sn, v = sx * sn + sy * cs; tmp[j++] = x + (ax === 0 ? o : u); tmp[j++] = y + (ax === 1 ? o : v); tmp[j++] = z + (ax === 2 ? o : ax === 0 ? u : v); } this.quad(k, tmp, c, a); }
  beam(k, x0, y0, z0, x1, y1, z1, w, c, a) { const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, ex = this.eye[0] - x0, ey = this.eye[1] - y0, ez = this.eye[2] - z0; let nx = dy * ez - dz * ey, ny = dz * ex - dx * ez, nz = dx * ey - dy * ex; const l = Math.hypot(nx, ny, nz) || 1, s = w / 2 / l; nx *= s; ny *= s; nz *= s; this.quad(k, [x0 - nx, y0 - ny, z0 - nz, x1 - nx, y1 - ny, z1 - nz, x1 + nx, y1 + ny, z1 + nz, x0 + nx, y0 + ny, z0 + nz], c, a); }
  end() { const r = this.ring[(this.f = (this.f + 1) % 3)]; this.mesh.geometry = r.g; r.g.setDrawRange(0, this.n * 6); r.a.forEach((b, i) => { b.clearUpdateRanges?.(); if (this.n) b.addUpdateRange?.(0, this.n * [12, 8, 16][i]); b.needsUpdate = true; }); this.mesh.visible = this.n > 0; }
}

// ---------- Sân khấu ----------
let S = null, making = null;
/** onPart(0..1): tiến độ tải */
export const stage = (onPart) => (S ? Promise.resolve(S) : (making ||= make(onPart).catch((e) => { making = null; throw e; })));
const REP = { brick: 1 / 1.7, plaster: 1 / 4, siding: 1 / 1.7, wood: 1 / 1.6, road: 1 / 4, pave: 1 / 2.4, cobble: 1 / 2.6, grass: 1 / 3, tile: 1 / 3.4, stone: 1 / 3, signs: 1, signs2: 1, signs3: 1 };
async function make(onPart) {
  let done = 0; const names = Object.keys(REP).filter((k) => !/^signs\d/.test(k)) /* bảng hiệu của các sân mới, tải cùng sân */, total = names.length + 3, tick = (v) => { done++; onPart?.(done / total); return v; }, L = new THREE.TextureLoader(), tex = (f) => new Promise((ok, no) => L.load(IMG + f + V, (t) => ok(tick(t)), undefined, no));
  const [LV, UN, lm, ...T] = await Promise.all([bin('level.bin.gz').then(tick), bin('units.bin.gz').then(tick), tex('lm.webp'), ...names.map((k) => tex(k === 'signs' ? 'signs.webp' : `t_${k}.webp`))]);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false; renderer.domElement.className = 'fp-cv';
  const scene = new THREE.Scene(), hand = new THREE.Scene(), cam = new THREE.PerspectiveCamera(56, 2, 0.05, 160), hcam = new THREE.PerspectiveCamera(46, 2, 0.02, 6);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), skyMat()); sky.frustumCulled = false; sky.renderOrder = 1; /* vẽ sau cùng trong các khối đặc: chỗ nào bị che thì khỏi tô trời */ scene.add(sky);
  const pm = propMat(), areas = {}, build = (LV, lm, S2, S3) => {
    lm.anisotropy = 2; const G0 = new THREE.Group(); scene.add(G0);
    for (const [k, e] of Object.entries(LV.h.tiles)) { const t = k === 'signs2' ? S2 : k === 'signs3' ? S3 : T[names.indexOf(k)]; if (!k.startsWith('signs')) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); const g = new THREE.BufferGeometry(), A = (n, X, o, len, s, nr) => g.setAttribute(n, new THREE.BufferAttribute(new X(LV.b.slice(LV.o + o, LV.o + o + len * X.BYTES_PER_ELEMENT)), s, nr)); A('position', Float32Array, e.p, e.n * 3, 3); A('uv', Float32Array, e.uv, e.n * 2, 2); A('l', Uint16Array, e.l, e.n * 2, 2, true); g.setAttribute('vc', u8n(new Uint8Array(LV.b, LV.o + e.c, e.n * 4).slice(), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(LV.b, LV.o + e.i, e.t).slice(), 1)); const m = new THREE.Mesh(g, tileMat(t, lm, REP[k])); m.frustumCulled = false; m.renderOrder = -4; G0.add(m); }
    for (const e of LV.h.props) { const g = new THREE.BufferGeometry(); g.setAttribute('position', pos(LV, e)); g.setAttribute('vc', u8n(pad3(new Uint8Array(LV.b, LV.o + e.c, e.n * 3), e.n), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(LV.b, LV.o + e.i, e.t).slice(), 1)); const m = new THREE.Mesh(g, pm); m.renderOrder = -5; G0.add(m); }
    G0.off = () => { scene.remove(G0); lm.dispose(); G0.children.forEach((m) => { m.geometry.dispose(); if (m.material !== pm) m.material.dispose(); }); }; return G0;
  };
  let signs2 = null, signs3 = null; areas.nga = build(LV, lm);
  const at = atlas(), fx = new Sprites(1400, at, 5), hx = new Sprites(90, at, 5); scene.add(fx.mesh); hand.add(hx.mesh);
  const geos = {}, G = (k, n, fur, t) => (geos[[k, n, fur, t]] ||= partGeo(UN, UN.h.m[k].parts.find((e) => e.name === n), fur, COL[t || 0][0], COL[t || 0][1])), names2 = (k) => UN.h.m[k].parts.map((e) => e.name), meta = (k) => UN.h.m[k].meta;
  const gunMesh = (k, mat, fur, t) => { const g = new THREE.Group(), p = {}; for (const n of names2(k)) { p[n] = new THREE.Mesh(G(k, n, fur, t), mat); p[n].frustumCulled = false; g.add(p[n]); } g.p = p; return g; };
  const nadeM = unitMat(true), nades = {}, marks = []; const handMat = unitMat(true); handMat.uniforms.rk.value = 0.16;
  const HG = new THREE.Group(), HM = new Proxy({}, { get(o, k) { if (typeof k !== 'string') return undefined; if (!o[k]) { o[k] = gunMesh('g_' + k, handMat); o[k].visible = false; HG.add(o[k]); } return o[k]; } }); hand.add(HG);
  let XE = null; const xe = []; /* vật chạy trên sân: cabin cáp treo, tàu goòng, thuyền; hình nằm ở xe.bin.gz, sân nào cần mới tải */
  let paws = null, pawKey = ''; // súng nào cầm tới mới dựng
  const v3 = new THREE.Vector3(), FR = new THREE.Frustum(), PV = new THREE.Matrix4(), BALL = new THREE.Sphere();
  S = { renderer, scene, cam, fx, hx, HG, HM, hcam, map: 'nga',
    /** Đổi sân: sân nào chơi tới mới tải. Trả về lời hứa, xong thì sân đã hiện */
    async area(id) {
      this.want = id; if (!areas[id]) { const pic = (f) => new Promise((ok, no) => L.load(IMG + f + ver(f), ok, undefined, no)), [B, m, X] = await Promise.all([bin(`level_${id}.bin.gz`), pic(`lm_${id}.webp`), MAPS[id].mov && !XE ? bin('xe.bin.gz') : XE]); XE ||= X; if (B.h.tiles.signs2) signs2 ||= await pic('signs2.webp'); if (B.h.tiles.signs3) signs3 ||= await pic('signs3.webp'); if (this.want !== id) { m.dispose(); return; } areas[id] ||= build(B, m, signs2, signs3); } if (this.want !== id) return;
      for (const k in areas) if (k !== id && k !== 'nga') { areas[k].off(); delete areas[k]; } // điện thoại chỉ giữ Ngã Tư và sân đang chơi cho nhẹ bộ nhớ
      this.map = id; for (const k in areas) areas[k].visible = k === id; const Y = SKY[id], q = sky.material.uniforms; SUN.splice(0, 3, ...Y.sun); sunU.value.set(...Y.sun); fogU.value.set(...Y.fog); for (const k of ['lo', 'hi', 'glow', 'cl']) q[k].value.set(...Y[k]); q.star.value = Y.star || 0;
    },
    /** Chỉ hiện món đang cầm trên tay */
    hold(k) { HG.children.forEach((m) => { if (m.p) m.visible = false; }); HM[k].visible = true; return HM[k]; }, meta, W: 0, H: 0, dpr: 0, handMat, SC, pool: {},
    size(W, H, dpr) { this.W = W; this.H = H; this.dpr = dpr; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = hcam.aspect = W / H; cam.updateProjectionMatrix(); hcam.updateProjectionMatrix(); },
    fov(v) { if (Math.abs(cam.fov - v) > 0.05) { cam.fov = v; cam.updateProjectionMatrix(); } },
    paws(fur, team) { const k = fur + team; if (k === pawKey) return paws; paws && Object.values(paws).forEach((m) => HG.remove(m)); pawKey = k; paws = { L: new THREE.Mesh(G('pawL', 'body', fur, team), handMat), R: new THREE.Mesh(G('pawR', 'body', fur, team), handMat) }; HG.add(paws.L, paws.R); paws.L.frustumCulled = paws.R.frustumCulled = false; return paws; },
    fur: (h) => UN.h.fur[h], has: (k) => !!UN.h.m['g_' + k],
    view(x, y, z, yaw, pit, roll) { cam.position.set(x, y, z); cam.up.set(0, 1, 0); cam.lookAt(x + Math.cos(yaw) * Math.cos(pit), y + Math.sin(pit), z + Math.sin(yaw) * Math.cos(pit)); if (roll) cam.rotateZ(roll); cam.updateMatrixWorld(); FR.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const e = cam.matrixWorld.elements; fx.R = [e[0], e[1], e[2]]; fx.Q = [e[4], e[5], e[6]]; fx.eye = [x, y, z]; hx.eye = [0, 0, 0]; },
    /** Tủ súng: một khẩu xoay chậm bên phải màn hình; t0: lúc vừa đổi súng */
    show(k, t, t0) {
      this.hold(k); if (paws) paws.L.visible = paws.R.visible = false; const m = HM[k], c = (m.mid ||= (HG.updateWorldMatrix(true, true), new THREE.Box3()).setFromObject(m.p.body).applyMatrix4(HG.matrixWorld.clone().invert()).getCenter(new THREE.Vector3())), big = !SIDE.includes(k), SZ = { sn: 0.8, vb: 0.74, vd: 0.88, vu: 1.1, sm: 1.05, pd: 1.05, dm: 0.92, kn: 1.35, vk: 1.1, sp: 1.05, pn: 1.25, zs: 0.86, zh: 1.05, zc: 3.4, helm: 2.5, boot: 2.7, soup: 2.7, bone: 2.6 }[k] || (isNade(k) ? 3.4 : big ? 0.95 : 1.6); for (const n in m.p) { m.p[n].position.set(0, 0, 0); m.p[n].visible = !(k === 'sg' && n === 'mag'); }
      if (k === 'gt' || k === 'vg') m.p.bolt.rotation.z = t * 5; const a = Math.PI * 1.5 + 0.25 + Math.sin(t * 0.7) * 0.4, s = SZ * Math.min(1, 0.7 + (t - t0) * 2), W2 = Math.tan((23 * Math.PI) / 180) * 1.5, x = 0.44 * W2 * hcam.aspect, y = 0.3 * W2; HG.rotation.order = 'YXZ'; HG.rotation.set(0.12, a, 0); HG.scale.setScalar(s); v3.copy(c).multiplyScalar(s).applyEuler(HG.rotation); HG.position.set(x - v3.x, y - v3.y + Math.sin(t * 1.6) * 0.008, -1.5 - v3.z); handMat.uniforms.lit.value = 1; handMat.uniforms.hot.value = 0; handMat.uniforms.sun.value.set(-0.45, 0.75, 0.5);
    },
    /** Nắng chiếu trong khung súng trên tay, đổi theo hướng nhìn */
    handSun() { v3.set(...SUN).applyQuaternion(cam.quaternion.clone().invert()); handMat.uniforms.sun.value.copy(v3); },
    /** Quả cầu này có nằm trong khung hình không */
    inView(x, y, z, r) { BALL.center.set(x, y, z); BALL.radius = r; return FR.intersectsSphere(BALL); },
    at(x, y, z) { v3.set(x, y, z).project(cam); return { x: ((v3.x + 1) / 2) * this.W, y: ((1 - v3.y) / 2) * this.H, z: v3.z }; },
    /** Một nhân vật cầm súng */
    unit(hero, t, rim, ar) {
      const key = hero + t, L2 = (this.pool[key] ||= []); let u = L2.pop();
      if (!u) {
        const M = meta(hero), mat = unitMat(false), g = new THREE.Group(), top = new THREE.Group(), mk = (n, to) => { const m = new THREE.Mesh(G(hero, n, null, t), mat); m.position.set(...(M.at[n] || [0, 0, 0])); to.add(m); return m; }; g.add(top); g.scale.setScalar(SC);
        const gm = mat.clone(); gm.uniforms = { ...mat.uniforms, zo: { value: 0 } }; const PY = 0.85, up = mk('up', top), head = mk('head', top), hat = mk('hat', top), AT = {}, wear = (A = []) => { const [b, h, z] = A.map((k) => (k === 'none' ? '' : k)), on = { up: z || b, head: h }; for (const k in AT) AT[k].visible = k === on.up || k === on.head; hat.visible = !h; for (const s of ['up', 'head']) { const k = on[s]; if (!k || AT[k]) continue; const q = (AT[k] = gunMesh('g_' + k, gm, null, t)); if (s === 'up') { const [y, a, c, d] = M.bd; q.position.y = y + c * 0.08; q.scale.set(a * 2.06, c * 2.02, d * 2.06); up.add(q); } else { const [y, z2, a, c, d] = M.hd, f = hero === 'coc' ? 0.3 : 0; q.position.set(0, y + f, z2 - f * 0.6); q.scale.set((a / 0.6) * 1.02, (c / 0.55) * 1.02, (d / 0.55) * 1.02); head.add(q); } } }; /* mặc giáp [thân, đầu, zombie]; giáp đầu thay cho mũ có sẵn */ top.position.y = PY; up.position.y -= PY; head.position.y -= PY; hat.position.y -= PY; head.attach(hat); const legL = mk('legL', g), legR = mk('legR', g), guns = {};
        const gun = (k) => { if (!guns[k]) { const q = (guns[k] = gunMesh('g_' + k, gm)), big = !SIDE.includes(k) && !isMelee(k) && !isNade(k); q.scale.setScalar(big || k === 'zs' ? 1.5 : 1.75); q.position.set(M.gun[0], M.gun[1] - PY, M.gun[2] - (big ? 0.02 : 0)); if (k === 'sg') q.p.mag.visible = false; top.add(q); } for (const j in guns) guns[j].visible = j === k; return guns[k]; }; gun('ar'); // súng nào cầm tới mới dựng
        u = { g, top, up, head, legL, legR, gun, wear, mat, hero, t, key, PY, hy: head.position.y, remove() { if (!u.on) return; u.on = false; scene.remove(g); L2.push(u); } };
      }
      u.wear(ar); u.on = true; u.g.visible = true; u.mat.uniforms.hot.value = 0; u.mat.uniforms.rim.value.set(...rim); u.mat.uniforms.rk.value = 0.75; u.mat.uniforms.zo.value = 0; u.mat.uniforms.fd.value = 1; u.g.rotation.set(0, 0, 0); u.g.scale.setScalar(SC); scene.add(u.g); return u;
    },
    /** Vòng tròn và chữ sơn trên đất ở điểm đặt C4; danh sách rỗng thì cất đi */
    sites(L3) {
      L3.forEach(([x, y, z, turn = 0], i) => {
        let m = marks[i]; if (!m) {
          const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.translate(128, 128); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.stroke(); g.lineWidth = 15; g.setLineDash([42, 24.4]); g.beginPath(); g.arc(0, 0, 97, 0, 7); g.stroke(); g.font = '900 128px Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AB'[i], 0, 8);
          const t = new THREE.CanvasTexture(c); t.anisotropy = 8; m = marks[i] = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color().setRGB(1, 0.84, 0.32), transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); m.renderOrder = 1; scene.add(m);
        } m.position.set(x, y + 0.032, z); m.rotation.y = turn; m.visible = true;
      }); for (let i = L3.length; i < marks.length; i++) marks[i].visible = false;
    },
    /** Đang ở ngoài nắng hay trong bóng */
    lit(x, y, z) { return ray(x, y, z, SUN[0], SUN[1], SUN[2], 40) >= 40 ? 1 : 0; },
    movers(L) { for (let i = 0; i < Math.max(L.length, xe.length); i++) { const m = L[i], k = m && 'g_' + m.d.k; if (xe[i] && xe[i].k !== k) { scene.remove(xe[i]); xe[i] = null; } if (!m || !XE) continue; if (!xe[i]) { const e = XE.h.m[k].parts[0], q = (xe[i] = new THREE.Mesh(geos[k] ||= partGeo(XE, e, '#ffffff', COL[0][0], COL[0][1]), unitMat())); q.k = k; scene.add(q); } xe[i].position.set(m.c[0], m.c[1], m.c[2]); xe[i].rotation.y = m.d.yaw || 0; } },
    nades(L3) { const n = {}; for (const q of L3) { const k = q.k || 'nade', P = (nades[k] ||= []), i = (n[k] = (n[k] || 0) + 1) - 1; if (!P[i]) { P[i] = gunMesh('g_' + k, nadeM); P[i].scale.setScalar(1.5); scene.add(P[i]); } P[i].position.set(q.x, q.y, q.z); P[i].rotation.order = q.ry == null ? 'XYZ' : 'YXZ'; P[i].rotation.set(q.r, q.ry ?? q.r * 0.7, q.rz || 0); P[i].scale.setScalar(q.sc || 1.5); P[i].visible = true; } for (const k in nades) for (let i = n[k] || 0; i < nades[k].length; i++) nades[k][i].visible = false; },
    draw(t, showHand) { sky.material.uniforms.t.value = t; fx.end(); hx.end(); renderer.clear(); renderer.render(scene, cam); if (showHand) { renderer.clearDepth(); renderer.render(hand, hcam); } },
    floorAt,
  };
  const warm = S.unit('heo', 0, [1, 1, 1]); S.HM.ar.visible = true; S.paws(S.fur('heo'), 0); renderer.compile(scene, cam); renderer.compile(hand, hcam); warm.remove(); S.HM.ar.visible = false; return S;
}
