// 🐍 RẮN SĂN MỒI (2–6 người) — mọi người cùng một sân, rắn chạy liên tục, ăn trái cây 🍎 hay đồng xu 🪙 để dài ra.
// - Đụng tường, đụng thân (của mình hoặc người khác) là chết. Hai đầu đâm nhau thì chết cả hai.
// - Rắn chết thì thân biến thành đồng xu rải ra sân cho ai nhanh tay nhặt.
// - Hết 150 giây hoặc chỉ còn một con sống thì xong ván. Điểm: trái cây 10, đồng xu 30.
import { BaseRoom, POINTS } from './base.js';

export const COLS = 24, ROWS = 24;
export const TICK = 140;               // mỗi 140ms rắn đi một ô
export const COUNT_MS = 3200;
export const ROUND_S = 150;
export const FRUITS = ['🍎', '🍊', '🍇', '🍓', '🍉', '🍌', '🍑'];
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];           // lên, phải, xuống, trái
export const cellOf = (x, y) => y * COLS + x;

const START_POS = [[5, 5, 1], [18, 18, 3], [18, 5, 3], [5, 18, 1], [11, 3, 2], [12, 20, 0]];       // x, y, hướng ban đầu

export class SnakeRoom extends BaseRoom {
  static GAME = 'snake';
  static MAX = 6;

  inGame(s) { return !!(this.g && this.g.sn && this.g.sn.some((x) => x.seat === s)); }

  begin() {
    const seatsIn = this.seats.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
    const sn = seatsIn.map((seat, i) => {
      const [x, y, d] = START_POS[i];
      const body = [cellOf(x, y), cellOf(x - DX[d], y - DY[d]), cellOf(x - 2 * DX[d], y - 2 * DY[d])];
      return { seat, i, body, dir: d, q: [], alive: true, score: 0, grow: 0, diedAt: -1, kills: 0, skill: 0.9 + Math.random() * 0.08 };
    });
    this.g = { sn, food: [], phase: 'count', startAt: Date.now() + COUNT_MS, t: 0, el: 0, last: Date.now() };
    for (let k = 0; k < 3 + sn.length; k++) this.spawnFood(false);
    this.hooks.emitEvent(this, { kind: 'sn', what: 'start' });
    this.startLoop();
    this.hooks.emitState(this);
  }
  resume() { if (this.g && this.g.phase !== 'done') this.startLoop(); }
  startLoop() { clearInterval(this.loopIv); this.g.last = Date.now(); this.loopIv = setInterval(() => this.tick(), TICK); }
  destroy() { super.destroy(); clearInterval(this.loopIv); this.loopIv = null; }

  tick() {
    const g = this.g;
    if (!g || this.state !== 'playing' || g.phase === 'done') return;
    const now = Date.now();
    if (g.phase === 'count') {
      if (now < g.startAt) { if (g.t++ % 4 === 0) this.broadcast(); return; }
      g.phase = 'run'; g.t = 0; this.hooks.emitEvent(this, { kind: 'sn', what: 'go' }); this.hooks.emitState(this);
    }
    this.step();
    if (g.phase !== 'done') this.broadcast();
  }

  occupied(excludeTails = true) {
    const occ = new Set();
    this.g.sn.forEach((s) => { if (!s.alive) return; s.body.forEach((c, k) => { if (excludeTails && k === s.body.length - 1 && s.grow === 0) return; occ.add(c); }); });
    return occ;
  }

  spawnFood(allowCoin = true) {
    const g = this.g;
    const occ = this.occupied(false); g.food.forEach((f) => occ.add(f.i));
    for (let tries = 0; tries < 80; tries++) {
      const i = cellOf(1 + Math.floor(Math.random() * (COLS - 2)), 1 + Math.floor(Math.random() * (ROWS - 2)));
      if (occ.has(i)) continue;
      const coin = allowCoin && Math.random() < 0.16;
      g.food.push({ i, k: coin ? 'coin' : FRUITS[Math.floor(Math.random() * FRUITS.length)] });
      return;
    }
  }

