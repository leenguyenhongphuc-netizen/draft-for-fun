// 🐷 PHAO HEO XÌ HƠI — 2–4 chú heo cùng ngồi trên MỘT chiếc phao, phối hợp xì hơi đưa phao đi hết các hành trình dài.
// - Mỗi heo ngồi một chỗ quanh phao, xì hơi ra ngoài => phao bị đẩy ngược lại. Xì lệch tâm nên phao còn QUAY TRÒN.
// - Phao quay thì hướng đẩy của từng heo cũng đổi theo: cả đội phải canh nhau mới lái được.
// - Mỗi hành trình ghép nhiều vùng (sông xuân, rừng tre, hồ sen, biển, tuyết, núi lửa, đầm lầy, thác…) thành MỘT chặng dài,
//   vùng sau khó hơn vùng trước: khúc cua, đá, khúc gỗ, xoáy nước, dòng chảy, vật cản đung đưa…
// - Cả đội thắng hoặc thua chung. Thắng thì mở hành trình kế tiếp. Chỉ để vui, không tính xu.
import { BaseRoom } from './base.js';

export const TICK = 50;
export const COUNT_MS = 3500;       // thời gian chờ cơ bản; mỗi chú heo nhảy lên phao thêm 1 giây
export const countMs = (n) => COUNT_MS + n * 1000;
const WSCALE = 0.8;               // sông hẹp lại cho phải bẻ lái liên tục
const CSCALE = 1.5;                // khúc cua gắt hơn
const SPIKE_PENALTY = 6;           // dính gai: mất 6 giây
export const START_S = 16;          // phao xuất phát cách đầu sông 16m (phía sau là cầu tàu cho heo nhảy lên phao)
export const RR = 2.0;             // bán kính phao (mét)
export const PUFF_S = 0.26;        // một lần xì kéo dài (giây)
export const PUFF_A = 8;           // gia tốc khi xì
export const COOL_S = 0.38;        // nghỉ giữa 2 lần xì của một chú heo
export const VMAX = 14;
const LEAN = 0.5;                  // heo xì lệch khỏi hướng chính diện => tạo lực xoay
const SPIN_K = 0.5;                // độ mạnh lực xoay
const ANG_DRAG = 1.5;
const OMEGA_MAX = 3.2;

