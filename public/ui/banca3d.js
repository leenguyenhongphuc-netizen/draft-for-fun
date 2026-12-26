// Phần vẽ 3D của Bắn Cá: biển có chiều sâu trôi nhẹ, cá 3D bơi bằng công thức trong card đồ hoạ, hiệu ứng gộp chung vài lần vẽ cho nhẹ máy.
import * as THREE from 'three';
import { FISH, GUNS, HATS, HH } from '../game/banca.js';
import { fishGeo, gunGeo, deckGeo, pigGeo, hatGeo, MOVE } from './banca-models.js';

const IMG = './img/banca/', FOV = 20, D = HH / Math.tan((FOV * Math.PI) / 360), time = { value: 0 };
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const FOG = [[0.12, 0.62, 0.86], [0.2, 0.17, 0.62], [0.1, 0.42, 0.62]];
const fog = { value: new THREE.Vector3(...FOG[0]) }, glow = { value: 0 }, ice = { value: 0 };

// ---------- Cá ----------
const SWIM = [ // mỗi kiểu bơi một đoạn mã riêng
  'float k=clamp(.42-p.x/len,0.,1.5); p.z+=k*k*len*.34*sin(p.x*3.2/len-t*sp+ph); p.y+=fl*.16*len*sin(t*sp*.7+ph);',
  'float s=sin(t*sp+ph); float up=smoothstep(-.3,.3,p.y); p.xz*=1.+.13*s*up; p.y*=1.-.09*s*up; float dn=max(-p.y,0.); p.x+=sin(p.y*1.7+t*sp+ph+p.z)*dn*.16; p.z+=cos(p.y*1.5+t*sp*.8+ph)*dn*.12;',
  'p.y+=fl*len*.34*sin(t*sp+ph); p.z*=1.-abs(fl)*.12*(1.-cos(t*sp+ph));',
  'float k=clamp(.36-p.x/len,0.,1.5); p.y+=k*k*len*.24*sin(p.x*2.4/len-t*sp+ph); p.y+=fl*.12*len*sin(t*sp*.6+ph);',
  'p.y+=sin(t*sp+ph)*.05+fl*.4*sin(t*sp*1.6+ph+p.x*2.); p.z+=fl*.4*cos(t*sp*1.3+ph+p.x);',
  'float k=clamp(1.-(p.x-3.)/3.,.25,1.); p.y+=k*.72*sin(p.x*.78-t*sp+ph); p.z+=k*.5*cos(p.x*.7-t*sp*.8+ph); p.y+=fl*.3*sin(t*sp*1.5);',
];
const LIGHT = `vec3 lit(vec3 c, vec3 N, vec3 e, float em){ c=pow(c,vec3(1.16)); float g=dot(c,vec3(.3,.55,.15)); c=max(mix(vec3(g),c,1.12),0.); vec3 K=normalize(vec3(.3,.78,.55)); float d=dot(N,K)*.5+.5; vec3 L=mix(vec3(.56,.56,.88),vec3(1.2,1.14,1.02),smoothstep(.12,.82,d)); float r=pow(1.-max(dot(N,e),0.),3.); float s=pow(max(dot(N,normalize(K+e)),0.),48.); vec3 o=c*mix(L,vec3(1.35),em)+mix(vec3(.8,.95,1.),fogc*1.4,.5)*r*smoothstep(-.2,.7,N.y)*(.3+.3*glow)+vec3(s*.26); return pow(max(o,0.),vec3(.82)); }`;
const fishMat = (k) => { const [m, sp] = MOVE[k]; return new THREE.ShaderMaterial({ uniforms: { t: time, fogc: fog, glow, ice }, defines: { len: (FISH[k].a * 2).toFixed(2), sp: sp.toFixed(2) },
  vertexShader: `attribute vec4 vc; attribute float fl; attribute vec4 aI; uniform float t; varying vec4 c; varying vec3 n, e, w; varying vec3 q;
  void main(){ vec3 p=position; float ph=aI.x; float T=t; ${SWIM[m].replaceAll('t*', 'aI.w*')} c=vc; mat4 M=instanceMatrix; vec4 W=M*vec4(p,1.); w=W.xyz; n=normalize(mat3(M)*normal); e=normalize(cameraPosition-W.xyz); q=vec3(aI.y,aI.z,0.);
  vec4 g=projectionMatrix*viewMatrix*W; float lz=clamp((W.z-M[3].z)/14.,-.5,.5); g.z=(fract(aI.z*.5)*1.8-.9-lz*.024)*g.w; gl_Position=g; }`,
  fragmentShader: `uniform vec3 fogc; uniform float glow, ice, t; varying vec4 c; varying vec3 n, e, w; varying vec3 q; ${LIGHT}
  void main(){ vec3 N=normalize(n); float em=c.a; vec3 o=lit(c.rgb,N,normalize(e),em); float ca=sin(w.x*1.9+t*1.1+sin(w.y*2.3-t*.8)*1.4)*sin(w.y*2.1-t*.9+sin(w.x*1.7+t)*1.3); o+=max(ca,0.)*max(ca,0.)*.2*max(N.y,0.)*(1.-glow*.5);
  if(ice>.0){ float g=dot(o,vec3(.35,.5,.15)); g=min(g,1.); o=mix(min(o,1.),vec3(.42,.74,1.)*(g*.75+.2),ice*.72)+vec3(.7,.9,1.)*ice*pow(1.-abs(dot(N,normalize(e))),2.5)*.45; }
  o=mix(o,vec3(1.,.42,.36)*1.25,q.x*.62); o=mix(o,fogc,floor(q.y)*.0+step(2.,q.y)*.84); gl_FragColor=vec4(o,1.); }` }); };
