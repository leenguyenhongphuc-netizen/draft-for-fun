// 🔫 Biệt Đội Pum: luật trận bắn súng góc nhìn thứ nhất. Bước 1: sinh tử đội và sinh tử đơn trên sân Ngã Tư.
// Máy nào tự lo bước đi và phát bắn của người đó (bấm là ra ngay, không đợi mạng); máy chủ phòng giữ máu, mạng hạ, bot, lựu đạn, đồng hồ.
// Các bước sau đã thống nhất với chủ nhà:
//  - Zombie V3: một người được chọn làm Hero, vũ khí tốt hơn, bắn làm zombie lùi mạnh.
//  - Zombie V4: một zombie được chọn làm Terminator, ít bị đẩy lùi; bù lại sát thương của người cao hơn V3.
//  - Kỹ năng nhân vật chỉ có ở zombie, sinh tử thì ai cũng như ai.
import { BaseRoom } from './base.js';
import { ray, sees, walk, path, nav, floorAt, SPAWN, SCATTER, EYE, EYE_LOW, HIT, XM, ZM } from './fps-map.js';

export const DT = 1 / 30, HP = 100, GOAL = { team: [20, 30, 40, 50], solo: 20 }, TIME = 300, BACK = 3, SAFE = 1.6;
export const CHARS = ['heo', 'meo', 'tho', 'gau', 'cao', 'soc', 'vit', 'coc', 'nhim', 'cut'];
export const TEAMS = ['Đội Xanh', 'Đội Đỏ'];
/** dmg: thân, head: đầu; gap: giây giữa hai phát; spread: độ tản (radian) đứng yên / thêm khi chạy / thêm mỗi phát; kick: giật lên, ngang */
export const GUNS = {
  ar: { name: 'Súng Cà Rốt', dmg: 25, head: 64, mag: 30, spare: 90, gap: 0.1, load: 2, auto: 1, spread: 0.004, run: 0.028, bloom: 0.0032, max: 0.03, kick: [0.0115, 0.004], speed: 5.2, draw: 0.45 },
  pt: { name: 'Súng Bắp', dmg: 30, head: 70, mag: 12, spare: 48, gap: 0.17, load: 1.4, auto: 0, spread: 0.004, run: 0.016, bloom: 0.008, max: 0.035, kick: [0.018, 0.004], speed: 5.6, draw: 0.3 },
  kn: { name: 'Dao Xương Cá', dmg: 55, back: 100, gap: 0.55, reach: 2.3, speed: 6.1, draw: 0.25 },
  nade: { name: 'Lựu Đạn Dưa', dmg: 115, R: 5.2, fuse: 1.9, n: 1, speed: 5.6, draw: 0.3 },
};
export const WKEYS = ['ar', 'pt', 'kn', 'nade'];
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
export const turn = (a, b) => { const d = (b - a) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
/** Hướng nhìn: yaw 0 nhìn về phía đông (x tăng), pitch dương là ngước lên */
export const dir = (yaw, pit) => ({ x: Math.cos(yaw) * Math.cos(pit), y: Math.sin(pit), z: Math.sin(yaw) * Math.cos(pit) });
export const eye = (p) => p.y + (p.low ? EYE_LOW : EYE);
/** Khoảng giờ để tính là hạ liền tay */
export const multiGap = (n) => (n < 3 ? 6 : 9);

/** Tia trúng người đứng ở p không: trả về [khoảng cách, 1 nếu trúng đầu] hoặc null */
export const HEAD = [0.38, 1.24, 0.98], BODY = [[0.3, 0.3, 0.26], [0.37, 0.6, 0.45], [0.34, 0.86, 0.62]];
const ball = (ox, oy, oz, d, x, y, z, r) => { const a = x - ox, b = y - oy, c = z - oz, t = a * d.x + b * d.y + c * d.z; if (t < 0) return -1; const q = a * a + b * b + c * c - t * t; return q > r * r ? -1 : t - Math.sqrt(r * r - q); };
export function strike(ox, oy, oz, d, p, fat = 0) {
  const i = p.low ? 2 : 1, h = ball(ox, oy, oz, d, p.x, p.y + HEAD[i], p.z, HEAD[0]); let b = -1; for (const q of BODY) { const t = ball(ox, oy, oz, d, p.x, p.y + q[i], p.z, q[0] + fat); if (t >= 0 && (b < 0 || t < b)) b = t; }
  if (h >= 0 && (b < 0 || h <= b + 0.1 + fat)) return [h, 1]; return b >= 0 ? [b, 0] : null;
}
/** Lệch hướng ngẫu nhiên trong hình nón */
export function jitter(yaw, pit, s, rnd = Math.random) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * s; return dir(yaw + (Math.cos(a) * r) / Math.max(0.3, Math.cos(pit)), pit + Math.sin(a) * r); }