// ---------- 8 vùng (biome) ----------
// stars: độ khó · L: độ dài gốc · W: bề rộng sông · time: giây gốc · curve: độ gắt của khúc cua
// spacing: khoảng cách vật cản · gateP: xác suất có cổng hẹp · moveP: vật cản đung đưa · whirl: số xoáy nước
// cur: số đoạn dòng chảy · drag: nước cản (băng thì trơn). L/time/whirl/cur là số GỐC của cả vùng, hành trình sẽ nhân theo hệ số f.
export const BIOMES = [
  { id: 'xuan', icon: '🌊', name: 'Sông Xuân', theme: 'river', stars: 1, L: 300, W: 20, time: 110, curve: 0.012, spacing: 38, gateP: 0, moveP: 0, whirl: 0, cur: 1, drag: 0.4, types: ['rock', 'log', 'spike'],
    sky: '#a8e0ff', water: '#3bb7f0', bank: '#79cf70', fog: '#cfeeff' },
  { id: 'tre', icon: '🎋', name: 'Rừng Tre', theme: 'bamboo', stars: 2, L: 360, W: 17, time: 120, curve: 0.022, spacing: 32, gateP: 0.18, moveP: 0.1, whirl: 0, cur: 1, drag: 0.4, types: ['log', 'rock', 'spike'],
    sky: '#c8f0c0', water: '#38b59a', bank: '#5fae52', fog: '#dff7d6' },
  { id: 'sen', icon: '🪷', name: 'Hồ Sen', theme: 'lotus', stars: 2, L: 380, W: 22, time: 125, curve: 0.02, spacing: 34, gateP: 0.1, moveP: 0.1, whirl: 3, cur: 0, drag: 0.4, types: ['rock', 'lily', 'spike'],
    sky: '#ffd6ec', water: '#5cc7d8', bank: '#98d68a', fog: '#ffe9f3' },
  { id: 'bien', icon: '🏝️', name: 'Biển San Hô', theme: 'sea', stars: 3, L: 420, W: 26, time: 130, curve: 0.02, spacing: 30, gateP: 0.15, moveP: 0.4, whirl: 1, cur: 3, drag: 0.36, types: ['buoy', 'rock', 'jelly', 'spike'],
    sky: '#8fd3ff', water: '#1e9be0', bank: '#f2dca0', fog: '#bfe7ff' },
  { id: 'tuyet', icon: '🏔️', name: 'Núi Tuyết', theme: 'snow', stars: 3, L: 440, W: 15, time: 135, curve: 0.03, spacing: 27, gateP: 0.25, moveP: 0.15, whirl: 0, cur: 1, drag: 0.14, types: ['ice', 'spike', 'rock', 'ice'],
    sky: '#dcefff', water: '#8fd0f2', bank: '#f4f9ff', fog: '#eaf5ff' },
  { id: 'lua', icon: '🌋', name: 'Hẻm Núi Lửa', theme: 'volcano', stars: 4, L: 480, W: 14, time: 145, curve: 0.034, spacing: 25, gateP: 0.3, moveP: 0.35, whirl: 2, cur: 3, drag: 0.4, types: ['lava', 'spike', 'geyser', 'spike', 'rock'],
    sky: '#ff9f6b', water: '#e85d2f', bank: '#4a3a3a', fog: '#ffb48a' },
  { id: 'dam', icon: '🌙', name: 'Đầm Lầy Đêm', theme: 'swamp', stars: 4, L: 520, W: 15, time: 155, curve: 0.036, spacing: 24, gateP: 0.32, moveP: 0.4, whirl: 4, cur: 2, drag: 0.42, types: ['log', 'spike', 'rock', 'spike'],
    sky: '#1d2a52', water: '#2c6b6b', bank: '#2d4a3a', fog: '#2a3a63' },
  { id: 'thac', icon: '🌈', name: 'Thác Cuối Cùng', theme: 'falls', stars: 5, L: 640, W: 13, time: 190, curve: 0.04, spacing: 21, gateP: 0.38, moveP: 0.5, whirl: 5, cur: 5, drag: 0.38, types: ['spike', 'log', 'geyser', 'spike', 'ice'],
    sky: '#b8c8ff', water: '#2f8fe0', bank: '#7a8a6a', fog: '#d6e0ff' },
  { id: 'sa', icon: '🏜️', name: 'Sa Mạc Ốc Đảo', theme: 'desert', stars: 2, L: 380, W: 19, time: 125, curve: 0.02, spacing: 33, gateP: 0.12, moveP: 0.15, whirl: 1, cur: 2, drag: 0.4, types: ['rock', 'log', 'spike'],
    sky: '#ffe7a8', water: '#46c9c0', bank: '#ecd08a', fog: '#fff0c8' },
  { id: 'keo', icon: '🍭', name: 'Xứ Kẹo Ngọt', theme: 'candy', stars: 3, L: 400, W: 18, time: 130, curve: 0.026, spacing: 29, gateP: 0.2, moveP: 0.3, whirl: 3, cur: 2, drag: 0.3, types: ['buoy', 'jelly', 'lily', 'spike'],
    sky: '#ffd9f0', water: '#8fd8ff', bank: '#ffc4e1', fog: '#ffe6f6' },
];
const BIO = Object.fromEntries(BIOMES.map((b) => [b.id, b]));

