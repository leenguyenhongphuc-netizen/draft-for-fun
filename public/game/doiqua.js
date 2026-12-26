// 🧧 ĐỔI QUÀ TẾT — mỗi người chụp món quà của mình treo lên cây mai hoặc cây đào (giữ kín), chủ phòng bắt đầu thì lần lượt mở bao lì xì.
// - Ai mở được quà của ai đã được ghép NGẪU NHIÊN và KÍN ngay lúc bắt đầu, bảo đảm không ai nhận lại quà mình
//   (nếu để hộp nào ra hộp đó thì người mở cuối có thể chỉ còn đúng quà của mình).
// - Ảnh quà chỉ nằm ở máy chủ phòng, đến lúc mở hộp mới gửi cho cả phòng.
import { BaseRoom, shuffle } from './base.js';

export const MAX_GIFTS = 24;
export const PER_PERSON = 10;          // 1 máy treo được tối đa 10 món (bé nhỏ, ông bà không có máy)
const MAX_IMG = 180000;
const T = { shuffle: 4200, spin: 3600, open: 9500, show: 60000 };
const BOT_GIFTS = ['🧸', '🧣', '🎧', '📚', '🍫', '🕯️', '🧦', '☕', '🌵', '🎮'];
const clean = (s, n) => String(s ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const okImg = (s) => typeof s === 'string' && s.length <= MAX_IMG && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);

/** Ghép ngẫu nhiên đều: map[i] = quà của ai mà người i nhận, luôn khác i */
export function pairUp(n) {
  if (n < 2) return null;
  const a = Array.from({ length: n }, (_, i) => i);
  do shuffle(a); while (a.some((x, i) => x === i));
  return a;
}

/** Quà của chính người này: cùng một món, hoặc treo 2 món cùng tên (hay gặp khi chung máy) */
const sameName = (a, b) => a.name.trim().toLowerCase() === b.name.trim().toLowerCase();
const isOwn = (a, b) => a.id === b.id || sameName(a, b);

export const TREES = ['mai', 'dao'];
const fresh = () => ({ phase: 'hang', tree: 'mai', entries: [], order: [], pair: {}, boxes: [], turn: -1, aim: -1, until: 0 });

export class DoiQuaRoom extends BaseRoom {
  static GAME = 'doiqua';
  static MAX = 20;
  constructor(o) { super(o); this.meta.dq = fresh(); }
  get dq() { return (this.meta.dq ||= fresh()); }

  // ---------- Treo quà ----------
  addBot(seat) {
    if (this.dq.entries.length >= MAX_GIFTS) return 'Cây đầy quà rồi';
    const had = new Set(this.seats.filter(Boolean).map((p) => p.id));
    const err = super.addBot(seat);
    if (err) return err;
    const b = this.seats.find((p) => p && !had.has(p.id));
    if (this.dq.phase === 'hang') this.dq.entries.push({ id: b.id, v: 1, owner: b.id, name: b.name, avatar: b.avatar, bot: true, hint: 'Quà của bot, chỉ để chơi thử', emoji: BOT_GIFTS[this.dq.entries.length % BOT_GIFTS.length] });
    return null;
  }
  removeSeat(seat) {
    const p = this.seats[seat], r = super.removeSeat(seat);
    if (p && r && r.kicked && this.dq.phase === 'hang') this.dq.entries = this.dq.entries.filter((e) => e.owner !== p.id);
    return r;
  }
  hang(pid, p, me) {
    const d = this.dq;
    if (d.phase !== 'hang') return 'Đã bắt đầu mở quà rồi, chờ vòng sau nha';
    if (!okImg(p.img)) return 'Ảnh chưa được, bạn chụp lại giúp nha';
    const id = clean(p.id, 24), name = clean(p.name, 16) || me.name;
    if (!id) return 'Chưa treo được, thử lại nha';
    let e = d.entries.find((x) => x.id === id);
    if (e && e.owner !== pid) return 'Chưa treo được, thử lại nha';
    if (e && e.v === p.v) { this.hooks.emitState(this); return null; } // máy gửi lại vì tưởng rớt mạng
    if (!e) {
      const no = (why) => { this.hooks.emitEvent(this, { kind: 'dq', what: 'no', id }); return why; }; // báo máy kia thôi chờ, thôi gửi lại
      if (d.entries.length >= MAX_GIFTS) return no(`Cây chỉ treo được ${MAX_GIFTS} món thôi`);
      if (d.entries.filter((x) => x.owner === pid).length >= PER_PERSON) return no(`Mỗi máy treo tối đa ${PER_PERSON} món`);
      e = { id, owner: pid }; d.entries.push(e);
    }
    Object.assign(e, { v: Number(p.v) || 1, name, avatar: me.avatar, hint: clean(p.hint, 60), img: p.img });
    this.stash();
    this.hooks.emitEvent(this, { kind: 'dq', what: 'hang', name });
    this.hooks.emitState(this);
    return null;
  }

