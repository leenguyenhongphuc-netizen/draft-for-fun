// ♟️ CỜ VUA 4 NGƯỜI — bàn chữ thập 14×14, mỗi người một màu (Đỏ dưới · Xanh trái · Vàng trên · Lục phải).
// Luật gọn cho vui (kiểu "ăn Vua"):
// - Quân đi như cờ vua thường. Tốt đi tiến về phía đối diện, đi 2 ô ở nước đầu, ăn chéo tiến; tới hàng thứ 11 thì phong Hậu tự động.
// - Không có nhập thành, không bắt tốt qua đường, không bắt buộc tránh chiếu: ăn mất Vua của ai thì người đó bị loại (quân của họ biến mất).
// - Còn lại một người là thắng. Quá 80 nước không ai ăn quân thì ván kết thúc, tính theo quân còn trên bàn.
// - Thiếu người thì tự thêm bot cho đủ 4 chỗ khi bắt đầu.
// - Chế độ 2 chọi 2 (luật phòng c4Team): Đỏ + Vàng (ngồi đối diện) đấu Xanh + Lục. Không ăn quân đồng đội; mất cả hai Vua là đội thua.
import { BaseRoom, POINTS } from './base.js';

export const N = 14;
export const valid = (x, y) => x >= 0 && x < N && y >= 0 && y < N && !((x < 3 || x > 10) && (y < 3 || y > 10));
export const idx = (x, y) => y * N + x;
export const VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
const BACK = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
const FWD = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const NO_CAP_LIMIT = 80;

const rot = (k, x, y) => { for (let i = 0; i < k; i++) [x, y] = [N - 1 - y, x]; return [x, y]; };

/** Bàn mới: present[s] = ghế s có người. Mỗi ô: null hoặc { o: chủ, k: 'PNBRQK' } */
export function initBoard(present = [true, true, true, true]) {
  const b = new Array(N * N).fill(null);
  for (let s = 0; s < 4; s++) {
    if (!present[s]) continue;
    for (let i = 0; i < 8; i++) {
      let [x, y] = rot(s, 3 + i, 13); b[idx(x, y)] = { o: s, k: BACK[i] };
      [x, y] = rot(s, 3 + i, 12); b[idx(x, y)] = { o: s, k: 'P' };
    }
  }
  return b;
}

const startLine = (s, x, y) => (s === 0 ? y === 12 : s === 1 ? x === 1 : s === 2 ? y === 1 : x === 12);
const promoLine = (s, x, y) => (s === 0 ? y <= 3 : s === 1 ? x >= 10 : s === 2 ? y >= 10 : x <= 3);

const friend = (a, b, team) => (team ? a % 2 === b % 2 : a === b);

/** Các ô đến được (đi hoặc ăn) của quân ở ô i. team = chơi đội: đồng đội ngồi đối diện (ghế cách 2) */
export function movesFrom(b, i, team = false) {
  const c = b[i];
  if (!c) return [];
  const x = i % N, y = (i / N) | 0, s = c.o, out = [];
  const tryAdd = (nx, ny) => {
    if (!valid(nx, ny)) return false;
    const t = b[idx(nx, ny)];
    if (t && friend(t.o, s, team)) return false;
    out.push(idx(nx, ny));
    return !t;
  };
  if (c.k === 'P') {
    const [fx, fy] = FWD[s];
    const ax = x + fx, ay = y + fy;
    if (valid(ax, ay) && !b[idx(ax, ay)]) {
      out.push(idx(ax, ay));
      const bx = ax + fx, by = ay + fy;
      if (startLine(s, x, y) && valid(bx, by) && !b[idx(bx, by)]) out.push(idx(bx, by));
    }
    [[fy, fx], [-fy, -fx]].forEach(([px, py]) => {
      const cx = x + fx + px, cy = y + fy + py;
      if (valid(cx, cy)) { const t = b[idx(cx, cy)]; if (t && !friend(t.o, s, team)) out.push(idx(cx, cy)); }
    });
  } else if (c.k === 'N') KN.forEach(([dx, dy]) => tryAdd(x + dx, y + dy));
  else if (c.k === 'K') [...DIAG, ...ORTH].forEach(([dx, dy]) => tryAdd(x + dx, y + dy));
  else {
    const dirs = c.k === 'R' ? ORTH : c.k === 'B' ? DIAG : [...ORTH, ...DIAG];
    dirs.forEach(([dx, dy]) => { let nx = x + dx, ny = y + dy; while (tryAdd(nx, ny)) { nx += dx; ny += dy; } });
  }
  return out;
}