class School { // mọi con cùng loài vẽ chung một lần
  constructor(k, n) { this.k = k; const g = fishGeo(k).clone(); this.I = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.I.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aI', this.I); this.m = new THREE.InstancedMesh(g, fishMat(k), n); this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.frustumCulled = false; this.m.renderOrder = 10; this.max = n; this.n = 0; }
  put(M, ph, hot, layer, clock) { if (this.n >= this.max) return; this.m.setMatrixAt(this.n, M); this.I.array.set([ph, hot, layer, clock], this.n * 4); this.n++; }
  end() { this.m.count = this.n; this.m.visible = this.n > 0; if (this.n) { this.m.instanceMatrix.needsUpdate = true; this.I.needsUpdate = true; } this.n = 0; }
}
// ---------- Súng và thuyền trưởng ----------
const gearMat = () => new THREE.ShaderMaterial({ uniforms: { fogc: fog, glow, hot: { value: 0 } }, vertexShader: 'attribute vec4 vc; varying vec4 c; varying vec3 n,e; void main(){ c=vc; vec4 W=modelMatrix*vec4(position,1.); n=normalize(mat3(modelMatrix)*normal); e=normalize(cameraPosition-W.xyz); gl_Position=projectionMatrix*viewMatrix*W; }', fragmentShader: `uniform vec3 fogc; uniform float glow, hot; varying vec4 c; varying vec3 n,e; ${LIGHT} void main(){ vec3 o=lit(c.rgb,normalize(n),normalize(e),c.a); gl_FragColor=vec4(mix(o,vec3(1.,.95,.7),hot),1.); }` });

// ---------- Lớp hiệu ứng: mỗi mảnh là một ô ảnh, gửi cho card đồ hoạ một lượt ----------
const CELLS = ['soft', 'disc', 'star', 'spark', 'bub', 'petal', 'heart', 'ring', 'net', 'coin', 'streak', 'flash', 'flame', 'lixi', 'snow', 'white', 'bolt', 'scale', 'aim', 'ray'], GN = 5, id = Object.fromEntries(CELLS.map((k, i) => [k, i]));
function atlas() {
  const S = 128, c = document.createElement('canvas'); c.width = GN * S; c.height = 4 * S; const g = c.getContext('2d'), P = Math.PI;
  const at = (k, fn) => { const i = id[k]; g.save(); g.beginPath(); g.rect((i % GN) * S, ((i / GN) | 0) * S, S, S); g.clip(); g.translate(((i % GN) + 0.5) * S, (((i / GN) | 0) + 0.5) * S); g.scale(S / 100, S / 100); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; fn(); g.restore(); };
  const rad = (r0, r1, ...st) => { const q = g.createRadialGradient(0, 0, r0, 0, 0, r1); st.forEach(([p, a]) => q.addColorStop(p, `rgba(255,255,255,${a})`)); return q; }, circ = (r) => { g.beginPath(); g.arc(0, 0, r, 0, 7); };
  const star = (n, a, b) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, t = (i * P) / n - P / 2; g.lineTo(Math.cos(t) * r, Math.sin(t) * r); } g.closePath(); };
  at('soft', () => { g.fillStyle = rad(0, 47, [0, 1], [0.4, 0.55], [1, 0]); g.fillRect(-50, -50, 100, 100); }); at('disc', () => { circ(44); g.fill(); }); at('star', () => { star(5, 38, 19); g.lineWidth = 10; g.stroke(); g.fill(); }); at('spark', () => { star(4, 46, 8); g.fill(); });
  at('bub', () => { g.fillStyle = rad(18, 44, [0, 0.05], [0.7, 0.2], [1, 0.8]); circ(44); g.fill(); g.beginPath(); g.ellipse(-17, -20, 11, 6, -0.7, 0, 7); g.fill(); g.beginPath(); g.arc(18, 20, 4, 0, 7); g.fill(); });
  at('petal', () => { g.beginPath(); g.moveTo(0, 42); g.bezierCurveTo(-46, 12, -32, -38, -9, -40); g.lineTo(0, -28); g.lineTo(9, -40); g.bezierCurveTo(32, -38, 46, 12, 0, 42); g.fill(); }); at('heart', () => { g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-62, -4, -34, -46, 0, -16); g.bezierCurveTo(34, -46, 62, -4, 0, 38); g.fill(); });
  at('ring', () => { g.fillStyle = rad(28, 46, [0, 0], [0.75, 0.5], [0.9, 1], [1, 0]); circ(47); g.fill(); });
  at('net', () => { g.lineWidth = 2.6; circ(45); g.stroke(); g.lineWidth = 1.7; for (const r of [15, 30]) { g.beginPath(); for (let i = 0; i <= 12; i++) { const a = (i / 12) * 2 * P, m = a - P / 12; if (i) g.quadraticCurveTo(Math.cos(m) * r * 0.82, Math.sin(m) * r * 0.82, Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(r, 0); } g.stroke(); } for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * P; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 45, Math.sin(a) * 45); g.stroke(); g.beginPath(); g.arc(Math.cos(a) * 45, Math.sin(a) * 45, 3.6, 0, 7); g.fill(); } g.fillStyle = rad(0, 45, [0, 0.42], [1, 0.06]); circ(45); g.fill(); });
  at('coin', () => { circ(43); g.fill(); g.fillStyle = 'rgb(196,150,110)'; circ(35); g.fill(); g.fillStyle = '#fff'; circ(31); g.fill(); g.fillStyle = 'rgb(200,140,90)'; g.beginPath(); g.ellipse(0, 5, 14, 11, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 12, -13, 5, 0, 7); g.fill(); } g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 5, 5, 2.6, 4, 0, 0, 7); g.fill(); } });
  at('streak', () => { for (let x = -48; x < 48; x++) { const k = (x + 48) / 96, h = 3 + 40 * k ** 0.8, q = g.createLinearGradient(0, -h, 0, h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, `rgba(255,255,255,${k ** 1.5})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x, -h, 1.15, h * 2); } });
  at('flash', () => { g.fillStyle = rad(0, 48, [0, 1], [0.22, 0.75], [0.5, 0.2], [1, 0]); g.fillRect(-50, -50, 100, 100); g.fillStyle = rad(0, 48, [0, 1], [0.6, 0.9], [1, 0]); for (let i = 0; i < 10; i++) { g.save(); g.rotate(i * 0.628 + (i % 3) * 0.13); g.beginPath(); g.moveTo(0, -3.6); g.lineTo(i % 2 ? 47 : 33, 0); g.lineTo(0, 3.6); g.fill(); g.restore(); } });
  at('flame', () => { const q = g.createRadialGradient(0, 18, 2, 0, 6, 46); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.6, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(8, -18, 36, -6, 30, 20); g.bezierCurveTo(26, 40, 10, 44, 0, 44); g.bezierCurveTo(-10, 44, -26, 40, -30, 20); g.bezierCurveTo(-34, 2, -14, -2, 0, -46); g.fill(); });
  at('lixi', () => { g.fillStyle = 'rgb(255,60,60)'; g.beginPath(); g.roundRect(-27, -40, 54, 80, 8); g.fill(); g.fillStyle = 'rgb(214,34,40)'; g.beginPath(); g.moveTo(-27, -34); g.quadraticCurveTo(0, 2, 27, -34); g.lineTo(27, -40); g.lineTo(-27, -40); g.fill(); g.fillStyle = 'rgb(255,214,90)'; g.beginPath(); g.arc(0, 2, 13, 0, 7); g.fill(); g.fillStyle = 'rgb(214,34,40)'; g.fillRect(-4, -2, 8, 8); });
  at('snow', () => { g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.save(); g.rotate((i * P) / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -42); g.moveTo(-10, -34); g.lineTo(0, -24); g.lineTo(10, -34); g.stroke(); g.restore(); } }); at('white', () => g.fillRect(-60, -60, 120, 120));
  at('bolt', () => { g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 1.257); g.beginPath(); g.moveTo(0, 0); g.lineTo(9, -13); g.lineTo(-5, -24); g.lineTo(6, -44); g.stroke(); g.restore(); } });
  at('scale', () => { for (const [r, a] of [[42, 0.35], [30, 0.6], [18, 1]]) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(0, r); g.quadraticCurveTo(-r * 1.1, r * 0.1, -r * 0.8, -r * 0.6); g.quadraticCurveTo(0, -r * 1.2, r * 0.8, -r * 0.6); g.quadraticCurveTo(r * 1.1, r * 0.1, 0, r); g.fill(); } });
  at('aim', () => { g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 38, i * P / 2 + 0.3, i * P / 2 + 1.27); g.stroke(); } g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.save(); g.rotate((i * P) / 2); g.beginPath(); g.moveTo(0, -46); g.lineTo(0, -29); g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); });
  at('ray', () => { const q = g.createLinearGradient(0, -48, 0, 48); [[0, 0], [0.32, 0.35], [0.44, 1], [0.56, 1], [0.68, 0.35], [1, 0]].forEach(([p, a]) => q.addColorStop(p, `rgba(255,255,255,${a})`)); g.fillStyle = q; g.fillRect(-60, -48, 120, 96); });
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; t.flipY = false; t.premultiplyAlpha = true; return t;
}
class Dots {
  constructor(max, tex, order) {
    const g = new THREE.InstancedBufferGeometry(), A = (k, s) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; };
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.a = A('iA', 4); this.b = A('iB', 2); this.c = A('iC', 4); this.g = g; this.max = max; this.n = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { map: { value: tex } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 iA; attribute vec2 iB; attribute vec4 iC; varying vec2 u; varying vec4 c; void main(){ c=iC; float k=iB.y; u=(vec2(mod(k,${GN}.),floor(k/${GN}.))+vec2(position.x,-position.y)*.96+.5)/vec2(${GN}.,4.); vec2 q=position.xy*iA.zw; float s=sin(iB.x),o=cos(iB.x); gl_Position=projectionMatrix*viewMatrix*vec4(iA.xy+vec2(q.x*o-q.y*s,q.x*s+q.y*o),0.,1.); }`,
      fragmentShader: 'uniform sampler2D map; varying vec2 u; varying vec4 c; void main(){ vec4 t=texture2D(map,u); float a=abs(c.a); gl_FragColor=vec4(t.rgb*c.rgb*a, c.a<0.?t.a*a*.35:t.a*a); }' })); this.mesh.frustumCulled = false; this.mesh.renderOrder = order;
  }
  /** k hình, x y chỗ, w h cỡ, c màu, a độ đậm (âm = phát sáng), r xoay */
  add(k, x, y, w, h, c, a = 1, r = 0) { if (this.n >= this.max || Math.abs(a) < 0.004) return; const i = this.n++, A = this.a.array, B = this.b.array, C = this.c.array; A[i * 4] = x; A[i * 4 + 1] = y; A[i * 4 + 2] = w; A[i * 4 + 3] = h; B[i * 2] = r; B[i * 2 + 1] = id[k]; C[i * 4] = c[0]; C[i * 4 + 1] = c[1]; C[i * 4 + 2] = c[2]; C[i * 4 + 3] = a; }
  end() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; if (this.n) for (const b of [this.a, this.b, this.c]) { b.clearUpdateRanges(); b.addUpdateRange(0, this.n * b.itemSize); b.needsUpdate = true; } this.n = 0; }
}

