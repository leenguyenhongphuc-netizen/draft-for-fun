// 🀄 CỜ TƯỚNG (2 người) — bàn 9×10, Đỏ đi trước. Luật chuẩn: Tướng/Sĩ trong cung, Tượng không qua sông và bị cản "mắt tượng",
// Mã bị cản "chân mã", Pháo ăn quân phải nhảy qua đúng 1 quân, hai Tướng không được đối mặt, hết nước đi là thua.
// Hoà khi 60 nước (120 lượt) không ăn quân. Thắng +1 phần, thua −1, hoà 0.
// Ô = hàng*9 + cột, hàng 0 ở trên (phía Đen). Quân HOA = Đỏ, thường = Đen: K Tướng · A Sĩ · E Tượng · R Xe · C Pháo · H Mã · P Tốt.
import { BaseRoom } from './base.js';
import { clockInit, clockTurn, clockMoved, clockView } from './clock.js';

export const isRed = (p) => !!p && p === p.toUpperCase();
export function startState() {
  const b = new Array(90).fill('');
  const back = 'rheakaehr';
  for (let c = 0; c < 9; c++) { b[c] = back[c]; b[81 + c] = back[c].toUpperCase(); }
  [[2, 1], [2, 7]].forEach(([r, c]) => { b[r * 9 + c] = 'c'; b[(9 - r + 0) * 9 + c] = 'C'; });
  [0, 2, 4, 6, 8].forEach((c) => { b[3 * 9 + c] = 'p'; b[6 * 9 + c] = 'P'; });
  return { b, t: 'r', hm: 0, cap: '' };
}

const ORTHO = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const HORSE = [[-2, -1, -1, 0], [-2, 1, -1, 0], [2, -1, 1, 0], [2, 1, 1, 0], [-1, -2, 0, -1], [1, -2, 0, -1], [-1, 2, 0, 1], [1, 2, 0, 1]];   // dr, dc, chân (dr, dc)

const inPalace = (r, c, red) => c >= 3 && c <= 5 && (red ? r >= 7 : r <= 2);

/** Mọi nước đi "gần hợp lệ" của bên đang đi (chưa kiểm tra bị chiếu). Tướng đối mặt được tính là Tướng "ăn" Tướng. */
export function pseudo(st) {
  const { b } = st, red = st.t === 'r', out = [];
  const own = (p) => p && isRed(p) === red;
  for (let i = 0; i < 90; i++) {
    const p = b[i]; if (!own(p)) continue;
    const r = (i / 9) | 0, c = i % 9, k = p.toUpperCase();
    const add = (rr, cc) => { if (rr < 0 || rr > 9 || cc < 0 || cc > 8) return false; const t = rr * 9 + cc; if (own(b[t])) return false; out.push({ f: i, t }); return true; };
    if (k === 'K') {
      for (const [dr, dc] of ORTHO) { const rr = r + dr, cc = c + dc; if (inPalace(rr, cc, red)) add(rr, cc); }
      // Hai Tướng đối mặt trên cùng một cột và không có quân nào ở giữa: Tướng ăn được Tướng
      const dr = red ? -1 : 1;
      let rr = r + dr; while (rr >= 0 && rr <= 9 && !b[rr * 9 + c]) rr += dr;
      if (rr >= 0 && rr <= 9 && b[rr * 9 + c] && b[rr * 9 + c].toUpperCase() === 'K') out.push({ f: i, t: rr * 9 + c });
    } else if (k === 'A') {
      for (const [dr, dc] of DIAG) { const rr = r + dr, cc = c + dc; if (inPalace(rr, cc, red)) add(rr, cc); }
    } else if (k === 'E') {
      for (const [dr, dc] of DIAG) {
        const rr = r + 2 * dr, cc = c + 2 * dc;
        if (rr < 0 || rr > 9 || cc < 0 || cc > 8) continue;
        if (red ? rr < 5 : rr > 4) continue;                              // không qua sông
        if (b[(r + dr) * 9 + c + dc]) continue;                          // bị cản mắt tượng
        add(rr, cc);
      }
    } else if (k === 'H') {
      for (const [dr, dc, lr, lc] of HORSE) {
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr > 9 || cc < 0 || cc > 8) continue;
        if (b[(r + lr) * 9 + c + lc]) continue;                          // bị cản chân mã
        add(rr, cc);
      }
    } else if (k === 'R') {
      for (const [dr, dc] of ORTHO) {
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr <= 9 && cc >= 0 && cc <= 8) { const t = rr * 9 + cc; if (own(b[t])) break; out.push({ f: i, t }); if (b[t]) break; rr += dr; cc += dc; }
      }
    } else if (k === 'C') {
      for (const [dr, dc] of ORTHO) {
        let rr = r + dr, cc = c + dc, jumped = false;
        while (rr >= 0 && rr <= 9 && cc >= 0 && cc <= 8) {
          const t = rr * 9 + cc;
          if (!jumped) { if (!b[t]) out.push({ f: i, t }); else jumped = true; }
          else if (b[t]) { if (!own(b[t])) out.push({ f: i, t }); break; }
          rr += dr; cc += dc;
        }
      }
    } else if (k === 'P') {
      const dr = red ? -1 : 1, crossed = red ? r <= 4 : r >= 5;
      add(r + dr, c);
      if (crossed) { add(r, c - 1); add(r, c + 1); }
    }
  }
  return out;
}