export function genAll(b, s, team = false) {
  const res = [];
  b.forEach((c, i) => { if (c && c.o === s) movesFrom(b, i, team).forEach((t) => res.push([i, t])); });
  return res;
}

/** Nước đi hợp lệ: đi xong Vua của mình không được ở thế bị chiếu (trừ khi ăn được Vua đối thủ) */
export function legalFrom(b, i, team = false) {
  const c = b[i]; if (!c) return [];
  return movesFrom(b, i, team).filter((t) => {
    if (b[t] && b[t].k === 'K') return true;
    const b2 = b.slice(); doMove(b2, i, t);
    const k = kingSq(b2, c.o);
    return k < 0 || !attacked(b2, k, c.o, team);
  });
}
export function legalAll(b, s, team = false) {
  const res = [];
  b.forEach((c, i) => { if (c && c.o === s) legalFrom(b, i, team).forEach((t) => res.push([i, t])); });
  return res;
}

/** Đi 1 nước trên bàn b (sửa trực tiếp). Trả về { cap, promo } */
export function doMove(b, from, to) {
  const p = b[from], cap = b[to];
  let np = p, promo = false;
  if (p.k === 'P' && promoLine(p.o, to % N, (to / N) | 0)) { np = { o: p.o, k: 'Q' }; promo = true; }
  b[to] = np; b[from] = null;
  return { cap, promo };
}

export const kingSq = (b, s) => b.findIndex((c) => c && c.o === s && c.k === 'K');

/** Ô sq (của ghế s) có bị quân phe khác ăn được không */
export function attacked(b, sq, s, team = false) {
  for (let i = 0; i < b.length; i++) {
    const c = b[i];
    if (c && !friend(c.o, s, team) && movesFrom(b, i, team).includes(sq)) return true;
  }
  return false;
}

const material = (b, s) => b.reduce((a, c) => a + (c && c.o === s ? VAL[c.k] : 0), 0);

export class Chess4Room extends BaseRoom {
  static GAME = 'chess4';
  static MAX = 4;
  minPlayers() { return 1; }
  inGame(s) { return !!(this.g && this.g.inGame && this.g.inGame[s]); }
  get team() { return !!(this.g && this.g.team); }

  /** Thiếu người thì thêm bot cho đủ 4 chỗ */
  start() {
    if (this.state !== 'playing') {
      this.seats.forEach((p, i) => { if (p && p.leftMidGame) this.seats[i] = null; });
      for (let s = 0; s < 4; s++) if (!this.seats[s]) this.addBot(s);
    }
    return super.start();
  }

  begin() {
    const inGame = this.seats.map((p) => !!p);
    this.g = {
      inGame, team: this.settings.c4Team === true, board: initBoard(inGame), alive: inGame.slice(), outOrder: [], turn: 0, n: 0, noCap: 0,
      caps: [[], [], [], []], last: null, deadline: 0, checks: [false, false, false, false],
    };
    this.g.turn = inGame.findIndex(Boolean);
    this.hooks.emitEvent(this, { kind: 'c4', what: 'start', seat: this.g.turn, team: this.g.team });
    this.beginTurn();
  }
  resume() { if (this.g) this.beginTurn(); }

  updateChecks() {
    const g = this.g;
    g.checks = [0, 1, 2, 3].map((s) => { if (!g.alive[s]) return false; const k = kingSq(g.board, s); return k >= 0 && attacked(g.board, k, s, g.team); });
  }

  beginTurn() {
    const g = this.g;
    // người hết nước đi (hiếm) thì bị bỏ qua; cả bàn bí thì kết thúc
    let guard = 0;
    while (!legalAll(g.board, g.turn, g.team).length && guard++ < 4) {
      const t = g.turn, k = kingSq(g.board, t);
      if (k >= 0 && attacked(g.board, k, t, g.team)) {          // hết nước đi mà đang bị chiếu = chiếu hết → bị loại
        g.alive[t] = false; g.outOrder.push(t);
        g.board = g.board.map((c) => (c && c.o === t ? null : c));
        this.hooks.emitEvent(this, { kind: 'c4', what: 'mate', seat: t });
        const left = [0, 1, 2, 3].filter((x) => g.alive[x]);
        if (g.team ? new Set(left.map((x) => x % 2)).size <= 1 : left.length <= 1) return this.finishGame(left[0] ?? t);
      }
      g.turn = this.nextAlive(g.turn);                          // (bí nước thì chỉ bị bỏ lượt)
    }
    if (guard >= 4) return this.finishGame(null);
    this.updateChecks();
    g.deadline = Date.now() + this.turnMs * 2;
    this.setTimer('turn', this.turnMs * 2 + 300, () => this.autoMove(g.turn));
    this.hooks.emitState(this);
    this.scheduleAuto();
  }
  scheduleAuto() {
    if (this.state !== 'playing' || !this.g) return;
    const s = this.g.turn;
    if (this.isAuto(s)) this.setTimer('bot', 700 + Math.random() * 900, () => this.autoMove(s));
  }
  nextAlive(s) { const g = this.g; for (let k = 1; k <= 4; k++) { const t = (s + k) % 4; if (g.alive[t]) return t; } return s; }