// ---------- Biển nền ----------
const seaMat = () => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: time, A: { value: null }, B: { value: null }, dA: { value: null }, dB: { value: null }, k: { value: 0 }, sway: { value: new THREE.Vector2() }, asp: { value: 2 }, dark: { value: 0 }, light: { value: 1 }, warm: { value: 0 } },
  vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,1.,1.); }',
  fragmentShader: `uniform sampler2D A,B,dA,dB; uniform float t,k,asp,dark,light,warm; uniform vec2 sway; varying vec2 u;
  vec3 sea(sampler2D m, sampler2D d, vec2 p){ float z=texture2D(d,p).r; vec2 q=p+sway*(1.-z)*(1.-z); z=texture2D(d,q).r; q=p+sway*(1.-z)*(1.-z); q+=vec2(sin(p.y*22.+t*.9),cos(p.x*19.+t*.8))*.0011; vec3 c=texture2D(m,q).rgb;
    float fl=(1.-smoothstep(.15,.62,z))*smoothstep(.62,.2,p.y); vec2 w=vec2(q.x*2.14*9.,q.y*17./(0.4+q.y)); float ca=0.; vec2 i=w; for(int n=0;n<3;n++){ float T=t*.55*(1.-.31*float(n)); i=w+vec2(cos(T-i.x)+sin(T+i.y),sin(T-i.y)+cos(T+i.x)); ca+=1./length(vec2(w.x/(sin(i.x+T)*140.),w.y/(cos(i.y+T)*140.))+.0001)*.0; ca+=pow(abs(sin(i.x)*cos(i.y)),6.); }
    c+=vec3(.75,1.,.95)*ca*.2*fl*light; return c; }
  void main(){ float ia=2400./1120.; vec2 s=vec2(min(1.,asp/ia),min(1.,ia/asp)); vec2 p=(u-.5)*s*.955+.5; vec3 c=sea(A,dA,p);
    if(k>0.){ float e=-.25+1.5*k+sin(u.y*9.+t*3.)*.035+sin(u.y*23.-t*5.)*.014; float q=(e-u.x)*asp; if(q>0.) c=sea(B,dB,p); float f=exp(-abs(q)*7.); float b=.5+.5*sin(u.y*60.+t*9.+q*20.); c=mix(c,vec3(.93,1.,1.),clamp(f*(.75+.45*b),0.,1.)); c=mix(c,vec3(.35,.8,.95),clamp(exp(-abs(q-.35)*3.),0.,1.)*.55*step(q,1.)); }
    vec2 r=vec2((u.x-.36)*asp+(1.-u.y)*.42,u.y+.28); float a=r.x/r.y; float ray=(.5+.5*sin(a*13.+t*.22))*(.5+.5*sin(a*29.-t*.31+1.))*(.6+.4*sin(a*6.+t*.13)); ray*=smoothstep(.15,1.1,u.y); c+=mix(vec3(.85,1.,.96),vec3(1.,.84,.5),warm)*ray*.24*light;
    c*=1.-dark*.42; vec2 v=u-.5; c*=1.-dot(v,v)*.34; gl_FragColor=vec4(c,1.); }` });

