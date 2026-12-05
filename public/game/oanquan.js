// 🥣 Ô ĂN QUAN — trò chơi dân gian Việt Nam, 2 người.
// Bàn có 12 ô: ô 0 và ô 6 là "ô quan" (mỗi ô 1 quan = 10 dân), 5 ô dân mỗi bên:
//   ô 1..5 là của người 0 (hàng dưới, trái → phải), ô 7..11 của người 1 (hàng trên, phải → trái).
// Lượt đi: bốc hết dân ở 1 ô của mình, rải lần lượt từng viên theo 1 chiều (+1 hoặc −1).
//  • Rải xong, ô kế tiếp còn dân (ô dân) → bốc lên rải tiếp.
//  • Ô kế tiếp là ô quan (còn quan hoặc còn dân) → mất lượt, dừng.
//  • Ô kế tiếp trống, ô sau nó có dân/quan → ăn hết; ăn xong nếu lại "trống + có" thì ăn tiếp.
//  • Ô kế tiếp trống và ô sau cũng trống → dừng.
// Hết lượt mà bên mình không còn dân thì "vay": lấy 5 dân đã ăn rải vào 5 ô; không đủ 5 thì ván kết thúc.
// Ván kết thúc khi cả 2 quan bị ăn (hoặc không vay được): dân còn trên bàn về chủ mỗi bên. Điểm = dân + 10 × quan.
import { BaseRoom } from './base.js';

export const QUAN = 10;
export const BIG = [0, 6];
export const isBig = (i) => i === 0 || i === 6;
export const mine = (seat, i) => (seat === 0 ? i >= 1 && i <= 5 : i >= 7 && i <= 11);
const wrap = (i) => ((i % 12) + 12) % 12;

export function startState() {
  const n = new Array(12).fill(5); n[0] = 0; n[6] = 0;
  const q = new Array(12).fill(0); q[0] = 1; q[6] = 1;
  return { n, q, sc: [0, 0], turn: 0 };
}
const cloneSt = (st) => ({ n: [...st.n], q: [...st.q], sc: [...st.sc], turn: st.turn });
const val = (st, i) => st.n[i] + st.q[i] * QUAN;
const empty = (st, i) => st.n[i] === 0 && st.q[i] === 0;
const quanLeft = (st) => st.q[0] + st.q[6];

/** Các nước đi hợp lệ của người `seat`: [{c, d}] */
export function moves(st, seat) {
  const out = [];
  for (let i = 0; i < 12; i++) if (mine(seat, i) && st.n[i] > 0) out.push({ c: i, d: 1 }, { c: i, d: -1 });
  return out;
}

/** Vay dân nếu bên mình hết sạch. Trả về false nếu không vay được (ván kết thúc). */
function borrow(st, seat) {
  if (moves(st, seat).length) return true;
  if (st.sc[seat] < 5) return false;
  st.sc[seat] -= 5;
  for (let i = 0; i < 12; i++) if (mine(seat, i)) st.n[i] = 1;
  return true;
}

/** Chốt ván: dân còn trên bàn về chủ mỗi bên; quan còn lại (hiếm) về bên gần. */
export function settle(st) {
  for (let i = 0; i < 12; i++) { const own = i >= 1 && i <= 5 ? 0 : i >= 7 && i <= 11 ? 1 : -1; if (own >= 0) { st.sc[own] += st.n[i]; st.n[i] = 0; } }
  for (const i of BIG) { st.sc[i === 0 ? 0 : 1] += st.q[i] * QUAN + st.n[i]; st.q[i] = 0; st.n[i] = 0; }
  return st;
}

/** Thực hiện 1 nước. Trả về { st, frames, ended } (frames: ảnh chụp từng bước để UI diễn hoạt). */
export function play(st0, c, d, rec = false) {
  const st = cloneSt(st0);
  const seat = st.turn, frames = [];
  const snap = (at, hand, cap = 0) => { if (rec) frames.push({ n: [...st.n], q: [...st.q], sc: [...st.sc], at, hand, cap }); };
  let hand = st.n[c]; st.n[c] = 0;
  let pos = c;
  snap(pos, hand);
  let guard = 0;
  for (;;) {
    while (hand > 0) { pos = wrap(pos + d); st.n[pos]++; hand--; snap(pos, hand); if (++guard > 400) break; }
    if (guard > 400) break;
    const nx = wrap(pos + d);
    if (isBig(nx) ? !empty(st, nx) : st.n[nx] > 0) {
      if (isBig(nx)) break;                                // gặp ô quan còn của: mất lượt
      hand = st.n[nx]; st.n[nx] = 0; pos = nx; snap(pos, hand); continue; // ô dân: bốc rải tiếp
    }
    // ô kế tiếp trống: ăn ô sau nó nếu có
    let cur = nx, got = false;
    for (;;) {
      const tg = wrap(cur + d);
      if (empty(st, cur) && !empty(st, tg)) {
        const v = val(st, tg); st.sc[seat] += v; st.n[tg] = 0; st.q[tg] = 0; got = true;
        snap(tg, 0, v);
        cur = wrap(tg + d);
        if (++guard > 400) break;
      } else break;
    }
    void got;
    break;
  }
  // chuyển lượt, xử lý hết quan / hết dân
  let ended = false;
  if (quanLeft(st) === 0) ended = true;
  st.turn = 1 - seat;
  if (!ended && !borrow(st, st.turn)) ended = true;
  if (ended) { settle(st); snap(-1, 0); }
  return { st, frames, ended };
}