// ---------- 4 hành trình dài (ghép các vùng lại thành MỘT chặng) ----------
// f: hệ số rút gọn độ dài/thời gian của mỗi vùng khi ghép vào hành trình
export const MAPS = [
  { id: 'dai', icon: '🗺️', name: 'Đại Hành Trình', f: 0.4, zones: ['xuan', 'tre', 'sen', 'bien', 'tuyet', 'lua', 'dam', 'thac'], blurb: 'Đi hết 8 vùng, từ sông xuân tới thác cuối' },
  { id: 'tien', icon: '🧚', name: 'Vòng Quanh Tiên Cảnh', f: 0.45, zones: ['xuan', 'sen', 'tre', 'bien', 'sen', 'tuyet', 'bien', 'thac'], blurb: 'Hoa sen, rừng tre, biển xanh… nhiều xoáy và dòng chảy' },
  { id: 'keo', icon: '🍬', name: 'Vương Quốc Kẹo Ngọt', f: 0.45, zones: ['keo', 'xuan', 'keo', 'sen', 'keo', 'bien', 'keo', 'thac'], blurb: 'Sông kẹo hồng, kẹo dẻo đung đưa, xoáy ngọt ngào' },
  { id: 'sa', icon: '🐪', name: 'Sa Mạc Phiêu Lưu', f: 0.45, zones: ['sa', 'xuan', 'sa', 'bien', 'sa', 'tre', 'sa', 'lua'], blurb: 'Ốc đảo nối ốc đảo, cuối cùng là hẻm núi lửa nóng bỏng' },
  { id: 'bang', icon: '🔥', name: 'Băng Hỏa Tranh Hùng', f: 0.45, zones: ['tuyet', 'lua', 'tuyet', 'dam', 'lua', 'thac'], blurb: 'Lạnh trơn rồi lại nóng bỏng, sông hẹp, khó thở' },
  { id: 'dem', icon: '🌌', name: 'Đêm Huyền Bí', f: 0.45, zones: ['dam', 'keo', 'sa', 'dam', 'tuyet', 'dam', 'lua', 'thac'], blurb: 'Đầm lầy đêm xen kẽ vùng lạ, đom đóm dẫn đường' },
  { id: 'huyen', icon: '👑', name: 'Huyền Thoại Phá Đảo', f: 0.5, zones: ['dam', 'thac', 'lua', 'tuyet', 'dam', 'lua', 'thac', 'thac'], blurb: 'Toàn vùng khó nhất nối liền. Phá đảo là huyền thoại!' },
  { id: 'van', icon: '🐉', name: 'Vạn Dặm Trường Chinh', f: 0.5, zones: ['xuan', 'tre', 'sa', 'sen', 'keo', 'bien', 'tuyet', 'lua', 'dam', 'keo', 'thac', 'dam', 'thac'], blurb: 'Hành trình dài nhất: cả 10 vùng, không cho nghỉ!' },
];
export const mapStars = (M) => Math.round(M.zones.reduce((a, z) => a + BIO[z].stars, 0) / M.zones.length);

const OBS_R = { spike: 1.25, rock: 1.3, log: 1.5, lily: 1.7, buoy: 1.1, jelly: 1.3, ice: 1.6, lava: 1.4, geyser: 1.5 };

