// 💰 AI LÀ TRIỆU PHÚ — cả phòng cùng trả lời một câu hỏi, 4 đáp án A/B/C/D.
// - 12 câu: 4 dễ (100đ) · 4 vừa (200đ) · 4 khó (300đ). Mỗi câu 20 giây. Trả lời đúng càng nhanh càng được thêm tới +50%.
// - Mỗi người có 1 quyền trợ giúp 50:50 (bỏ 2 đáp án sai) cho cả ván.
// - Sai không bị loại, chỉ không có điểm. Chỉ tính điểm cho vui, không tính xu.
import { BaseRoom, shuffle } from './base.js';
import { QUESTIONS, LEVEL_PTS } from './trieuphu-data.js';

export const Q_MS = 20000;
export const REVEAL_MS = 4500;
export const PLAN = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3];
export const BOT_ACC = { 1: 0.88, 2: 0.68, 3: 0.5 };
export const LETTERS = ['A', 'B', 'C', 'D'];

export class TrieuPhuRoom extends BaseRoom {
  static GAME = 'trieuphu';
  static MAX = 8;
  minPlayers() { return 1; }
  inGame(s) { return !!this.seats[s]; }

  begin() {
    const used = this.meta.used || [];
    const list = [];
    for (const lv of [1, 2, 3]) {
      const pool = QUESTIONS[lv].map((_, i) => `${lv}:${i}`);
      const fresh = shuffle(pool.filter((k) => !used.includes(k)));
      const all = [...fresh, ...shuffle(pool.filter((k) => used.includes(k)))];
      list.push(...all.slice(0, PLAN.filter((x) => x === lv).length));
    }
    this.meta.used = [...used, ...list].slice(-120);
    this.g = { list, q: -1, phase: 'q', score: {}, picks: {}, times: {}, used50: {}, hidden: {}, opts: [], deadline: 0 };
    this.next();
  }
  resume() { const g = this.g; if (g.phase === 'q') this.armQ(); else this.setTimer('phase', 1500, () => this.next()); }

  cur() { const [lv, i] = this.g.list[this.g.q].split(':').map(Number); return { lv, data: QUESTIONS[lv][i] }; }
  next() {
    const g = this.g;
    g.q++;
    if (g.q >= g.list.length) return this.end();
    const { data } = this.cur();
    g.opts = shuffle([[data[1], true], [data[2], false], [data[3], false], [data[4], false]]);
    g.phase = 'q'; g.picks = {}; g.times = {}; g.hidden = {};
    g.deadline = Date.now() + Q_MS;
    this.hooks.emitEvent(this, { kind: 'tp', what: 'q', q: g.q });
    this.armQ();
    this.hooks.emitState(this);
  }
  armQ() {
    const g = this.g;
    this.setTimer('phase', Math.max(500, g.deadline - Date.now()), () => this.reveal());
    const { lv } = this.cur();
    const right = g.opts.findIndex((o) => o[1]);
    this.seats.forEach((p, s) => {
      if (!p || !(p.isBot || !p.connected) || g.picks[s] != null) return;
      this.setTimer('bot' + s, 2500 + Math.random() * 13000, () => {
        const ok = Math.random() < (BOT_ACC[lv] || 0.6);
        let pick = right;
        if (!ok) { const wrong = [0, 1, 2, 3].filter((x) => x !== right); pick = wrong[Math.floor(Math.random() * 3)]; }
        this.pick(s, pick);
      });
    });
  }

  pick(s, idx) {
    const g = this.g;
    if (!g || g.phase !== 'q' || !this.seats[s] || g.picks[s] != null) return 'Bạn đã chọn rồi';
    idx = Number(idx);
    if (!(idx >= 0 && idx < 4)) return 'Đáp án không hợp lệ';
    if ((g.hidden[s] || []).includes(idx)) return 'Đáp án này đã bị loại bởi 50:50';
    g.picks[s] = idx; g.times[s] = Date.now();
    this.hooks.emitEvent(this, { kind: 'tp', what: 'pick', seat: s });
    const all = this.seats.every((x, k) => !x || g.picks[k] != null || !x.connected);
    if (all) { this.clearTimer('phase'); this.setTimer('phase', 700, () => this.reveal()); }
    this.hooks.emitState(this);
    return null;
  }

