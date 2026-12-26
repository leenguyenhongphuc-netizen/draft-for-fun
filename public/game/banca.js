// 🐠 BẮN CÁ ĐẠI DƯƠNG (1–4 người) — cả phòng chung một vùng biển, mỗi viên đạn trừ thẳng xu, hạ được cá thì nhận xu.
// - Chủ phòng giữ đàn cá, xu và chuyện cá có bị hạ không. Đường bơi là công thức theo thời gian nên máy nào cũng thấy cá đúng một chỗ.
// - Máy nào bắn thì máy đó xét đạn chạm con nào (thấy trúng là trúng), chủ phòng quay kết quả. Đạn trượt vì cá vừa bị người khác hạ thì trả lại xu.
// - Xu tính bằng tổng lãi lỗ cộng dồn của từng người, gửi lặp lại, nên rớt mạng vài nhịp cũng không sai ví.
import { BaseRoom } from './base.js';

export const HW = 9, HH = 16, BV = 24;                       // biển dọc: nửa bề ngang, nửa bề cao, tốc độ đạn
export const BETS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
// Ai cũng thấy mình ngồi dưới đáy màn hình, người khác ở trên, trái, phải. Đường đạn tính từ chỗ dưới đáy, máy khác chỉ vẽ lại theo hướng của mình.
export const GUN = { x: 0, y: -HH * 0.76 };
// Súng: mức đạn cao nhất, số viên mỗi giây, bán kính lưới, số cá dính tối đa
export const GUNS = [
  { id: 'nuoc', name: 'Súng Nước', price: 0, max: 10, rate: 3.6, net: 0.8, n: 1, tip: 'Súng tặng cho mọi nhà' },
  { id: 'bong', name: 'Súng Bong Bóng', price: 5000, max: 50, rate: 3.9, net: 1.0, n: 2, tip: 'Lưới chụp được 2 con' },
  { id: 'so', name: 'Súng Vỏ Sò', price: 20000, max: 100, rate: 4.2, net: 1.15, n: 2, tip: 'Bắn nhanh hơn, lưới rộng hơn' },
  { id: 'sanho', name: 'Súng San Hô', price: 80000, max: 200, rate: 4.4, net: 1.3, n: 3, tip: 'Hai nòng, lưới chụp 3 con' },
  { id: 'sua', name: 'Súng Sứa Điện', price: 250000, max: 500, rate: 4.7, net: 1.45, n: 3, tip: 'Đạn điện, lưới giật tím' },
  { id: 'map', name: 'Súng Cá Mập', price: 800000, max: 1000, rate: 5, net: 1.65, n: 4, tip: 'Lưới lớn chụp 4 con' },
  { id: 'rong', name: 'Súng Rồng Vàng', price: 2500000, max: 5000, rate: 5.4, net: 1.9, n: 4, tip: 'Mạnh nhất biển, mức đạn tới 5.000' },
];
export const TRAILS = [
  { id: 'bot', name: 'Bọt Biển', price: 0 }, { id: 'dao', name: 'Hoa Đào', price: 10000 }, { id: 'phao', name: 'Pháo Hoa', price: 50000 },
  { id: 'sao', name: 'Sao Băng', price: 120000 }, { id: 'cauvong', name: 'Cầu Vồng', price: 300000 }, { id: 'lua', name: 'Rồng Lửa', price: 900000 },
];
export const HATS = [
  { id: 'khong', name: 'Để đầu trần', price: 0 }, { id: 'nonla', name: 'Nón Lá', price: 8000 }, { id: 'kinh', name: 'Kính Lặn', price: 15000 }, { id: 'khan', name: 'Khăn Đóng', price: 40000 },
  { id: 'thuyen', name: 'Mũ Thuyền Trưởng', price: 80000 }, { id: 'lan', name: 'Đầu Lân', price: 400000 }, { id: 'vua', name: 'Vương Miện', price: 1000000 },
];
export const GEAR = { gun: GUNS, fx: TRAILS, hat: HATS };
// v: hạ được thì nhận v lần tiền đạn; a, b: nửa dài, nửa cao; s: tốc độ bơi; g: đi theo đàn mấy con
export const FISH = {
  com: { name: 'Cá Cơm', v: 2, a: 0.62, b: 0.32, s: 3.4, g: [9, 14] }, he: { name: 'Cá Hề', v: 3, a: 0.78, b: 0.46, s: 2.7, g: [4, 7] },
  xanh: { name: 'Cá Đuôi Gai', v: 4, a: 0.86, b: 0.6, s: 2.9, g: [4, 7] }, noc: { name: 'Cá Nóc', v: 6, a: 0.85, b: 0.72, s: 1.8, g: [1, 3] },
  ngua: { name: 'Cá Ngựa', v: 8, a: 0.62, b: 1.1, s: 1.6, g: [1, 3] }, sua: { name: 'Sứa Đèn', v: 10, a: 0.9, b: 1.1, s: 1.4, g: [2, 4] },
  muc: { name: 'Mực Ống', v: 12, a: 1.3, b: 0.55, s: 3.0, g: [1, 3] }, rua: { name: 'Rùa Biển', v: 15, a: 1.4, b: 0.8, s: 1.7, g: [1, 2] },
  den: { name: 'Cá Lồng Đèn', v: 18, a: 1.35, b: 0.95, s: 1.9, g: [1, 2] }, duoi: { name: 'Cá Đuối', v: 20, a: 1.8, b: 0.75, s: 2.4, g: [1, 2] },
  chep: { name: 'Cá Chép Lì Xì', v: 25, a: 1.6, b: 0.8, s: 2.3, g: [1, 1], bag: [10, 15, 20, 30, 50] }, ruong: { name: 'Rương Báu', v: 25, a: 1.15, b: 0.95, s: 1.1, g: [1, 1], bag: [10, 15, 20, 30, 50] },
  heo: { name: 'Cá Heo Pum', v: 30, a: 2.1, b: 0.9, s: 3.1, g: [1, 2] }, map: { name: 'Cá Mập', v: 40, a: 2.9, b: 1.05, s: 2.7, g: [1, 1] }, voi: { name: 'Cá Voi', v: 60, a: 3.9, b: 1.7, s: 1.5, g: [1, 1] },
  Bmap: { name: 'Vua Cá Mập', boss: 1, v: 0, a: 4.7, b: 1.75, s: 0 }, Bbt: { name: 'Bạch Tuộc Tím', boss: 1, v: 0, a: 3.3, b: 3.0, s: 0 }, Brong: { name: 'Rồng Vàng', boss: 1, v: 0, a: 6.2, b: 1.5, s: 0 },
};
export const SEAS = [
  { id: 'sanho', name: 'Vịnh San Hô', boss: 'Bmap', w: { com: 5, he: 6, xanh: 6, noc: 4, ngua: 3, rua: 3, duoi: 2, heo: 1.6, map: 1, ruong: 0.9, chep: 0.8, muc: 1.5 } },
  { id: 'dem', name: 'Vực Sứa Đêm', boss: 'Bbt', w: { com: 4, xanh: 4, noc: 3, ngua: 3, sua: 6, muc: 4, den: 4, duoi: 2.4, map: 1.2, voi: 0.9, ruong: 0.9, chep: 0.8 } },
  { id: 'longcung', name: 'Long Cung Ngày Tết', boss: 'Brong', w: { com: 4, he: 5, xanh: 4, noc: 3, ngua: 3, sua: 2, rua: 3, den: 3, chep: 3, heo: 1.8, voi: 0.9, ruong: 1.4 } },
];
export const SEA_S = 66, BOSS_S = 42, TIDE_S = 4, FULL = 70, ICE_S = 5, ICE_CD = 25, ICE_COST = 10;
const BASE = 0.86, LASER = 0.1;                            // tỉ lệ trả xu của đạn thường, phần để dành cho Siêu Pháo
export const luck = (gun) => BASE + gun * 0.008;
/** Sức hạ gục: súng xịn và đạn lớn thì cá gục nhanh hơn hẳn */
export const power = (gun, bet) => 1.3 + gun * 0.25 + bet * 0.12;
/** Cá giá v lần, bắn bằng sức pw thì nhận mấy lần tiền đạn. Hạ nhanh gấp mấy thì tiền mỗi con giảm tương ứng, nên tính trên mỗi xu bắn ra vẫn công bằng cho mọi súng */
export const worth = (v, pw) => 1 + (v - 1) / pw;
const AIM = 0.7;                                           // con bị ngắm trúng hưởng 70% sức đạn, cá dính lưới chia phần còn lại
const betAt = (n) => Math.max(0, BETS.findLastIndex((b) => b <= n));
const rnd = (a, b) => a + Math.random() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1)), pick = (a) => a[Math.floor(Math.random() * a.length)];
const r2 = (v) => Math.round(v * 100) / 100;