/** Số ngẫu nhiên có hạt giống: mọi máy dựng cùng một con sông */
function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Dựng cả hành trình: đường tim, các vùng, vật cản, xoáy nước, dòng chảy, checkpoint (mỗi vùng một cổng) */
export function makeCourse(mapIdx, seed, n = 4) {
  const M = MAPS[Math.max(0, Math.min(MAPS.length - 1, mapIdx | 0))];
  const R = rng(seed + mapIdx * 7919);
  // Các vùng nối đuôi nhau
  const zones = [];
  let acc = 0, time = 0;
  M.zones.forEach((id, k) => {
    const B = BIO[id], len = Math.round(B.L * M.f);
    zones.push({ id, B, k, s0: acc, s1: acc + len, len, half: B.W * WSCALE / 2 });
    acc += len; time += B.time * M.f * 1.5;
  });
  const L = acc, total = L + 60;
  const zi = (s) => { for (let k = 0; k < zones.length - 1; k++) if (s < zones[k].s1) return k; return zones.length - 1; };
  const px = [0], py = [0], ps = [0];            // ps: hướng đường tim tại mỗi điểm
  let psi = 0, kap = 0, target = 0, segLeft = 0, flip = R() < 0.5 ? 1 : -1;
  for (let i = 1; i <= total; i++) {
    const cv = zones[zi(i)].B.curve * CSCALE;
    // Uốn lượn liên tục: mỗi đoạn ngắn đổi chiều cua, phải bẻ lái chứ không thể xì thẳng một mạch
    if (--segLeft <= 0) { segLeft = 16 + R() * 26; flip = -flip; target = flip * cv * (0.55 + R() * 0.45); if (i < START_S + 12) target = 0; }
    kap += (target - kap) * 0.08;
    psi += kap;
    if (Math.abs(psi) > 2.0) { psi *= 0.995; target = -Math.sign(psi) * cv * 0.8; }   // không để sông cuộn lại quá gắt
    px.push(px[i - 1] + Math.cos(psi)); py.push(py[i - 1] + Math.sin(psi)); ps.push(psi);
  }
  const at = (s, l = 0) => {
    const i = Math.max(0, Math.min(total - 1, Math.floor(s))), f = Math.max(0, Math.min(1, s - i));
    const x = px[i] + (px[i + 1] - px[i]) * f, y = py[i] + (py[i + 1] - py[i]) * f, h = ps[i] + (ps[i + 1] - ps[i]) * f;
    return { x: x - Math.sin(h) * l, y: y + Math.cos(h) * l, h };
  };
  // Pha trộn giữa hai vùng liền kề (±10m quanh ranh giới) để sông hẹp/rộng dần và màu đổi từ từ
  const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const zmix = (s) => {
    const k = zi(s), z = zones[k];
    if (k < zones.length - 1 && s > z.s1 - 10) return { k, a: z.B, b: zones[k + 1].B, t: sm((s - (z.s1 - 10)) / 20) };
    if (k > 0 && s < z.s0 + 10) return { k, a: zones[k - 1].B, b: z.B, t: sm((s - (z.s0 - 10)) / 20) };
    return { k, a: z.B, b: z.B, t: 0 };
  };
  const half = (s) => { const m = zmix(s); return (m.a.W + (m.b.W - m.a.W) * m.t) * WSCALE / 2; };
  const drag = (s) => zones[zi(s)].B.drag;
  const dens = n === 2 ? 1.35 : n === 3 ? 1.12 : 1;      // ít người thì thưa vật cản hơn
  const obs = [], whirls = [], cur = [];
  zones.forEach((z) => {
    const B = z.B, hz = z.half;
    let s = z.s0 + (z.k === 0 ? 36 : 12);
    const end = z.s1 - (z.k === zones.length - 1 ? 24 : 12);
    while (s < end) {
      const type = B.types[Math.floor(R() * B.types.length)];
      const r = OBS_R[type] * (0.85 + R() * 0.4);
      const hh = Math.min(hz, half(s));
      const lim = hh - r - 1;
      const mover = R() < B.moveP;
      if (R() < B.gateP) {
        // Cổng hẹp: hai vật cản chừa một khe vừa đủ cho phao
        const gap = RR * 2 + 2.2;
        const c = (R() * 2 - 1) * Math.max(0, hh - gap / 2 - r - 1);
        obs.push({ s: +s.toFixed(1), l: +(c - gap / 2 - r).toFixed(2), r: +r.toFixed(2), type, hit: false, z: z.k });
        obs.push({ s: +s.toFixed(1), l: +(c + gap / 2 + r).toFixed(2), r: +r.toFixed(2), type: B.types[0], hit: false, z: z.k });
      } else {
        const o = { s: +s.toFixed(1), l: +((R() * 2 - 1) * lim).toFixed(2), r: +r.toFixed(2), type, hit: false, z: z.k };
        if (mover) o.m = { A: +(2.5 + R() * Math.max(1, hh - r - 4)).toFixed(2), f: +(0.5 + R() * 0.8).toFixed(2), ph: +(R() * 6.28).toFixed(2) };
        obs.push(o);
      }
      s += (B.spacing * 0.92 * (0.75 + R() * 0.5)) * dens;
    }
    const share = z.len / B.L;                                    // vùng bị rút ngắn thì xoáy/dòng chảy cũng ít đi
    const nw = Math.floor(B.whirl * share + R()), nc = Math.floor(B.cur * share + R());
    for (let k = 0; k < nw; k++) whirls.push({ s: +(z.s0 + 20 + R() * Math.max(1, z.len - 40)).toFixed(1), l: +((R() * 2 - 1) * (hz - 6)).toFixed(2), r: +Math.min(4.5 + R() * 1.5, hz * 0.5).toFixed(2), dir: R() < 0.5 ? 1 : -1, z: z.k });
    for (let k = 0; k < nc; k++) { const s0 = z.s0 + 14 + R() * Math.max(1, z.len - 60); cur.push({ s0: +s0.toFixed(1), s1: +Math.min(z.s1 - 4, s0 + 28 + R() * 18).toFixed(1), a: +((R() < 0.35 ? -1 : 1) * (2.5 + R() * 2)).toFixed(2), z: z.k }); }
  });
  const cps = zones.slice(0, -1).map((z) => z.s1);               // mỗi ranh giới vùng là một checkpoint
  return { map: mapIdx, seed, n, M, zones, zi, zmix, half, drag, total, px, py, ps, at, obs, whirls, cur, cps, L, time: Math.round(time), s0: START_S };
}

