// 🁣 ĐÔ-MI-NÔ (bộ đôi sáu, 28 quân) — 2 đến 4 người.
// - Chia: 2 người 7 quân, 3 người 6 quân, 4 người 5 quân; còn lại là kho bốc.
// - Ai có đôi lớn nhất đi trước và phải đánh đúng quân đó. Mỗi lượt nối 1 quân vào đầu trái hoặc đầu phải sao cho số chấm khớp.
// - Không có quân đánh được thì bốc từ kho (bốc tới khi đánh được); kho hết mà vẫn không đánh được thì bỏ lượt.
// - Hết quân trước là thắng. Cả bàn bí (mọi người đều bỏ lượt) thì ai còn ít chấm nhất thắng.
import { BaseRoom, shuffle, POINTS } from './base.js';

export const TILES = [];
for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) TILES.push([a, b]);
export const pips = (id) => TILES[id][0] + TILES[id][1];
const HAND = { 2: 7, 3: 6, 4: 5 };

/** Các đầu đặt được cho quân id: ['L','R'] */
export function sidesFor(chain, id) {
  if (!chain.length) return ['R'];
  const [a, b] = TILES[id];
  const L = chain[0].a, R = chain[chain.length - 1].b;
  const out = [];
  if (a === L || b === L) out.push('L');
  if (a === R || b === R) out.push('R');
  return out;
}
export function place(chain, id, side) {
  const [x, y] = TILES[id];
  if (!chain.length) return [{ id, a: x, b: y }];
  const out = chain.map((t) => ({ ...t }));
  if (side === 'R') {
    const R = out[out.length - 1].b;
    out.push(x === R ? { id, a: x, b: y } : { id, a: y, b: x });
  } else {
    const L = out[0].a;
    out.unshift(y === L ? { id, a: x, b: y } : { id, a: y, b: x });
  }
  return out;
}

export class DominoRoom extends BaseRoom {
  static GAME = 'domino';
  static MAX = 4;

  begin() {
    const inGame = this.seats.map((p) => !!p);
    const present = [0, 1, 2, 3].filter((s) => inGame[s]);
    const per = HAND[present.length] || 5;
    const deck = shuffle([...Array(28).keys()]);
    const hands = [[], [], [], []];
    present.forEach((s) => { for (let k = 0; k < per; k++) hands[s].push(deck.pop()); });
    // người có đôi lớn nhất (hoặc quân nặng nhất) đi trước
    let first = present[0], best = -1, must = -1;
    present.forEach((s) => hands[s].forEach((id) => {
      const [a, b] = TILES[id];
      const sc = (a === b ? 100 : 0) + a + b;
      if (sc > best) { best = sc; first = s; must = id; }
    }));
    this.g = { inGame, hands, stock: deck, chain: [], turn: first, must, passes: 0, deadline: 0, last: null, order: present, n: 0 };
    this.hooks.emitEvent(this, { kind: 'dm', what: 'start', seat: first });
    this.beginTurn();
  }
  resume() { this.beginTurn(); }

  ends() { const c = this.g.chain; return c.length ? [c[0].a, c[c.length - 1].b] : [-1, -1]; }
  playable(s) {
    const g = this.g;
    const out = {};
    g.hands[s].forEach((id) => {
      if (!g.chain.length && g.must >= 0 && id !== g.must) return;
      const sd = sidesFor(g.chain, id);
      if (sd.length) out[id] = sd;
    });
    return out;
  }

  beginTurn() {
    const g = this.g;
    g.deadline = Date.now() + this.turnMs;
    this.setTimer('turn', this.turnMs + 300, () => this.autoMove(g.turn, true));
    this.hooks.emitState(this);
    this.scheduleAuto();
    // bí hẳn (kho hết, không đánh được) → bỏ lượt tự động
    if (!Object.keys(this.playable(g.turn)).length && !g.stock.length) this.setTimer('pass', 900, () => this.pass(g.turn));
  }
  scheduleAuto() {
    if (this.state !== 'playing' || !this.g) return;
    const s = this.g.turn;
    if (this.isAuto(s)) this.setTimer('bot', 800 + Math.random() * 700, () => this.autoMove(s));
  }

  autoMove(s) {
    const g = this.g;
    if (this.state !== 'playing' || g.turn !== s) return;
    let pl = this.playable(s);
    while (!Object.keys(pl).length && g.stock.length) { this.drawTile(s); pl = this.playable(s); }
    const ids = Object.keys(pl).map(Number);
    if (!ids.length) return this.pass(s);
    const rest = (id) => g.hands[s].filter((x) => x !== id);
    const scoreOf = (id, side) => {
      const t = place(g.chain, id, side), end = side === 'L' ? t[0].a : t[t.length - 1].b;
      return pips(id) + 3 * rest(id).filter((x) => TILES[x].includes(end)).length + (TILES[id][0] === TILES[id][1] ? 2 : 0) + Math.random() * 2;
    };
    let pick = null, ps = -1;
    ids.forEach((id) => pl[id].forEach((side) => { const v = scoreOf(id, side); if (v > ps) { ps = v; pick = { id, side }; } }));
    this.play(s, pick.id, pick.side);
  }