  /** Một nhịp: mọi con rắn tiến một ô */
  step() {
    const g = this.g;
    g.t++; g.el = g.t * TICK / 1000;
    const alive = g.sn.filter((s) => s.alive);
    alive.forEach((s) => { if (this.isAuto(s.seat)) this.botDir(s); });
    // hướng mới (không quay đầu 180°)
    alive.forEach((s) => {
      while (s.q.length) { const d = s.q.shift(); if (d !== (s.dir + 2) % 4 && d !== s.dir) { s.dir = d; break; } }
    });
    const heads = new Map();
    const next = alive.map((s) => {
      const hx = s.body[0] % COLS, hy = (s.body[0] / COLS) | 0;
      const nx = hx + DX[s.dir], ny = hy + DY[s.dir];
      const out = nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS;
      const c = out ? -1 : cellOf(nx, ny);
      if (c >= 0) heads.set(c, (heads.get(c) || 0) + 1);
      return { s, c, out };
    });
    // Đuôi chỉ nhường chỗ khi rắn đó không dài ra (không đang lớn và không ăn ở nhịp này)
    const occ = new Set();
    g.sn.forEach((o) => { if (!o.alive) return; const nx = next.find((n) => n.s === o); const eats = nx && g.food.some((f) => f.i === nx.c); o.body.forEach((c, k) => { if (k === o.body.length - 1 && o.grow === 0 && !eats) return; occ.add(c); }); });
    const dying = [];
    next.forEach(({ s, c, out }) => {
      if (out || heads.get(c) > 1 || occ.has(c)) dying.push(s);
    });
    // Ai đâm vào thân ai thì người bị đâm không được điểm, chỉ ghi nhận cho vui
    dying.forEach((s) => this.kill(s, next));
    next.forEach(({ s, c }) => {
      if (!s.alive) return;
      s.body.unshift(c);
      const fi = g.food.findIndex((f) => f.i === c);
      if (fi >= 0) {
        const f = g.food.splice(fi, 1)[0];
        const coin = f.k === 'coin';
        s.grow += coin ? 3 : 1; s.score += coin ? 30 : 10;
        this.hooks.emitEvent(this, { kind: 'sn', what: 'eat', seat: s.seat, coin });
        this.spawnFood(true);
      }
      if (s.grow > 0) s.grow--; else s.body.pop();
    });
    while (g.food.length < 3 + g.sn.length + (g.sn.filter((x) => !x.alive).length ? 2 : 0) && g.food.length < 14) this.spawnFood(true);
    const left = g.sn.filter((s) => s.alive);
    if (g.sn.length > 1 && left.length <= 1) return this.settle(left.length === 1 ? 'last' : 'wipe');
    if (!left.length) return this.settle('wipe');
    if (g.el >= ROUND_S) return this.settle('time');
  }

  kill(s, next) {
    const g = this.g;
    s.alive = false; s.diedAt = g.t;
    // thân rắn biến thành đồng xu
    const occ = new Set(g.food.map((f) => f.i));
    s.body.forEach((c, k) => { if (k % 2 === 1 && !occ.has(c) && g.food.length < 40) { g.food.push({ i: c, k: 'coin' }); occ.add(c); } });
    s.body = [];
    this.hooks.emitEvent(this, { kind: 'sn', what: 'die', seat: s.seat });
  }

