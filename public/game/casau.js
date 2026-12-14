// 🐊 CÁ SẤU CẮN TAY (2–5 người) — lấy cảm hứng từ game "Hands Over".
// - Mỗi người có 2 bàn tay. Lần lượt đưa tay vào miệng cá sấu bấm 1 trong 24 nút.
// - Có vài nút BẪY ẩn: bấm trúng là bị cắn mất 1 tay (hết 2 tay thì thành hồn ma 👻). Nút an toàn thì nhường lượt.
// - Nút an toàn đã bấm bị lấy đi nên bẫy ngày càng dễ trúng. Sau mỗi cú cắn, miệng được xếp lại và thêm bẫy (vòng cuối nguy hiểm hơn).
// - Mỗi người cầm bài kỹ năng: Soi bẫy, Gỡ bẫy, Chỉ định người bấm thay (dùng ở lượt mình);
//   Thêm bẫy, Hù doạ (dùng lúc người khác đang căng thẳng). Hồn ma vẫn ở lại bàn và dùng được bài Thêm bẫy / Hù doạ.
// - Người sống sót cuối cùng thắng. Chia điểm theo thứ hạng như Rắn Săn Mồi.
import { BaseRoom, shuffle } from './base.js';

export const BUTTONS = 24;
export const HANDS = 2;
export const START_CARDS = 3;
export const MAX_CARDS = 4;
export const CARDS = {
  peek: { icon: '🔍', name: 'Soi bẫy', own: true, desc: 'Lén biết 1 nút bẫy (chỉ mình bạn thấy)' },
  defuse: { icon: '🧯', name: 'Gỡ bẫy', own: true, desc: 'Gỡ 1 bẫy ngẫu nhiên khỏi miệng cá sấu' },
  point: { icon: '🎯', name: 'Chỉ định', own: true, desc: 'Bắt người khác bấm thay bạn' },
  trap: { icon: '🪤', name: 'Thêm bẫy', own: false, desc: 'Gài thêm 1 bẫy lúc người khác đang bấm' },
  scare: { icon: '😱', name: 'Hù doạ', own: false, desc: 'Hù khiến người đang bấm chỉ còn 6 giây' },
};
const DECK = ['peek', 'peek', 'peek', 'defuse', 'defuse', 'defuse', 'point', 'point', 'trap', 'trap', 'trap', 'scare', 'scare'];
const GHOST_DECK = ['trap', 'scare'];
const SCARE_MS = 6000;
const POINTS = { 2: [1, -1], 3: [2, 0, -2], 4: [3, 1, -1, -3], 5: [4, 2, 0, -2, -4] };

const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** Số bẫy của miệng mới: tăng dần theo số lần đã có người bị cắn (tối đa 8). */
export const trapsFor = (bites) => Math.min(8, 3 + bites);

export class CaSauRoom extends BaseRoom {
  static GAME = 'casau';
  static MAX = 5;

  begin() {
    const inGame = this.seats.map((p) => !!p);
    const n = inGame.filter(Boolean).length;
    const first = this.meta.first == null ? 0 : (this.meta.first + 1) % this.seats.length;
    let turn = first;
    while (!inGame[turn]) turn = (turn + 1) % this.seats.length;
    this.meta.first = turn;
    this.g = {
      inGame, n, turn,
      hands: this.seats.map((_, s) => (inGame[s] ? HANDS : 0)),
      cards: this.seats.map((_, s) => (inGame[s] ? this.draw(START_CARDS) : [])),
      out: [],            // thứ tự bị loại (người bị loại đầu tiên đứng trước)
      bites: 0, round: 1,
      pressed: [], traps: [], peek: this.seats.map(() => []),
      used: 0, scared: false, deadline: 0, last: null, deadlineBase: 0,
    };
    this.resetMouth();
    this.hooks.emitEvent(this, { kind: 'cs', what: 'start', first: turn });
    this.beginTurn();
  }

  resume() { this.beginTurn(); }

  draw(k, deck = DECK) { return Array.from({ length: k }, () => pick(deck)); }

  /** Xếp lại miệng cá sấu: 24 nút mới, rải bẫy ngẫu nhiên. */
  resetMouth() {
    const g = this.g;
    g.pressed = new Array(BUTTONS).fill(0);
    g.traps = shuffle(Array.from({ length: BUTTONS }, (_, i) => i)).slice(0, trapsFor(g.bites));
    g.peek = this.seats.map(() => []);
  }

  alive(s) { return !!this.g && this.g.hands[s] > 0; }
  aliveSeats() { return this.seats.map((_, s) => s).filter((s) => this.alive(s)); }
  unpressed() { return this.g.pressed.filter((v) => !v).length; }
  nextAlive(from) {
    for (let k = 1; k <= this.seats.length; k++) {
      const s = (from + k) % this.seats.length;
      if (this.alive(s)) return s;
    }
    return from;
  }

  beginTurn(ms) {
    const g = this.g;
    g.used = 0; g.scared = false;
    const t = ms || this.turnMs;
    g.deadline = Date.now() + t;
    this.clearTimer('bot'); this.clearTimer('botint');
    this.setTimer('turn', t + 300, () => this.autoPress(g.turn));
    this.hooks.emitState(this);
    this.scheduleAuto();
  }

