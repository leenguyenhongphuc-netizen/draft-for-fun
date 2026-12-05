// 🔤 NỐI TỪ — mỗi người lần lượt nói một từ, chữ đầu của từ mới phải trùng chữ cuối của từ trước.
// - Mỗi người có 3 mạng ❤️. Sai luật, hết giờ (20 giây) hoặc bỏ cuộc thì mất 1 mạng.
// - Người cuối cùng còn mạng là thắng. Chỉ tính cho vui, không tính xu.
// - Luật kiểm tra: từng chữ phải đúng chính tả tiếng Việt (từ không có trong từ điển thì cả phòng bỏ phiếu duyệt; bật luật chặt thì bị loại luôn), 2/3/4 chữ theo luật phòng, đúng chữ đầu (đúng dấu), không lặp.
import { BaseRoom } from './base.js';
import { WORDS } from './noitu-data.js';

export const TURN_MS = 20000;
export const VOTE_MS = 10000;
export const LIVES = 3;
const BOT_MIN = 2500, BOT_RANGE = 3000;

// ---------- Từ điển cho bot (nạp lười: chỉ tải khi có phòng Nối Từ) ----------
// byFirst: chữ đầu -> danh sách từ. Từ thông dụng được bot ưu tiên, từ hiếm chỉ dùng khi hết từ thông dụng.
let DICT = null, dictLoading = null;
// Chuẩn hoá kiểu bỏ dấu thanh (hoà/hòa, thuý/thúy…) để so khớp từ điển
const TONE = { 'oà': 'òa', 'oá': 'óa', 'oả': 'ỏa', 'oã': 'õa', 'oạ': 'ọa', 'oè': 'òe', 'oé': 'óe', 'oẻ': 'ỏe', 'oẽ': 'õe', 'oẹ': 'ọe', 'uỳ': 'ùy', 'uý': 'úy', 'uỷ': 'ủy', 'uỹ': 'ũy', 'uỵ': 'ụy' };
export const canon = (s) => String(s || '').toLowerCase().normalize('NFC').trim().replace(/\s+/g, ' ').replace(/o[àáảãạèéẻẽẹ]|u[ỳýỷỹỵ]/g, (m) => TONE[m] || m);
const buildIndex = (txt, into) => { for (const w of txt.split('\n')) { const t = w.trim(); if (!t) continue; const f = firstSyl(t); (into.get(f) || into.set(f, []).get(f)).push(t); } return into; };
export function loadDict() {
  if (DICT || dictLoading) return dictLoading;
  dictLoading = Promise.all([import('./noitu-dict.js'), import('./noitu-dict34.js')]).then(([m, m34]) => {
    const set = new Set();
    const add = (txt) => { for (const w of txt.split('\n')) { const t = w.trim(); if (t) set.add(canon(t)); } };
    add(WORDS.join('\n')); add(m.COMMON); add(m.MORE); add(m34.W3); add(m34.W4); add(m34.EXTRA);
    const syl = new Set();
    for (const w of set) for (const x of w.split(' ')) syl.add(x);
    for (const x of m34.W1.split('\n')) { const t = x.trim(); if (t) syl.add(canon(t)); }
    DICT = {
      set, syl,
      2: { common: buildIndex(WORDS.join('\n') + '\n' + m.COMMON, new Map()), more: buildIndex(m.MORE, new Map()) },
      3: { common: buildIndex(m34.W3, new Map()), more: new Map() },
      4: { common: buildIndex(m34.W4, new Map()), more: new Map() },
      starts: { 3: m34.W3.split('\n').map((x) => x.trim()).filter(Boolean), 4: m34.W4.split('\n').map((x) => x.trim()).filter(Boolean) },
    };
  }).catch(() => { dictLoading = null; });
  return dictLoading;
}
const baseIndex = () => buildIndex(WORDS.join('\n'), new Map());
let BASE = null;
const count = (idx, key, used) => { let n = 0; for (const w of idx.get(key) || []) if (!used.has(norm(w))) n++; return n; };

