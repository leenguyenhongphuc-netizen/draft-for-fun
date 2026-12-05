// 🪢 KÉO CO TRÍ TUỆ — trò dân gian kéo co, nhưng sức kéo đến từ giải toán / trả lời câu hỏi.
// - Chia hai đội (Đỏ – Xanh). Mỗi vòng cả phòng cùng một câu hỏi, 4 đáp án.
// - Trả lời ĐÚNG càng NHANH thì kéo càng MẠNH; sai hoặc không kịp thì không kéo được.
// - Sức kéo của đội = trung bình các thành viên, nên đội ít người vẫn công bằng. Chênh lệch kéo dây về phía đội mạnh hơn.
// - Dây bị kéo tới vạch của đội nào thì đội đó thắng; hết 12 vòng thì đội đang lợi thế thắng.
import { BaseRoom, shuffle } from './base.js';
import { QUESTIONS } from './trieuphu.js';

export const ROUNDS = 12;
export const Q_MS = { math: 14000, quiz: 20000 };
export const REVEAL_MS = 3800;
export const BASE_PULL = 22;        // điểm kéo tối đa của một người trong một vòng
export const GOAL = 100;            // dây kéo tới ±100 là thắng
const BOT_ACC = { math: 0.8, quiz: 0.7 };

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/** Câu toán theo độ khó (vòng càng cao càng khó): trả về { text, answer } */
export function mathQuestion(round) {
  const lv = round < 3 ? 1 : round < 7 ? 2 : 3;
  let text, ans;
  if (lv === 1) {
    if (Math.random() < 0.5) { const a = ri(3, 19), b = ri(2, 20 - 1); text = `${a} + ${b}`; ans = a + b; }
    else { const a = ri(8, 25), b = ri(2, a - 1); text = `${a} − ${b}`; ans = a - b; }
  } else if (lv === 2) {
    const k = ri(0, 2);
    if (k === 0) { const a = ri(12, 89), b = ri(11, 69); text = `${a} + ${b}`; ans = a + b; }
    else if (k === 1) { const a = ri(40, 99), b = ri(11, a - 5); text = `${a} − ${b}`; ans = a - b; }
    else { const a = ri(3, 9), b = ri(3, 9); text = `${a} × ${b}`; ans = a * b; }
  } else {
    const k = ri(0, 3);
    if (k === 0) { const a = ri(11, 25), b = ri(3, 9); text = `${a} × ${b}`; ans = a * b; }
    else if (k === 1) { const a = ri(3, 9), b = ri(2, 9), c = ri(2, 9); text = `(${a} + ${b}) × ${c}`; ans = (a + b) * c; }
    else if (k === 2) { const a = ri(4, 9), b = ri(4, 9), c = ri(3, Math.min(40, a * b - 2)); text = `${a} × ${b} − ${c}`; ans = a * b - c; }
    else { const b = ri(3, 9), q = ri(6, 19); text = `${b * q} ÷ ${b}`; ans = q; }
  }
  return { text: `${text} = ?`, answer: ans };
}
function mathOptions(ans) {
  const set = new Set([ans]);
  const cand = [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 3, ans - 3, ans + 5, ans - 5, ans * 2, Math.round(ans / 2)];
  for (const c of shuffle(cand)) { if (set.size >= 4) break; if (c > 0 && c !== ans) set.add(c); }
  while (set.size < 4) set.add(ans + ri(6, 30));
  return shuffle([...set]).map(String);
}

export class KeoCoRoom extends BaseRoom {
  static GAME = 'keoco';
  static MAX = 8;
  minPlayers() { return 2; }
  inGame(s) { return !!this.seats[s]; }

  begin() {
    const seats = this.seats.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
    const side = {};
    shuffle(seats).forEach((s, i) => { side[s] = i % 2; });
    this.g = { side, rope: 0, round: -1, q: null, answers: {}, phase: 'q', deadline: 0, gains: [0, 0], delta: 0, hist: [], right: -1 };
    this.hooks.emitEvent(this, { kind: 'kc', what: 'start' });
    this.nextRound();
  }

  resume() {
    const g = this.g;
    if (!g) return;
    if (g.phase === 'q') { this.armRound(); this.armBots(); }
    else this.setTimer('phase', 1500, () => this.afterReveal());
  }

  pickQuestion(round) {
    const mode = this.settings.kcMode || 'mix';
    const kind = mode === 'math' ? 'math' : mode === 'quiz' ? 'quiz' : (round < 2 ? 'math' : Math.random() < 0.5 ? 'math' : 'quiz');
    if (kind === 'math') {
      const m = mathQuestion(round);
      const opts = mathOptions(m.answer);
      return { kind, text: m.text, opts, right: opts.indexOf(String(m.answer)) };
    }
    const lv = round < 6 ? 1 : 2;
    const used = this.meta.kused || [];
    const pool = QUESTIONS[lv].map((_, i) => `${lv}:${i}`);
    const fresh = pool.filter((k) => !used.includes(k));
    const key = pick(fresh.length ? fresh : pool);
    this.meta.kused = [...used, key].slice(-150);
    const d = QUESTIONS[lv][Number(key.split(':')[1])];
    const opts = shuffle([[d[1], true], [d[2], false], [d[3], false], [d[4], false]]);
    return { kind, text: d[0], opts: opts.map((o) => o[0]), right: opts.findIndex((o) => o[1]) };
  }