/** Vị trí vật cản (có thể đung đưa theo thời gian el) trên mặt phẳng */
export function obsPos(C, o, el) {
  const l = o.m ? o.l + o.m.A * Math.sin(o.m.f * el + o.m.ph) : o.l;
  return C.at(o.s, l);
}

/** Heo ngồi quanh phao, xì lệch ± để tạo lực xoay */
export const seatAngle = (i, n) => Math.PI + (2 * Math.PI * i) / n;     // heo số 0 ngồi phía sau phao lúc xuất phát
export const lean = (i) => (i % 2 === 0 ? LEAN : -LEAN);
/** Hướng xì (thế giới) của heo i khi phao quay góc th */
export const blowAngle = (i, n, th) => th + seatAngle(i, n) + lean(i);

export class HippoRoom extends BaseRoom {
  static GAME = 'hippo';
  static MAX = 4;
  minPlayers() { return 2; }
  inGame(s) { return !!(this.g && this.g.h && this.g.h[s] != null); }

  begin() {
    const order = this.seats.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
    const n = order.length;
    const h = {};
    order.forEach((s, i) => { h[s] = i; });
    const mapIdx = Math.max(0, Math.min(MAPS.length - 1, this.settings.hippoMap | 0));
    const seed = 1 + Math.floor(Math.random() * 2147483646);
    const course = makeCourse(mapIdx, seed, n);
    const p0 = course.at(START_S);
    this.g = {
      order, n, h, mapIdx, seed, course, phase: 'count', startAt: Date.now() + countMs(n),
      raft: { x: p0.x, y: p0.y, th: p0.h, vx: 0, vy: 0, om: 0 }, si: START_S,
      cool: order.map(() => 0), pulse: order.map(() => 0),
      el: 0, idle: 0, bumps: 0, cpHit: [], bots: {},
    };
    order.forEach((s) => { if (this.isAuto(s)) this.g.bots[s] = { skill: 0.85 + Math.random() * 0.12 }; });
    this.startLoop();
    this.hooks.emitState(this);
  }
  resume() { if (this.g && this.g.phase !== 'done') this.startLoop(); }

  startLoop() {
    clearInterval(this.loopIv);
    this._last = Date.now(); this.tickN = 0;
    this.loopIv = setInterval(() => this.tick(), TICK);
  }
  destroy() { super.destroy(); clearInterval(this.loopIv); this.loopIv = null; }

  tick() {
    const g = this.g;
    if (!g || this.state !== 'playing' || g.phase === 'done') return;
    const now = Date.now();
    if (g.phase === 'count') {
      if (now < g.startAt) { if (this.tickN++ % 4 === 0) this.broadcast(); this._last = now; return; }
      g.phase = 'race'; this._last = g.startAt;
      this.hooks.emitEvent(this, { kind: 'ht', what: 'go' });
      this.hooks.emitState(this);
    }
    const dt = Math.min(0.1, Math.max(0, (now - this._last) / 1000));
    this._last = now;
    this.step(dt);
    if (g.phase === 'done') return;
    if (this.tickN++ % 2 === 0) this.broadcast();
  }

  /** Một bước vật lý (tách riêng để mô phỏng và test) */
  step(dt) {
    const g = this.g, C = g.course, Rf = g.raft;
    g.el += dt;
    g.idle = (Math.hypot(g.raft.vx, g.raft.vy) < 0.6 && Math.abs(g.raft.om) < 0.5) ? (g.idle || 0) + dt : 0;     // đứng yên bao lâu rồi (để bot biết mà thoát thế bí)
    g.order.forEach((s) => { if (g.bots[s]) this.botThink(s); });
    for (let i = 0; i < g.n; i++) { g.cool[i] = Math.max(0, g.cool[i] - dt); g.pulse[i] = Math.max(0, g.pulse[i] - dt); }

    // Lực xì: đẩy phao ngược hướng xì + tạo mô-men xoay vì xì lệch tâm
    let ax = 0, ay = 0, alpha = 0;
    for (let i = 0; i < g.n; i++) {
      if (g.pulse[i] <= 0) continue;
      const b = blowAngle(i, g.n, Rf.th);
      ax -= Math.cos(b) * PUFF_A; ay -= Math.sin(b) * PUFF_A;
      alpha -= PUFF_A * RR * Math.sin(lean(i)) * SPIN_K;
    }

    // Vị trí trên đường sông (tìm điểm gần nhất quanh chỗ cũ)
    const nearest = () => {
      let best = g.si, bd = 1e18;
      for (let i = Math.max(0, g.si - 10); i <= Math.min(C.total - 1, g.si + 14); i++) {
        const dx = Rf.x - C.px[i], dy = Rf.y - C.py[i], d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = i; }
      }
      g.si = best;
    };
    nearest();
    const si = g.si, h = C.ps[si], tx = Math.cos(h), ty = Math.sin(h), nx = -ty, ny = tx;
    const lat = (Rf.x - C.px[si]) * nx + (Rf.y - C.py[si]) * ny;