/** Bot chọn từ: len = 2/3/4 (0 = tự do 2–4). Từ thông dụng trước; hay chọn từ khiến người sau khó nối. */
export function botWord(need, used, smart = 0.45, len = 2) {
  const key = exact(need);
  const lens = len ? [len] : [2, 3, 4].sort(() => Math.random() - 0.5);
  const pick = (L) => {
    const idxs = DICT ? [DICT[L].common, DICT[L].more] : L === 2 ? [BASE || (BASE = baseIndex())] : [];
    for (const idx of idxs) {
      const opts = (idx.get(key) || []).filter((w) => !used.has(norm(w)));
      if (!opts.length) continue;
      const sample = opts.length > 30 ? Array.from({ length: 30 }, () => opts[Math.floor(Math.random() * opts.length)]) : opts;
      if (Math.random() > smart) return sample[Math.floor(Math.random() * sample.length)];
      let best = sample[0], bs = 1e9;
      for (const w of sample) {
        const nxt = idxs.reduce((a, ix) => a + count(ix, lastSyl(w), used), 0);
        const sc = nxt + Math.random() * 2;
        if (sc < bs) { bs = sc; best = w; }
      }
      return best;
    }
    return null;
  };
  for (const L of lens) { const w = pick(L); if (w) return w; }
  return null;
}

/** Bỏ dấu, chữ thường, gọn khoảng trắng: để so khớp chữ đầu / từ đã dùng */
export function norm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
}
// Chữ (âm tiết) được so khớp NGUYÊN VẸN, có dấu: 'viên' khác 'viện', 'thư' khác 'thụ'
const exact = (s) => canon(s); // cùng chuẩn dấu thanh: hoả = hỏa
const syl = (w) => exact(w).split(' ');
export const firstSyl = (w) => syl(w)[0];
export const lastSyl = (w) => { const a = syl(w); return a[a.length - 1]; };

/** Kiểm tra một từ người chơi nói. len = 2/3/4 chữ (0 = 2–4 đều được). Trả về lỗi (chuỗi) hoặc null nếu hợp lệ.
 *  Có truyền dict thì từ phải nằm trong từ điển. */
export function checkWord(text, need, used, len = 0, dict = null, strict = false) {
  const t = String(text || '').toLowerCase().normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!t) return 'Gõ một từ đã nha';
  if (t.length > 40) return 'Từ dài quá rồi 😅';
  const parts = t.split(' ');
  if (!parts.every((p) => /^\p{L}+$/u.test(p))) return 'Chỉ gõ chữ cái thôi nha';
  if (len) { if (parts.length !== len) return `Luật phòng: từ phải đúng ${len} chữ nha`; }
  else if (parts.length < 2) return 'Phải có ít nhất 2 chữ nha (ví dụ: con cá)';
  else if (parts.length > 4) return 'Tối đa 4 chữ thôi nha';
  if (exact(parts[0]) !== exact(need)) return `Từ phải bắt đầu bằng "${need}" (đúng dấu) nha`;
  if (used.has(norm(t))) return 'Từ này đã có rồi, nghĩ từ khác nha';
  if (dict) {
    const bad = parts.find((x) => !dict.syl.has(canon(x)));
    if (bad) return `"${bad}" không phải chữ tiếng Việt (sai chính tả) 🤔`;
    if (strict && !dict.set.has(canon(t))) return `Cụm "${t}" chưa có trong từ điển 🤔 (có thể sai chính tả hoặc chưa phải từ ghép)`;
  }
  return null;
}

export const __dict = () => DICT; // dùng cho test

export class NoiTuRoom extends BaseRoom {
  static GAME = 'noitu';
  static MAX = 8;
  constructor(opts) { super(opts); loadDict(); }
  minPlayers() { return 1; }
  inGame(s) { return !!(this.g && this.g.inGame && this.g.inGame[s]); }