const SKILL = [ // bot: dễ, vừa, khó — react: giây mới kịp phản ứng, err: lệch ngắm, turn: tốc độ quay, rest: nghỉ giữa loạt
  { react: 0.75, err: 0.085, turn: 3.2, rest: 0.75, burst: [2, 4] }, { react: 0.45, err: 0.05, turn: 5, rest: 0.45, burst: [3, 6] }, { react: 0.25, err: 0.026, turn: 8, rest: 0.25, burst: [4, 9] }];

export class Match {
  /** who: [{hero, team}], bots: [bool]; mode 'team' | 'solo' */
  constructor(who, bots, { mode = 'team', lv = 1, goal = 30, rnd = Math.random } = {}) {
    Object.assign(this, { mode, lv, goal, rnd, t: -5, over: -1, fx: [], fxId: 1, nades: [], kills: [0, 0], n: 0, noises: [] });
    this.men = who.map((w, ix) => ({ ix, hero: w.hero, next: w.hero, team: mode === 'solo' ? ix : w.team, bot: !!bots[ix], x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, air: false, low: false, yaw: 0, pit: 0, hp: HP, dead: 0, safe: 0, w: 0, act: 0, k: 0, d: 0, hs: 0, dmg: 0, streak: 0, best: 0, multi: 0, multiT: 0, top: 0, by: new Map(), ack: 0, sp: 0, nade: 1, fireT: -9, B: null, ping: 0 }));
    this.men.forEach((p) => this.spawn(p, 1));
  }
  emit(k, o) { this.fx.push({ id: this.fxId++, at: this.n, k, ...o }); }
  foe(a, b) { return a.team !== b.team; }
  spawn(p, first) {
    let s; if (this.mode === 'solo') { let b = -1; for (const q of SCATTER) { let m = 99; for (const o of this.men) if (o !== p && !o.dead && o.sp) m = Math.min(m, hyp(o.x - q[0], o.z - q[2]) + (o.y > 2) * 2); m += this.rnd() * 6; if (m > b) { b = m; s = q; } } s = [s[0], s[1], s[2], Math.atan2(-s[2], -s[0])]; } else { const L = SPAWN[p.team], free = L.filter((q) => !this.men.some((o) => o !== p && !o.dead && o.sp && hyp(o.x - q[0], o.z - q[2]) < 1)); s = first ? L[this.men.filter((o) => o.team === p.team && o.ix < p.ix).length % 8] : (free.length ? free : L)[Math.floor(this.rnd() * (free.length || 8))]; }
    Object.assign(p, { hero: p.next, x: s[0], y: s[1], z: s[2], yaw: s[3], pit: 0, vx: 0, vy: 0, vz: 0, air: false, low: false, hp: HP, dead: 0, safe: SAFE, w: 0, nade: 1, act: 0 }); p.sp++; p.by.clear(); p.B = { mag: { ar: 30, pt: 12 }, seen: 0, tgt: null, way: [], wt: 0, think: this.rnd() * 0.1, err: [0, 0], errT: 0, shots: 0, rest: 0, side: 1, sideT: 0, stuck: 0, last: null, load: 0 };
  }
  hurt(p, n, by, head, w, x, z) {
    if (p.dead || p.safe > 0 || this.over >= 0 || this.t < 0 || (by && by !== p && !this.foe(by, p))) return false;
    const real = Math.min(p.hp, n); p.hp -= n; if (by && by !== p) { by.dmg += real; p.by.set(by.ix, (p.by.get(by.ix) || 0) + real); }
    if (p.bot && by && by !== p) { const B = p.B; B.last = { x: by.x, y: by.y, z: by.z }; if (!B.tgt) { B.tgt = by; B.seen = 0; B.alert = 1.2; } }
    this.emit('hurt', { u: p.ix, by: by ? by.ix : -1, x, z, n: Math.round(real), h: head ? 1 : 0 });
    if (p.hp <= 0) this.die(p, by, head, w); return true;
  }
  die(p, by, head, w) {
    p.hp = 0; p.dead = BACK; p.d++; const cut = p.streak; p.streak = 0; p.multi = 0; let m = 0, s = 0; const self = !by || by === p;
    if (!self) { by.k++; if (head) by.hs++; by.streak++; by.best = Math.max(by.best, by.streak); by.multi = this.t < by.multiT ? by.multi + 1 : 1; by.multiT = this.t + multiGap(by.multi); by.top = Math.max(by.top, by.multi); m = by.multi; s = by.streak; if (this.mode === 'team') this.kills[by.team]++; }
    const one = !self && this.men.reduce((a, q) => a + q.k, 0) === 1 ? 1 : 0; const help = [...p.by].filter(([i, n]) => n >= 35 && (self || i !== by.ix)).map(([i]) => i); help.forEach((i) => { this.men[i].as = (this.men[i].as || 0) + 1; });
    this.emit('kill', { u: p.ix, by: self ? -1 : by.ix, h: head ? 1 : 0, w, m, s, cut, one, x: p.x, y: p.y, z: p.z, as: help });
    const full = this.mode === 'team' ? this.kills.findIndex((k) => k >= this.goal) : this.men.findIndex((q) => q.k >= this.goal); if (full >= 0) this.over = full;
  }
  /** Phát bắn: hits [[ai, trúng đầu]], (x,y,z): chỗ đạn tới */
  shot(p, w, hit, x, y, z) {
    const G = GUNS[w]; if (!G || !G.mag || p.dead || this.t < 0) return; p.act = 4; p.safe = 0; p.fireT = this.t; this.emit('shot', { by: p.ix, w, x, y, z, hit: hit ? 1 : 0 }); this.noise(p);
    if (hit) { const u = this.men[hit[0]]; if (u && u !== p) this.hurt(u, hit[1] ? G.head : G.dmg, p, hit[1], w, p.x, p.z); }
  }
  stab(p, ix, back) { if (p.dead || this.t < 0) return; p.act = 5; p.safe = 0; this.emit('stab', { by: p.ix, hit: ix >= 0 ? 1 : 0 }); const u = this.men[ix]; if (u && hyp(u.x - p.x, u.z - p.z) < 4.5) this.hurt(u, back ? GUNS.kn.back : GUNS.kn.dmg, p, 0, 'kn', p.x, p.z); }
  toss(p, x, y, z, d, pow = 1) { if (p.dead || p.nade < 1 || this.t < 0) return; p.nade--; p.safe = 0; const v = 15 * clamp(pow, 0.35, 1); this.nades.push({ id: this.fxId++, by: p.ix, x, y, z, vx: d.x * v, vy: d.y * v + 2.6, vz: d.z * v, t: GUNS.nade.fuse }); this.emit('toss', { by: p.ix }); }
  noise(p) { this.noises.push({ x: p.x, y: p.y, z: p.z, by: p, t: this.t }); }
  stepNades() {
    this.nades = this.nades.filter((q) => {
      q.t -= DT; q.vy -= 15 * DT; let m = hyp(q.vx, q.vy, q.vz) * DT;
      for (let i = 0; i < 3 && m > 0.0005; i++) { const v = hyp(q.vx, q.vy, q.vz) || 1, dx = q.vx / v, dy = q.vy / v, dz = q.vz / v, l = ray(q.x, q.y, q.z, dx || 1e-9, dy || 1e-9, dz || 1e-9, m + 0.12); if (l >= m + 0.12) { q.x += dx * m; q.y += dy * m; q.z += dz * m; break; } const go = Math.max(0, l - 0.12); q.x += dx * go; q.y += dy * go; q.z += dz * go; m -= go; const a = 'xyz'[HIT.ax]; q['v' + a] *= -0.42; for (const o of 'xyz') if (o !== a) q['v' + o] *= 0.72; if (hyp(q.vx, q.vy, q.vz) < 0.6) { q.vx = q.vz = 0; m = 0; } }
      q.y = Math.max(0.1, q.y); if (q.t > 0) return true; this.boom(q); return false;
    });
  }
  boom(q) {
    const G = GUNS.nade, by = this.men[q.by]; this.emit('boom', { x: q.x, y: q.y, z: q.z }); this.noise({ x: q.x, y: q.y, z: q.z, ...{ ix: -1 } });
    for (const p of this.men) { if (p.dead) continue; const cy = p.y + 0.8, l = hyp(p.x - q.x, cy - q.y, p.z - q.z); if (l > G.R || !(sees(q.x, q.y + 0.15, q.z, p.x, cy, p.z) || sees(q.x, q.y + 0.15, q.z, p.x, p.y + 1.5, p.z))) continue; this.hurt(p, Math.round(G.dmg * (1 - (l / G.R) ** 1.5 * 0.85) * (p === by ? 0.5 : 1)), by, 0, 'nade', q.x, q.z); }
  }
  step() {
    this.n++; this.t += DT; this.fx = this.fx.filter((e) => this.n - e.at < 24); this.noises = this.noises.filter((q) => this.t - q.t < 0.4);
    if (this.over >= 0) return; if (this.t < 0) { return; }
    for (const p of this.men) { if (p.act) p.act--; if (p.dead) { p.dead -= DT; if (p.dead <= 0) this.spawn(p); continue; } if (p.safe > 0) p.safe -= DT; if (p.bot) this.brain(p); }
    this.stepNades();
    if (this.t >= TIME) { if (this.mode === 'team') { if (this.kills[0] !== this.kills[1]) this.over = this.kills[0] > this.kills[1] ? 0 : 1; } else { const L = [...this.men].sort((a, b) => b.k - a.k); if (L.length < 2 || L[0].k > L[1].k) this.over = L[0].ix; } } // hoà thì chơi tiếp, ai hạ trước là thắng
  }
  // ---------- Bot ----------
  spot(p, o) { // thấy được đối thủ: trong tầm nhìn và không bị che
    if (o.dead) return false; const dx = o.x - p.x, dz = o.z - p.z, l = hyp(dx, dz), B = p.B; if (l > 55) return false; if (l > 4 && B.tgt !== o && Math.abs(turn(p.yaw, Math.atan2(dz, dx))) > 1.15) return false; const e = eye(p); return sees(p.x, e, p.z, o.x, o.y + (o.low ? 0.9 : 1.35), o.z) || sees(p.x, e, p.z, o.x, o.y + 0.6, o.z);
  }
  brain(p) {
    const B = p.B, S = SKILL[this.lv], R = this.rnd; B.think -= DT;
    if (B.think <= 0) {
      B.think = 0.1; let best = null, m = 1e9; for (const o of this.men) if (o !== p && this.foe(p, o) && !(o.safe > 0) && this.spot(p, o)) { const l = hyp(o.x - p.x, o.z - p.z) * (o === B.tgt ? 0.6 : 1); if (l < m) { m = l; best = o; } }
      if (best) { if (best !== B.tgt || !B.vis) { if (best !== B.tgt) B.seen = 0; B.tgt = best; } B.vis = true; B.last = { x: best.x, y: best.y, z: best.z }; B.lost = 0; } else if (B.vis || B.tgt) { B.vis = false; B.lost = (B.lost || 0) + 0.1; if (B.lost > 2.5 || B.tgt.dead) { B.tgt = null; B.seen = 0; B.way = []; } }
      if (!B.tgt) for (const q of this.noises) if (q.by.ix >= 0 && this.foe(p, q.by) && hyp(q.x - p.x, q.z - p.z) < 26 && R() < 0.12) { B.last = { x: q.x, y: q.y, z: q.z }; B.way = []; B.goal = B.last; }
    }
    if (B.load > 0) { B.load -= DT; p.act = Math.max(p.act, 0); if (B.load <= 0) B.mag.ar = 30; }
    let wx = 0, wz = 0, low = false, jump = false; const t = B.tgt;
    if (t && (B.vis || B.lost < 0.7)) {
      const dx = t.x - p.x, dz = t.z - p.z, l = hyp(dx, dz) || 1; B.seen += DT; B.errT -= DT; if (B.errT <= 0) { B.errT = 0.25 + R() * 0.3; const k = S.err * (0.55 + 4 / (l + 3)) * (hyp(t.vx, t.vz) > 3 ? 1.35 : 1) * (B.seen < 1 ? 1.4 : 1); B.err = [(R() * 2 - 1) * k, (R() * 2 - 1) * k * 0.8]; }
      const ty = Math.atan2(dz, dx) + B.err[0], ey = eye(p), tp = Math.atan2(t.y + (t.low ? 0.4 : 0.6) - ey, l) + B.err[1], dy = turn(p.yaw, ty), dp = tp - p.pit, mx = S.turn * DT; p.yaw += clamp(dy, -mx, mx) * Math.min(1, 0.35 + Math.abs(dy)); p.pit += clamp(dp, -mx, mx) * 0.5;
      B.sideT -= DT; if (B.sideT <= 0) { B.sideT = 0.5 + R() * 0.9; B.side = R() < 0.25 ? 0 : R() < 0.5 ? 1 : -1; B.duck = R() < 0.14 && l > 8; }
      const f = l > 16 ? 0.55 : l < 5 ? -0.5 : 0; wx = (-dz / l) * B.side * 0.8 + (dx / l) * f; wz = (dx / l) * B.side * 0.8 + (dz / l) * f; low = B.duck;
      B.rest -= DT; const ok = B.vis && B.seen > S.react && Math.abs(turn(p.yaw, ty)) < 0.06 + 0.5 / (l + 2) && B.load <= 0;
      if (ok && B.rest <= 0 && this.t - p.fireT >= GUNS.ar.gap + (B.shots > 4 ? 0.03 : 0)) {
        if (!B.shots) B.shots = S.burst[0] + Math.floor(R() * (S.burst[1] - S.burst[0] + 1)); this.gun(p); B.mag.ar--; B.shots--; if (!B.shots) B.rest = S.rest * (0.6 + R() * 0.8); if (B.mag.ar <= 0) { B.load = GUNS.ar.load; this.emit('load', { by: p.ix }); }
      }
      if (!B.vis && p.nade && l > 8 && l < 20 && R() < 0.02 * this.lv) this.toss(p, p.x, ey, p.z, dir(p.yaw, 0.25), clamp(l / 18, 0.4, 1));
    } else {
      if (!B.way.length) { const N = nav().open; let g = B.last; B.last = null; if (!g || hyp(g.x - p.x, g.z - p.z) < 3) { const E = this.men.filter((o) => this.foe(p, o) && !o.dead), o = E.length && R() < 0.65 ? E[Math.floor(R() * E.length)] : null; g = o ? { x: clamp(o.x + (R() - 0.5) * 16, -XM + 1, XM - 1), y: 0, z: clamp(o.z + (R() - 0.5) * 16, -ZM + 1, ZM - 1) } : N[Math.floor(R() * N.length)]; } B.way = path(p.x, p.y, p.z, g.x, g.y, g.z).slice(1); B.stuck = 0; B.near = 1e9; if (B.mag.ar < 12 && B.load <= 0) { B.load = GUNS.ar.load; this.emit('load', { by: p.ix }); } }
      const q = B.way[0]; if (q) {
        const dx = q.x - p.x, dz = q.z - p.z, l = hyp(dx, dz); if (l < 0.35 && Math.abs(q.y - p.y) < 0.6) { B.way.shift(); B.near = 1e9; B.stuck = 0; } else if (l < B.near - 0.05) { B.near = l; B.stuck = 0; } else if ((B.stuck += DT) > 0.8) { if (B.stuck < 1.2) jump = true; else B.way = []; }
        if (l > 0.01) { wx = dx / l; wz = dz / l; } const a = B.way[Math.min(3, B.way.length - 1)] || q, look = Math.atan2(a.z - p.z, a.x - p.x); if (hyp(a.x - p.x, a.z - p.z) > 0.6) p.yaw += clamp(turn(p.yaw, look), -S.turn * DT, S.turn * DT) * 0.5; p.pit *= 0.9;
      }
    }
    walk(p, wx, wz, GUNS.ar.speed * 0.92, jump, low, DT); p.yaw = turn(0, p.yaw);
  }
  gun(p) { // bot bắn: tính như người, đạn có tản
    const e = eye(p), G = GUNS.ar, d = jitter(p.yaw, p.pit, G.spread + G.run * 0.35, this.rnd), wall = ray(p.x, e, p.z, d.x, d.y, d.z, 80); let hit = null, l = wall; for (const o of this.men) { if (o === p || o.dead || !this.foe(p, o)) continue; const h = strike(p.x, e, p.z, d, o); if (h && h[0] < l) { l = h[0]; hit = [o.ix, h[1]]; } }
    this.shot(p, 'ar', hit, p.x + d.x * l, e + d.y * l, p.z + d.z * l);
  }
  rank() { return this.men.map((p) => p.ix).sort((a, b) => { const x = this.men[a], y = this.men[b]; return y.k - x.k || x.d - y.d || y.dmg - x.dmg; }); }
  snap() {
    const r = (v) => Math.round(v * 100) / 100;
    return { t: r(this.t), over: this.over, k: this.kills, m: this.men.map((p) => [r(p.x), r(p.y), r(p.z), r(p.yaw), r(p.pit), Math.max(0, Math.ceil(p.hp)), (p.air ? 1 : 0) | (p.low ? 2 : 0) | (p.safe > 0 ? 4 : 0) | (p.act ? 8 : 0) | ((p.bot ? p.B.load > 0 : p.load) ? 16 : 0), p.w, p.k, p.d, p.sp, p.dead > 0 ? r(p.dead) : 0, p.ack, CHARS.indexOf(p.hero), p.nade]), g: this.nades.map((q) => [q.id, r(q.x), r(q.y), r(q.z)]), e: this.fx.filter((e) => this.n - e.at < (e.k === 'shot' || e.k === 'hurt' ? 9 : 20)).map(({ at, ...e }) => e) }; // tia đạn chỉ để ngắm: gửi lặp ít lần cho gói tin nhẹ
  }
  summary(who = []) { const L = this.rank(); return { mode: this.mode, t: Math.round(Math.max(0, this.t)), win: this.over, kills: this.kills.slice(), rows: L.map((ix, i) => { const p = this.men[ix]; return { ...(who[ix] || {}), ix, hero: p.hero, team: p.team, rank: i + 1, k: p.k, d: p.d, as: p.as || 0, hs: p.hs, best: p.best, multi: p.top, dmg: Math.round(p.dmg) }; }) }; }
}

