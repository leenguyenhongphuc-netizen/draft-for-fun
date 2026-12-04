// 🦛 PHAO HÀ MÃ — 2–4 hà mã cùng ngồi trên MỘT chiếc phao, phải phối hợp để đưa phao xuôi sông.
// - Mỗi hà mã nằm ở một vị trí quanh phao. Bấm XÌ HƠI thì hà mã thổi ra ngoài, phao bị đẩy về phía NGƯỢC LẠI.
// - Hà mã nào đứng phía sau phao xì thì đẩy phao tới; đứng bên trái thì đẩy phao sang phải…
// - Phao tự quay theo hướng đang trôi, nên vị trí các hà mã cũng đổi theo: phải liên tục canh nhau.
// - Tránh đá 🪨 và khúc gỗ 🪵 (va vào làm phao chậm lại), cả đội phải về đích trước khi hết giờ.
// - Cả đội thắng hoặc thua chung. Chỉ để vui, không tính xu.
import { BaseRoom } from './base.js';

export const TICK = 50;            // ms giữa 2 lần tính vật lý
export const COUNT_MS = 3500;      // đếm ngược trước khi xuất phát
export const LEN = 360;            // độ dài sông tới đích
export const LIMIT_S = 95;         // giới hạn thời gian cả đội
export const WALL = 6;             // nửa bề rộng sông
export const RR = 1.4;             // bán kính phao
export const PUFF_S = 0.26;        // mỗi lần xì kéo dài bao lâu (giây)
export const PUFF_A = 6;         // gia tốc lúc xì
export const COOL_S = 0.35;        // nghỉ giữa 2 lần xì của cùng một hà mã
export const DRAG = 0.35;          // nước cản
export const VMAX = 12;            // tốc độ tối đa của phao
const CP = [0.33, 0.66];           // checkpoint tại các mốc này

/** Đường sông ngẫu nhiên có hạt giống: mọi máy dựng cùng một sông */
export function makeCourse(seed, density = 1) {
  let a = (seed >>> 0) || 1;
  const R = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const obs = [];
  for (let x = 46; x < LEN - 30; x += 19 + R() * 14) {
    const y = +(R() * 6 - 3).toFixed(2);
    // Chỉ 2 hà mã thì chỉ lái được một chiều: thưa đá hơn để vẫn đi được
    if (R() > density) continue;
    obs.push({ x: +x.toFixed(1), y, r: +(0.7 + R() * 0.35).toFixed(2), type: R() < 0.55 ? 'rock' : 'log', hit: false });
    // Đôi đá: đặt ở phía bên kia sông, luôn chừa khe cho phao đi qua
    if (R() < 0.3) obs.push({ x: +(x + 4).toFixed(1), y: +(y > 0 ? y - 5 : y + 5).toFixed(2), r: 0.8, type: 'rock', hit: false });
  }
  obs.sort((p, q) => p.x - q.x);
  return { seed, obs, cps: CP.map((f) => Math.round(LEN * f)) };
}

