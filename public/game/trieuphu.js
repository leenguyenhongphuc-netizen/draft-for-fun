// 💰 AI LÀ TRIỆU PHÚ — đúng thể thức chương trình truyền hình Việt Nam.
// - Từng người lần lượt ngồi "ghế nóng", trả lời 15 câu hỏi từ dễ đến khó. Cả phòng là khán giả.
// - Thang giải thưởng: 200.000đ … 150.000.000đ. Hai mốc an toàn: câu 5 (2.000.000đ) và câu 10 (22.000.000đ).
// - Trả lời sai: rớt về mốc gần nhất đã qua. Được quyền DỪNG CUỘC CHƠI để giữ số tiền đang có.
// - 4 quyền trợ giúp (mỗi lượt chơi dùng mỗi quyền một lần): 50:50 · Gọi điện thoại cho người thân ·
//   Hỏi ý kiến khán giả trong trường quay · Tư vấn tại chỗ (3 chuyên gia).
// - Chỉ tính tiền ảo cho vui, không tính xu.
import { BaseRoom, shuffle } from './base.js';
import { QUESTIONS as BASE_Q } from './trieuphu-data.js';
import { MORE } from './trieuphu-more.js';

export const QUESTIONS = { 1: [...BASE_Q[1], ...MORE[1]], 2: [...BASE_Q[2], ...MORE[2]], 3: [...BASE_Q[3], ...MORE[3]] };
export const PRIZES = [200000, 400000, 600000, 1000000, 2000000, 3000000, 6000000, 10000000, 14000000, 22000000, 30000000, 40000000, 60000000, 85000000, 150000000];
export const SAFE = [4, 9];                    // chỉ số câu có mốc an toàn (câu 5 và câu 10)
export const levelOf = (qi) => (qi < 5 ? 1 : qi < 10 ? 2 : 3);
/** Số tiền được giữ khi trả lời SAI ở câu qi (0-based) */
export const fallbackOf = (qi) => (qi >= 10 ? PRIZES[9] : qi >= 5 ? PRIZES[4] : 0);
/** Số tiền đang có khi dừng cuộc chơi ở câu qi (đã trả lời đúng qi câu) */
export const securedOf = (qi) => (qi > 0 ? PRIZES[qi - 1] : 0);
/** Quy đổi tiền thưởng trong game sang xu thật: 20.000đ = 1 xu */
export const coinsOf = (v) => Math.round((v || 0) / 20000);
export const fmtMoney = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const Q_MS = 90000;       // thời gian suy nghĩ mỗi câu (hết giờ = dừng cuộc chơi, giữ tiền đang có)
export const LOCK_MS = 2600;     // chốt đáp án -> hồi hộp
export const REVEAL_MS = 4200;
export const BETWEEN_MS = 5200;  // nghỉ giữa hai người chơi
export const AUD_MS = 15000;     // khán giả bình chọn
export const CALL_MS = 20000;    // người thân suy nghĩ
export const BOT_ACC = { 1: 0.93, 2: 0.72, 3: 0.52 };
const EXPERT_ACC = { 1: [0.96, 0.9, 0.8], 2: [0.88, 0.74, 0.6], 3: [0.72, 0.58, 0.45] };
const FRIEND_ACC = { 1: 0.92, 2: 0.76, 3: 0.55 };
const AUD_ACC = { 1: 0.8, 2: 0.6, 3: 0.42 };
export const LETTERS = ['A', 'B', 'C', 'D'];
export const HELPS = ['f5', 'call', 'aud', 'exp'];
const TOTAL = PRIZES.length;

export class TrieuPhuRoom extends BaseRoom {
  static GAME = 'trieuphu';
  static MAX = 8;
  minPlayers() { return 1; }
  inGame(s) { return !!this.seats[s]; }

  begin() {
    const order = this.seats.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
    this.g = { order, oi: -1, run: null, prize: {}, done: [] };
    this.startRun();
  }