  begin() {
    const inGame = this.seats.map((p) => !!p);
    const order = inGame.map((v, s) => (v ? s : -1)).filter((s) => s >= 0);
    const len = [2, 3, 4].includes(this.settings.ntLen) ? this.settings.ntLen : 0;
    const pool = len >= 3 && DICT ? DICT.starts[len] : WORDS;
    const start = pool[Math.floor(Math.random() * pool.length)];
    const used = new Set([norm(start)]);
    this.g = {
      len, inGame, order, alive: [...order], lives: Object.fromEntries(order.map((s) => [s, LIVES])), out: [],
      turn: order[0], last: start, need: lastSyl(start), used: [...used], phase: 'turn', deadline: 0, log: [{ seat: -1, text: start }],
    };
    this.armTurn();
    this.hooks.emitState(this);
  }
  resume() { if (!this.g) return; if (this.g.phase === 'turn') this.armTurn(); else if (this.g.phase === 'vote') this.resolveVote(); }

  usedSet() { return new Set(this.g.used); }

  armTurn() {
    const g = this.g;
    this.destroy();
    if (this.state !== 'playing' || g.phase !== 'turn') return;
    g.deadline = Date.now() + TURN_MS;
    this.setTimer('phase', TURN_MS, () => this.lose(g.turn, 'hết giờ ⏰'));
    const p = this.seats[g.turn];
    if (p && (p.isBot || !p.connected)) {
      this.setTimer('bot', BOT_MIN + Math.random() * BOT_RANGE, () => this.botPlay(g.turn));
    }
  }

  botPlay(seat) {
    const g = this.g;
    if (g.phase !== 'turn' || g.turn !== seat) return;
    const used = this.usedSet();
    const w = botWord(g.need, used, 0.45, g.len);
    if (!w) return this.lose(seat, 'bí từ rồi 😵');
    this.accept(seat, w);
  }

  accept(seat, text) {
    const g = this.g;
    g.used.push(norm(text));
    g.log.unshift({ seat, text });
    g.log = g.log.slice(0, 12);
    g.last = text;
    g.need = lastSyl(text);
    this.hooks.emitEvent(this, { kind: 'nt', what: 'ok', seat, text, need: g.need });
    this.next(seat);
  }

  next(seat) {
    const g = this.g;
    const i = g.alive.indexOf(seat);
    g.turn = g.alive.length ? g.alive[(i + 1) % g.alive.length] : seat;
    this.armTurn();
    this.hooks.emitState(this);
  }

  lose(seat, reason) {
    const g = this.g;
    if (g.phase !== 'turn' || seat == null || !g.alive.includes(seat)) return;
    g.lives[seat]--;
    const left = g.lives[seat];
    this.hooks.emitEvent(this, { kind: 'nt', what: 'lose', seat, reason, lives: left });
    if (left <= 0) {
      g.alive = g.alive.filter((s) => s !== seat);
      g.out.push(seat);
      this.hooks.emitEvent(this, { kind: 'nt', what: 'out', seat });
      if (g.alive.length <= 1) return this.finishGame();
      const i = g.order.indexOf(seat);
      // người kế tiếp còn sống sau người vừa bị loại
      let nxt = null;
      for (let k = 1; k <= g.order.length && nxt == null; k++) { const s = g.order[(i + k) % g.order.length]; if (g.alive.includes(s)) nxt = s; }
      g.turn = nxt;
      this.armTurn(); this.hooks.emitState(this);
      return;
    }
    this.next(seat);
  }

  resolveVote() {
    const g = this.g;
    if (!g || g.phase !== 'vote' || !g.vote) return;
    this.clearTimer('vote');
    const { seat, text, votes, voters } = g.vote;
    const v = Object.values(votes);
    const yes = v.filter(Boolean).length, no = v.length - yes;
    const noSeats = Object.keys(votes).filter((k) => !votes[k]).map(Number);
    g.vote = null;
    g.phase = 'turn';
    // Người là trọng tài: chỉ bác khi quá nửa số người được hỏi bấm "Sai" (không bấm = đồng ý)
    const ok = no * 2 <= voters.length;
    this.hooks.emitEvent(this, { kind: 'nt', what: 'voted', seat, text, ok, yes, no, noSeats });
    if (ok) this.accept(seat, text);
    else this.lose(seat, `bị cả phòng bác từ "${text}" 🚫`);
  }