  drawTile(s) {
    const g = this.g;
    if (!g.stock.length) return false;
    g.hands[s].push(g.stock.pop());
    this.hooks.emitEvent(this, { kind: 'dm', what: 'draw', seat: s });
    return true;
  }

  pass(s) {
    const g = this.g;
    if (this.state !== 'playing' || g.turn !== s) return null;
    this.clearTimer('pass'); this.clearTimer('bot'); this.clearTimer('turn');
    g.passes++;
    this.hooks.emitEvent(this, { kind: 'dm', what: 'pass', seat: s });
    if (g.passes >= g.order.length) return this.finishGame(true);
    this.nextTurn();
    return null;
  }

  nextTurn() {
    const g = this.g;
    const i = g.order.indexOf(g.turn);
    g.turn = g.order[(i + 1) % g.order.length];
    this.beginTurn();
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu ván';
    if (g.turn !== s) return 'Chưa tới lượt bạn';
    if (p.a === 'draw') {
      if (Object.keys(this.playable(s)).length) return 'Bạn còn quân đánh được, không cần bốc';
      if (!g.stock.length) return 'Kho hết rồi, bỏ lượt thôi';
      this.clearTimer('bot');
      this.drawTile(s);
      this.hooks.emitState(this);
      if (!Object.keys(this.playable(s)).length && !g.stock.length) this.setTimer('pass', 700, () => this.pass(s));
      this.scheduleAuto();
      return null;
    }
    if (p.a === 'pass') {
      if (Object.keys(this.playable(s)).length || g.stock.length) return 'Còn quân đánh được hoặc còn kho để bốc';
      return this.pass(s);
    }
    if (p.a === 'play') {
      const id = Number(p.t), side = p.side === 'L' ? 'L' : 'R';
      if (!g.hands[s].includes(id)) return 'Bạn không có quân này';
      const pl = this.playable(s);
      if (!pl[id]) return !g.chain.length ? 'Ván đầu phải đánh đúng quân lớn nhất của bạn' : 'Quân này không nối được';
      if (!pl[id].includes(side)) return 'Đầu này không khớp số chấm';
      this.play(s, id, side);
      return null;
    }
    return 'Không hiểu thao tác';
  }

  play(s, id, side) {
    const g = this.g;
    this.clearTimer('bot'); this.clearTimer('turn'); this.clearTimer('pass');
    g.hands[s] = g.hands[s].filter((x) => x !== id);
    g.chain = place(g.chain, id, side);
    g.passes = 0; g.n++; g.last = { seat: s, id, side };
    this.hooks.emitEvent(this, { kind: 'dm', what: 'play', seat: s, id, side, dbl: TILES[id][0] === TILES[id][1] });
    if (!g.hands[s].length) return this.finishGame(false, s);
    this.nextTurn();
    return null;
  }

  finishGame(blocked, winner) {
    const g = this.g;
    const left = (s) => g.hands[s].reduce((a, id) => a + pips(id), 0);
    const order = [...g.order].sort((x, y) => (x === winner ? -1 : y === winner ? 1 : left(x) - left(y)));
    const pts = POINTS[order.length] || POINTS[4];
    const rows = order.map((s, i) => ({
      seat: s, parts: pts[i] ?? 0, rank: i + 1,
      note: s === winner ? 'Hết quân trước! 🎉' : blocked && i === 0 ? `Bàn bí · ít chấm nhất (${left(s)})` : `Còn ${left(s)} chấm`,
      badge: i === 0 ? '🏆' : i === 1 ? '🥈' : i === 2 ? '🥉' : '😢',
    }));
    this.hooks.emitEvent(this, { kind: 'dm', what: 'end', seat: order[0], blocked });
    this.finish(rows);
    return null;
  }

  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    const me = v.mySeat;
    const open = this.state === 'ended';
    v.turn = this.state === 'playing' ? g.turn : null;
    v.deadline = this.state === 'playing' ? g.deadline : 0;
    v.hand = me >= 0 && g.inGame[me] ? g.hands[me] : [];
    v.seats.forEach((p, s) => { if (p && g.inGame[s]) { p.cardCount = g.hands[s].length; } });
    v.dm = {
      chain: g.chain, stock: g.stock.length, n: g.n, last: g.last, must: g.chain.length ? -1 : g.must,
      playable: this.state === 'playing' && me === g.turn ? this.playable(me) : {},
      canDraw: this.state === 'playing' && me === g.turn && !Object.keys(this.playable(me)).length && g.stock.length > 0,
      hands: open ? g.hands : null,
    };
    return v;
  }
}