  scheduleAuto() {
    if (this.state !== 'playing' || !this.g) return;
    const g = this.g;
    if (this.isAuto(g.turn)) this.setTimer('bot', 1100 + Math.random() * 1300, () => this.botTurn(g.turn));
    // Bot khác (cả hồn ma) có thể chen vào bằng bài Thêm bẫy / Hù doạ
    this.setTimer('botint', 900 + Math.random() * 1500, () => this.botInterrupt());
  }

  // ---------- Bot ----------
  /** Nút bot sẽ bấm: tránh nút bẫy mà nó đã soi thấy. */
  safestButton(s) {
    const g = this.g;
    const open = g.pressed.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    const known = new Set(g.peek[s]);
    const ok = open.filter((i) => !known.has(i));
    return pick(ok.length ? ok : open);
  }

  danger() {
    const g = this.g;
    return g.traps.length / Math.max(1, this.unpressed());
  }

  botTurn(s) {
    const g = this.g;
    if (this.state !== 'playing' || !g || g.turn !== s) return;
    const hand = g.cards[s];
    const d = this.danger();
    const has = (c) => hand.includes(c);
    const others = this.aliveSeats().filter((x) => x !== s);
    // Dùng bài hỗ trợ khi thấy nguy hiểm (tối đa 2 lá mỗi lượt)
    if (g.used < 2) {
      const play = (a) => { if (!this.action(s, a)) { this.afterBotCard(s); return true; } return false; };
      if (has('defuse') && d >= 0.15 && g.traps.length > 0 && play({ a: 'card', c: 'defuse' })) return;
      if (has('peek') && g.peek[s].length < g.traps.length && d >= 0.12 && Math.random() < 0.85 && play({ a: 'card', c: 'peek' })) return;
      if (has('point') && others.length && d >= 0.3 && Math.random() < 0.6 && play({ a: 'card', c: 'point', to: pick(others) })) return;
    }
    this.action(s, { a: 'press', i: this.safestButton(s) });
  }

  afterBotCard(s) {
    const g = this.g;
    if (this.state === 'playing' && g.turn === s) this.setTimer('bot', 800 + Math.random() * 700, () => this.botTurn(s));
  }

  botInterrupt() {
    const g = this.g;
    if (this.state !== 'playing' || !g) return;
    const cand = this.seats.map((_, s) => s).filter((s) => s !== g.turn && this.seats[s] && this.isAuto(s) && g.inGame[s]);
    for (const s of shuffle(cand)) {
      const hand = g.cards[s];
      if (hand.includes('trap') && this.unpressed() - g.traps.length > 3 && Math.random() < 0.3) { this.action(s, { a: 'card', c: 'trap' }); return; }
      if (hand.includes('scare') && !g.scared && Math.random() < 0.25) { this.action(s, { a: 'card', c: 'scare' }); return; }
    }
  }

  autoPress(s) {
    const g = this.g;
    if (this.state !== 'playing' || !g || g.turn !== s) return;
    this.action(s, { a: 'press', i: this.safestButton(s) });
  }