/** Góc đặt của hà mã thứ i trên phao */
// Hướng lực đẩy của hà mã thứ i (so với hướng sông, trục x là xuôi dòng).
// Hà mã thổi ra ngoài theo hướng ngồi, phao bị đẩy về phía ngược lại.
// 3–4 hà mã đặt đều quanh phao: mọi hướng đều có hà mã đẩy được. 2 hà mã: một người đẩy tới, một người đẩy lên trên.
export const thrustAngle = (i, n) => (n === 2 ? (i === 0 ? 0 : Math.PI / 2) : (2 * Math.PI * i) / n);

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
    const seed = 1 + Math.floor(Math.random() * 2147483646);
    this.g = {
      order, n, h, phase: 'count', startAt: Date.now() + COUNT_MS, course: makeCourse(seed, order.length === 2 ? 0.45 : 1),
      raft: { x: 0, y: 0, th: 0, vx: 0, vy: 0 }, // phao luôn hướng theo dòng sông
      cool: order.map(() => 0), pulse: order.map(() => 0),
      el: 0, bumps: 0, cpHit: [], result: null, bots: {},
    };
    order.forEach((s) => { if (this.isAuto(s)) this.g.bots[s] = { skill: 0.8 + Math.random() * 0.15 }; });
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
    g.el += dt;

    // Bot quyết định xì
    g.order.forEach((s) => { if (g.bots[s]) this.botThink(s); });

    // Cooldown + xì
    for (let i = 0; i < g.n; i++) { g.cool[i] = Math.max(0, g.cool[i] - dt); g.pulse[i] = Math.max(0, g.pulse[i] - dt); }

    // Lực: mỗi hà mã đang xì đẩy phao về phía ngược với hướng nó đang đứng
    const R = g.raft;
    let ax = 0, ay = 0;
    for (let i = 0; i < g.n; i++) {
      if (g.pulse[i] > 0) {
        const phi = thrustAngle(i, g.n);
        ax += Math.cos(phi) * PUFF_A; ay += Math.sin(phi) * PUFF_A;
      }
    }
    R.vx += ax * dt; R.vy += ay * dt;
    R.vx -= R.vx * DRAG * dt; R.vy -= R.vy * DRAG * dt;
    const sp = Math.hypot(R.vx, R.vy);
    if (sp > VMAX) { R.vx *= VMAX / sp; R.vy *= VMAX / sp; }
    R.x += R.vx * dt; R.y += R.vy * dt;

    // Bờ sông
    const lim = WALL - RR;
    if (R.y > lim || R.y < -lim) {
      R.y = Math.max(-lim, Math.min(lim, R.y));
      R.vy = -R.vy * 0.5; R.vx *= 0.92;
      this.bump('wall');
    }

    // Đá, khúc gỗ: va chạm đẩy phao ra, giảm tốc, mỗi vật cản chỉ làm hỏng một lần
    g.course.obs.forEach((o) => {
      const dx = R.x - o.x, dy = R.y - o.y, d = Math.hypot(dx, dy), min = RR + o.r;
      if (d >= min || d === 0) return;
      const nx = dx / d, ny = dy / d;
      R.x = o.x + nx * min; R.y = o.y + ny * min;
      const vn = R.vx * nx + R.vy * ny;
      if (vn < 0) { R.vx -= 1.4 * vn * nx; R.vy -= 1.4 * vn * ny; }
      R.vx *= 0.7; R.vy *= 0.7;
      if (!o.hit) { o.hit = true; g.bumps++; this.hooks.emitEvent(this, { kind: 'ht', what: 'hit', type: o.type }); }
    });


    // Checkpoint
    g.course.cps.forEach((cp, k) => {
      if (!g.cpHit[k] && R.x >= cp) { g.cpHit[k] = true; this.hooks.emitEvent(this, { kind: 'ht', what: 'cp', n: k + 1 }); }
    });

    if (R.x >= LEN) return this.settle(true);
    if (g.el >= LIMIT_S) return this.settle(false);
    if (this.tickN++ % 2 === 0) this.broadcast();
  }

  bump(kind) {
    const now = Date.now();
    if (!this._bumpAt || now - this._bumpAt > 400) { this._bumpAt = now; this.hooks.emitEvent(this, { kind: 'ht', what: kind }); }
  }

  /** Bot: xì khi hướng đẩy của nó giúp phao đi tới và giữ giữa sông */
  botThink(seat) {
    const g = this.g, i = g.h[seat], b = g.bots[seat];
    if (g.cool[i] > 0) return;
    const R = g.raft;
    const phi = thrustAngle(i, g.n);
    const px = Math.cos(phi), py = Math.sin(phi);            // hướng đẩy phao nếu xì
    // Mong muốn = tiến tới + các lực đẩy: về giữa sông, tránh bờ, tránh đá phía trước
    let wx = R.vx > 8 ? 0.15 : 1;
    let wy = -R.y * 0.45 - R.vy * 0.4;
    if (R.y > 2.2) wy -= (R.y - 2.2) * 1.6;
    if (R.y < -2.2) wy += (-2.2 - R.y) * 1.6;
    for (const o of g.course.obs) {
      if (o.hit && o.x < R.x) continue;
      const dx = o.x - R.x;
      if (dx < -1 || dx > 9) continue;
      const dy = R.y - o.y;
      if (Math.abs(dy) > 4.5) continue;
      const k = 1 - Math.max(0, dx) / 9;
      wy += Math.sign(dy || 1) * 1.8 * k;
      wx = Math.min(wx, 0.5 + 0.5 * (1 - k));
    }
    // Không chuẩn hoá: mỗi hà mã xì khi hướng đẩy của nó giúp được phần lực cần thiết
    const score = (px * wx + py * wy) / 1.5;
    if (score > 0.2 && Math.random() < b.skill) this.puff(seat);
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
    const g = this.g;
    return { ph: g.phase, r: [+g.raft.x.toFixed(2), +g.raft.y.toFixed(2), +g.raft.th.toFixed(3), +g.raft.vx.toFixed(2), +g.raft.vy.toFixed(2)], el: +g.el.toFixed(2), puff: g.pulse.map((p) => (p > 0 ? 1 : 0)), bumps: g.bumps, cp: g.cpHit.filter(Boolean).length };
  }

  settle(success) {
    const g = this.g;
    if (g.phase === 'done') return;
    g.phase = 'done';
    const t = g.el.toFixed(1);
    const rows = g.order.map((s, i) => ({
      seat: s, parts: 0, rank: success ? 1 : 2,
      note: success ? `Cả đội về đích sau ${t} giây 🏁` : 'Hết giờ, phao chưa tới đích ⏰',
      badge: success ? '🏆' : '🦛',
    }));
    this.hooks.emitEvent(this, { kind: 'ht', what: success ? 'win' : 'lose', time: t });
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
      course: g.course, L: LEN, limit: LIMIT_S, snap: this.snapshot(), result: g.result,
    };
    v.deadline = 0; v.turnMs = 0;
    v.seats.forEach((p) => { if (p) p.status = null; });
    return v;
  }
}