  // ---------- Bắt đầu ----------
  minPlayers() { return 1; }                                 // có thể nhiều người chung 1 máy
  start() {
    if (this.state === 'playing') return 'Đang mở quà rồi';
    if (this.dq.phase !== 'hang') return 'Bấm “Vòng mới” trước nha';
    if (this.dq.entries.length < 2) return 'Cần ít nhất 2 món quà trên cây';
    return super.start();
  }
  begin() {
    const d = this.dq, E = d.entries, ids = E.map((e) => e.id); let pr = pairUp(ids.length);
    for (let k = 0; k < 800 && pr.some((x, i) => isOwn(E[i], E[x])); k++) pr = pairUp(ids.length); // tránh cả quà cùng tên nếu ghép được
    d.no = {};
    d.pair = Object.fromEntries(ids.map((id, i) => [id, ids[pr[i]]]));
    d.order = shuffle([...ids]);
    d.boxes = ids.map(() => null);
    d.turn = -1; d.aim = -1;
    this.g = { inGame: this.seats.map(() => false) };        // rời phòng thì trả ghế, quà vẫn ở trên cây
    this.to('shuffle', T.shuffle, () => this.nextTurn());
  }
  to(phase, ms, fn) {
    this.dq.phase = phase; this.dq.until = ms ? Date.now() + ms : 0;
    this.clearTimer('step');
    if (ms) this.setTimer('step', ms, fn);
    this.hooks.emitState(this);
  }
  cur() { return this.dq.entries.find((e) => e.id === this.dq.order[this.dq.turn]) || null; }
  nextTurn() {
    const d = this.dq;
    if (d.turn + 1 >= d.order.length) {
      this.state = 'ended'; this.results = null;
      this.to('end', 0);
      this.hooks.emitEvent(this, { kind: 'dq', what: 'end' });
      return;
    }
    d.turn++; d.aim = -1;
    this.to('spin', T.spin, () => this.beginPick());
  }
  beginPick() {
    this.to('pick', 0);
    if (this.cur().bot) this.setTimer('step', 1200, () => { this.pickRandom(true); });
  }
  free() { return this.dq.boxes.map((b, i) => (b ? -1 : i)).filter((i) => i >= 0); }
  pickRandom(slow) {
    const f = this.free(), box = this.dq.aim >= 0 ? this.dq.aim : f[Math.floor(Math.random() * f.length)];
    if (!slow) return this.open(box);
    this.dq.aim = box; this.hooks.emitState(this);
    this.setTimer('step', 1500, () => this.open(box));
  }
  open(box, swap) {
    const d = this.dq, me = this.cur(), gift = d.entries.find((e) => e.id === d.pair[me.id]);
    d.boxes[box] = { by: me.id, gift: gift.id }; d.aim = box;
    this.hooks.emitEvent(this, { kind: 'dq', what: 'open', box, by: me.id, gift: gift.id, v: gift.v, img: gift.img || '', emoji: gift.emoji || '', hint: gift.hint || '', ...(swap ? { swap } : {}) });
    this.to('open', T.open, () => this.show());
  }
  /** 🔄 Trả món vừa mở và bóc món khác. Chia lại kín các món CHƯA mở; hết món thì đổi với một người đã mở */
  redo() {
    const d = this.dq, me = this.cur(), old = d.pair[me.id], by = (id) => d.entries.find((e) => e.id === id), no = (d.no ||= {});
    const ok = (who, gift) => who !== gift && !(no[who] || []).includes(gift);
    const nice = (who, gift) => ok(who, gift) && !isOwn(by(who), by(gift));
    (no[me.id] ||= []).push(old);
    const rest = d.order.slice(d.turn), gifts = rest.map((id) => d.pair[id]);
    for (const good of [nice, ok]) for (let k = 0; k < 400; k++) {
      shuffle(gifts);
      if (!rest.every((id, i) => good(id, gifts[i]))) continue;
      rest.forEach((id, i) => { d.pair[id] = gifts[i]; });
      d.boxes[d.aim] = null; d.aim = -1;
      this.hooks.emitEvent(this, { kind: 'dq', what: 'redo', by: me.id });
      this.beginPick(); return null;
    }
    const done = shuffle(d.order.slice(0, d.turn)), y = done.find((id) => nice(me.id, d.pair[id]) && nice(id, old)) || done.find((id) => ok(me.id, d.pair[id]) && ok(id, old));
    if (!y) { no[me.id].pop(); return 'Không còn món nào khác để đổi rồi 🥲'; }
    const box = d.boxes.find((b) => b && b.by === y);
    d.pair[me.id] = d.pair[y]; d.pair[y] = old; if (box) box.gift = old;
    this.open(d.aim, y); return null;
  }
  show() { this.to('show', T.show, () => this.nextTurn()); }
  resume() {                                                 // chủ phòng tải lại trang giữa chừng
    const p = this.dq.phase;
    if (p === 'shuffle') this.setTimer('step', 1500, () => this.nextTurn());
    else if (p === 'spin') this.setTimer('step', 1500, () => this.beginPick());
    else if (p === 'pick') { if (this.cur().bot) this.setTimer('step', 1500, () => this.pickRandom(true)); }
    else if (p === 'open') this.setTimer('step', 1500, () => this.show());
    else if (p === 'show') this.setTimer('step', T.show, () => this.nextTurn());
  }