  nextRound() {
    const g = this.g;
    g.round++;
    g.q = this.pickQuestion(g.round);
    g.answers = {}; g.phase = 'q'; g.right = -1; g.gains = [0, 0];
    g.deadline = Date.now() + Q_MS[g.q.kind];
    this.hooks.emitEvent(this, { kind: 'kc', what: 'q', round: g.round });
    this.armRound(); this.armBots();
    this.hooks.emitState(this);
  }
  armRound() { const g = this.g; this.setTimer('phase', Math.max(500, g.deadline - Date.now()), () => this.reveal()); }
  armBots() {
    const g = this.g;
    this.seats.forEach((p, s) => {
      if (!p || !this.isAuto(s) || g.answers[s]) return;
      this.setTimer('bot' + s, 1800 + Math.random() * (Q_MS[g.q.kind] * 0.6), () => {
        const ok = Math.random() < BOT_ACC[g.q.kind];
        const wrong = [0, 1, 2, 3].filter((x) => x !== g.q.right);
        this.answer(s, ok ? g.q.right : pick(wrong));
      });
    });
  }

  answer(s, idx) {
    const g = this.g;
    if (!g || g.phase !== 'q') return 'Chưa tới lúc';
    if (g.side[s] == null) return 'Bạn không trong ván';
    if (g.answers[s]) return 'Bạn trả lời rồi';
    idx = Number(idx);
    if (!(idx >= 0 && idx < 4)) return 'Đáp án không hợp lệ';
    g.answers[s] = { i: idx, t: Date.now() };
    this.hooks.emitEvent(this, { kind: 'kc', what: 'ans', seat: s });
    const all = Object.keys(g.side).every((k) => g.answers[k] || !this.seats[k] || (!this.seats[k].isBot && !this.seats[k].connected));
    if (all) { this.clearTimer('phase'); this.setTimer('phase', 600, () => this.reveal()); }
    this.hooks.emitState(this);
    return null;
  }

  reveal() {
    const g = this.g;
    if (g.phase !== 'q') return;
    Object.keys(g.side).forEach((s) => this.clearTimer('bot' + s));
    const total = Q_MS[g.q.kind], t0 = g.deadline - total;
    const sum = [0, 0], size = [0, 0];
    const pts = {};
    Object.keys(g.side).forEach((k) => {
      size[g.side[k]]++;
      const a = g.answers[k];
      if (!a || a.i !== g.q.right) return;
      const frac = Math.max(0, 1 - (a.t - t0) / total);
      const p = Math.round(BASE_PULL * (0.35 + 0.65 * frac));
      pts[k] = p; sum[g.side[k]] += p;
    });
    const pull = [size[0] ? sum[0] / size[0] : 0, size[1] ? sum[1] / size[1] : 0];
    const delta = Math.round((pull[1] - pull[0]) * 1.15);
    g.rope = Math.max(-GOAL, Math.min(GOAL, g.rope + delta));
    g.delta = delta; g.gains = pull.map((x) => Math.round(x)); g.pts = pts;
    g.phase = 'reveal'; g.right = g.q.right;
    g.hist.push({ round: g.round, delta, rope: g.rope });
    this.hooks.emitEvent(this, { kind: 'kc', what: 'reveal', right: g.right, delta, rope: g.rope });
    this.hooks.emitState(this);
    this.setTimer('phase', REVEAL_MS, () => this.afterReveal());
  }

  afterReveal() {
    const g = this.g;
    if (g.rope <= -GOAL) return this.end(0, 'Kéo dây về đích! 🪢');
    if (g.rope >= GOAL) return this.end(1, 'Kéo dây về đích! 🪢');
    if (g.round >= ROUNDS - 1) return this.end(g.rope < 0 ? 0 : g.rope > 0 ? 1 : null, 'Hơn dây khi hết giờ');
    this.nextRound();
  }

  end(winSide, note) {
    const g = this.g;
    g.phase = 'end'; g.win = winSide;
    const seats = Object.keys(g.side).map(Number);
    const w = seats.filter((s) => g.side[s] === winSide).length || 1, l = seats.filter((s) => g.side[s] !== winSide).length || 1;
    const rows = seats.map((s) => {
      const won = winSide != null && g.side[s] === winSide;
      return { seat: s, parts: winSide == null ? 0 : won ? l / w : -1, rank: winSide == null || won ? 1 : 2, note: winSide == null ? 'Hoà dây' : won ? note : 'Đội thua kéo co', badge: winSide == null ? '🤝' : won ? '🏆' : '😢' };
    });
    this.hooks.emitEvent(this, { kind: 'kc', what: 'end', side: winSide });
    this.finish(rows);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu';
    if (p.a === 'pick') return this.answer(s, p.i);
    if (p.a === 'end') { if (this.seats[s]?.id !== this.hostId) return 'Chỉ chủ phòng mới làm được'; this.destroy(); this.end(g.rope < 0 ? 0 : g.rope > 0 ? 1 : null, 'Chủ phòng kết thúc'); return null; }
    return 'Không hiểu thao tác';
  }

  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    const reveal = g.phase === 'reveal' || this.state === 'ended';
    v.turnMs = g.q ? Q_MS[g.q.kind] : 0;
    v.deadline = this.state === 'playing' && g.phase === 'q' ? g.deadline : 0;
    v.kc = {
      side: g.side, rope: g.rope, goal: GOAL, round: g.round, total: ROUNDS, phase: g.phase, win: g.win ?? null,
      q: g.q ? { kind: g.q.kind, text: g.q.text, opts: g.q.opts } : null,
      answered: Object.fromEntries(Object.keys(g.answers).map((k) => [k, true])),
      my: v.mySeat >= 0 && g.answers[v.mySeat] ? g.answers[v.mySeat].i : null,
      right: reveal ? g.right : null,
      picks: reveal ? Object.fromEntries(Object.keys(g.answers).map((k) => [k, g.answers[k].i])) : null,
      pts: reveal ? g.pts || {} : null, gains: reveal ? g.gains : null, delta: reveal ? g.delta : 0,
    };
    return v;
  }
}
