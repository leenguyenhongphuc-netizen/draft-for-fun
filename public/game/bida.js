// 🎱 BI-A LỖ 8 BI — chơi đơn (1 đấu 1) hoặc chơi đội (2 đấu 2). Thiếu người thì thêm bot.
// - 15 bi + bi cái. Bi 1–7 là "trơn", 9–15 là "sọc", bi 8 là bi đen.
// - Sau cú khai cuộc bàn còn "mở": bi đầu tiên vào lỗ quyết định nhóm của mình (trơn hay sọc).
// - Bỏ được bi nhóm mình thì đánh tiếp. Phạm lỗi (bi cái xuống lỗ, không chạm bi, chạm sai nhóm, không bi nào chạm băng)
//   thì đối thủ được cầm bi cái đặt ở bất kỳ đâu.
// - Hết bi nhóm mình thì bỏ bi 8 để thắng. Bỏ bi 8 sớm hoặc vừa bỏ bi 8 vừa phạm lỗi = thua.
// - Thắng +1 phần, thua −1 phần (đội: chia đều).
import { BaseRoom } from './base.js';
import { W, H, R, POCKETS, VMAX, typeOf, rack, simulate, castRay } from './bida-phys.js';

export const TURN_MS = 45000;
const roll = (steps) => Math.min(15000, Math.round((steps / 120) * 1000) + 900);
const nearPocket = (x, y) => POCKETS.some((p) => (x - p[0]) ** 2 + (y - p[1]) ** 2 < (p[2] + R) ** 2);

export class BidaRoom extends BaseRoom {
  static GAME = 'bida';
  static MAX = 4;
  minPlayers() { return 2; }
  inGame(s) { return !!this.seats[s]; }

  begin() {
    const seats = this.seats.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
    const sideSeats = [[], []];
    seats.forEach((s, i) => sideSeats[i % 2].push(s));
    const side = {};
    sideSeats.forEach((a, k) => a.forEach((s) => { side[s] = k; }));
    const first = this.meta.first == null ? 0 : 1 - this.meta.first;
    this.meta.first = first;
    const ptr = [0, 0];
    ptr[first] = 1;
    this.g = {
      balls: rack(), side, sideSeats, ptr, turn: sideSeats[first][0], groups: [null, null], open: true,
      phase: 'aim', hand: true, broke: false, deadline: 0, shot: null, pending: null, msg: '', win: null, count: 0,
    };
    this.hooks.emitEvent(this, { kind: 'bd', what: 'start', seat: this.g.turn });
    this.beginTurn();
  }

  beginTurn() {
    const g = this.g;
    g.phase = 'aim'; g.shot = null; g.pending = null;
    g.deadline = Date.now() + TURN_MS;
    this.setTimer('turn', TURN_MS, () => this.autoPlay(true));
    this.hooks.emitState(this);
    if (this.isAuto(g.turn)) this.setTimer('bot', 1300 + Math.random() * 1200, () => this.autoPlay(false));
  }

  resume() {
    const g = this.g;
    if (!g) return;
    if (g.phase === 'roll') this.setTimer('roll', 500, () => this.commit());
    else { g.deadline = Date.now() + TURN_MS; this.setTimer('turn', TURN_MS, () => this.autoPlay(true)); if (this.isAuto(g.turn)) this.setTimer('bot', 1500, () => this.autoPlay(false)); }
  }

  cue() { return this.g.balls[0]; }
  alive(id) { const b = this.g.balls.find((x) => x.id === id); return b && !b.p; }
  remaining(type) { return this.g.balls.filter((b) => !b.p && typeOf(b.id) === type).length; }

