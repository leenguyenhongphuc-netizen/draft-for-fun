// ♟️ CỜ VUA (2 người) — luật đầy đủ: nhập thành, bắt tốt qua đường, phong cấp, chiếu hết, hết nước đi (hoà),
// hoà do 50 nước không ăn/đi tốt hoặc lặp thế 3 lần chỉ khi hai bên bằng quân (hơn quân thì thắng), không đủ quân chiếu hết. Thắng +1 phần, thua −1, hoà 0.
// Bàn cờ: mảng 64 ô, ô 0 = a8 (góc trên trái, phía quân đen). Quân HOA = trắng, thường = đen: P N B R Q K.
import { BaseRoom } from './base.js';
import { clockInit, clockTurn, clockMoved, clockView } from './clock.js';
import { bookNext } from './chessbook.js';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
export const isWhite = (p) => !!p && p === p.toUpperCase();
const sqName = (i) => 'abcdefgh'[i & 7] + (8 - (i >> 3));
export { sqName };

export function startState() {
  const b = [];
  for (const ch of START) { if (ch === '/') continue; if (ch >= '1' && ch <= '8') for (let k = 0; k < +ch; k++) b.push(''); else b.push(ch); }
  return { b, t: 'w', c: 'KQkq', ep: -1, hm: 0, fm: 1 };
}

const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const DG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const OR = [[-1, 0], [1, 0], [0, -1], [0, 1]];

/** Ô `sq` có bị bên `byW` (true = trắng) tấn công không */
export function attacked(b, sq, byW) {
  const r = sq >> 3, c = sq & 7;
  const at = (rr, cc) => (rr < 0 || rr > 7 || cc < 0 || cc > 7 ? null : b[rr * 8 + cc]);
  const mine = (p, ch) => p === (byW ? ch : ch.toLowerCase());
  const pr = byW ? r + 1 : r - 1;                                      // tốt tấn công theo hướng đi lên của nó
  if (mine(at(pr, c - 1), 'P') || mine(at(pr, c + 1), 'P')) return true;
  for (const [dr, dc] of KN) if (mine(at(r + dr, c + dc), 'N')) return true;
  for (const [dr, dc] of KG) if (mine(at(r + dr, c + dc), 'K')) return true;
  for (const [dr, dc] of DG) { let rr = r + dr, cc = c + dc, p; while ((p = at(rr, cc)) === '') { rr += dr; cc += dc; } if (p && (mine(p, 'B') || mine(p, 'Q'))) return true; }
  for (const [dr, dc] of OR) { let rr = r + dr, cc = c + dc, p; while ((p = at(rr, cc)) === '') { rr += dr; cc += dc; } if (p && (mine(p, 'R') || mine(p, 'Q'))) return true; }
  return false;
}

/** Các nước đi "gần hợp lệ" (chưa kiểm tra vua có bị chiếu sau khi đi) */
export function pseudo(st, castle = true) {
  const { b } = st, w = st.t === 'w', out = [];
  const own = (p) => p && isWhite(p) === w, foe = (p) => p && isWhite(p) !== w;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!own(p)) continue;
    const r = i >> 3, c = i & 7, k = p.toUpperCase();
    if (k === 'P') {
      const d = w ? -1 : 1, start = w ? 6 : 1, last = w ? 0 : 7;
      const push = (t, extra = {}) => {
        if (t >> 3 === last) ['q', 'r', 'b', 'n'].forEach((pr) => out.push({ f: i, t, p: pr, ...extra }));
        else out.push({ f: i, t, ...extra });
      };
      const r1 = r + d;
      if (r1 >= 0 && r1 < 8 && !b[r1 * 8 + c]) {
        push(r1 * 8 + c);
        if (r === start && !b[(r + 2 * d) * 8 + c]) out.push({ f: i, t: (r + 2 * d) * 8 + c, dbl: true });
      }
      for (const dc of [-1, 1]) {
        const cc = c + dc; if (cc < 0 || cc > 7 || r1 < 0 || r1 > 7) continue;
        const t = r1 * 8 + cc;
        if (foe(b[t])) push(t);
        else if (t === st.ep) out.push({ f: i, t, ep: true });
      }
    } else if (k === 'N' || k === 'K') {
      for (const [dr, dc] of k === 'N' ? KN : KG) {
        const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        const t = rr * 8 + cc; if (!own(b[t])) out.push({ f: i, t });
      }
      if (k === 'K' && castle) {
        const home = w ? 60 : 4, K = w ? 'K' : 'k', Q = w ? 'Q' : 'q', R = w ? 'R' : 'r';
        if (i === home && !attacked(b, home, !w)) {
          if (st.c.includes(K) && b[home + 3] === R && !b[home + 1] && !b[home + 2] && !attacked(b, home + 1, !w) && !attacked(b, home + 2, !w)) out.push({ f: i, t: home + 2, cs: 'k' });
          if (st.c.includes(Q) && b[home - 4] === R && !b[home - 1] && !b[home - 2] && !b[home - 3] && !attacked(b, home - 1, !w) && !attacked(b, home - 2, !w)) out.push({ f: i, t: home - 2, cs: 'q' });
        }
      }
    } else {
      const dirs = k === 'B' ? DG : k === 'R' ? OR : [...DG, ...OR];
      for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const t = rr * 8 + cc;
          if (own(b[t])) break;
          out.push({ f: i, t });
          if (b[t]) break;
          rr += dr; cc += dc;
        }
      }
    }
  }
  return out;
}

