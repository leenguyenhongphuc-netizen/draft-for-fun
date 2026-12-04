// 🛶 ĐUA THUYỀN GIẤY — 2–4 người chèo thuyền giấy xuôi sông, tránh đá, xoáy nước, nhặt ⭐ tăng tốc.
// - Chạm nút CHÈO (hoặc Space) để tăng tốc; giữ ◀ ▶ (hoặc phím mũi tên) để lái.
// - Máy chủ phòng tính vật lý, gửi vị trí cho mọi người khoảng 10 lần mỗi giây.
// - Ai về đích trước là hạng nhất. Chỉ để vui, không tính xu.
import { BaseRoom } from './base.js';

export const TRACK_L = 1000;     // độ dài đường đua (mét)
export const TICK = 50;          // ms giữa 2 lần tính vật lý
export const COUNT_MS = 3000;    // đếm ngược trước khi xuất phát
export const LANE_MAX = 0.95;    // lệch khỏi tâm sông tối đa (1 = mép sông)
const VMAX = 46, VBOOST = 60, IMPULSE = 9, DECAY = 0.9;
const END_GRACE = 12000;         // sau khi có người về đích, chờ thêm bao lâu

/** Độ cong của sông theo quãng đường (chỉ để vẽ và để bot lái) */
export const curve = (s) => 0.7 * Math.sin(s / 120);

/** Đường đua ngẫu nhiên có hạt giống: mọi máy dựng cùng một đường */
export function makeTrack(seed) {
  let a = (seed >>> 0) || 1;
  const R = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const obs = [], stars = [];
  for (let s = 110; s < TRACK_L - 80; s += 30 + R() * 22) {
    const r = +(R() * 1.5 - 0.75).toFixed(2);
    obs.push({ s: Math.round(s), r, type: R() < 0.5 ? 'rock' : R() < 0.5 ? 'log' : 'whirl' });
    if (R() < 0.35) obs.push({ s: Math.round(s + 4), r: -r, type: 'rock' }); // hai chướng ngại nhưng chừa lối đi
    if (R() < 0.6) stars.push({ s: Math.round(s + 15), r: +(R() * 1.5 - 0.75).toFixed(2) });
  }
  obs.sort((x, y) => x.s - y.s);
  return { L: TRACK_L, obs, stars, cps: [0.25, 0.5, 0.75].map((f) => Math.round(TRACK_L * f)), seed };
}

const newBoat = (seat) => ({ seat, s: 0, r: 0, v: 0, st: 0, bo: 0, steer: 0, hit: [], got: [], cp: 0, done: false, ft: 0 });
const HIT = { rock: [0.35, 0.9], log: [0.6, 0], whirl: [0.5, 1.3] };

export class BoatRoom extends BaseRoom {
  static GAME = 'boat';
  static MAX = 4;
  minPlayers() { return 2; }
  inGame(s) { return !!(this.g && this.g.inGame && this.g.inGame[s]); }

  begin() {
    const inGame = this.seats.map((p) => !!p);
    const seed = 1 + Math.floor(Math.random() * 2147483646);
    this.g = { inGame, phase: 'count', startAt: Date.now() + COUNT_MS, track: makeTrack(seed), boats: {}, endAt: 0, order: null };
    this.seats.forEach((p, s) => { if (p && inGame[s]) this.g.boats[s] = newBoat(s); });
    this.startLoop();
    this.hooks.emitState(this);
  }
  resume() { if (this.g && this.g.phase !== 'done') this.startLoop(); }

  startLoop() {
    clearInterval(this.raceIv);
    this._last = Date.now(); this.tickN = 0;
    this.raceIv = setInterval(() => this.tick(), TICK);
  }
  destroy() { super.destroy(); clearInterval(this.raceIv); this.raceIv = null; }

  tick() {
    const g = this.g;
    if (!g || this.state !== 'playing' || g.phase === 'done') return;
    const now = Date.now();
    if (g.phase === 'count') {
      if (now < g.startAt) { if (this.tickN++ % 4 === 0) this.broadcast(); this._last = now; return; }
      g.phase = 'race';
      this._last = g.startAt;
      this.hooks.emitEvent(this, { kind: 'bt', what: 'go' });
    }
    const dt = Math.min(0.1, Math.max(0, (now - this._last) / 1000));
    this._last = now;
    const boats = Object.values(g.boats);
    boats.forEach((b) => { if (!b.done && this.isAuto(b.seat)) this.botThink(b, dt); });
    boats.forEach((b) => this.step(b, dt, now));
    if (!g.endAt && boats.some((b) => b.done)) g.endAt = now + END_GRACE;
    if (boats.every((b) => b.done) || (g.endAt && now >= g.endAt)) return this.settle();
    if (this.tickN++ % 2 === 0) this.broadcast();
  }