  // ---------- Một lượt ngồi ghế nóng ----------
  drawList() {
    const used = this.meta.used || [];
    const list = [];
    for (const lv of [1, 2, 3]) {
      const pool = QUESTIONS[lv].map((_, i) => `${lv}:${i}`);
      const fresh = shuffle(pool.filter((k) => !used.includes(k)));
      const all = [...fresh, ...shuffle(pool.filter((k) => used.includes(k)))];
      list.push(...all.slice(0, 5));
    }
    // kho đã chơi hết thì bắt đầu vòng mới, không nhớ quá nhiều
    this.meta.used = [...used, ...list].slice(-(QUESTIONS[1].length + QUESTIONS[2].length + QUESTIONS[3].length));
    return list;
  }

  startRun() {
    const g = this.g;
    g.oi++;
    while (g.oi < g.order.length && !this.seats[g.order[g.oi]]) g.oi++;
    if (g.oi >= g.order.length) return this.end();
    const seat = g.order[g.oi];
    g.run = {
      seat, id: this.seats[seat].id, list: this.drawList(), qi: -1, opts: [], hidden: [], used: {}, help: {},
      phase: 'intro', locked: null, right: -1, ok: false, deadline: 0, botStop: 4 + Math.floor(Math.random() * 7),
    };
    this.hooks.emitEvent(this, { kind: 'tp', what: 'turn', seat });
    this.hooks.emitState(this);
    this.setTimer('phase', 3200, () => this.loadQ());
  }

  resume() {
    const g = this.g; const r = g && g.run;
    if (!r) return;
    const left = (ms) => Math.max(400, ms);
    if (r.phase === 'q') { this.armQ(); this.armBot(); const h = r.help; if (h.aud && h.aud.pending) this.setTimer('help', left(h.aud.deadline - Date.now()), () => this.audDone()); if (h.call && h.call.pending) this.setTimer('help', left(h.call.deadline - Date.now()), () => this.callDone()); }
    else if (r.phase === 'lock') this.setTimer('phase', LOCK_MS, () => this.reveal());
    else if (r.phase === 'reveal') this.setTimer('phase', 1500, () => this.afterReveal());
    else if (r.phase === 'between') this.setTimer('phase', 1500, () => this.startRun());
    else this.setTimer('phase', 1500, () => this.loadQ());
  }

  cur() { const r = this.g.run; const [lv, i] = r.list[r.qi].split(':').map(Number); return { lv, data: QUESTIONS[lv][i] }; }

  loadQ() {
    const r = this.g.run;
    r.qi++;
    const { data } = this.cur();
    r.opts = shuffle([[data[1], true], [data[2], false], [data[3], false], [data[4], false]]);
    r.right = r.opts.findIndex((o) => o[1]);
    r.phase = 'q'; r.locked = null; r.hidden = []; r.help = {}; r.ok = false;
    r.deadline = Date.now() + Q_MS;
    this.hooks.emitEvent(this, { kind: 'tp', what: 'q', qi: r.qi, seat: r.seat });
    this.armQ(); this.armBot();
    this.hooks.emitState(this);
  }
  armQ() {
    const r = this.g.run;
    this.setTimer('phase', Math.max(500, r.deadline - Date.now()), () => this.stop('timeout'));
  }
  armBot() {
    const r = this.g.run;
    if (!this.isAuto(r.seat)) return;
    this.setTimer('bot', 3500 + Math.random() * 5000, () => {
      if (r.phase !== 'q') return;
      if (r.qi >= r.botStop) return this.stop('stop');
      const acc = BOT_ACC[levelOf(r.qi)] || 0.5;
      let pick = r.right;
      if (Math.random() >= acc) { const wrong = [0, 1, 2, 3].filter((x) => x !== r.right); pick = wrong[Math.floor(Math.random() * 3)]; }
      this.pick(r.seat, pick);
    });
  }