/** Chỗ của cá lúc T. f = [id, loài, T bắt đầu, thời gian bơi, x0,y0, x1,y1, x2,y2, x3,y3, lệch x, lệch y] */
export function where(f, T, o = {}) {
  const t = T - f[2]; o.u = t / f[3];
  if (FISH[f[1]].boss) {                                     // trùm: bơi vào, lượn qua lại, hết giờ thì đi
    const inn = Math.min(1, t / 4), out = Math.max(0, (t - f[3] + 4) / 4), e = inn * inn * (3 - 2 * inn);
    o.x = (1 - e) * -18 + Math.sin(t * 0.55 - 0.7) * 4.6 * e + out * out * 22; o.y = Math.sin(t * 0.27) * 6.4 * e + 1.5; return o;
  }
  const u = Math.max(0, Math.min(1, o.u)), v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
  o.x = a * f[4] + b * f[6] + c * f[8] + d * f[10] + f[12]; o.y = a * f[5] + b * f[7] + c * f[9] + d * f[11] + f[13] + Math.sin(T * 1.3 + f[0]) * 0.16; return o;
}
/** Độ dài thật của đường bơi */
function lenOf(P) { const f = [0, 'com', 0, 1, ...P, 0, 0], a = {}, b = {}; let L = 0; where(f, 0, a); for (let i = 1; i <= 16; i++) { where(f, i / 16, b); L += Math.hypot(b.x - a.x, b.y - a.y); a.x = b.x; a.y = b.y; } return L; }
const wa = {}, wb = {};
/** Chỗ và hướng bơi */
export function pose(f, T, o = {}) { where(f, T, wa); where(f, T + 0.12, wb); o.x = wa.x; o.y = wa.y; o.u = wa.u; o.dx = wb.x - wa.x; o.dy = wb.y - wa.y; return o; }
/** Điểm (x, y) có chạm cá không; pad: nới thêm */
export function touch(p, k, x, y, pad = 0) {
  const F = FISH[k], up = k === 'ngua' || k === 'sua' || k === 'Bbt' || k === 'ruong', l = Math.hypot(p.dx, p.dy) || 1, c = up ? 1 : p.dx / l, s = up ? 0 : p.dy / l, X = x - p.x, Y = y - p.y;
  return ((X * c + Y * s) / (F.a + pad)) ** 2 + ((-X * s + Y * c) / (F.b + pad)) ** 2 < 1;
}
/** Điểm ngắm trên biển, để máy khác vẽ đạn bay tới đúng chỗ đó */
const spot = (ang, x, y) => (Number.isFinite(x) && Number.isFinite(y) ? [Math.max(-HW, Math.min(HW, x)), Math.max(-HH, Math.min(HH, y))] : [GUN.x + Math.cos(ang) * 14, GUN.y + Math.sin(ang) * 14]);
export const maxBet = (gun) => GUNS[gun].max;