export function apply(st, m) {
  const b = st.b.slice(), w = st.t === 'w', p = b[m.f];
  const cap = b[m.t] || (m.ep ? b[m.t + (w ? 8 : -8)] : '');
  b[m.t] = m.p ? (w ? m.p.toUpperCase() : m.p) : p; b[m.f] = '';
  if (m.ep) b[m.t + (w ? 8 : -8)] = '';
  if (m.cs === 'k') { b[m.t - 1] = b[m.t + 1]; b[m.t + 1] = ''; }
  if (m.cs === 'q') { b[m.t + 1] = b[m.t - 2]; b[m.t - 2] = ''; }
  let c = st.c;
  const strip = (s) => { c = c.replace(new RegExp(`[${s}]`, 'g'), ''); };
  if (p === 'K') strip('KQ'); if (p === 'k') strip('kq');
  if (m.f === 63 || m.t === 63) strip('K'); if (m.f === 56 || m.t === 56) strip('Q');
  if (m.f === 7 || m.t === 7) strip('k'); if (m.f === 0 || m.t === 0) strip('q');
  return { b, t: w ? 'b' : 'w', c, ep: m.dbl ? (m.f + m.t) / 2 : -1, hm: p.toUpperCase() === 'P' || cap ? 0 : st.hm + 1, fm: st.fm + (w ? 0 : 1), cap };
}

export const kingSq = (b, w) => b.indexOf(w ? 'K' : 'k');
export const inCheck = (st, w = st.t === 'w') => attacked(st.b, kingSq(st.b, w), !w);

export function legal(st) {
  const w = st.t === 'w';
  return pseudo(st).filter((m) => { const n = apply(st, m); return !attacked(n.b, kingSq(n.b, w), !w); });
}

const posKey = (st) => st.b.join('') + st.t + st.c + st.ep;
function insufficient(b) {
  const rest = b.filter((p) => p && p.toUpperCase() !== 'K');
  if (!rest.length) return true;
  if (rest.length === 1 && 'BNbn'.includes(rest[0])) return true;
  return false;
}
const PTS = { P: 1, N: 3, B: 3, R: 5, Q: 9 };
/** Bên nhiều quân hơn trên bàn: 'w' | 'b' | null (bằng nhau). Dùng khi lặp thế / 50 nước không tiến triển: không cho hoà nếu một bên hơn quân. */
export function materialLead(b) {
  let d = 0;
  b.forEach((p) => { if (!p) return; const v = PTS[p.toUpperCase()] || 0; d += p === p.toUpperCase() ? v : -v; });
  return d > 0 ? 'w' : d < 0 ? 'b' : null;
}
/** Trạng thái sau nước đi: null (đang chơi) | 'mate' | 'stale' | 'draw50' | 'rep' | 'material' */
export function status(st, hist = []) {
  const moves = legal(st);
  if (!moves.length) return inCheck(st) ? 'mate' : 'stale';
  if (insufficient(st.b)) return 'material';
  if (st.hm >= 100) return 'draw50';
  const k = posKey(st);
  if (hist.filter((x) => x === k).length >= 3) return 'rep';
  return null;
}