  // ---------- Ghế nóng: chốt đáp án / dừng cuộc chơi ----------
  pick(s, idx) {
    const r = this.g && this.g.run;
    if (!r || r.phase !== 'q') return 'Chưa tới lúc chọn đáp án';
    if (s !== r.seat) return 'Không phải lượt của bạn';
    idx = Number(idx);
    if (!(idx >= 0 && idx < 4)) return 'Đáp án không hợp lệ';
    if (r.hidden.includes(idx)) return 'Đáp án này đã bị loại bởi 50:50';
    this.clearTimer('help'); this.clearTimer('bot');
    r.help.aud && (r.help.aud.pending = false); r.help.call && (r.help.call.pending = false);
    r.locked = idx; r.phase = 'lock';
    this.hooks.emitEvent(this, { kind: 'tp', what: 'lock', seat: s, qi: r.qi });
    this.hooks.emitState(this);
    this.setTimer('phase', LOCK_MS, () => this.reveal());
    return null;
  }

  reveal() {
    const r = this.g.run;
    if (!r || r.phase !== 'lock') return;
    r.ok = r.locked === r.right;
    r.phase = 'reveal';
    this.hooks.emitEvent(this, { kind: 'tp', what: 'reveal', seat: r.seat, ok: r.ok, right: r.right, qi: r.qi });
    this.hooks.emitState(this);
    this.setTimer('phase', REVEAL_MS, () => this.afterReveal());
  }
  afterReveal() {
    const r = this.g.run;
    if (!r.ok) return this.finishRun(fallbackOf(r.qi), 'wrong');
    if (r.qi >= TOTAL - 1) return this.finishRun(PRIZES[TOTAL - 1], 'win');
    this.loadQ();
  }

  stop(why = 'stop') {
    const r = this.g && this.g.run;
    if (!r || r.phase !== 'q') return 'Chưa tới lúc';
    this.clearTimer('help'); this.clearTimer('bot');
    this.finishRun(securedOf(r.qi), why);
    return null;
  }

  finishRun(amount, why) {
    const g = this.g; const r = g.run;
    this.clearTimer('help'); this.clearTimer('bot');
    g.prize[r.id] = amount;
    g.done.push({ seat: r.seat, amount, why, qi: r.qi });
    r.phase = 'between'; r.why = why; r.amount = amount;
    this.hooks.emitEvent(this, { kind: 'tp', what: 'runend', seat: r.seat, amount, why, qi: r.qi });
    this.hooks.emitState(this);
    this.setTimer('phase', BETWEEN_MS, () => this.startRun());
  }

  // ---------- Quyền trợ giúp ----------
  canHelp(s, key) {
    const r = this.g && this.g.run;
    if (!r || r.phase !== 'q') return 'Chưa tới lúc';
    if (s !== r.seat) return 'Chỉ người ngồi ghế nóng mới được dùng';
    if (r.used[key]) return 'Quyền trợ giúp này bạn dùng rồi';
    if ((r.help.aud && r.help.aud.pending) || (r.help.call && r.help.call.pending)) return 'Đang chờ trợ giúp, xong rồi hẵng dùng quyền khác';
    return null;
  }
  extend(ms) { const r = this.g.run; r.deadline += ms; this.armQ(); }
  /** Đáp án mô phỏng: đúng theo xác suất acc, không chọn ô đã bị loại */
  guess(acc) {
    const r = this.g.run;
    const open = [0, 1, 2, 3].filter((i) => !r.hidden.includes(i));
    if (Math.random() < acc && !r.hidden.includes(r.right)) return r.right;
    const wrong = open.filter((i) => i !== r.right);
    return wrong[Math.floor(Math.random() * wrong.length)] ?? r.right;
  }

  half(s) {
    const e = this.canHelp(s, 'f5'); if (e) return e;
    const r = this.g.run;
    r.used.f5 = true;
    r.hidden = shuffle([0, 1, 2, 3].filter((i) => i !== r.right)).slice(0, 2);
    this.hooks.emitEvent(this, { kind: 'tp', what: 'help', key: 'f5', seat: s });
    this.hooks.emitState(this);
    return null;
  }