let S = null, making = null;
export const stage = () => (S ? Promise.resolve(S) : (making ||= make().catch((e) => { making = null; throw e; })));
async function make() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.domElement.className = 'bc-cv'; renderer.setClearColor('#1a86c0');
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 2, 10, 140), L = new THREE.TextureLoader(); cam.position.set(0, 0, D);
  const T = {}, tex = (n) => (T[n] ||= new Promise((ok) => L.load(IMG + n, (t) => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; ok(t); }, undefined, () => ok(null)))), sea = (i) => Promise.all([tex(`sea${i}.webp`), tex(`deep${i}.webp`)]);
  const bm = seaMat(), bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bm); bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg);
  const at = atlas(), low = new Dots(260, at, 5), fx = new Dots(1500, at, 20), top = new Dots(700, at, 40); scene.add(low.mesh, fx.mesh, top.mesh);
  const school = {}, cap = { com: 36, he: 18, xanh: 18 }, get = (k) => (school[k] ||= (() => { const s = new School(k, cap[k] || (FISH[k].boss ? 1 : FISH[k].v > 24 ? 6 : 10)); scene.add(s.m); return s; })());
  const guard = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); guard.renderOrder = 29; guard.frustumCulled = false; guard.onBeforeRender = () => renderer.clearDepth(); scene.add(guard); // súng luôn nổi trước đàn cá
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), K = new THREE.Vector3(), mesh = (g, m) => { const x = new THREE.Mesh(g, m); x.renderOrder = 30; return x; };
  S = { renderer, scene, cam, low, fx, top, bm, W: 0, H: 0, vw: HH * 2, sea: -1, shake: 0,
    size(W, H, dpr) { this.W = W; this.H = H; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); this.hw = (HH * W) / H; bm.uniforms.asp.value = W / H; },
    warm: (i) => sea(i),
    /** Hiện vùng biển i; k: sóng triều đã quét tới đâu (0..1) sang vùng j */
    async show(i) { if (this.sea === i) return; this.sea = i; const [a, d] = await sea(i); if (this.sea !== i || !a) return; bm.uniforms.A.value = a; bm.uniforms.dA.value = d; bm.uniforms.k.value = 0; this.look = [i, i, 0]; },
    async next(j) { if (this.nx === j) return; this.nx = j; const [a, d] = await sea(j); if (this.nx === j && a) { bm.uniforms.B.value = a; bm.uniforms.dB.value = d; this.nxOk = j; } },
    look: [0, 0, 0],
    /** Đặt một con cá: k loài, x y chỗ (hệ màn hình), yaw quay mặt, pit ngẩng lên, hot chớp đỏ, layer lớp trước sau, clock nhịp quẫy */
    fish(k, x, y, yaw, pit, sc, ph, hot, layer, clock, z = 0, roll = 0) { Q.setFromEuler(E.set(0, yaw, 0)).multiply(Q1.setFromEuler(E.set(0, 0, pit))).multiply(Q1.setFromEuler(E.set(roll + (MOVE[k][2] || 0) * (Math.cos(yaw) >= 0 ? 1 : -1), 0, 0))); get(k).put(M.compose(P.set(x, y, z), Q, K.set(sc, sc, sc)), ph, hot, layer, clock); },
    gun(seat) { // một bệ súng: đế, nòng, bé heo và mũ
      const g = new THREE.Group(), m = gearMat(), base = mesh(deckGeo(seat), m), arm = new THREE.Group(), pig = mesh(pigGeo(), m), hd = new THREE.Group(); hd.add(pig); g.add(base, arm, hd); scene.add(g); let bar = null, hat = null, gk = -1, hk = -1;
      return { g, base, arm, hd, m, set(gi, hi) { if (gi !== gk) { gk = gi; if (bar) arm.remove(bar); bar = mesh(gunGeo(GUNS[gi].id), m); arm.add(bar); } if (hi !== hk) { hk = hi; if (hat) hd.remove(hat); const q = hatGeo(HATS[hi].id); hat = q && mesh(q, m); if (hat) hd.add(hat); } }, get bar() { return bar; }, remove() { scene.remove(g); } };
    },
    /** Chụp ảnh nhỏ của súng hay mũ cho cửa hàng */
    snap(tab, i) {
      const w = 220, h = 170, dp = renderer.getPixelRatio(), sc = new THREE.Scene(), g = new THREE.Group(), m = gearMat(), c = new THREE.PerspectiveCamera(24, w / h, 1, 60), H = renderer.domElement.height / dp; sc.background = new THREE.Color('#cfefff'); m.uniforms.fogc.value = new THREE.Vector3(...FOG[0]);
      if (tab === 'gun') { const a = new THREE.Mesh(gunGeo(GUNS[i].id), m); a.position.x = -0.75; g.add(a); g.rotation.set(0.12, -0.35, 0.42); c.position.set(0, 0.25, 9.6); } else { g.add(new THREE.Mesh(pigGeo(), m)); const q = hatGeo(HATS[i].id); if (q) g.add(new THREE.Mesh(q, m)); g.rotation.y = -0.3; c.position.set(0, 1.05, 7.4); } sc.add(g);
      renderer.setViewport(0, H - h, w, h); renderer.setScissor(0, H - h, w, h); renderer.setScissorTest(true); renderer.render(sc, c); const o = document.createElement('canvas'); o.width = Math.round(w * dp); o.height = Math.round(h * dp); o.getContext('2d').drawImage(renderer.domElement, 0, 0, o.width, o.height, 0, 0, o.width, o.height); renderer.setScissorTest(false); renderer.setViewport(0, 0, this.W, this.H); m.dispose(); return o;
    },
    draw(t, sway, ic, dark) {
      time.value = t % 3600; const [i, j, k] = this.look, mx = (a, b) => a + (b - a) * k; fog.value.set(...[0, 1, 2].map((q) => mx(FOG[i][q], FOG[j][q]))); const N = (x) => (x === 1 ? 1 : 0); glow.value = mx(N(i), N(j)); ice.value = ic; bm.uniforms.k.value = this.nxOk === j && j !== i ? k : 0; bm.uniforms.sway.value.set(sway[0], sway[1]); bm.uniforms.dark.value = dark; bm.uniforms.light.value = mx(i === 1 ? 0.45 : 1, j === 1 ? 0.45 : 1); bm.uniforms.warm.value = mx(i === 2 ? 1 : 0, j === 2 ? 1 : 0);
      cam.position.x = this.shake ? Math.sin(t * 71) * this.shake : 0; cam.position.y = this.shake ? Math.cos(t * 83) * this.shake : 0;
      for (const s of Object.values(school)) s.end(); low.end(); fx.end(); top.end(); renderer.render(scene, cam);
    },
  };
  return S;
}