/** Vùng biển đang chơi: chỉ chạy ở máy chủ phòng */
export class Sea {
  constructor(pay, coins) {
    this.pay = pay; this.coins = coins; this.T = 0; this.now = 0; this.ice = 0; this.sea = 0; this.at = 0; this.ph = 'swim'; this.fish = new Map(); this.p = [null, null, null, null]; this.ev = []; this.eid = 0; this.fid = 0; this.next = 0; this.boss = null; this.after = 0; this.fullAt = -9; this.jobs = [];
  }
  emit(...a) { this.ev.push({ t: this.now, d: [++this.eid, ...a] }); }
  sit(i, bot) { this.p[i] = { net: 0, gun: 0, fx: 0, hat: 0, bet: 0, ang: Math.PI / 2, en: 0, es: 0, seq: 0, tok: 3, bl: new Map(), iceAt: -99, shotAt: -99, bot, think: 0, bn: 0, spent: 0, won: 0 }; }
  // ---------- Đàn cá ----------
  add(k, path, dur, ox = 0, oy = 0, delay = 0) { const f = [++this.fid, k, r2(this.T + delay), r2(dur), ...path.map(r2), r2(ox), r2(oy)]; this.fish.set(f[0], f); this.emit('f', f); return f; }
  path(m) { // từ mép này sang mép kia, có khi trồi lên hay lặn xuống
    const s = Math.random() < 0.5 ? 1 : -1, x = HW + 2 + m, Y = () => rnd(-9, 12.5), r = Math.random(), y0 = Y();
    if (r < 0.2) { const q = Math.random() < 0.6 ? 1 : -1, x0 = rnd(-6, 6); return [x0, q * (HH + 1.5 + m), rnd(-13, 13), q * 5, rnd(-13, 13), -q * 5, s * x, -q * rnd(2, 9)]; } // từ trên hoặc dưới lượn vào
    if (r < 0.36) return [-s * x, y0, s * 15, y0 + rnd(-3, 3), s * 15, Y(), -s * x, Y()];                     // bơi vào rồi quay đầu
    if (r < 0.66) { const a = rnd(5, 12), b = rnd(-9, -3), up = Math.random() < 0.5; return [-s * x, up ? b : a, s * 14, up ? b + 2 : a - 2, -s * 14, up ? a - 2 : b + 2, s * x, up ? a : b]; } // lượn chữ S qua cả biển
    return [-s * x, y0, -s * rnd(1, 5), Y(), s * rnd(1, 5), Y(), s * x, Y()];
  }
  spawn() {
    const w = SEAS[this.sea].w, ks = Object.keys(w), big = [...this.fish.values()].filter((f) => FISH[f[1]].v >= 25).length;
    let r = Math.random() * ks.reduce((a, k) => a + w[k], 0), k = ks[0]; for (const q of ks) { r -= w[q]; if (r <= 0) { k = q; break; } }
    if (FISH[k].v >= 25 && big >= 4) k = 'com';
    const F = FISH[k], n = irnd(...F.g), P = this.path(F.a), len = lenOf(P), dur = len / (F.s * rnd(0.88, 1.12));
    if (n >= 6 && Math.random() < 0.35) { const R = 0.5 + n * 0.13; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; this.add(k, P, dur, Math.cos(a) * R * 1.5, Math.sin(a) * R); } return; } // xếp vòng tròn
    for (let i = 0; i < n; i++) this.add(k, P, dur, 0, ((i % 3) - 1) * F.b * 2.1 * (n > 1 ? 1 : 0) + rnd(-0.2, 0.2), i * F.a * (n > 5 ? 0.62 : 1.3) / F.s);
  }
  goto(ph) { this.ph = ph; this.at = this.now; this.emit('p', ph, this.sea); }
  step(dt) {
    this.now += dt; if (this.ice > 0) this.ice -= dt; else this.T += dt;
    this.jobs = this.jobs.filter((j) => { if (this.now < j.t) return true; j.fn(); return false; });
    for (const [id, f] of this.fish) if (this.T > f[2] + f[3]) { this.fish.delete(id); if (this.boss && this.boss.id === id) this.endBoss(false); }
    const e = this.now - this.at;
    if (this.ph === 'swim') {
      if (this.now > this.next && this.fish.size < 34 && this.ice <= 0) { this.spawn(); this.next = this.now + (this.fish.size < 16 ? 0.3 : rnd(0.7, 1.4)); }
      if (e > SEA_S) { this.goto('boss'); const k = SEAS[this.sea].boss, n = Math.max(1, this.p.filter((p) => p && this.now - p.shotAt < 20).length), f = this.add(k, [0, 0, 0, 0, 0, 0, 0, 0], BOSS_S, 0, 0, 2.2); this.boss = { id: f[0], hp: 58 * n, max: 58 * n, by: [0, 0, 0, 0] }; }
    } else if (this.ph === 'boss') { if (this.now > this.next && this.fish.size < 12 && this.ice <= 0) { this.spawn(); this.next = this.now + rnd(1.2, 2.2); } if (!this.boss && this.now > this.after) this.goto('tide'); }
    else if (e > TIDE_S) { this.sea = (this.sea + 1) % SEAS.length; this.fish.clear(); this.next = this.now + 0.4; this.goto('swim'); }
    this.p.forEach((p, i) => { if (!p) return; p.tok = Math.min(8, p.tok + dt * GUNS[p.gun].rate * 1.15); for (const [n, b] of p.bl) if (this.now - b.t > 14) { p.bl.delete(n); this.gain(i, b.bet, 0); } if (p.bot) this.bot(i, p); }); // đạn lạc quá lâu thì trả lại xu
    this.ev = this.ev.filter((x) => this.now - x.t < 0.62);
  }
  gain(i, n, win = n) { const p = this.p[i]; p.net += n; if (win > 0) p.won += win; this.pay(i, n); }
  // ---------- Bắn ----------
  shoot(i, n, ang, lock, tx, ty) {
    const p = this.p[i], bet = BETS[p.bet]; if (!p || p.tok < 1 || this.coins(i) < bet || this.ph === 'tide' || !Number.isFinite(ang)) return false;
    p.tok--; p.net -= bet; p.spent += bet; this.pay(i, -bet); p.ang = ang; p.shotAt = this.now; p.bl.set(n, { bet, t: this.now, gun: p.gun, pw: power(p.gun, p.bet) }); if (p.en < FULL) { p.en++; p.es += bet; }
    const [x, y] = spot(ang, tx, ty); this.emit('s', i, n, r2(x), r2(y), lock || 0); return true;
  }
  prize(k) { const F = FISH[k]; return F.bag ? pick(F.bag) : F.v; }
  hit(i, n, ids) {
    const p = this.p[i], b = p && p.bl.get(n); if (!b) return; p.bl.delete(n);
    const L = [...new Set(ids)].slice(0, GUNS[b.gun].n).map((id) => this.fish.get(id)).filter((f) => f && this.T >= f[2] - 0.5);
    if (!L.length) { this.gain(i, b.bet, 0); this.emit('h', i, n, 0); return; }
    this.emit('h', i, n, L[0][0]);
    const boss = this.boss && L.find((f) => f[0] === this.boss.id);
    if (boss) { const B = this.boss; B.hp -= 0.7 + b.pw * 0.25; B.by[i] += b.bet; if (B.hp <= 0) { this.fish.delete(B.id); this.endBoss(true, i); } return; }
    L.forEach((f, q) => { const part = L.length < 2 ? 1 : q ? (1 - AIM) / (L.length - 1) : AIM; if (Math.random() < (luck(b.gun) * part) / worth(FISH[f[1]].v, b.pw)) this.kill(i, f, b.bet, b.pw); });
  }
  kill(i, f, bet, pw = 1) { const m = Math.round(worth(this.prize(f[1]), pw) * 10) / 10, win = Math.floor(bet * m + Math.random()); this.fish.delete(f[0]); this.gain(i, win); this.emit('k', f[0], i, win, m); }
  endBoss(won, last) { // hạ trùm: ai bắn nhiều nhận nhiều; trùm chạy mất thì hoàn một nửa xu đã bắn vào nó
    this.after = this.now + (won ? 3.4 : 2); const B = this.boss, x = won ? pick([1, 1.1, 1.2, 1.3, 1.6]) : 0.5; this.boss = null; const w = B.by.map((s, i) => { const q = this.p[i] ? Math.round(s * x) : 0; if (q) this.gain(i, q); return q; });
    this.emit('b', won ? 1 : 0, B.id, last ?? -1, w);
  }
  /** ⚡ Siêu Pháo: đầy năng lượng thì bắn một luồng sáng xuyên cả biển */
  laser(i, ang, tx, ty, ids) {
    const p = this.p[i]; if (!p || p.en < FULL || this.ph === 'tide' || !Number.isFinite(ang)) return false;
    const g = GUN, c = Math.cos(ang), s = Math.sin(ang), bet = Math.max(1, Math.round(p.es / FULL)), pw = power(p.gun, betAt(bet)), o = {}; p.en = 0; p.es = 0; p.ang = ang; p.shotAt = this.now;
    const own = Array.isArray(ids) && new Set(ids); // máy người bắn thấy luồng sáng quét qua con nào thì tính con đó
    const L = [...this.fish.values()].filter((f) => { if (this.T < f[2] - (own ? 0.5 : 0)) return false; if (own) return own.has(f[0]); where(f, this.T, o); const X = o.x - g.x, Y = o.y - g.y, a = X * c + Y * s; return a > 0 && Math.abs(-X * s + Y * c) < 1.1 + FISH[f[1]].b * 0.8 && Math.abs(o.x) < HW + 1 && Math.abs(o.y) < HH; });
    const [lx, ly] = spot(ang, tx, ty); this.emit('l', i, r2(lx), r2(ly)); const B = this.boss && L.some((f) => f[0] === this.boss.id) ? this.boss : null;
    if (B) { B.hp -= 12 * (0.7 + pw * 0.25); B.by[i] += bet * 5; if (B.hp <= 0) { this.fish.delete(B.id); this.endBoss(true, i); } }
    const S = L.filter((f) => !FISH[f[1]].boss).sort((a, b) => FISH[a[1]].v - FISH[b[1]].v); let left = FULL * LASER; // chia phần để dành cho các cá trúng, cá nhỏ dễ hạ hơn
    S.forEach((f, q) => { const v = worth(FISH[f[1]].v, pw), pr = Math.min(0.96, left / (S.length - q) / v); left -= pr * v; if (Math.random() < pr) this.kill(i, f, bet, pw); });
    if (left > 0.5) { const back = Math.round(left * bet * 0.6); if (back > 0) { this.gain(i, back); this.emit('c', i, back); } } // bắn vào chỗ vắng vẫn được an ủi
    return true;
  }
  freeze(i) {
    const p = this.p[i]; if (!p || this.ph === 'tide' || this.ice > 0 || this.now - p.iceAt < ICE_CD) return false; const c = BETS[p.bet] * ICE_COST; if (this.coins(i) < c) return false;
    p.iceAt = this.now; p.net -= c; p.spent += c; this.pay(i, -c); this.ice = ICE_S; this.emit('i', i); return true;
  }
  bot(i, p) {
    if (this.now < p.think || this.ph === 'tide') return; p.think = this.now + (1 / GUNS[p.gun].rate) * rnd(1.15, 2.3); const g = GUN, o = {};
    if (p.en >= FULL && Math.random() < 0.3) { const f = pick([...this.fish.values()]); if (f) { where(f, this.T, o); this.laser(i, Math.atan2(o.y - g.y, o.x - g.x), o.x, o.y); } return; }
    const see = (f) => { where(f, this.T, o); return this.T > f[2] && Math.abs(o.x) < 8 && o.y > -9 && o.y < 13.5; };
    if (!this.fish.has(p.tg) || Math.random() < 0.12 || !see(this.fish.get(p.tg))) { const L = [...this.fish.values()].filter(see); if (!L.length) return; p.tg = (this.boss && Math.random() < 0.7 && L.some((f) => f[0] === this.boss.id) ? this.boss.id : pick(L)[0]); }
    const f = this.fish.get(p.tg); if (!f) return; let t = 0.4; for (let q = 0; q < 3; q++) { where(f, this.T + (this.ice > 0 ? 0 : t), o); t = Math.hypot(o.x - g.x, o.y - g.y) / BV; }
    const n = ++p.bn; if (this.shoot(i, n, Math.atan2(o.y - g.y, o.x - g.x), 0, o.x, o.y)) this.jobs.push({ t: this.now + t, fn: () => { if (this.p[i] === p) this.hit(i, n, [f[0]]); } });
  }
  /** Lệnh từ máy người chơi, gửi lặp tới khi được xác nhận */
  cmd(i, c) {
    const p = this.p[i]; if (!p || !(c[0] > p.seq)) return; p.seq = c[0];
    switch (c[1]) {
      case 's': this.shoot(i, c[0], Number(c[2]), Number(c[3]) | 0, c[5], c[6]); break;
      case 'h': if (Array.isArray(c[3])) this.hit(i, c[2], c[3].slice(0, 6)); break;
      case 'l': this.laser(i, Number(c[2]), c[3], c[4], Array.isArray(c[5]) ? c[5].slice(0, 60) : null); break;
      case 'i': this.freeze(i); break;
      case 'b': if (BETS[c[2]] && BETS[c[2]] <= maxBet(p.gun)) p.bet = c[2]; break;
      case 'g': { const ok = (k, v) => (Number.isInteger(v) && GEAR[k][v] ? v : 0); p.gun = ok('gun', c[2]); p.fx = ok('fx', c[3]); p.hat = ok('hat', c[4]); while (BETS[p.bet] > maxBet(p.gun)) p.bet--; break; }
      default:
    }
  }
  snap() {
    const full = this.now - this.fullAt >= 1; if (full) this.fullAt = this.now;
    return { T: r2(this.T), ice: r2(Math.max(0, this.ice)), sea: this.sea, ph: this.ph, el: r2(this.now - this.at), b: this.boss ? [this.boss.id, Math.max(0, this.boss.hp), this.boss.max] : 0,
      p: this.p.map((p, i) => p && [p.net, this.coins(i), p.bet, p.gun, p.fx, p.hat, r2(p.ang), p.en, p.seq, r2(Math.max(0, ICE_CD - (this.now - p.iceAt)))]), e: this.ev.map((x) => x.d), ...(full ? { f: [...this.fish.values()] } : {}) };
  }
}