  finishGame() {
    const g = this.g;
    this.destroy();
    g.phase = 'done';
    const winner = g.alive[0];
    const rest = [...g.out].reverse(); // bị loại sau cùng xếp cao hơn
    const ranked = [winner, ...rest].filter((s) => s != null && this.seats[s]);
    const rows = ranked.map((s, i) => ({ seat: s, parts: 0, rank: i + 1, note: i === 0 ? 'Thắng! 🏆 còn mạng' : `hạng ${i + 1}`, badge: i === 0 ? '🏆' : i === 1 ? '🥈' : i === 2 ? '🥉' : '🔤' }));
    this.finish(rows);
  }

  action(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu';
    if (p.a === 'word') {
      if (g.phase === 'vote') return 'Đang chờ mọi người duyệt từ ⏳';
      if (g.phase !== 'turn') return 'Ván đã kết thúc';
      if (s !== g.turn) return 'Chưa tới lượt bạn nha ⏳';
      if (!DICT) { loadDict(); return 'Từ điển đang tải, thử lại sau vài giây nha ⏳'; }
      const t = String(p.text).toLowerCase().normalize('NFC').trim().replace(/\s+/g, ' ');
      const strict = this.settings.ntStrict === true;
      const err = checkWord(t, g.need, this.usedSet(), g.len, DICT, strict);
      if (err) return err;
      if (DICT.set.has(canon(t))) { this.accept(s, t); return null; }
      // Từ lạ (đúng chính tả từng chữ nhưng không có trong từ điển): cả phòng duyệt
      const voters = this.seats.map((x, k) => (x && !x.isBot && x.connected && k !== s ? k : -1)).filter((k) => k >= 0);
      if (!voters.length) return `Cụm "${t}" chưa có trong từ điển 🤔 (chơi với bot thì chỉ nhận từ có trong từ điển)`;
      this.destroy();
      g.phase = 'vote';
      g.vote = { seat: s, text: t, voters, votes: {}, deadline: Date.now() + VOTE_MS };
      this.setTimer('vote', VOTE_MS, () => this.resolveVote());
      this.hooks.emitEvent(this, { kind: 'nt', what: 'vote', seat: s, text: t });
      this.hooks.emitState(this);
      return null;
    }
    if (p.a === 'vote') {
      if (g.phase !== 'vote' || !g.vote.voters.includes(s)) return null;
      g.vote.votes[s] = !!p.ok;
      if (g.vote.voters.every((k) => k in g.vote.votes)) this.resolveVote(); else this.hooks.emitState(this);
      return null;
    }
    if (p.a === 'giveup') {
      if (s !== g.turn) return null;
      this.lose(s, 'bỏ cuộc 🏳️');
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
    const me = v.mySeat;
    v.deadline = g.phase === 'turn' ? g.deadline : g.phase === 'vote' && g.vote ? g.vote.deadline : 0;
    v.turnMs = TURN_MS;
    v.nt = {
      len: g.len || 0, phase: g.phase, need: g.need, last: g.last, turn: g.turn, lives: g.lives, alive: g.alive, out: g.out,
      vote: g.vote ? { seat: g.vote.seat, text: g.vote.text, voters: g.vote.voters, done: Object.keys(g.vote.votes).length, mine: me >= 0 && me in g.vote.votes ? g.vote.votes[me] : null } : null,
      log: g.log, count: g.used.length, mine: me >= 0 ? g.lives[me] : null, winner: g.phase === 'done' ? g.alive[0] : null,
    };
    v.seats.forEach((p, s) => { if (p) p.status = null; });
    return v;
  }
}