  // ---------- Hành động ----------
  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu ván';
    if (!g.inGame[s]) return 'Bạn không trong ván';
    if (p.a === 'press') return this.press(s, Number(p.i));
    if (p.a === 'card') return this.playCard(s, String(p.c), p.to);
    return 'Không rõ thao tác';
  }

  press(s, i) {
    const g = this.g;
    if (g.turn !== s || !this.alive(s)) return 'Chưa tới lượt bạn';
    if (this.timers.pause) return 'Đợi miệng cá sấu xếp lại đã';
    if (!(i >= 0 && i < BUTTONS) || g.pressed[i]) return 'Nút này bấm rồi';
    this.clearTimer('turn'); this.clearTimer('bot'); this.clearTimer('botint');
    const trap = g.traps.includes(i);
    this.hooks.emitEvent(this, { kind: 'cs', what: 'press', seat: s, i, trap });
    if (!trap) {
      g.pressed[i] = 1;
      g.last = { seat: s, i, trap: false };
      g.turn = this.nextAlive(s);
      // Hết nút để bấm (bẫy đã bị gỡ hết): xếp lại miệng mới, không ai bị cắn
      if (this.unpressed() === 0) { g.round++; this.resetMouth(); }
      this.beginTurn();
      return null;
    }
    // Trúng bẫy: cá sấu cắn 1 tay
    g.hands[s]--;
    g.bites++;
    g.last = { seat: s, i, trap: true };
    const out = g.hands[s] <= 0;
    if (out) {
      g.out.push(s);
      g.cards[s] = this.draw(2, GHOST_DECK); // hồn ma chỉ còn bài phá
    }
    this.hooks.emitEvent(this, { kind: 'cs', what: 'bite', seat: s, i, hands: g.hands[s], out, traps: g.traps.slice() });
    if (this.aliveSeats().length <= 1) return this.end();
    // Mỗi người còn sống rút thêm 1 bài, hồn ma rút bài phá; miệng mới nhiều bẫy hơn
    this.seats.forEach((_, k) => {
      if (!g.inGame[k] || g.cards[k].length >= MAX_CARDS) return;
      g.cards[k].push(this.alive(k) ? pick(DECK) : pick(GHOST_DECK));
    });
    g.round++;
    this.resetMouth();
    g.turn = this.nextAlive(s);
    this.setTimer('pause', 2300, () => { if (this.state === 'playing') this.beginTurn(); }); // chờ xem hoạt cảnh cắn
    g.deadline = Date.now() + 2300 + this.turnMs;
    this.hooks.emitState(this);
    return null;
  }

  playCard(s, c, to) {
    const g = this.g;
    const def = CARDS[c];
    if (!def) return 'Lá bài không hợp lệ';
    const idx = g.cards[s].indexOf(c);
    if (idx < 0) return 'Bạn không có lá bài này';
    if (this.timers.pause) return 'Đợi miệng cá sấu xếp lại đã';
    if (def.own) {
      if (g.turn !== s || !this.alive(s)) return 'Bài này chỉ dùng ở lượt của bạn';
      if (g.used >= 2) return 'Mỗi lượt dùng tối đa 2 lá';
    } else {
      if (g.turn === s) return 'Bài này dùng lúc người khác đang bấm';
      if (!this.alive(g.turn)) return 'Chưa tới lượt ai';
    }
    if (c === 'peek') {
      const known = new Set(g.peek[s]);
      const hide = g.traps.filter((t) => !known.has(t));
      if (!hide.length) return 'Bạn đã biết hết bẫy rồi 😄';
      const t = pick(hide);
      g.peek[s].push(t);
    } else if (c === 'defuse') {
      if (!g.traps.length) return 'Không còn bẫy nào để gỡ';
      const t = pick(g.traps);
      g.traps = g.traps.filter((x) => x !== t);
      g.peek = g.peek.map((a) => a.filter((x) => x !== t));
    } else if (c === 'point') {
      to = Number(to);
      if (!(to >= 0 && to < this.seats.length) || to === s || !this.alive(to)) return 'Chọn một người còn sống để chỉ định';
      g.cards[s].splice(idx, 1);
      this.hooks.emitEvent(this, { kind: 'cs', what: 'card', seat: s, c, to });
      this.clearTimer('turn'); this.clearTimer('bot');
      g.turn = to;
      this.beginTurn();
      return null;
    } else if (c === 'trap') {
      if (this.unpressed() - g.traps.length <= 2) return 'Miệng cá sấu đã đầy bẫy, không gài thêm được';
      const free = g.pressed.map((v, i) => (v || g.traps.includes(i) ? -1 : i)).filter((i) => i >= 0);
      g.traps.push(pick(free));
    } else if (c === 'scare') {
      if (g.scared) return 'Người này đang bị doạ rồi';
      g.scared = true;
      const left = Math.max(0, g.deadline - Date.now());
      if (left > SCARE_MS) {
        g.deadline = Date.now() + SCARE_MS;
        this.setTimer('turn', SCARE_MS + 300, () => this.autoPress(g.turn));
      }
    }
    g.cards[s].splice(idx, 1);
    if (def.own) g.used++;
    this.hooks.emitEvent(this, { kind: 'cs', what: 'card', seat: s, c, to: g.turn, ghost: !this.alive(s) });
    this.hooks.emitState(this);
    return null;
  }

  end() {
    const g = this.g;
    const winner = this.aliveSeats()[0];
    // Xếp hạng: người sống sót cuối = 1, người bị loại muộn hơn đứng trên
    const order = [winner, ...g.out.slice().reverse()].filter((x) => x != null);
    const n = order.length;
    const pts = POINTS[n] || order.map((_, k) => (k === 0 ? 2 : k === n - 1 ? -2 : 0));
    const rows = order.map((s, k) => ({
      seat: s, parts: n > 1 ? pts[k] : 0, rank: k + 1,
      note: k === 0 ? `Sống sót cuối cùng, còn ${g.hands[s]} tay 🏆` : 'Bị cá sấu cắn cả 2 tay 🐊',
      badge: k === 0 ? '🏆' : '🩹',
    }));
    this.hooks.emitEvent(this, { kind: 'cs', what: 'end', winner });
    this.finish(rows);
  }

  // ---------- Góc nhìn ----------
  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    const me = v.mySeat;
    v.turn = this.state === 'playing' ? g.turn : null;
    v.deadline = this.state === 'playing' ? g.deadline : 0;
    v.cs = {
      pressed: g.pressed, traps: g.traps.length, unpressed: this.unpressed(), n: BUTTONS,
      hands: g.hands, cardN: g.cards.map((c) => c.length), out: g.out, round: g.round, bites: g.bites,
      scared: g.scared, used: g.used, last: g.last, pause: !!this.timers.pause,
      cards: me >= 0 && g.inGame[me] ? g.cards[me] : [],
      peek: me >= 0 ? g.peek[me] : [],
      alive: g.hands.map((h) => h > 0),
    };
    return v;
  }
}