  // ---------- Bot ----------
  botDir(s) {
    const g = this.g;
    if (Math.random() > s.skill + 0.05) return;
    const occ = this.occupied(true);
    const hx = s.body[0] % COLS, hy = (s.body[0] / COLS) | 0;
    const foes = g.sn.filter((o) => o !== s && o.alive).map((o) => o.body[0]);
    const danger = new Set();                                  // ô mà đầu đối thủ có thể tới ở nhịp sau
    foes.forEach((h) => { const x = h % COLS, y = (h / COLS) | 0; for (let d = 0; d < 4; d++) { const nx = x + DX[d], ny = y + DY[d]; if (nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS) danger.add(cellOf(nx, ny)); } });
    const free = (c) => c >= 0 && !occ.has(c);
    const flood = (start, limit) => {
      const seen = new Set([start]), st = [start];
      while (st.length && seen.size < limit) {
        const c = st.pop(), x = c % COLS, y = (c / COLS) | 0;
        for (let d = 0; d < 4; d++) { const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue; const n = cellOf(nx, ny); if (!seen.has(n) && free(n)) { seen.add(n); st.push(n); } }
      }
      return seen.size;
    };
    // món ăn gần nhất (xu được ưu tiên hơn chút)
    let tgt = null, bd = 1e9;
    g.food.forEach((f) => { const d = Math.abs((f.i % COLS) - hx) + Math.abs(((f.i / COLS) | 0) - hy) - (f.k === 'coin' ? 3 : 0); if (d < bd) { bd = d; tgt = f.i; } });
    const need = Math.min(40, s.body.length + 6);
    let best = s.dir, bs = -1e9;
    for (let d = 0; d < 4; d++) {
      if (d === (s.dir + 2) % 4) continue;
      const nx = hx + DX[d], ny = hy + DY[d];
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const c = cellOf(nx, ny);
      if (!free(c)) continue;
      let sc = 0;
      const room = flood(c, need);
      if (room < need) sc -= 200 - room * 3;                   // đường cụt: tránh
      if (danger.has(c)) sc -= 60;
      if (tgt != null) sc -= (Math.abs((tgt % COLS) - nx) + Math.abs(((tgt / COLS) | 0) - ny)) * 2;
      const wall = Math.min(nx, ny, COLS - 1 - nx, ROWS - 1 - ny); if (wall === 0) sc -= 4;
      sc += Math.random() * 2;
      if (d === s.dir) sc += 1;
      if (sc > bs) { bs = sc; best = d; }
    }
    s.q = [best];
  }

  broadcast() { this.hooks.emitEvent(this, { kind: 'sn', snap: this.snapshot() }); }
  snapshot() {
    const g = this.g;
    return {
      ph: g.phase, left: Math.max(0, Math.ceil(ROUND_S - g.el)),
      s: g.sn.map((s) => ({ q: s.seat, b: s.body, a: s.alive ? 1 : 0, sc: s.score, d: s.dir })),
      f: g.food.map((f) => [f.i, f.k]),
    };
  }

  settle(why) {
    const g = this.g;
    if (g.phase === 'done') return;
    g.phase = 'done';
    const sorted = g.sn.slice().sort((a, b) => ((b.alive ? 1 : 0) - (a.alive ? 1 : 0)) * (why === 'last' ? 1 : 0) || b.score - a.score || b.diedAt - a.diedAt);
    const n = sorted.length;
    const pts = POINTS[n] || sorted.map((_, k) => (k === 0 ? 2 : k === n - 1 ? -2 : 0));
    const rows = sorted.map((s, k) => ({
      seat: s.seat, parts: g.sn.length > 1 ? pts[k] : 0, rank: k + 1,
      note: `${s.score} điểm · dài ${s.alive ? s.body.length : 'đã chết'}${s.alive ? '' : ' ☠️'}`,
      badge: k === 0 ? '🏆' : s.alive ? '🐍' : '☠️',
    }));
    this.hooks.emitEvent(this, { kind: 'sn', what: 'end', why, winner: sorted[0].seat });
    this.finish(rows);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu';
    if (p.a === 'dir') {
      const me = g.sn.find((x) => x.seat === s);
      const d = Number(p.d);
      if (!me || !me.alive || !(d >= 0 && d < 4)) return null;
      if (me.q.length < 2) me.q.push(d);                       // nhớ tối đa 2 lệnh để quẹo gấp (lên rồi trái) không bị mất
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
    const me = g.sn.findIndex((x) => x.seat === v.mySeat);
    v.sn = { phase: g.phase, startAt: g.startAt, mine: me, order: g.sn.map((x) => x.seat), snap: this.snapshot(), cols: COLS, rows: ROWS };
    v.deadline = 0; v.turnMs = 0;
    v.seats.forEach((p) => { if (p) p.status = null; });
    return v;
  }
}