  /** Bot: ăn Vua > ăn quân giá trị > giữ Vua an toàn > không để mất quân */
  chooseMove(s) {
    const g = this.g, moves = legalAll(g.board, s, g.team);
    if (!moves.length) return null;
    let best = null, bs = -1e9;
    moves.forEach(([f, t]) => {
      const b2 = g.board.slice(), piece = b2[f];
      const r = doMove(b2, f, t);
      let sc = Math.random() * 3;
      if (r.cap) sc += r.cap.k === 'K' ? 1000 : VAL[r.cap.k] * 10 + 2;
      if (r.promo) sc += 80;
      const ks = kingSq(b2, s);
      if (ks >= 0 && attacked(b2, ks, s, g.team)) sc -= 900;
      else if (attacked(b2, t, s, g.team)) sc -= VAL[piece.k] * 8;
      // tấn công: quân vừa đi đang dọa ăn quân nào / chiếu Vua ai
      if (!(ks >= 0 && attacked(b2, ks, s, g.team))) {
        movesFrom(b2, t, g.team).forEach((q) => { const c = b2[q]; if (c && !friend(c.o, s, g.team)) sc += c.k === 'K' ? 30 : VAL[c.k] * 2.5; });
      }
      const tx = t % N, ty = (t / N) | 0;
      sc -= (Math.abs(tx - 6.5) + Math.abs(ty - 6.5)) * 0.4;
      if (piece.k === 'P') sc += 1.5;
      if (piece.k === 'K') sc -= 2;
      if (sc > bs) { bs = sc; best = [f, t]; }
    });
    return best;
  }
  autoMove(s) {
    const g = this.g;
    if (this.state !== 'playing' || !g || g.turn !== s) return;
    const m = this.chooseMove(s);
    if (!m) { this.clearTimer('turn'); g.turn = this.nextAlive(s); return this.beginTurn(); }
    this.play(s, m[0], m[1]);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu ván';
    if (g.turn !== s) return 'Chưa tới lượt bạn';
    if (p.a === 'move') {
      const f = Number(p.from), t = Number(p.to);
      if (!Number.isInteger(f) || !Number.isInteger(t) || f < 0 || f >= N * N) return 'Nước đi không hợp lệ';
      const c = g.board[f];
      if (!c || c.o !== s) return 'Đó không phải quân của bạn';
      if (!legalFrom(g.board, f, g.team).includes(t)) return movesFrom(g.board, f, g.team).includes(t) ? 'Nước này làm Vua bạn bị chiếu — hãy cứu Vua!' : 'Quân này không đi được ô đó';
      this.play(s, f, t);
      return null;
    }
    return 'Không hiểu thao tác';
  }

  play(s, from, to) {
    const g = this.g;
    this.clearTimer('bot'); this.clearTimer('turn');
    const piece = g.board[from];
    const r = doMove(g.board, from, to);
    g.n++; g.last = [from, to];
    g.noCap = r.cap ? 0 : g.noCap + 1;
    if (r.cap) { g.caps = g.caps || [[], [], [], []]; g.caps[s].push(r.cap.o + r.cap.k); }
    const ev = { kind: 'c4', what: 'move', seat: s, from, to, k: piece.k, cap: r.cap ? r.cap.k : null, capOwner: r.cap ? r.cap.o : null, promo: r.promo };
    if (r.cap && r.cap.k === 'K') {
      const dead = r.cap.o;
      g.alive[dead] = false; g.outOrder.push(dead);
      g.board = g.board.map((c) => (c && c.o === dead ? null : c));
      ev.out = dead;
    }
    // ai VỪA bị chiếu (Vua đang bị đe doạ mà trước nước đi này chưa bị)
    const wasChk = g.checks || [];
    ev.check = [0, 1, 2, 3].filter((x) => g.alive[x] && !wasChk[x] && (() => { const k = kingSq(g.board, x); return k >= 0 && attacked(g.board, k, x, g.team); })());
    this.hooks.emitEvent(this, ev);
    const left = [0, 1, 2, 3].filter((x) => g.alive[x]);
    if (g.team ? new Set(left.map((x) => x % 2)).size <= 1 : left.length <= 1) return this.finishGame(left[0] ?? s);
    if (g.noCap >= NO_CAP_LIMIT) return this.finishGame(null);
    g.turn = this.nextAlive(s);
    this.beginTurn();
    return null;
  }