    // Dòng chảy và xoáy nước
    C.cur.forEach((c) => { if (si >= c.s0 && si <= c.s1 && Math.abs(lat) < C.half(si)) { ax += tx * c.a; ay += ty * c.a; } });
    let inWhirl = false;
    C.whirls.forEach((w) => {
      const p = C.at(w.s, w.l);
      const dx = Rf.x - p.x, dy = Rf.y - p.y, d = Math.hypot(dx, dy);
      if (d < w.r + RR && d > 0.01) {
        const k = 1 - d / (w.r + RR);
        ax += (-dy / d) * w.dir * 11 * k - (dx / d) * 3.5 * k;      // cuốn vòng quanh và hút vào tâm xoáy
        ay += (dx / d) * w.dir * 11 * k - (dy / d) * 3.5 * k;
        alpha += w.dir * 7 * k;
        if (d < w.r * 0.55) { Rf.vx *= 1 - Math.min(1, 1.0 * dt); Rf.vy *= 1 - Math.min(1, 1.0 * dt); }   // giữa xoáy: nước rất nặng, khó thoát
        inWhirl = true;
      }
    });
    if (inWhirl && !g.inWhirl) this.hooks.emitEvent(this, { kind: 'ht', what: 'whirl' });
    g.inWhirl = inWhirl;

    Rf.vx += ax * dt; Rf.vy += ay * dt;
    const dg = C.drag(si); Rf.vx -= Rf.vx * dg * dt; Rf.vy -= Rf.vy * dg * dt;
    const sp = Math.hypot(Rf.vx, Rf.vy);
    if (sp > VMAX) { Rf.vx *= VMAX / sp; Rf.vy *= VMAX / sp; }
    Rf.om += alpha * dt;
    Rf.om -= Rf.om * ANG_DRAG * dt;
    Rf.om = Math.max(-OMEGA_MAX, Math.min(OMEGA_MAX, Rf.om));
    Rf.x += Rf.vx * dt; Rf.y += Rf.vy * dt; Rf.th += Rf.om * dt;

    // Hai bờ sông
    nearest();
    const si2 = g.si, h2 = C.ps[si2], nx2 = -Math.sin(h2), ny2 = Math.cos(h2);
    const lat2 = (Rf.x - C.px[si2]) * nx2 + (Rf.y - C.py[si2]) * ny2;
    const lim = C.half(si2) - RR * 0.75;
    if (Math.abs(lat2) > lim) {
      const over = Math.abs(lat2) - lim, sgn = Math.sign(lat2);
      Rf.x -= nx2 * over * sgn; Rf.y -= ny2 * over * sgn;
      const vn = Rf.vx * nx2 + Rf.vy * ny2;
      if (vn * sgn > 0) { Rf.vx -= 1.5 * vn * nx2; Rf.vy -= 1.5 * vn * ny2; }
      Rf.vx *= 0.93; Rf.vy *= 0.93;
      if (!g.wallT) Rf.om += (Math.random() - 0.5) * 0.8;      // chỉ xoay lúc VA vào bờ, cọ sát liên tục không quay thêm
      g.wallT = true;
      this.bump('wall');
    } else g.wallT = false;