  call(s) {
    const e = this.canHelp(s, 'call'); if (e) return e;
    const r = this.g.run;
    r.used.call = true;
    const friends = this.seats.map((p, k) => (p && !p.isBot && p.connected && k !== s ? k : -1)).filter((k) => k >= 0);
    const lv = levelOf(r.qi);
    if (!friends.length) {
      const ans = this.guess(FRIEND_ACC[lv]);
      r.help.call = { seat: -1, name: 'Người thân', pending: false, ans, deadline: 0 };
    } else {
      const f = friends[Math.floor(Math.random() * friends.length)];
      r.help.call = { seat: f, name: this.seats[f].name, pending: true, ans: null, deadline: Date.now() + CALL_MS };
      this.extend(CALL_MS);
      this.setTimer('help', CALL_MS, () => this.callDone());
    }
    this.hooks.emitEvent(this, { kind: 'tp', what: 'help', key: 'call', seat: s });
    this.hooks.emitState(this);
    return null;
  }
  advise(s, idx) {
    const r = this.g && this.g.run;
    const c = r && r.help.call;
    if (!c || !c.pending || c.seat !== s) return 'Không có ai đang hỏi bạn';
    idx = Number(idx);
    if (!(idx >= 0 && idx < 4) || r.hidden.includes(idx)) return 'Đáp án không hợp lệ';
    c.ans = idx; c.pending = false;
    this.clearTimer('help');
    this.hooks.emitEvent(this, { kind: 'tp', what: 'advice', seat: s });
    this.hooks.emitState(this);
    return null;
  }
  callDone() {
    const r = this.g && this.g.run; const c = r && r.help.call;
    if (!c || !c.pending) return;
    c.pending = false; c.ans = null; c.silent = true;      // người thân không kịp trả lời
    this.hooks.emitState(this);
  }

  aud(s) {
    const e = this.canHelp(s, 'aud'); if (e) return e;
    const r = this.g.run;
    r.used.aud = true;
    r.help.aud = { pending: true, votes: {}, pct: null, deadline: Date.now() + AUD_MS };
    this.extend(AUD_MS);
    this.setTimer('help', AUD_MS, () => this.audDone());
    this.hooks.emitEvent(this, { kind: 'tp', what: 'help', key: 'aud', seat: s });
    this.hooks.emitState(this);
    return null;
  }
  vote(s, idx) {
    const r = this.g && this.g.run; const a = r && r.help.aud;
    if (!a || !a.pending) return 'Chưa có bình chọn';
    if (s === r.seat || !this.seats[s]) return 'Bạn không bình chọn được';
    if (a.votes[s] != null) return 'Bạn bình chọn rồi';
    idx = Number(idx);
    if (!(idx >= 0 && idx < 4) || r.hidden.includes(idx)) return 'Đáp án không hợp lệ';
    a.votes[s] = idx;
    const need = this.seats.filter((p, k) => p && !p.isBot && p.connected && k !== r.seat).length;
    if (Object.keys(a.votes).length >= need) { this.clearTimer('help'); this.audDone(); } else this.hooks.emitState(this);
    return null;
  }
  audDone() {
    const r = this.g && this.g.run; const a = r && r.help.aud;
    if (!a || !a.pending) return;
    const lv = levelOf(r.qi);
    // khán giả trong trường quay (mô phỏng) + phiếu thật của mọi người trong phòng
    const open = [0, 1, 2, 3].filter((i) => !r.hidden.includes(i));
    const sim = [0, 0, 0, 0];
    const accA = Math.min(0.95, Math.max(0.2, AUD_ACC[lv] + (Math.random() - 0.5) * 0.2));
    open.forEach((i) => { sim[i] = i === r.right ? accA : (1 - accA) / Math.max(1, open.length - 1); });
    const real = [0, 0, 0, 0]; const n = Object.keys(a.votes).length;
    Object.values(a.votes).forEach((i) => { real[i]++; });
    const wReal = n ? n / (n + 4) : 0;
    const mix = sim.map((x, i) => (1 - wReal) * x + wReal * (n ? real[i] / n : 0));
    const sum = mix.reduce((x, y) => x + y, 0) || 1;
    let pct = mix.map((x) => Math.round((x / sum) * 100));
    const diff = 100 - pct.reduce((x, y) => x + y, 0);
    const top = pct.indexOf(Math.max(...pct)); pct[top] += diff;
    a.pending = false; a.pct = pct;
    this.hooks.emitEvent(this, { kind: 'tp', what: 'audresult', seat: r.seat });
    this.hooks.emitState(this);
  }