  finishTeams(winner) {
    const g = this.g;
    const present = [0, 1, 2, 3].filter((s) => g.inGame[s]);
    const tm = (t) => present.filter((s) => s % 2 === t).reduce((a, s) => a + (g.alive[s] ? material(g.board, s) : 0), 0);
    const aliveTeams = new Set(present.filter((s) => g.alive[s]).map((s) => s % 2));
    let win = -1;                                   // đội thắng (0 = Đỏ+Vàng, 1 = Xanh+Lục), -1 = hoà
    if (winner != null && aliveTeams.size === 1) win = [...aliveTeams][0];
    else if (tm(0) !== tm(1)) win = tm(0) > tm(1) ? 0 : 1;
    const label = (t) => (t === 0 ? 'Đỏ + Vàng' : 'Xanh + Lục');
    const order = [...present].sort((a, b) => (win < 0 ? 0 : (b % 2 === win) - (a % 2 === win)) || (g.alive[b] - g.alive[a]) || a - b);
    const rows = order.map((s) => {
      const won = win >= 0 && s % 2 === win;
      return {
        seat: s, parts: win < 0 ? 0 : won ? 1 : -1, rank: win < 0 || won ? 1 : 3,
        note: win < 0 ? 'Hai đội hoà nhau 🤝' : won ? `Đội ${label(win)} thắng! 🏆` : g.alive[s] ? `Đội thua · còn ${material(g.board, s)} điểm quân` : 'Bị ăn mất Vua 👑💥',
        badge: win < 0 ? '🤝' : won ? '🏆' : '😢',
      };
    });
    this.hooks.emitEvent(this, { kind: 'c4', what: 'end', seat: order[0], team: true, winTeam: win, timeout: winner == null });
    this.finish(rows);
    return null;
  }

  finishGame(winner) {
    const g = this.g;
    if (g.team) return this.finishTeams(winner);
    const present = [0, 1, 2, 3].filter((s) => g.inGame[s]);
    const alive = present.filter((s) => g.alive[s]).sort((a, b) => material(g.board, b) - material(g.board, a) || a - b);
    const dead = [...g.outOrder].reverse(); // bị loại càng muộn càng xếp cao
    const order = [...alive, ...dead];
    const pts = POINTS[order.length] || POINTS[4];
    const rows = order.map((s, i) => ({
      seat: s, parts: pts[i] ?? 0, rank: i + 1,
      note: g.alive[s] ? (winner === s ? 'Còn lại một mình! 👑' : `Hoà ván · còn ${material(g.board, s)} điểm quân`) : 'Bị ăn mất Vua 👑💥',
      badge: i === 0 ? '🏆' : i === 1 ? '🥈' : i === 2 ? '🥉' : '😢',
    }));
    this.hooks.emitEvent(this, { kind: 'c4', what: 'end', seat: order[0], timeout: winner == null });
    this.finish(rows);
    return null;
  }

  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    const me = v.mySeat;
    const playing = this.state === 'playing';
    v.turn = playing ? g.turn : null;
    v.deadline = playing ? g.deadline : 0;
    let moves = {};
    if (playing && me >= 0 && me === g.turn) g.board.forEach((c, i) => { if (c && c.o === me) { const m = legalFrom(g.board, i, g.team); if (m.length) moves[i] = m; } });
    v.seats.forEach((p, s) => { if (p) p.inGame = !!g.inGame[s]; });
    v.c4 = {
      cells: g.board.map((c) => (c ? c.o + c.k : '')), alive: g.alive, outOrder: g.outOrder, last: g.last, n: g.n,
      checks: g.checks, caps: g.caps || [[], [], [], []], moves, noCap: g.noCap, limit: NO_CAP_LIMIT, team: !!g.team,
    };
    return v;
  }
}