    // Vật cản
    C.obs.forEach((o) => {
      const p = obsPos(C, o, g.el);
      const dx = Rf.x - p.x, dy = Rf.y - p.y, d = Math.hypot(dx, dy), min = RR + o.r;
      if (d >= min || d < 0.001) { o.t = false; return; }
      const nx3 = dx / d, ny3 = dy / d;
      Rf.x = p.x + nx3 * min; Rf.y = p.y + ny3 * min;
      const vn = Rf.vx * nx3 + Rf.vy * ny3;
      const spike = o.type === 'spike';
      if (vn < 0) { const e = spike ? 2.2 : 1.5; Rf.vx -= e * vn * nx3; Rf.vy -= e * vn * ny3; }
      Rf.vx *= spike ? 0.5 : 0.72; Rf.vy *= spike ? 0.5 : 0.72;
      if (spike && !o.t) { g.el += SPIKE_PENALTY; Rf.om += (Math.random() < 0.5 ? -1 : 1) * 1.6; this.hooks.emitEvent(this, { kind: 'ht', what: 'spike', pen: SPIKE_PENALTY }); }
      if (!o.t) Rf.om += (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random() * 0.8);
      o.t = true;
      if (!o.hit) { o.hit = true; g.bumps++; this.hooks.emitEvent(this, { kind: 'ht', what: 'hit', type: o.type }); }
    });