  // ---------- Thao tác ----------
  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu';
    if (p.a === 'resign') {
      if (g.side[s] == null) return 'Bạn không trong ván';
      this.clearTimer('turn'); this.clearTimer('bot'); this.clearTimer('roll');
      return this.end(1 - g.side[s], 'Đối thủ đầu hàng 🏳️', 'Bạn đã đầu hàng');
    }
    if (g.phase !== 'aim') return 'Đợi bi dừng đã nha';
    if (s !== g.turn) return 'Chưa tới lượt bạn';
    if (p.a === 'place') return this.place(Number(p.x), Number(p.y));
    if (p.a === 'shoot') return this.shoot(s, Number(p.dx), Number(p.dy), Number(p.power));
    return 'Không hiểu thao tác';
  }

  canPlace(x, y) {
    const g = this.g;
    if (!(x >= R && x <= W - R && y >= R && y <= H - R)) return false;
    if (!g.broke && x > W * 0.25) return false;
    if (nearPocket(x, y)) return false;
    return !g.balls.some((b) => b.id !== 0 && !b.p && (b.x - x) ** 2 + (b.y - y) ** 2 < (2 * R + 0.2) ** 2);
  }
  place(x, y) {
    const g = this.g;
    if (!g.hand) return 'Bạn không được cầm bi cái';
    if (!this.canPlace(x, y)) return 'Không đặt được chỗ này';
    const c = this.cue(); c.x = x; c.y = y; c.p = false;
    this.hooks.emitState(this);
    return null;
  }

  shoot(s, dx, dy, power) {
    const g = this.g;
    if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(power) || (!dx && !dy)) return 'Cú đánh không hợp lệ';
    const len = Math.sqrt(dx * dx + dy * dy);
    dx = Math.round((dx / len) * 1e5) / 1e5; dy = Math.round((dy / len) * 1e5) / 1e5;
    power = Math.min(1, Math.max(0.05, Math.round(power * 1e3) / 1e3));
    this.clearTimer('turn'); this.clearTimer('bot');
    const start = g.balls.map((b) => ({ ...b }));
    const sim = simulate(start, { dx, dy, power });
    g.phase = 'roll'; g.hand = false; g.count++;
    g.shot = { seat: s, dx, dy, power, steps: sim.steps };
    g.pending = { final: sim.final, pocketed: sim.pocketed, first: sim.first, railAfter: sim.railAfter };
    this.hooks.emitEvent(this, { kind: 'bd', what: 'shot', seat: s, balls: start.map((b) => [b.x, b.y, b.p ? 1 : 0]), dx, dy, power, steps: sim.steps });
    this.hooks.emitState(this);
    this.setTimer('roll', roll(sim.steps), () => this.commit());
    return null;
  }

  // ---------- Chấm luật sau mỗi cú ----------
  commit() {
    const g = this.g; const pd = g.pending;
    if (!g || !pd) return;
    const shooter = g.turn, side = g.side[shooter];
    const before = g.balls;
    const myType = g.groups[side];
    const clearedBefore = !g.open && myType && before.every((b) => b.p || typeOf(b.id) !== myType);
    g.balls = pd.final.map((b) => ({ id: b.id, x: b.x, y: b.y, p: b.p }));
    const objs = pd.pocketed.filter((id) => id !== 0);
    const scratch = pd.pocketed.includes(0);
    let foul = scratch || pd.first === -1;
    let why = scratch ? 'bi cái xuống lỗ' : pd.first === -1 ? 'không chạm bi nào' : '';
    if (!foul) {
      const need = g.open ? null : clearedBefore ? 'e' : myType;
      const t = typeOf(pd.first);
      if (g.open && t === 'e') { foul = true; why = 'chạm bi 8 trước'; }
      else if (need && t !== need) { foul = true; why = clearedBefore ? 'phải đánh bi 8' : 'chạm sai nhóm bi'; }
      else if (g.broke && !objs.length && !pd.railAfter) { foul = true; why = 'không bi nào chạm băng'; }
    }
    const breakShot = !g.broke; g.broke = true;
    const pot8 = objs.includes(8);
    g.msg = '';
    if (pot8) {
      if (breakShot) { // bi 8 xuống lỗ khi khai cuộc: đặt lại, không thắng thua
        const b8 = g.balls.find((b) => b.id === 8); b8.p = false; b8.x = W * 0.72 + 8 * R * 0.866 * 0.5; b8.y = H / 2;
        objs.splice(objs.indexOf(8), 1);
      } else {
        const win = !foul && clearedBefore;
        return this.end(win ? side : 1 - side, win ? 'Bỏ bi 8 thắng! 🎱' : 'Bỏ bi 8 sai luật 😵', win ? '' : 'Bỏ bi 8 sai luật', objs);
      }
    }
    // chia nhóm khi bàn còn mở
    if (g.open && !foul) {
      const legal = objs.filter((id) => id !== 8);
      if (legal.length) { const t = typeOf(legal[0]); g.groups[side] = t; g.groups[1 - side] = t === 's' ? 't' : 's'; g.open = false; g.msg = `${this.seats[shooter].name} ăn ${t === 's' ? 'bi trơn' : 'bi sọc'}`; }
    }
    const mine = g.groups[side];
    const potOwn = objs.some((id) => (g.open ? id !== 8 : typeOf(id) === mine));
    if (foul) {
      g.msg = `Phạm lỗi: ${why}. Đối thủ được cầm bi cái`;
      const c = g.balls[0];
      if (c.p) { c.p = false; c.x = W * 0.25; c.y = H / 2; }
    }
    this.hooks.emitEvent(this, { kind: 'bd', what: 'judge', seat: shooter, foul, why, pot: objs });
    if (foul || !potOwn) {
      const other = 1 - side; const arr = g.sideSeats[other];
      g.turn = arr[g.ptr[other] % arr.length]; g.ptr[other]++;
      g.hand = foul;
    } else g.hand = false;
    this.beginTurn();
  }

  end(winSide, note, loseNote) {
    const g = this.g;
    g.win = winSide;
    const w = g.sideSeats[winSide].length || 1, l = g.sideSeats[1 - winSide].length || 1;
    const rows = this.seats.map((p, s) => (p ? s : -1)).filter((s) => s >= 0).map((s) => {
      const won = g.side[s] === winSide;
      return { seat: s, parts: won ? l / w : -1, rank: won ? 1 : 2, note: won ? (note || 'Thắng!') : (loseNote || 'Thua ván này'), badge: won ? '🏆' : '😢' };
    });
    this.hooks.emitEvent(this, { kind: 'bd', what: 'end', side: winSide });
    this.finish(rows);
    return null;
  }

  // ---------- Bot / hết giờ ----------
  autoPlay(timeout) {
    const g = this.g;
    if (!g || g.phase !== 'aim' || this.state !== 'playing') return;
    const s = g.turn, side = g.side[s];
    if (g.hand) {
      let spot = null;
      for (let k = 0; k < 40 && !spot; k++) {
        const x = g.broke ? R + 6 + Math.random() * (W - 2 * R - 12) : W * 0.25 - Math.random() * 40;
        const y = R + 6 + Math.random() * (H - 2 * R - 12);
        if (this.canPlace(x, y)) spot = [x, y];
      }
      if (spot) { const c = this.cue(); c.x = spot[0]; c.y = spot[1]; c.p = false; }
    }
    const shot = chooseShot(g.balls, g.open ? null : g.groups[side], g.open ? false : this.remaining(g.groups[side]) === 0, timeout ? 0.35 : 0.8);
    this.shoot(s, shot.dx, shot.dy, shot.power);
  }

  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    v.turn = g.turn;
    v.deadline = this.state === 'playing' && g.phase === 'aim' ? g.deadline : 0;
    v.turnMs = TURN_MS;
    v.bd = {
      balls: g.balls, phase: g.phase, turn: g.turn, side: g.side, groups: g.groups, open: g.open, hand: g.hand, broke: g.broke,
      msg: g.msg, count: g.count, win: g.win,
      left: { s: this.remaining('s'), t: this.remaining('t') },
    };
    return v;
  }
}