  half(s) {
    const g = this.g;
    if (g.phase !== 'q') return 'Chưa tới lúc';
    if (g.picks[s] != null) return 'Bạn đã chọn rồi';
    const id = this.seats[s] && this.seats[s].id;
    if (g.used50[id]) return 'Bạn dùng 50:50 rồi';
    g.used50[id] = true;
    const wrong = shuffle([0, 1, 2, 3].filter((i) => !g.opts[i][1]));
    g.hidden[s] = wrong.slice(0, 2);
    this.hooks.emitState(this);
    return null;
  }

  reveal() {
    const g = this.g;
    if (g.phase !== 'q') return;
    this.seats.forEach((_, s) => this.clearTimer('bot' + s));
    const { lv } = this.cur();
    const right = g.opts.findIndex((o) => o[1]);
    const gains = {};
    this.seats.forEach((p, s) => {
      if (!p || g.picks[s] !== right) return;
      const frac = Math.max(0, 1 - (g.times[s] - (g.deadline - Q_MS)) / Q_MS);
      const pts = Math.round(LEVEL_PTS[lv] * (1 + 0.5 * frac));
      gains[s] = pts;
      g.score[p.id] = (g.score[p.id] || 0) + pts;
    });
    g.phase = 'reveal'; g.gains = gains; g.right = right;
    this.hooks.emitEvent(this, { kind: 'tp', what: 'reveal', right, n: Object.keys(gains).length });
    this.hooks.emitState(this);
    this.setTimer('phase', REVEAL_MS, () => this.next());
  }

  end() {
    const g = this.g;
    const rows = this.seats.map((p, s) => (p ? { seat: s, sc: g.score[p.id] || 0 } : null)).filter(Boolean).sort((a, b) => b.sc - a.sc);
    let rank = 0, last = null;
    const out = rows.map((r, i) => {
      if (r.sc !== last) { rank = i + 1; last = r.sc; }
      return { seat: r.seat, parts: 0, rank, note: `${r.sc} điểm`, badge: rank === 1 ? '🏆' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '💰' };
    });
    this.finish(out);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu';
    if (p.a === 'pick') return this.pick(s, p.i);
    if (p.a === '50') return this.half(s);
    if (p.a === 'skip' || p.a === 'stop') {
      if (this.seats[s]?.id !== this.hostId) return 'Chỉ chủ phòng mới làm được';
      if (p.a === 'stop') { this.destroy(); this.end(); return null; }
      if (g.phase === 'q') { this.clearTimer('phase'); this.reveal(); }
      return null;
    }
    return 'Không hiểu thao tác';
  }

  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    const me = v.mySeat;
    const reveal = g.phase === 'reveal' || this.state === 'ended';
    v.deadline = this.state === 'playing' && g.phase === 'q' ? g.deadline : 0;
    v.turnMs = Q_MS;
    if (g.q >= 0 && g.q < g.list.length && g.opts.length) {
      const { lv, data } = this.cur();
      v.tp = {
        q: g.q, total: g.list.length, level: lv, pts: LEVEL_PTS[lv], text: data[0], phase: g.phase,
        opts: g.opts.map((o) => o[0]),
        my: me >= 0 ? (g.picks[me] ?? null) : null,
        hidden: me >= 0 ? (g.hidden[me] || []) : [],
        used50: me >= 0 && this.seats[me] ? !!g.used50[this.seats[me].id] : true,
        picked: this.seats.map((p, s) => !!p && g.picks[s] != null),
        score: Object.fromEntries(this.seats.filter(Boolean).map((p) => [p.id, g.score[p.id] || 0])),
        right: reveal ? g.right : null,
        picks: reveal ? this.seats.map((p, s) => (p ? g.picks[s] ?? null : null)) : null,
        gains: reveal ? g.gains || {} : null,
      };
    }
    return v;
  }
}