    C.cps.forEach((cp, k) => { if (!g.cpHit[k] && g.si >= cp) { g.cpHit[k] = true; this.hooks.emitEvent(this, { kind: 'ht', what: 'cp', n: k + 1, z: k + 1 }); } });
    if (g.si >= C.L) return this.settle(true);
    if (g.el >= C.time) return this.settle(false);
  }

  bump(kind) {
    const now = Date.now();
    if (!this._bumpAt || now - this._bumpAt > 500) { this._bumpAt = now; this.hooks.emitEvent(this, { kind: 'ht', what: kind }); }
  }

  /** Bot: bám đường sông, né vật cản, và chỉ xì khi hướng đẩy của mình giúp ích và không làm phao xoay quá đà */
  botThink(seat) {
    const g = this.g, i = g.h[seat], b = g.bots[seat];
    if (g.cool[i] > 0) return;
    const C = g.course, Rf = g.raft;
    const si = g.si;
    const h = C.ps[si], nx = -Math.sin(h), ny = Math.cos(h);
    const lat = (Rf.x - C.px[si]) * nx + (Rf.y - C.py[si]) * ny;
    let off = -lat * 0.5;
    const look = 9 + Math.hypot(Rf.vx, Rf.vy) * 0.8;
    const hh = C.half(si);
    let retreat = false;
    for (const o of C.obs) {
      if (o.s < si - 2 || o.s > si + look + 6) continue;
      const p = obsPos(C, o, g.el);
      const ox = (p.x - C.px[si]) * nx + (p.y - C.py[si]) * ny;      // làn của vật cản
      const gapL = Math.abs(lat - ox);
      if (gapL > o.r + RR + 2.5) continue;
      let side = lat >= ox ? 1 : -1;
      // Khe giữa vật cản và bờ không đủ rộng cho phao => phải đi vòng phía bên kia
      const room = side > 0 ? hh - (ox + o.r) : (ox - o.r) + hh;
      if (room < RR * 1.75 + 0.4) {
        side = -side;
        if (o.s - si < RR + o.r + 1 && (g.idle > 0.8 || Math.hypot(Rf.vx, Rf.vy) < 1)) retreat = true;                 // đang kẹt trong khe => lùi ra trước
      }
      off += side * (o.r + RR + 1.5 - (side === (lat >= ox ? 1 : -1) ? gapL : -gapL)) * 0.9;
    }
    for (const w of C.whirls) {
      if (w.s < si - 4 || w.s > si + look + 8) continue;
      const p = C.at(w.s, w.l), wl = (p.x - C.px[si]) * nx + (p.y - C.py[si]) * ny, gl = Math.abs(lat - wl), rr = w.r * 0.55;
      if (gl > rr + RR + 2) continue;
      off += (lat >= wl ? 1 : -1) * (rr + RR + 1.5 - gl) * 0.8;
    }
    const lim = hh - RR - 0.5;
    off = Math.max(-lim, Math.min(lim, lat + off));
    const tgt = C.at(Math.max(0, Math.min(C.total - 2, si + (retreat ? -6 : look))), off);
    let dx = tgt.x - Rf.x - Rf.vx * 0.9, dy = tgt.y - Rf.y - Rf.vy * 0.9;
    for (const w of C.whirls) {       // đang trong xoáy: xì thẳng ra ngoài tâm xoáy (kèm chút hướng sông) để thoát
      if (Math.abs(w.s - si) > w.r + 8) continue;
      const p = C.at(w.s, w.l), wx = Rf.x - p.x, wy = Rf.y - p.y, wd = Math.hypot(wx, wy);
      if (wd < w.r + RR && wd > 0.01) { dx = wx / wd + Math.cos(h) * 0.5; dy = wy / wd + Math.sin(h) * 0.5; break; }
    }
    const dm = Math.hypot(dx, dy) || 1; dx /= dm; dy /= dm;
    const speed = Math.hypot(Rf.vx, Rf.vy);
    const want = speed > 9 ? 0.4 : 1;
    const scoreOf = (j) => {
      const ba = blowAngle(j, g.n, Rf.th);
      return (-Math.cos(ba) * dx - Math.sin(ba) * dy);       // hướng phao bị đẩy khi heo j xì, so với hướng muốn đi
    };
    const score = scoreOf(i) * want;
    const torque = -Math.sin(lean(i));                               // chiều xoay nếu xì
    const spinning = Math.abs(Rf.om) > 1.4 && torque * Rf.om > 0;    // đang xoay mạnh, đừng xoay thêm
    let thr = 0.3;
    if (speed < 1.5) {
      // Phao đứng yên mà chẳng heo nào xì "đúng hướng" => heo có hướng tốt nhất vẫn xì để xoay/đẩy phao ra khỏi thế bí
      let best = -2; for (let j = 0; j < g.n; j++) best = Math.max(best, scoreOf(j));
      if (best < 0.3) thr = Math.max(g.idle > 1.2 ? -1 : -0.4, best - 0.02);
    }
    if (g.idle > 2.5 && Math.random() < 0.3) { this.puff(seat); return; }     // kẹt lâu: cứ xì bừa một phát cho phao xoay đi
    if (score > thr && !spinning && Math.random() < b.skill) this.puff(seat);
  }

  puff(seat) {
    const g = this.g;
    if (!g || g.phase !== 'race') return false;
    const i = g.h[seat];
    if (i == null || g.cool[i] > 0) return false;
    g.cool[i] = COOL_S; g.pulse[i] = PUFF_S;
    return true;
  }

  broadcast() { this.hooks.emitEvent(this, { kind: 'ht', snap: this.snapshot() }); }

  snapshot() {
    const g = this.g, r = g.raft;
    return {
      ph: g.phase, r: [+r.x.toFixed(2), +r.y.toFixed(2), +r.th.toFixed(3), +r.vx.toFixed(2), +r.vy.toFixed(2), +r.om.toFixed(2)],
      el: +g.el.toFixed(2), puff: g.pulse.map((p) => (p > 0 ? 1 : 0)), bumps: g.bumps, cp: g.cpHit.filter(Boolean).length, s: g.si,
    };
  }

  settle(success) {
    const g = this.g;
    if (g.phase === 'done') return;
    g.phase = 'done';
    const t = g.el.toFixed(1);
    const M = g.course.M, zb = g.course.zones[g.course.zi(g.si)].B;
    const last = g.mapIdx >= MAPS.length - 1;
    const rows = g.order.map((s) => ({
      seat: s, parts: 0, rank: success ? 1 : 2,
      note: success ? `${M.name}: cả đội về đích sau ${t} giây 🏁` : `${M.name}: hết giờ khi đang ở ${zb.name} ⏰`,
      badge: success ? '🏆' : '🐷',
    }));
    // Thắng thì ván sau tự sang hành trình kế tiếp (hành trình cuối thì chơi lại)
    if (success && !last) this.settings = { ...this.settings, hippoMap: g.mapIdx + 1 };
    this.hooks.emitEvent(this, { kind: 'ht', what: success ? 'win' : 'lose', time: t, map: g.mapIdx, last, next: this.settings.hippoMap });
    this.finish(rows);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu';
    if (p.a === 'puff') { this.puff(s); return null; }
    if (p.a === 'stop') {
      if (this.seats[s]?.id !== this.hostId) return 'Chỉ chủ phòng mới dừng được';
      this.destroy(); this.state = 'waiting'; this.g = null; this.hooks.emitState(this); return null;
    }
    return 'Không hiểu thao tác';
  }

  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    v.ht = {
      phase: g.phase, startAt: g.startAt, order: g.order, mine: g.h[v.mySeat] ?? -1,
      map: g.mapIdx, seed: g.seed, n: g.n, snap: this.snapshot(),
    };
    v.deadline = 0; v.turnMs = 0;
    v.seats.forEach((p) => { if (p) p.status = null; });
    return v;
  }
}