// ---------- Phòng ----------
export class FpsRoom extends BaseRoom {
  static GAME = 'fps';
  static MAX = 8;
  minPlayers() { return 1; }
  /** Luật ván: mode, n (số người mỗi đội, hoặc cả sân khi đấu đơn), lv (bot 0..2) */
  conf() { const c = this.meta.c || {}, mode = c.mode === 'solo' ? 'solo' : 'team', h = this.humans().length; let n = [1, 2, 3, 4].includes(c.n) ? c.n : 3; n = Math.max(n, Math.ceil(h / 2)); return { mode, n, seats: mode === 'solo' ? Math.max(4, n * 2) : n * 2, lv: [0, 1, 2].includes(c.lv) ? c.lv : 1 }; }
  fill() {
    const S = this.seats, st = this.state; S.forEach((p, i) => { if (p && p.leftMidGame) S[i] = null; }); const n = this.conf().seats; for (let i = S.length - 1; i >= 0 && this.playerCount() > n; i--) if (S[i] && S[i].isBot) S[i] = null;
    this.state = 'waiting'; while (this.playerCount() < n && !this.addBot()); this.state = st;
  }
  start() { if (this.state === 'playing') return 'Ván đang diễn ra'; this.fill(); return super.start(); }
  inGame(s) { return !!(this.g && this.g.order && this.g.order.includes(s)); }
  /** Nhân vật và đội của từng ghế; người thật giữ lựa chọn cũ */
  picks() {
    const M = (this.meta.p ||= {}), out = this.seats.map((p, i) => (p ? { hero: !p.isBot && CHARS.includes(M[p.id]?.hero) ? M[p.id].hero : '', team: !p.isBot && [0, 1].includes(M[p.id]?.team) ? M[p.id].team : -1, bot: !!p.isBot, i } : null)), L = out.filter(Boolean), n = this.conf().n, cnt = (t) => L.filter((x) => x.team === t).length;
    for (const t of [0, 1]) while (cnt(t) > n) L.filter((x) => x.team === t).pop().team = -1; L.sort((a, b) => a.bot - b.bot).forEach((x) => { if (x.team < 0) x.team = cnt(0) <= cnt(1) ? 0 : 1; });
    const used = new Set(L.map((x) => x.hero)); L.forEach((x) => { if (!x.hero) { x.hero = CHARS.find((k) => !used.has(k)) || CHARS[x.i % 10]; used.add(x.hero); } }); return out;
  }
  begin() {
    const c = this.conf(), P = this.picks(), order = P.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); this.g = { phase: 'fight', id: Date.now(), order, picks: P, mode: c.mode, lv: c.lv, goal: c.mode === 'solo' ? GOAL.solo : GOAL.team[c.n - 1] };
    nav(); this.match = new Match(order.map((i) => P[i]), order.map((i) => this.botSeat(this.seats[i])), { mode: c.mode, lv: c.lv, goal: this.g.goal }); this.last = performance.now(); this.acc = 0; this.nf = 0; this.hooks.emitState(this); clearInterval(this.iv); this.iv = setInterval(() => this.loop(), 1000 / 30);
  }
  resume() { this.state = 'waiting'; this.g = null; } // chủ phòng tải lại trang: trận đang bắn không giữ được
  destroy() { super.destroy(); clearInterval(this.iv); this.iv = null; }
  serialize() { return { ...super.serialize(), g: this.g ? { ...this.g } : null }; }
  botSeat(p) { return !p || p.isBot || !p.connected || !!p.leftMidGame; }
  onFrame() { if (this.g?.phase === 'fight' && this.match) this.loop(); }
  loop() {
    const M = this.match, g = this.g; if (!M || g.phase !== 'fight') return; const now = performance.now(); this.acc = Math.min(0.2, this.acc + (now - this.last) / 1000); this.last = now; let n = 0;
    while (this.acc >= DT) { this.acc -= DT; g.order.forEach((i, ix) => { const b = this.botSeat(this.seats[i]), p = M.men[ix]; if (p.bot !== b) { p.bot = b; p.w = 0; } }); M.step(); n++; }
    if (n) { this.nf++; this.hooks.fast?.(this, M.snap(), this.nf); } if (M.over >= 0) this.done();
  }
  /** Máy khách gửi: p [x,y,z,yaw,pitch,cờ,vũ khí], sp: lần hồi sinh đang ở, c: các việc đã làm (gửi lặp tới khi được xác nhận) */
  onFast(seat, d) {
    const M = this.match, p = M && this.g?.order && M.men[this.g.order.indexOf(seat)]; if (!p || p.bot || !d || this.g.phase !== 'fight') return; const N = (v) => (Number.isFinite(v) ? v : 0);
    if (Array.isArray(d.p) && d.sp === p.sp && !p.dead && !(d.q < p.q)) { p.q = d.q; const [x, y, z, a, b, f, w] = d.p.map(N); const ox = p.x, oz = p.z; p.x = clamp(x, -XM, XM); p.y = clamp(y, 0, 9); p.z = clamp(z, -ZM, ZM); p.vx = (p.x - ox) / DT; p.vz = (p.z - oz) / DT; p.yaw = a; p.pit = b; p.air = !!(f & 1); p.low = !!(f & 2); p.load = !!(f & 16); p.w = clamp(w | 0, 0, 3); }
    for (const c of Array.isArray(d.c) ? d.c.slice(0, 24) : []) {
      if (!(c[0] === p.ack + 1)) continue; p.ack = c[0]; const [, k, a, b, x, y, z] = c; // làm đúng thứ tự, không làm hai lần
      if (k === 1) this.shoot(p, a, b, N(x), N(y), N(z)); else if (k === 2) M.stab(p, Number.isInteger(a) ? a : -1, b); else if (k === 3 && Array.isArray(a)) { const [px, py, pz, yw, pt, pw] = a.map(N); M.toss(p, px, py, pz, dir(yw, pt), pw); } else if (k === 4 && CHARS.includes(a)) { p.next = a; if (M.t < 0) p.hero = a; } else if (k === 5) M.emit('load', { by: p.ix });
    }
  }
  shoot(p, w, hit, x, y, z) { this.match.shot(p, w === 1 ? 'pt' : 'ar', Array.isArray(hit) ? hit : null, x, y, z); }
  done() {
    clearInterval(this.iv); this.iv = null; const M = this.match, g = this.g, w = M.over; g.phase = 'done'; g.win = w; const sum = (this.meta.sum = M.summary(g.order.map((i) => ({ seat: i, name: this.seats[i] ? this.seats[i].name : 'Người chơi', bot: this.botSeat(this.seats[i]) })))); this.hooks.emitState(this);
    const n = M.men.length; this.setTimer('end', 4200, () => { const L = sum.rows.map((r) => ({ seat: r.seat, parts: g.mode === 'team' ? (r.team === w ? 1 : -1) : r.rank === 1 ? n - 1 : -1, rank: g.mode === 'team' ? (r.team === w ? 1 : 2) : r.rank, badge: r.rank === 1 ? '⭐' : '', note: `Hạ ${r.k}, bị hạ ${r.d}, trúng đầu ${r.hs}` })); this.finish(L.filter((x) => this.seats[x.seat])); });
  }
  action(seat, p = {}) {
    const S = this.seats[seat]; if (!S) return null; const P = (this.meta.p ||= {}), me = (P[S.id] ||= {});
    if (this.state === 'playing') return null;
    if (p.a === 'conf') { if (S.id !== this.hostId) return 'Chỉ chủ phòng mới đổi được nha'; const c = { ...(this.meta.c || {}) }; if (['team', 'solo'].includes(p.mode)) c.mode = p.mode; if ([1, 2, 3, 4].includes(p.n)) { if (this.humans().length > p.n * 2) return `Phòng đang có ${this.humans().length} người, không xếp vừa`; c.n = p.n; } if ([0, 1, 2].includes(p.lv)) c.lv = p.lv; this.meta.c = c; } else if (p.a === 'hero' && CHARS.includes(p.h)) me.hero = p.h; else if (p.a === 'team') { const now = this.picks()[seat].team, to = 1 - now, n = this.conf().n; if (this.picks().filter((x) => x && !x.bot && x.team === to).length >= n) return 'Đội bên kia đủ người thật rồi'; me.team = to; } else return null;
    this.hooks.emitState(this); return null;
  }
  viewFor(id) {
    const v = this.baseView(id), g = this.g, c = this.conf();
    v.fp = this.state === 'playing' && g ? { phase: g.phase, id: g.id, order: g.order, picks: g.picks, mode: g.mode, goal: g.goal, win: g.win ?? -1, sum: g.phase === 'done' ? this.meta.sum : null } : { phase: 'wait', picks: this.picks(), ...c, sum: this.state === 'ended' ? this.meta.sum || null : null }; return v;
  }
}