// ---------- Bot ----------
const VAL = { P: 100, N: 320, B: 335, R: 500, Q: 900, K: 20000 };
const PST_P = [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0];
const PST_N = [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50];
const PST_C = [0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 5, 5, 5, 5, 0, 0, 5, 10, 10, 10, 10, 5, 0, 0, 5, 10, 15, 15, 10, 5, 0, 0, 5, 10, 15, 15, 10, 5, 0, 0, 5, 10, 10, 10, 10, 5, 0, 0, 5, 5, 5, 5, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0];
function evalW(b) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue;
    const w = isWhite(p), k = p.toUpperCase(), j = w ? i : 63 - i;
    const v = VAL[k] + (k === 'P' ? PST_P[j] : k === 'N' ? PST_N[j] : k === 'K' ? 0 : PST_C[j]);
    s += w ? v : -v;
  }
  return s;
}
function order(st, ms) {
  return ms.map((m) => [m, (st.b[m.t] ? 10 * VAL[st.b[m.t].toUpperCase()] - VAL[st.b[m.f].toUpperCase()] / 10 : 0) + (m.p === 'q' ? 800 : 0)]).sort((a, z) => z[1] - a[1]).map((x) => x[0]);
}
function search(st, depth, alpha, beta, ctx) {
  if (++ctx.n % 2048 === 0 && Date.now() > ctx.t1) ctx.stop = true;
  if (ctx.stop) return 0;
  const w = st.t === 'w';
  if (depth === 0) return w ? evalW(st.b) : -evalW(st.b);
  let best = -1e9;
  for (const m of order(st, pseudo(st, false))) {
    if (st.b[m.t] && st.b[m.t].toUpperCase() === 'K') return 1e6 + depth;       // ăn được vua = thắng
    const sc = -search(apply(st, m), depth - 1, -beta, -alpha, ctx);
    if (ctx.stop) return 0;
    if (sc > best) best = sc;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best === -1e9 ? 0 : best;
}
/** Chọn nước đi cho bot: tìm sâu dần trong ~350ms, nhiều nước ngang nhau thì chọn ngẫu nhiên cho đỡ cứng nhắc */
export function botMove(st, ms = 350, avoid = null) {
  let moves = legal(st);
  if (avoid) { const ok = moves.filter((m) => !avoid(m)); if (ok.length) moves = ok; }
  if (!moves.length) return null;
  if (moves.length === 1) return moves[0];
  const ctx = { n: 0, stop: false, t1: Date.now() + ms };
  let result = moves[(Math.random() * moves.length) | 0];
  for (let d = 1; d <= 4; d++) {
    let best = -1e9, picks = [];
    for (const m of order(st, moves)) {
      const sc = -search(apply(st, m), d - 1, -1e9, 1e9, ctx);
      if (ctx.stop) break;
      if (sc > best + 8) { best = sc; picks = [m]; } else if (Math.abs(sc - best) <= 8) picks.push(m);
    }
    if (ctx.stop) break;
    if (picks.length) result = picks[(Math.random() * picks.length) | 0];
    if (best > 90000) break;
  }
  return result;
}

// ---------- Phòng chơi ----------
const WHY = {
  mate: 'Chiếu hết! 🎉', stale: 'Hết nước đi (hoà) 🤝', draw50: 'Hoà: 50 nước không ăn quân 🤝', rep: 'Hoà: lặp thế cờ 3 lần, hai bên bằng quân 🤝', material: 'Hoà: không đủ quân để chiếu hết 🤝',
};
export class ChessRoom extends BaseRoom {
  static GAME = 'chess';
  static MAX = 2;
  get thinkMs() { return this.turnMs * 3; }          // cờ cần nghĩ lâu hơn bài

  begin() {
    const first = this.meta.first == null ? 0 : 1 - this.meta.first;      // đổi bên mỗi ván
    this.meta.first = first;
    const st = startState();
    this.g = { inGame: this.seats.map((p) => !!p), st, white: first, last: null, hist: [posKey(st)], san: [], deadline: 0, over: null, cap: [[], []] };
    clockInit(this);
    this.hooks.emitEvent(this, { kind: 'ch', what: 'start', white: first });
    this.beginTurn();
  }
  resume() { this.beginTurn(); }

  turnSeat() { const g = this.g; return (g.st.t === 'w') === (g.white === 0) ? 0 : 1; }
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
    this.hooks.emitEvent(this, { kind: 'ch', what: 'flag', seat: s });
    this.end(1 - s, 'Đối thủ hết giờ ⏰', 'Hết giờ rồi ⏰');
  }
  autoMove(s) {
    if (this.state !== 'playing' || this.turnSeat() !== s) return;
    const g = this.g;
    // Đang kém quân thì không đi lặp để khỏi bị xử thua vì lặp thế
    const myW = (g.white === s);
    const lead = materialLead(g.st.b);
    const behind = lead != null && (lead === 'w') !== myW;
    const avoid = behind ? (m) => g.hist.filter((x) => x === posKey(apply(g.st, m))).length >= 2 : null;
    // Khai cuộc: bot đi theo sách của các kiện tướng (dàn trận giống họ); ra khỏi sách mới tự tính
    let m = null;
    if (this.seats[s] && this.seats[s].isBot && g.san.length < 14) {
      const bk = bookNext(g.san);
      if (bk) m = legal(g.st).find((x) => sqName(x.f) + sqName(x.t) + (x.p || '') === bk) || null;
    }
    if (!m) m = botMove(g.st, this.seats[s] && this.seats[s].isBot ? 220 : 90, avoid);
    if (m) this.play(s, m);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu ván';
    if (p.a === 'resign') { this.clearTimer('turn'); this.clearTimer('bot'); this.hooks.emitEvent(this, { kind: 'ch', what: 'resign', seat: s }); return this.end(1 - s, 'Đối thủ đầu hàng 🏳️', 'Bạn đã đầu hàng'); }
    if (this.turnSeat() !== s) return 'Chưa tới lượt bạn';
    const from = Number(p.from), to = Number(p.to);
    const promo = ['q', 'r', 'b', 'n'].includes(p.promo) ? p.promo : 'q';
    const m = legal(g.st).find((x) => x.f === from && x.t === to && (!x.p || x.p === promo));
    if (!m) return 'Nước đi không hợp lệ';
    this.play(s, m);
    return null;
  }

  play(s, m) {
    const g = this.g;
    this.clearTimer('bot');
    clockMoved(this, s);
    const mover = g.st.b[m.f];
    const n = apply(g.st, m);
    if (n.cap) g.cap[s].push(n.cap);
    g.st = n; g.last = [m.f, m.t]; g.hist.push(posKey(n));
    g.san.push(sqName(m.f) + sqName(m.t) + (m.p || ''));
    const stt = status(n, g.hist);
    this.hooks.emitEvent(this, { kind: 'ch', what: 'move', seat: s, from: m.f, to: m.t, cap: !!n.cap, big: n.cap ? n.cap.toUpperCase() : '', check: inCheck(n), ksq: inCheck(n) ? kingSq(n.b, n.t === 'w') : -1, pc: (mover || '').toUpperCase(), first: !!n.cap && g.cap[0].length + g.cap[1].length === 1, mate: stt === 'mate', castle: !!m.cs, promo: !!m.p });
    if (stt === 'mate') return this.end(s, WHY.mate, 'Bị chiếu hết');
    if (stt === 'rep' || stt === 'draw50') {
      // Cứ đi qua đi lại không hoà: bên nhiều quân hơn trên bàn thắng, bằng quân mới hoà
      const lead = materialLead(n.b);
      if (lead) {
        const win = lead === 'w' ? g.white : 1 - g.white;
        const why = stt === 'rep' ? 'Lặp thế cờ 3 lần: bên nhiều quân hơn thắng 🎉' : '50 nước không ăn quân: bên nhiều quân hơn thắng 🎉';
        return this.end(win, why, stt === 'rep' ? 'Lặp thế cờ khi ít quân hơn' : 'Hết 50 nước khi ít quân hơn');
      }
    }
    if (stt) return this.end(null, WHY[stt]);
    this.beginTurn();
  }

  end(winner, winNote, loseNote) {
    this.g.over = winner == null ? 'draw' : 'win';
    const rows = [0, 1].filter((s) => this.seats[s]).map((s) => ({
      seat: s, parts: winner == null ? 0 : s === winner ? 1 : -1, rank: winner == null || s === winner ? 1 : 2,
      note: winner == null ? winNote : s === winner ? winNote : (loseNote || 'Thua ván này'), badge: winner == null ? '🤝' : s === winner ? '🏆' : '😢',
    }));
    this.hooks.emitEvent(this, { kind: 'ch', what: 'end', seat: winner });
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
    if (this.state === 'playing' && v.mySeat === ts) legal(g.st).forEach((m) => { (moves[m.f] ||= []).includes(m.t) || moves[m.f].push(m.t); });
    v.ch = { b: g.st.b, t: g.st.t, white: g.white, last: g.last, check: inCheck(g.st) ? kingSq(g.st.b, g.st.t === 'w') : -1, moves, cap: g.cap, n: g.san.length };
    return v;
  }
}