  exp(s) {
    const e = this.canHelp(s, 'exp'); if (e) return e;
    const r = this.g.run;
    r.used.exp = true;
    const lv = levelOf(r.qi);
    r.help.exp = { says: EXPERT_ACC[lv].map((acc, i) => ({ name: `Chuyên gia ${i + 1}`, ans: this.guess(acc) })) };
    this.hooks.emitEvent(this, { kind: 'tp', what: 'help', key: 'exp', seat: s });
    this.hooks.emitState(this);
    return null;
  }

  end() {
    const g = this.g;
    const rows = g.order.map((s) => this.seats[s] && { seat: s, sc: g.prize[this.seats[s].id] || 0 }).filter(Boolean).sort((a, b) => b.sc - a.sc);
    let rank = 0, last = null;
    const out = rows.map((r, i) => {
      if (r.sc !== last) { rank = i + 1; last = r.sc; }
      return { seat: r.seat, parts: 0, fixed: coinsOf(r.sc), rank, note: `${fmtMoney(r.sc)}đ → +${coinsOf(r.sc)} xu`, badge: rank === 1 ? '🏆' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '💰' };
    });
    g.run = null;
    this.finish(out);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu';
    switch (p.a) {
      case 'pick': return this.pick(s, p.i);
      case 'stop': return g.run && g.run.seat === s ? this.stop('stop') : 'Chỉ người ngồi ghế nóng mới được dừng cuộc chơi';
      case 'f5': case '50': return this.half(s);
      case 'call': return this.call(s);
      case 'aud': return this.aud(s);
      case 'exp': return this.exp(s);
      case 'vote': return this.vote(s, p.i);
      case 'advise': return this.advise(s, p.i);
      case 'skip': case 'end': {
        if (this.seats[s]?.id !== this.hostId) return 'Chỉ chủ phòng mới làm được';
        if (p.a === 'end') { this.destroy(); this.end(); return null; }
        return g.run && g.run.phase === 'q' ? this.stop('stop') : null;
      }
      default: return 'Không hiểu thao tác';
    }
  }

  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    const me = v.mySeat;
    const r = g.run;
    v.turnMs = Q_MS;
    v.deadline = this.state === 'playing' && r && r.phase === 'q' ? r.deadline : 0;
    const tp = {
      total: TOTAL, order: g.order, oi: g.oi, done: g.done,
      prize: Object.fromEntries(this.seats.filter(Boolean).map((p) => [p.id, g.prize[p.id] ?? null])),
      hot: r ? r.seat : -1, phase: r ? r.phase : 'end',
    };
    if (r && r.qi >= 0 && r.opts.length) {
      const reveal = r.phase === 'reveal' || r.phase === 'between';
      const h = r.help;
      tp.qi = r.qi; tp.level = levelOf(r.qi); tp.text = this.cur().data[0];
      tp.opts = r.opts.map((o) => o[0]);
      tp.hidden = r.hidden; tp.locked = r.locked; tp.used = r.used;
      tp.right = reveal ? r.right : null; tp.ok = reveal ? r.ok : null;
      tp.help = {
        call: h.call ? { name: h.call.name, pending: !!h.call.pending, ans: h.call.pending ? null : h.call.ans, silent: !!h.call.silent, deadline: h.call.deadline, askedMe: !!h.call.pending && h.call.seat === me } : null,
        aud: h.aud ? { pending: !!h.aud.pending, pct: h.aud.pct, voted: me >= 0 && h.aud.votes[me] != null, n: Object.keys(h.aud.votes).length, deadline: h.aud.deadline } : null,
        exp: h.exp || null,
      };
    }
    if (r && r.phase === 'between') tp.result = { amount: r.amount, why: r.why, qi: r.qi };
    v.tp = tp;
    return v;
  }
}