// ---------- Bot ----------
function search(st, depth, me, a, b) {
  const ms = moves(st, st.turn);
  if (depth === 0 || !ms.length) return st.sc[me] - st.sc[1 - me];
  if (st.turn === me) {
    let best = -1e9;
    for (const m of ms) {
      const r = play(st, m.c, m.d);
      const v = r.ended ? r.st.sc[me] - r.st.sc[1 - me] : search(r.st, depth - 1, me, a, b);
      if (v > best) best = v; if (best > a) a = best; if (a >= b) break;
    }
    return best;
  }
  let best = 1e9;
  for (const m of ms) {
    const r = play(st, m.c, m.d);
    const v = r.ended ? r.st.sc[me] - r.st.sc[1 - me] : search(r.st, depth - 1, me, a, b);
    if (v < best) best = v; if (best < b) b = best; if (a >= b) break;
  }
  return best;
}
export function botMove(st, depth = 4) {
  const ms = moves(st, st.turn);
  if (!ms.length) return null;
  const scored = ms.map((m) => {
    const r = play(st, m.c, m.d);
    const v = r.ended ? r.st.sc[st.turn] - r.st.sc[1 - st.turn] : search(r.st, depth - 1, st.turn, -1e9, 1e9);
    return { m, v: v + Math.random() * 0.6 };
  }).sort((x, y) => y.v - x.v);
  return scored[0].m;
}

export class OanQuanRoom extends BaseRoom {
  static GAME = 'oanquan';
  static MAX = 2;
  get thinkMs() { return this.turnMs * 2; }

  begin() {
    const first = this.meta.first == null ? 0 : 1 - this.meta.first;
    this.meta.first = first;
    const st = startState(); st.turn = 0;
    this.g = { inGame: this.seats.map((p) => !!p), st, first, deadline: 0, n: 0, over: false, last: null };
    this.hooks.emitEvent(this, { kind: 'oq', what: 'start' });
    this.beginTurn();
  }
  resume() { this.beginTurn(); }

  beginTurn() {
    const g = this.g;
    g.deadline = Date.now() + this.thinkMs;
    this.setTimer('turn', this.thinkMs + 300, () => this.autoMove(g.st.turn));
    this.hooks.emitState(this);
    this.scheduleAuto();
  }
  scheduleAuto() {
    if (this.state !== 'playing' || !this.g) return;
    const s = this.g.st.turn;
    if (this.isAuto(s)) this.setTimer('bot', 1200 + Math.random() * 800, () => this.autoMove(s));
  }
  autoMove(s) {
    if (this.state !== 'playing' || this.g.st.turn !== s) return;
    const m = botMove(this.g.st, this.seats[s] && this.seats[s].isBot ? 4 : 2);
    if (m) this.doMove(s, m.c, m.d);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu ván';
    if (p.a === 'resign') { this.clearTimer('turn'); this.clearTimer('bot'); return this.end(1 - s, 'Đối thủ đầu hàng 🏳️', 'Bạn đã đầu hàng'); }
    if (g.st.turn !== s) return 'Chưa tới lượt bạn';
    const c = Number(p.c), d = Number(p.d) === -1 ? -1 : 1;
    if (!mine(s, c) || g.st.n[c] <= 0) return 'Chọn ô dân của mình (còn dân) nha';
    this.doMove(s, c, d);
    return null;
  }

  doMove(s, c, d) {
    const g = this.g;
    this.clearTimer('bot'); this.clearTimer('turn');
    const r = play(g.st, c, d, true);
    g.st = r.st; g.n++; g.last = { c, d, seat: s };
    this.hooks.emitEvent(this, { kind: 'oq', what: 'move', seat: s, c, d, frames: r.frames });
    if (!r.ended && g.n >= 160) { settle(g.st); return this.finishGame(); }   // chống lặp vô tận
    if (r.ended) return this.finishGame();
    this.beginTurn();
  }

  finishGame() {
    const sc = this.g.st.sc;
    this.g.over = true;
    const winner = sc[0] === sc[1] ? null : sc[0] > sc[1] ? 0 : 1;
    this.end(winner, `Thắng ${Math.max(...sc)} – ${Math.min(...sc)} 🎉`, `Thua ${Math.min(...sc)} – ${Math.max(...sc)}`, sc);
  }

  end(winner, winNote, loseNote, sc) {
    const rows = [0, 1].filter((s) => this.seats[s]).map((s) => ({
      seat: s, parts: winner == null ? 0 : s === winner ? 1 : -1, rank: winner == null || s === winner ? 1 : 2,
      note: winner == null ? `Hoà ${sc ? sc[0] : ''} 🤝` : s === winner ? winNote : (loseNote || 'Thua ván này'), badge: winner == null ? '🤝' : s === winner ? '🏆' : '😢',
    }));
    this.hooks.emitEvent(this, { kind: 'oq', what: 'end', seat: winner });
    this.finish(rows);
    return null;
  }

  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    v.turn = this.state === 'playing' ? g.st.turn : null;
    v.deadline = this.state === 'playing' ? g.deadline : 0;
    v.turnMs = this.thinkMs;
    v.oq = { n: g.st.n, q: g.st.q, sc: g.st.sc, first: g.first, count: g.n, last: g.last };
    return v;
  }
}