  step(b, dt, now) {
    const g = this.g;
    if (b.done) return;
    if (b.st > 0) { b.st -= dt; b.v *= Math.pow(0.45, dt); }
    if (b.bo > 0) b.bo -= dt;
    b.v -= b.v * DECAY * dt;                                  // nước cản
    const cap = b.bo > 0 ? VBOOST : VMAX;
    b.v = Math.min(cap, Math.max(0, b.v));
    b.r += b.steer * 1.2 * dt * (b.v > 5 ? 1 : 0.5);
    if (Math.abs(b.r) > LANE_MAX) { b.r = Math.sign(b.r) * LANE_MAX; b.v *= Math.pow(0.6, dt); } // đập vào bờ
    b.s += b.v * dt;
    g.track.obs.forEach((o, i) => {
      if (b.hit.includes(i) || Math.abs(b.s - o.s) > 2.2 || Math.abs(b.r - o.r) > 0.2) return;
      b.hit.push(i);
      const [k, stun] = HIT[o.type];
      b.v *= k; b.st = Math.max(b.st, stun);
      this.hooks.emitEvent(this, { kind: 'bt', what: 'hit', seat: b.seat, type: o.type });
    });
    g.track.stars.forEach((st, i) => {
      if (b.got.includes(i) || Math.abs(b.s - st.s) > 2.5 || Math.abs(b.r - st.r) > 0.22) return;
      b.got.push(i);
      b.bo = 2.2; b.v = Math.min(VBOOST, b.v + 8);
      this.hooks.emitEvent(this, { kind: 'bt', what: 'star', seat: b.seat });
    });
    if (b.cp < g.track.cps.length && b.s >= g.track.cps[b.cp]) {
      b.cp++;
      this.hooks.emitEvent(this, { kind: 'bt', what: 'cp', seat: b.seat, n: b.cp });
    }
    if (b.s >= g.track.L) {
      b.s = g.track.L; b.done = true; b.ft = now - g.startAt; b.v = 0;
      this.hooks.emitEvent(this, { kind: 'bt', what: 'fin', seat: b.seat, ft: b.ft });
    }
  }

  /** Bot: chèo đều theo nhịp riêng, né chướng ngại phía trước, giữ giữa sông */
  botThink(b, dt) {
    const g = this.g;
    b.nt = (b.nt || 0) - dt;
    if (b.skill == null) b.skill = 3 + Math.random() * 1.6;
    if (b.nt <= 0 && b.st <= 0) { this.action(b.seat, { a: 'paddle' }); b.nt = (1 / b.skill) * (0.7 + Math.random() * 0.6); }
    let danger = null;
    for (let i = 0; i < g.track.obs.length; i++) {
      const o = g.track.obs[i];
      if (o.s > b.s + 26) break;
      if (o.s > b.s + 1 && !b.hit.includes(i) && Math.abs(o.r - b.r) < 0.3) { danger = o; break; }
    }
    if (danger) b.steer = b.r >= danger.r ? 1 : -1;
    else b.steer = Math.abs(b.r) > 0.3 ? -Math.sign(b.r) * 0.6 : 0;
  }

  broadcast() {
    this.hooks.emitEvent(this, { kind: 'bt', boats: this.snapshot() });
  }
  snapshot() {
    return Object.values(this.g.boats).map((b) => [b.seat, +b.s.toFixed(1), +b.r.toFixed(2), +b.v.toFixed(1), b.st > 0 ? 1 : 0, b.bo > 0 ? 1 : 0, b.done ? 1 : 0, Math.round(b.ft), b.cp]);
  }

  settle() {
    const g = this.g;
    if (g.phase === 'done') return;
    g.phase = 'done';
    const sorted = Object.values(g.boats).sort((a, b) => (a.done && b.done ? a.ft - b.ft : a.done ? -1 : b.done ? 1 : b.s - a.s));
    g.order = sorted.map((b) => b.seat);
    const rows = sorted.map((b, i) => ({
      seat: b.seat, parts: 0, rank: i + 1,
      note: b.done ? `về đích ${(b.ft / 1000).toFixed(1)} giây` : `còn ${Math.round(b.s)} mét`,
      badge: i === 0 ? '🏆' : i === 1 ? '🥈' : i === 2 ? '🥉' : '🛶',
    }));
    this.finish(rows);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu';
    const b = g.boats[s];
    if (p.a === 'paddle') {
      if (!b || g.phase !== 'race' || b.done || b.st > 0) return null;
      b.v = Math.min(VBOOST, b.v + IMPULSE * (b.bo > 0 ? 0.7 : 1));
      return null;
    }
    if (p.a === 'steer') {
      if (b) b.steer = Math.max(-1, Math.min(1, +p.v || 0));
      return null;
    }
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
    v.bt = { phase: g.phase, startAt: g.startAt, track: g.track, mine: v.mySeat, boats: this.snapshot(), order: g.order };
    v.deadline = 0; v.turnMs = 0;
    v.seats.forEach((p) => { if (p) p.status = null; });
    return v;
  }
}