  // ---------- Thao tác ----------
  action(seat, p = {}) {
    const d = this.dq, me = this.seats[seat];
    if (!me) return null;
    const host = me.id === this.hostId;
    const mine = () => { const c = this.cur(); return !!c && c.owner === me.id; };
    switch (p.a) {
      case 'hang': return this.hang(me.id, p, me);
      case 'unhang': {
        const e = d.entries.find((x) => x.id === p.id);
        if (d.phase !== 'hang' || !e || (e.owner !== me.id && !host)) return 'Không gỡ được món này';
        d.entries = d.entries.filter((x) => x !== e);
        if (e.bot) { const s = this.seatOf(e.owner); if (s >= 0) this.seats[s] = null; }
        this.hooks.emitState(this); return null;
      }
      case 'tree':                                           // chủ phòng chọn cây mai hay cây đào
        if (!host) return 'Chủ phòng 👑 chọn cây nha';
        if (d.phase !== 'hang') return 'Đang mở quà, vòng sau đổi cây nha';
        if (!TREES.includes(p.tree) || d.tree === p.tree) return null;
        d.tree = p.tree; this.hooks.emitState(this); return null;
      case 'aim':
        if (d.phase !== 'pick' || !mine() || !this.free().includes(p.box)) return null;
        d.aim = p.box; this.hooks.emitState(this); return null;
      case 'open':
        if (d.phase !== 'pick' || !mine()) return null;
        if (!this.free().includes(p.box)) return 'Bao này mở rồi, chọn bao khác nha';
        this.open(p.box); return null;
      case 'help':                                           // chủ phòng chọn hộ người đang bận
        if (!host || d.phase !== 'pick' || this.cur().bot) return null;
        this.pickRandom(false); return null;
      case 'next':
        if (d.phase !== 'show' || !(host || mine())) return null;
        this.nextTurn(); return null;
      case 'redo':
        if (d.phase !== 'show' || !(host || mine())) return null;
        return this.redo();
      case 'img': {                                          // máy vào sau xin lại ảnh món ĐÃ mở
        const b = d.boxes.find((x) => x && x.gift === p.id), e = b && d.entries.find((x) => x.id === p.id);
        if (e && !(d.phase === 'open' && b === d.boxes[d.aim])) this.hooks.emitEvent(this, { kind: 'dq', what: 'img', gift: e.id, v: e.v, img: e.img || '', emoji: e.emoji || '', hint: e.hint || '' });
        return null;
      }
      case 'again': {
        if (!host || d.phase !== 'end') return null;
        const keep = p.keep ? d.entries : [];
        this.destroy(); this.meta.dq = { ...fresh(), tree: d.tree, entries: keep }; this.state = 'waiting'; this.g = null; this.results = null;
        if (!keep.length) this.seats.forEach((x, i) => { if (x && x.isBot) this.seats[i] = null; });
        this.hooks.emitState(this); return null;
      }
      default: return null;
    }
  }

  // Ảnh nặng nên cất riêng: bản lưu phòng (ghi lại sau mỗi thao tác) không kèm ảnh
  stash() { this.hooks.stash?.(this.code, Object.fromEntries(this.dq.entries.filter((e) => e.img).map((e) => [e.id, e.img]))); }
  serialize() {
    const s = super.serialize();
    return { ...s, meta: { ...s.meta, dq: { ...this.dq, entries: this.dq.entries.map(({ img, ...e }) => e) } } };
  }
  static restore(data, hooks) {
    const r = super.restore(data, hooks), imgs = hooks.unstash?.(data.code) || {};
    r.dq.entries.forEach((e) => { if (imgs[e.id]) e.img = imgs[e.id]; });
    return r;
  }

  viewFor(id) {
    const d = this.dq, v = this.baseView(id), c = this.cur();
    // 20 người × nhiều đồ trang trí thì gói tin quá nặng: trò này không cần đồ của người khác
    v.seats.forEach((p) => { if (p) p.cos = null; });
    if (d.phase === 'pick' && c) v.turn = this.seatOf(c.owner);
    v.dq = {
      phase: d.phase, tree: TREES.includes(d.tree) ? d.tree : 'mai', turn: d.turn, total: d.order.length, cur: c ? c.id : null, aim: d.aim, until: d.until,
      entries: d.entries.map((e) => ({ id: e.id, v: e.v, name: e.name, avatar: e.avatar, owner: e.owner, bot: !!e.bot })),
      // Đang mở thì chỉ cho biết hộp nào, chưa lộ quà của ai
      boxes: d.boxes.map((b, i) => (b ? { by: b.by, gift: d.phase === 'open' && i === d.aim ? null : b.gift } : null)),
    };
    return v;
  }
}