/** Bot ngắm bi: thử từng cặp (bi mục tiêu, lỗ), chọn đường ăn dễ nhất. skill 0..1 = độ chính xác */
export function chooseShot(balls, myType, onlyEight, skill = 0.8) {
  const cue = balls[0];
  const live = balls.filter((b) => !b.p && b.id !== 0);
  let targets = live.filter((b) => (onlyEight ? b.id === 8 : myType ? typeOf(b.id) === myType : b.id !== 8));
  if (!targets.length) targets = live;
  const blocked = (ax, ay, bx, by, skip) => {
    const dx = bx - ax, dy = by - ay; const L2 = dx * dx + dy * dy || 1;
    return live.some((o) => {
      if (skip.includes(o.id)) return false;
      let t = ((o.x - ax) * dx + (o.y - ay) * dy) / L2; t = Math.max(0, Math.min(1, t));
      const px = ax + dx * t - o.x, py = ay + dy * t - o.y;
      return px * px + py * py < (2 * R - 0.3) ** 2;
    });
  };
  let best = null;
  for (const t of targets) for (const p of POCKETS) {
    const tx = p[0] - t.x, ty = p[1] - t.y; const tl = Math.sqrt(tx * tx + ty * ty) || 1;
    const gx = t.x - (tx / tl) * 2 * R, gy = t.y - (ty / tl) * 2 * R;
    if (gx < R || gx > W - R || gy < R || gy > H - R) continue;
    const cx = gx - cue.x, cy = gy - cue.y; const cl = Math.sqrt(cx * cx + cy * cy) || 1;
    const cut = (cx / cl) * (tx / tl) + (cy / cl) * (ty / tl);
    if (cut < 0.25) continue;
    if (blocked(cue.x, cue.y, gx, gy, [t.id]) || blocked(t.x, t.y, p[0], p[1], [t.id])) continue;
    const score = cut * 2 - (cl + tl) / 260;
    if (!best || score > best.score) best = { score, dx: cx, dy: cy, d: cl + tl };
  }
  if (!best) {
    const t = targets.map((b) => ({ b, d: (b.x - cue.x) ** 2 + (b.y - cue.y) ** 2 })).sort((a, c) => a.d - c.d)[0].b;
    best = { dx: t.x - cue.x, dy: t.y - cue.y, d: Math.sqrt((t.x - cue.x) ** 2 + (t.y - cue.y) ** 2) + 60 };
  }
  const err = (1 - skill) * 0.04 * (Math.random() * 2 - 1);
  const c = Math.cos(err), s = Math.sin(err);
  const dx = best.dx * c - best.dy * s, dy = best.dx * s + best.dy * c;
  const power = Math.min(0.95, Math.max(0.22, 0.2 + best.d / 300 + (Math.random() - 0.5) * 0.1));
  return { dx, dy, power };
}