export function apply(st, m) {
  const b = st.b.slice(), cap = b[m.t];
  b[m.t] = b[m.f]; b[m.f] = '';
  return { b, t: st.t === 'r' ? 'b' : 'r', hm: cap ? 0 : st.hm + 1, cap };
}
export const kingSq = (b, red) => b.indexOf(red ? 'K' : 'k');
/** Bên `red` đang bị chiếu? (có quân đối phương ăn được Tướng, kể cả đối mặt) */
export function inCheck(st, red = st.t === 'r') {
  const ks = kingSq(st.b, red);
  if (ks < 0) return true;
  return pseudo({ ...st, t: red ? 'b' : 'r' }).some((m) => m.t === ks);
}
export function legal(st) {
  const red = st.t === 'r';
  return pseudo(st).filter((m) => { const n = apply(st, m); return !inCheck(n, red); });
}
/** null = đang chơi · 'mate' = bên đang đi hết nước (thua) · 'draw' = hoà */
const posKey = (st) => st.b.join('') + st.t;
export function status(st) {
  if (!legal(st).length) return 'mate';
  if (st.hm >= 120) return 'draw';
  return null;
}

// ---------- Bot ----------
const VAL = { K: 100000, R: 900, C: 450, H: 400, E: 200, A: 200, P: 100 };
function evalR(b) {
  let s = 0;
  for (let i = 0; i < 90; i++) {
    const p = b[i]; if (!p) continue;
    const red = isRed(p), k = p.toUpperCase(), r = (i / 9) | 0, c = i % 9;
    let v = VAL[k];
    if (k === 'P') { const crossed = red ? r <= 4 : r >= 5; if (crossed) v += 100 + 15 * (red ? 4 - r : r - 5); if (c >= 3 && c <= 5) v += 10; }
    else if (k === 'H' || k === 'C' || k === 'R') v += (4 - Math.abs(c - 4)) * 4 + (red ? (9 - r) : r) * 1.5;   // quân mạnh nên ra giữa và lên cao
    s += red ? v : -v;
  }
  return s;
}
function order(st, ms) {
  return ms.map((m) => [m, st.b[m.t] ? 10 * VAL[st.b[m.t].toUpperCase()] - VAL[st.b[m.f].toUpperCase()] / 10 : 0]).sort((a, z) => z[1] - a[1]).map((x) => x[0]);
}
function search(st, depth, alpha, beta, ctx) {
  if (++ctx.n % 1024 === 0 && Date.now() > ctx.t1) ctx.stop = true;
  if (ctx.stop) return 0;
  const red = st.t === 'r';
  if (depth === 0) return red ? evalR(st.b) : -evalR(st.b);
  let best = -1e9;
  for (const m of order(st, pseudo(st))) {
    if (st.b[m.t] && st.b[m.t].toUpperCase() === 'K') return 1e6 + depth;
    const sc = -search(apply(st, m), depth - 1, -beta, -alpha, ctx);
    if (ctx.stop) return 0;
    if (sc > best) best = sc;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best === -1e9 ? 0 : best;
}
export function botMove(st, ms = 400) {
  const moves = legal(st);
  if (!moves.length) return null;
  if (moves.length === 1) return moves[0];
  const ctx = { n: 0, stop: false, t1: Date.now() + ms };
  let result = moves[(Math.random() * moves.length) | 0];
  for (let d = 1; d <= 4; d++) {
    let best = -1e9, picks = [];
    for (const m of order(st, moves)) {
      const sc = -search(apply(st, m), d - 1, -1e9, 1e9, ctx);
      if (ctx.stop) break;
      if (sc > best + 10) { best = sc; picks = [m]; } else if (Math.abs(sc - best) <= 10) picks.push(m);
    }
    if (ctx.stop) break;
    if (picks.length) result = picks[(Math.random() * picks.length) | 0];
    if (best > 90000) break;
  }
  return result;
}

// ---------- Phòng chơi ----------
export class XiangqiRoom extends BaseRoom {
  static GAME = 'xiangqi';
  static MAX = 2;
  get thinkMs() { return this.turnMs * 3; }

  begin() {
    const first = this.meta.first == null ? 0 : 1 - this.meta.first;      // đổi bên Đỏ mỗi ván
    this.meta.first = first;
    this.g = { inGame: this.seats.map((p) => !!p), st: startState(), red: first, last: null, deadline: 0, n: 0, cap: [[], []], hist: [{ k: posKey(startState()), by: -1, chk: false }] };
    clockInit(this);
    this.hooks.emitEvent(this, { kind: 'xq', what: 'start', red: first });
    this.beginTurn();
  }
  resume() { this.beginTurn(); }

  turnSeat() { const g = this.g; return (g.st.t === 'r') === (g.red === 0) ? 0 : 1; }
  beginTurn() {
    const g = this.g;
    if (!clockTurn(this, this.turnSeat(), (x) => this.flag(x))) {
      g.deadline = Date.now() + this.thinkMs;
      this.setTimer('turn', this.thinkMs + 300, () => this.autoMove(this.turnSeat()));
    }
    this.hooks.emitState(this);
    this.scheduleAuto();
  }
  scheduleAuto() {
    if (this.state !== 'playing' || !this.g) return;
    const s = this.turnSeat();
    if (this.isAuto(s)) this.setTimer('bot', 700 + Math.random() * 700, () => this.autoMove(s));
  }
  flag(s) {
    if (this.state !== 'playing' || this.turnSeat() !== s) return;
    this.clearTimer('bot');
    this.hooks.emitEvent(this, { kind: 'xq', what: 'flag', seat: s });
    this.end(1 - s, 'Đối thủ hết giờ ⏰', 'Hết giờ rồi ⏰');
  }
  autoMove(s) {
    if (this.state !== 'playing' || this.turnSeat() !== s) return;
    let m = botMove(this.g.st, this.seats[s] && this.seats[s].isBot ? 400 : 150);
    // Bot không "nhây": tránh nước đi lặp lại thế cờ lần thứ 3 (nhất là chiếu liên tục)
    const g = this.g; g.hist = g.hist || [];
    const times = (mv) => { const k = posKey(apply(g.st, mv)); return g.hist.filter((h) => h.k === k).length; };
    if (m && times(m) >= 2) {
      const alt = legal(g.st).filter((x) => times(x) < 2);
      if (alt.length) m = alt[Math.floor(Math.random() * alt.length)];
    }
    if (m) this.play(s, m);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu ván';
    if (p.a === 'resign') { this.clearTimer('turn'); this.clearTimer('bot'); this.hooks.emitEvent(this, { kind: 'xq', what: 'resign', seat: s }); return this.end(1 - s, 'Đối thủ đầu hàng 🏳️', 'Bạn đã đầu hàng'); }
    if (this.turnSeat() !== s) return 'Chưa tới lượt bạn';
    const m = legal(g.st).find((x) => x.f === Number(p.from) && x.t === Number(p.to));
    if (!m) return 'Nước đi không hợp lệ';
    this.play(s, m);
    return null;
  }

  play(s, m) {
    const g = this.g;
    this.clearTimer('bot');
    clockMoved(this, s);
    const n = apply(g.st, m);
    if (n.cap) g.cap[s].push(n.cap);
    g.st = n; g.last = [m.f, m.t]; g.n++;
    const check = inCheck(n);
    const stt = status(n);
    const key = posKey(n);
    g.hist = g.hist || [];
    g.hist.push({ k: key, by: s, chk: check });
    this.hooks.emitEvent(this, { kind: 'xq', what: 'move', seat: s, to: m.t, cap: !!n.cap, big: n.cap ? n.cap.toUpperCase() : '', check, mate: stt === 'mate' });
    if (stt === 'mate') return this.end(s, check ? 'Chiếu bí! 🎉' : 'Đối thủ hết nước đi! 🎉', check ? 'Bị chiếu bí' : 'Hết nước đi');
    if (stt === 'draw') return this.end(null, 'Hoà: 60 nước không ăn quân 🤝');
    // Lặp lại thế cờ 3 lần: chiếu liên tục thì bên chiếu bị xử thua, còn lại hoà
    const idx = g.hist.map((h, i) => (h.k === key ? i : -1)).filter((i) => i >= 0);
    if (idx.length >= 3) {
      const span = g.hist.slice(idx[idx.length - 3] + 1);
      const perp = (who) => { const mine = span.filter((h) => h.by === who); return mine.length > 0 && mine.every((h) => h.chk); };
      const other = 1 - s;
      if (perp(s) && !perp(other)) return this.end(other, 'Đối thủ chiếu liên tục nên bị xử thua 🎉', 'Chiếu liên tục — bị xử thua');
      if (perp(other) && !perp(s)) return this.end(s, 'Đối thủ chiếu liên tục nên bị xử thua 🎉', 'Chiếu liên tục — bị xử thua');
      return this.end(null, 'Hoà: lặp lại thế cờ 3 lần 🤝');
    }
    this.beginTurn();
  }

  end(winner, winNote, loseNote) {
    const rows = [0, 1].filter((s) => this.seats[s]).map((s) => ({
      seat: s, parts: winner == null ? 0 : s === winner ? 1 : -1, rank: winner == null || s === winner ? 1 : 2,
      note: winner == null ? winNote : s === winner ? winNote : (loseNote || 'Thua ván này'), badge: winner == null ? '🤝' : s === winner ? '🏆' : '😢',
    }));
    this.hooks.emitEvent(this, { kind: 'xq', what: 'end', seat: winner });
    this.finish(rows);
    return null;
  }

  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    const ts = this.turnSeat();
    v.turn = this.state === 'playing' ? ts : null;
    v.deadline = this.state === 'playing' ? g.deadline : 0;
    v.turnMs = g.clk ? Math.max(1, g.deadline - g.turnAt) : this.thinkMs;
    v.clock = clockView(this, this.state === 'playing' ? ts : null);
    const moves = {};
    if (this.state === 'playing' && v.mySeat === ts) legal(g.st).forEach((m) => { (moves[m.f] ||= []).push(m.t); });
    v.xq = { b: g.st.b, t: g.st.t, red: g.red, last: g.last, check: inCheck(g.st) ? kingSq(g.st.b, g.st.t === 'r') : -1, moves, cap: g.cap, n: g.n };
    return v;
  }
}