export class BanCaRoom extends BaseRoom {
  static GAME = 'banca';
  static MAX = 4;
  minPlayers() { return 1; }
  inGame() { return false; }                                 // chơi liên tục: ai rời là trống ghế ngay
  join(pl) { // đang chơi mà hết ghế thì bot nhường chỗ
    if (this.state === 'playing' && this.seatOf(pl.id) < 0 && !this.seats.some((p) => !p)) { const b = this.seats.findIndex((p) => p && p.isBot); if (b >= 0) this.seats[b] = null; }
    const s = super.join(pl); this.sync(); return s;
  }
  leave(id) { super.leave(id); this.sync(); }
  addBot(seat) { // đang chơi vẫn thêm bot được
    const st = this.state; this.state = 'waiting'; const e = super.addBot(seat); this.state = st; const b = this.seats.filter((p) => p && p.isBot); b.forEach((p) => { if (p.botCoins < 5000) p.botCoins = 5000 + Math.floor(Math.random() * 40000); }); this.sync(); return e;
  }
  removeSeat(s) { const st = this.state; this.state = 'waiting'; const r = super.removeSeat(s); this.state = st; this.sync(); return r; }
  /** Ghế đổi người thì súng đổi theo */
  sync() {
    const M = this.sea; if (!M) return;
    this.seats.forEach((p, i) => { const q = M.p[i]; if (!p) { M.p[i] = null; return; } if (q && q.id === p.id) return; M.sit(i, !!p.isBot); const n = M.p[i]; n.id = p.id; n.net = this.nets[p.id] || 0; if (p.isBot) { n.gun = irnd(0, 4); n.fx = irnd(0, 4); n.hat = irnd(0, 5); n.bet = irnd(1, 3); } });
  }
  /** Phần lãi lỗ mà máy người chơi chưa kịp cộng vào ví (key: phiên chơi, n: số đã cộng) */
  owed(id, key, n) { return this.g && this.nets ? (this.nets[id] || 0) - (key === this.g.id && Number.isFinite(n) ? n : 0) : 0; }
  begin() {
    this.nets = {};
    this.g = { id: Date.now().toString(36) + Math.floor(Math.random() * 1e4) };
    this.sea = new Sea((i, n) => { const p = this.seats[i]; if (!p) return; if (p.isBot) { p.botCoins += n; if (p.botCoins < 500) p.botCoins += 5000; } else { this.nets[p.id] = (this.nets[p.id] || 0) + n; this.hooks.addCoins(p.id, n); } }, (i) => { const p = this.seats[i]; return !p ? 0 : p.isBot ? p.botCoins : this.hooks.getCoins(p.id); });
    if (globalThis.location?.search?.includes('local')) globalThis.__sea = this.sea; // chỉ để đo khi thử nghiệm
    this.sync(); this.n = 0; this.run(); this.hooks.emitState(this);
  }
  run() { clearInterval(this.iv); let last = performance.now(); this.iv = setInterval(() => { const t = performance.now(); let d = Math.min(1.5, (t - last) / 1000); last = t; while (d > 0) { this.sea.step(Math.min(0.1, d)); d -= 0.1; } this.hooks.fast?.(this, this.sea.snap(), ++this.n); }, 100); }
  resume() { this.begin(); }                                 // chủ phòng tải lại trang: thả lại đàn cá, sổ xu mở trang mới
  destroy() { super.destroy(); clearInterval(this.iv); this.iv = null; }
  onFast(seat, p) { const q = this.sea && this.state === 'playing' && this.sea.p[seat]; if (!q || q.bot || !p) return; if (Number.isFinite(p.a)) q.ang = p.a; for (const c of Array.isArray(p.c) ? p.c.slice(0, 40) : []) if (Array.isArray(c)) this.sea.cmd(seat, c); }
  action(seat, p = {}) {
    const me = this.seats[seat]; if (!me) return null;
    if (p.a === 'bot') { if (me.id !== this.hostId) return 'Chỉ chủ phòng mới thêm bớt bot được'; const b = this.seats.findIndex((x) => x && x.isBot), e = this.seats.findIndex((x) => !x); if (p.on ? e < 0 : b < 0) return p.on ? 'Hết ghế trống rồi' : 'Không còn bot nào'; if (p.on) this.addBot(e); else this.removeSeat(b); this.hooks.emitState(this); return null; }
    return null;
  }
  serialize() { const s = super.serialize(); return { ...s, g: this.g }; }
  viewFor(id) { const v = this.baseView(id); v.deadline = 0; v.turnMs = 0; if (this.g) v.bc = { id: this.g.id }; return v; }
}
