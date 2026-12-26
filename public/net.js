// Lớp mạng không cần server riêng:
// - Chủ phòng (host) chạy toàn bộ ván chơi (Room) ngay trong trình duyệt của mình.
// - Mọi người nói chuyện với nhau qua Supabase Realtime (broadcast + presence).
// - Có thêm kênh "local" (BroadcastChannel) để thử nhiều tab trên cùng máy: thêm ?local=1 vào link.
// Giao diện giống socket.io (on / emit) để app.js không phải đổi nhiều.

import { Room } from './game/room.js';
import { XiDachRoom } from './game/xidach.js';
import { BaiCaoRoom } from './game/baicao.js';
import { CaNguaRoom } from './game/cangua.js';
import { TyPhuRoom } from './game/typhu.js';
import { LoToRoom } from './game/loto.js';
import { PokerRoom } from './game/poker.js';
import { CaroRoom } from './game/caro.js';
import { ChessRoom } from './game/chess.js';
import { XiangqiRoom } from './game/xiangqi.js';
import { Chess4Room } from './game/chess4.js';
import { SnakeRoom } from './game/snake.js';
import { BanCaRoom } from './game/banca.js';
import { MobaRoom } from './game/moba.js';
import { FpsRoom } from './game/fps.js';
import { FoldRoom } from './game/fold.js';
import { BauCuaRoom, TaiXiuRoom } from './game/dicebet.js';
import { SpinRoom } from './game/spin.js';
import { DuoiHinhRoom } from './game/duoihinh.js';
import { OanQuanRoom } from './game/oanquan.js';
import { DominoRoom } from './game/domino.js';
import { TrieuPhuRoom } from './game/trieuphu.js';
import { BidaRoom } from './game/bida.js';
import { KeoCoRoom } from './game/keoco.js';
import { CaSauRoom } from './game/casau.js';
import { NoiTuRoom } from './game/noitu.js';
import { HippoRoom } from './game/hippo.js';
import { DuaThuRoom } from './game/duathu.js';
import { DoiQuaRoom } from './game/doiqua.js';
import { banterFor } from './game/banter.js';

const GAME_CLASSES = { tienlen: Room, xidach: XiDachRoom, baicao: BaiCaoRoom, cangua: CaNguaRoom, typhu: TyPhuRoom, loto: LoToRoom, poker: PokerRoom, caro: CaroRoom, chess: ChessRoom, xiangqi: XiangqiRoom, chess4: Chess4Room, snake: SnakeRoom, moba: MobaRoom, fps: FpsRoom, banca: BanCaRoom, fold: FoldRoom, baucua: BauCuaRoom, taixiu: TaiXiuRoom, spin: SpinRoom, duoihinh: DuoiHinhRoom, duathu: DuaThuRoom, noitu: NoiTuRoom, hippo: HippoRoom, oanquan: OanQuanRoom, domino: DominoRoom, trieuphu: TrieuPhuRoom, bida: BidaRoom, keoco: KeoCoRoom, casau: CaSauRoom, doiqua: DoiQuaRoom };
// 📷 Đổi Quà: mọi người rời trang để chụp ảnh, điện thoại có thể tạm ngắt mạng -> chờ lâu hơn hẳn
const AWAY_MS = { doiqua: 600000 };
import { createFastLink } from './fastlink.js';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const THEMES = ['candy', 'garden', 'night', 'tet', 'ocean', 'winter', 'sakura', 'cafe', 'rainbow', 'space', 'icecream', 'jungle', 'autumn', 'midautumn', 'bakery', 'disco', 'farm', 'castle', 'milktea', 'halloween', 'christmas', 'pirate', 'circus', 'cinema', 'gaming', 'school', 'hotpot', 'dino', 'library'];
import { claimEventGift } from './quests.js';
import { ALL_AVATARS, ALL_ACCS, cleanCos } from './shop.js';
const ACCS = ALL_ACCS;
const randTheme = (not) => { const t = THEMES.filter((x) => x !== not); return t[Math.floor(Math.random() * t.length)]; };
const AVATARS = ALL_AVATARS;
const PREFIX = 'tlc-v1';
const clean = (s, max) => String(s ?? '').replace(/[<>]/g, '').trim().slice(0, max);

const LS = (() => { try { return new URLSearchParams(location.search).has('local') ? sessionStorage : localStorage; } catch { return null; } })();
const store = {
  get(k, d) { try { const v = LS.getItem('tlc:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) {
    try { if (v == null) LS.removeItem('tlc:' + k); else LS.setItem('tlc:' + k, JSON.stringify(v)); return true; }
    catch (e) {
      // Bộ nhớ máy đầy: xoá bản chụp phòng cũ rồi thử lại 1 lần
      try { if (k !== 'host') { LS.removeItem('tlc:host'); LS.removeItem('tlc:lastRoom'); if (v != null) LS.setItem('tlc:' + k, JSON.stringify(v)); return true; } } catch { /* hết cách */ }
      store.lastError = String((e && e.name) || e);
      return false;
    }
  },
};

// ---------- Kênh truyền: Supabase ----------
async function supabaseTransport(myId) {
  const { createClient } = await import('./vendor/supabase.js');
  const client = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    realtime: { params: { eventsPerSecond: 60 } },
  });
  return {
    channel(name) {
      const ch = client.channel(`${PREFIX}:${name}`, { config: { broadcast: { self: false }, presence: { key: myId } } });
      let onMsg = () => {}, onPres = () => {};
      let meta = null;
      ch.on('broadcast', { event: 'm' }, ({ payload }) => onMsg(payload));
      ch.on('presence', { event: 'sync' }, () => onPres());
      const ready = new Promise((resolve, reject) => {
        ch.subscribe((status) => {
          if (status === 'SUBSCRIBED') { if (meta) ch.track(meta); resolve(); }
          else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') reject(new Error(status));
        });
      });
      return {
        ready,
        send: (payload) => ch.send({ type: 'broadcast', event: 'm', payload }),
        onMessage: (fn) => { onMsg = fn; },
        onPresence: (fn) => { onPres = fn; },
        track: (m) => { meta = m; ready.then(() => ch.track(m)).catch(() => {}); },
        untrack: () => { meta = null; ready.then(() => ch.untrack()).catch(() => {}); },
        members: () => Object.entries(ch.presenceState()).map(([key, arr]) => ({ key, ...(arr[arr.length - 1] || {}) })),
        close: () => client.removeChannel(ch),
      };
    },
  };
}

// ---------- Kênh truyền: thử trên cùng máy (nhiều tab) ----------
function localTransport(myId) {
  return {
    channel(name) {
      const bc = new BroadcastChannel(`${PREFIX}:${name}`);
      let onMsg = () => {}, onPres = () => {};
      let meta = null;
      const peers = new Map(); // key -> {meta, seen}
      const beat = () => { if (meta) bc.postMessage({ __pres: myId, meta }); };
      const hb = setInterval(() => {
        beat();
        let changed = false;
        for (const [k, v] of peers) if (Date.now() - v.seen > 4500) { peers.delete(k); changed = true; }
        if (changed) onPres();
      }, 1500);
      bc.onmessage = ({ data }) => {
        if (data.__pres) {
          const isNew = !peers.has(data.__pres) || JSON.stringify(peers.get(data.__pres).meta) !== JSON.stringify(data.meta);
          peers.set(data.__pres, { meta: data.meta, seen: Date.now() });
          if (isNew) onPres();
          return;
        }
        if (data.__leave) { peers.delete(data.__leave); onPres(); return; }
        onMsg(data);
      };
      return {
        ready: Promise.resolve(),
        send: (p) => bc.postMessage(p),
        onMessage: (fn) => { onMsg = fn; },
        onPresence: (fn) => { onPres = fn; },
        track: (m) => { meta = m; beat(); onPres(); },
        untrack: () => { meta = null; bc.postMessage({ __leave: myId }); onPres(); },
        members: () => {
          const list = [...peers].map(([key, v]) => ({ key, ...v.meta }));
          if (meta) list.push({ key: myId, ...meta });
          return list;
        },
        close: () => { clearInterval(hb); if (meta) bc.postMessage({ __leave: myId }); bc.close(); },
      };
    },
  };
}

// ---------- "Socket" giả ----------
export function createNet(playerId) {
  const handlers = {};
  const fire = (ev, data) => (handlers[ev] || []).forEach((fn) => fn(data));
  const useLocal = new URLSearchParams(location.search).has('local') || !SUPABASE_URL;
  let transport = null;
  let lobby = null;
  let profile = { name: 'Bạn Nhỏ', avatar: AVATARS[0] };
  let coins = store.get('coins', 1000);


  // Trạng thái phòng hiện tại
  let roomCh = null;        // kênh của phòng
  let roomCode = null;
  let host = null;          // { room, members: Map(id -> {coins}), dropTimers }
  let joinTimer = null;
  let hostGoneTimer = null;
  let lastHostSeen = 0;

  // ----- 🐠 Ví của trò trừ xu liên tục: chủ phòng gửi tổng lãi lỗ cộng dồn, máy này chỉ cộng phần chênh -----
  let purse = store.get('purse', null) || { k: '', n: 0 };
  const wal = () => ({ wk: purse.k, wn: purse.n });
  const owed = (room, id, p) => (room.owed ? room.owed(id, p.wk, Number(p.wn)) : 0);

  const toast = (msg) => fire('toast', msg);

  // ----- ⚡ Đường nhanh (Đấu Trường Pum) -----
  let link = null, snapFn = null;
  const fastLink = () => (link ||= createFastLink({
    me: playerId, send: (m) => roomCh && roomCh.send(m),
    onHostData: (from, d) => { if (host && host.room.onFast) { const s = host.room.seatOf(from); if (s >= 0) host.room.onFast(s, d); } },
    onSnap: (d, direct) => { lastHostSeen = Date.now(); if (snapFn) snapFn(d, direct); },
  }));
  const fast = {
    onSnap(fn) { snapFn = fn; },
    connect(hostId) { if (!host && hostId && roomCh) fastLink().connect(hostId); },
    /** Chủ phòng: tính trận ngay trước mỗi khung hình, khỏi lệch nhịp với đồng hồ riêng */
    pump() { host?.room?.onFrame?.(); },
    input(d, urgent) { if (host) { d.ts = Math.round(performance.now()); const s = host.room.seatOf(playerId); if (s >= 0 && host.room.onFast) host.room.onFast(s, d); } else if (roomCh) fastLink().up(d, urgent); },
    mode: () => (host ? 'host' : link && link.direct() ? 'direct' : 'relay'),
  };

  // ----- Sảnh: danh sách phòng = presence của các chủ phòng -----
  const roomList = () => {
    if (!lobby) return [];
    const now = Date.now();
    return lobby.members()
      .filter((m) => m.room && m.room.isPublic)
      .map((m) => m.room)
      .filter((r) => now - (r.createdAt || 0) < 12 * 3600e3)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 30);
  };
  // Chỉ báo lên sảnh khi thông tin phòng thật sự đổi (số người, đang chơi/chờ…).
  // Trước đây báo sau MỖI nước đi -> Supabase giới hạn tần suất, phòng bị mất khỏi sảnh và kênh bị chậm.
  let lobbyTrackTimer = null;
  let lastLobbyKey = null;
  const updateLobbyPresence = () => {
    clearTimeout(lobbyTrackTimer);
    lobbyTrackTimer = setTimeout(() => {
      if (!lobby) return;
      const info = host && host.room.isPublic ? { ...host.room.summary(), isPublic: true, createdAt: host.room.createdAt } : null;
      const key = JSON.stringify(info);
      if (key === lastLobbyKey) return;
      lastLobbyKey = key;
      if (info) lobby.track({ room: info });
      else lobby.untrack();
    }, 400);
  };

  // ----- Phía chủ phòng -----
  const hostHooks = {
    emitState(room) {
      if (!host || host.room !== room) return;
      const views = {};
      room.humans().forEach((p) => { views[p.id] = room.viewFor(p.id); });
      // 👀 Người xem: nhận cùng bàn nhưng không có ghế/bài tay
      const watchers = [...host.watchers].map(([id, w]) => ({ id, name: w.name, avatar: w.avatar }));
      host.watchers.forEach((w, id) => { views[id] = { ...room.viewFor(id), spectator: true }; });
      Object.keys(views).forEach((id) => { views[id].watchers = watchers; });
      if (views[playerId]) fire('state', views[playerId]);
      roomCh && roomCh.send({ t: 'state', views });
      store.set('host', { code: room.code, at: Date.now(), room: room.serialize(), members: [...host.members] });
      updateLobbyPresence();
    },
    emitEvent(room, ev) {
      if (!host || host.room !== room) return;
      fire('event', ev);
      roomCh && roomCh.send({ t: 'event', ev });
      if ((ev.kind === 'end' || ev.kind === 'coins') && !ev.debt) applyMyCoins(room, ev);
      // 🤖 Bot nói đùa sau mỗi sự kiện (trễ chút cho tự nhiên)
      if (ev.kind !== 'chat' && ev.kind !== 'emote' && room.settings.botTalk !== false && room.gameType !== 'fps') { // đang bắn súng thì bot không nói chen
        const b = banterFor(room, ev);
        if (b) setTimeout(() => {
          const p = host && host.room === room && room.seats[b.seat];
          if (p && p.isBot) hostHooks.emitEvent(room, { kind: 'chat', seat: b.seat, name: p.name, text: b.text, bot: true });
        }, 700 + Math.random() * 900);
      }
    },
    // ⚡ Hình trận gửi liên tục, không đi qua emitState (nặng)
    fast(room, snap, n) {
      if (!host || host.room !== room) return;
      const msg = { g: room.g.id, n, s: snap, over: snap.over >= 0 };
      if (snapFn) snapFn(msg, true);
      const ids = room.seats.filter((p) => p && !p.isBot && p.connected && p.id !== playerId).map((p) => p.id).concat([...host.watchers.keys()]);
      if (ids.length && roomCh) fastLink().down(ids, msg);
    },
    // 🎁 Ảnh quà: cất riêng, không ghi lại theo mỗi lần cập nhật bàn
    stash: (code, imgs) => store.set('dqimg', imgs ? { code, imgs } : null),
    unstash: (code) => { const x = store.get('dqimg', null); return x && x.code === code ? x.imgs : {}; },
    getCoins: (id) => (host && host.members.get(id)?.coins) ?? 1000,
    addCoins: (id, n) => { if (!host) return; const m = host.members.get(id) || { coins: 1000 }; m.coins += n; host.members.set(id, m); },
  };

  function applyMyCoins(room, ev) {
    const seat = room ? room.seatOf(playerId) : ev.mySeat;
    const row = ev.results.find((r) => r.seat === seat);
    if (row) { coins += row.delta; store.set('coins', coins); }
  }

  function hostAction(from, type, p = {}) {
    const room = host.room;
    const reply = (err) => {
      if (!err || typeof err !== 'string') return;
      if (from === playerId) toast(err); else roomCh.send({ t: 'toast', to: from, msg: err });
    };
    const isHost = from === room.hostId;
    const hostOnly = () => { if (!isHost) { reply('Chỉ chủ phòng mới làm được nha'); return false; } return true; };
    const seat = room.seatOf(from);
    switch (type) {
      case 'join': {
        clearTimeout(host.dropTimers.get(from));
        const prof = { id: from, name: clean(p.name, 16) || 'Bạn Nhỏ', avatar: AVATARS.includes(p.avatar) ? p.avatar : AVATARS[0], acc: ACCS.includes(p.acc) ? p.acc : '', cos: cleanCos(p.cos) };
        host.members.set(from, { coins: (Number.isFinite(Number(p.coins)) ? Number(p.coins) : 1000) + owed(room, from, p) });
        const seated = room.seatOf(from) >= 0;
        let s = -1;
        if (seated || !p.watch) s = room.join(prof);
        if (s < 0) { // 👀 muốn xem, hoặc phòng đầy/đang chơi: vào xem luôn
          if (host.watchers.size >= 40 && !host.watchers.has(from)) { roomCh.send({ t: 'full', to: from }); return; }
          host.watchers.set(from, { name: prof.name, avatar: prof.avatar, goneAt: 0 });
          if (!p.watch) roomCh.send({ t: 'toast', to: from, msg: 'Phòng đang đầy / đang chơi nên bạn vào xem trước nha 👀' });
          hostHooks.emitState(room);
          return;
        }
        host.watchers.delete(from);
        if (room.state === 'playing' && room.seats[s] && !room.seats[s].isBot) room.scheduleAuto();
        hostHooks.emitState(room);
        return;
      }
      case 'sit': { // 🪑 người xem xin vào chơi
        if (!host.watchers.has(from)) return;
        const w = host.watchers.get(from);
        const s = room.join({ id: from, name: w.name, avatar: w.avatar, acc: '', cos: {} });
        if (s < 0) return reply('Vẫn chưa có ghế trống 🥲');
        host.watchers.delete(from);
        if (room.state === 'playing' && room.seats[s] && !room.seats[s].isBot) room.scheduleAuto();
        hostHooks.emitState(room);
        return;
      }
      case 'leave':
        room.leave(from);
        host.watchers.delete(from);
        host.members.delete(from);
        hostHooks.emitState(room);
        return;
      case 'profile':
        if (seat >= 0) {
          room.seats[seat].name = clean(p.name, 16) || room.seats[seat].name;
          if (AVATARS.includes(p.avatar)) room.seats[seat].avatar = p.avatar;
          if (ACCS.includes(p.acc)) room.seats[seat].acc = p.acc;
          room.seats[seat].cos = cleanCos(p.cos);
          hostHooks.emitState(room);
        }
        return;
      case 'syncCoins': { // người chơi vừa tiêu xu ở cửa hàng
        const m = host.members.get(from);
        if (m && Number.isFinite(Number(p.coins))) { m.coins = Math.max(0, Number(p.coins) + owed(room, from, p)); hostHooks.emitState(room); }
        return;
      }
      case 'gift': { // 🧧 tặng xu cho người khác trong phòng
        const to = room.seatOf(p.to);
        const amt = Math.floor(Number(p.amount));
        const m = host.members.get(from);
        if (seat < 0 || to < 0 || to === seat || !room.seats[to] || room.seats[to].isBot) return reply('Không tặng được người này');
        if (!(amt >= 1 && amt <= 10000000)) return reply('Số xu không hợp lệ');
        if (!m || m.coins < amt) return reply('Không đủ xu để tặng 🥲');
        hostHooks.addCoins(from, -amt); hostHooks.addCoins(p.to, amt);
        hostHooks.emitEvent(room, { kind: 'coins', results: [{ seat, delta: -amt }, { seat: to, delta: amt }], debt: false });
        hostHooks.emitEvent(room, { kind: 'chat', seat, name: '🧧', text: `${room.seats[seat].name} tặng ${room.seats[to].name} ${amt.toLocaleString('vi-VN')} xu 🎁` });
        hostHooks.emitEvent(room, { kind: 'gift', from: seat, to, amount: amt });
        hostHooks.emitState(room);
        return;
      }
      case 'addBot': if (hostOnly()) { reply(room.addBot(p.seat)); hostHooks.emitState(room); } return;
      case 'removeSeat': {
        if (!hostOnly()) return;
        const r = room.removeSeat(p.seat | 0);
        if (typeof r === 'string') return reply(r);
        if (r && r.kicked && !r.kicked.isBot) roomCh.send({ t: 'kicked', to: r.kicked.id });
        hostHooks.emitState(room);
        return;
      }
      case 'setTheme': if (hostOnly() && THEMES.includes(p.theme)) { room.theme = p.theme; hostHooks.emitState(room); } return;
      case 'start':
        if (!hostOnly()) return;
        // Mỗi ván mới: tự đổi phòng ngẫu nhiên cho vui mắt
        if (room.state !== 'playing') { const hs = room.seats[room.seatOf(room.hostId)]; const pref = hs && hs.cos && hs.cos.room; room.theme = THEMES.includes(pref) ? pref : randTheme(room.theme); }
        reply(room.start());
        return;
      case 'setSettings': if (hostOnly()) { reply(room.setSettings(p.settings || {})); hostHooks.emitState(room); } return;
      case 'clearLedger': if (hostOnly()) { room.clearLedger(); hostHooks.emitState(room); hostHooks.emitEvent(room, { kind: 'chat', seat: seat, name: '📒', text: 'Chủ phòng đã xoá sổ ghi' }); } return;
      case 'play': if (room.play) reply(room.play(seat, Array.isArray(p.cards) ? p.cards.map(Number) : [])); return;
      case 'act': if (room.action && seat >= 0) reply(room.action(seat, p || {})); return;
      case 'pass': if (room.pass) reply(room.pass(seat)); return;
      case 'chat': {
        const t = clean(p.text, 120);
        if (t && seat >= 0) hostHooks.emitEvent(room, { kind: 'chat', seat, name: room.seats[seat].name, text: t });
        else if (t && host.watchers.has(from)) hostHooks.emitEvent(room, { kind: 'chat', seat: -1, name: '👀 ' + host.watchers.get(from).name, text: t, watcher: true });
        return;
      }
      case 'emote': {
        if (seat < 0) return;
        // Emoji đã mua có thể ném vào 1 người trong phòng (người nhận phải là ghế khác đang có người)
        const t = Number.isInteger(p.target) && p.target !== seat && room.seats[p.target] ? p.target : null;
        // 🎯 Ném hết: ném vào tất cả người khác đang có mặt
        const all = p.all && p.throw ? room.seats.map((x, k) => (x && k !== seat ? k : -1)).filter((k) => k >= 0) : null;
        hostHooks.emitEvent(room, { kind: 'emote', seat, emoji: clean(p.emoji, 8), target: t, targets: all, throw: !!(p.throw && (t != null || (all && all.length))) });
        return;
      }
    }
  }

  // Theo dõi ai còn trong phòng (presence)
  function hostPresence() {
    if (!host) return;
    const room = host.room;
    const here = new Set(roomCh.members().map((m) => m.key));
    let changed = false;
    room.humans().forEach((p) => {
      if (p.id === playerId) return;
      if (here.has(p.id) && !p.connected && !p.leftMidGame) {
        p.connected = true; changed = true;
        clearTimeout(host.dropTimers.get(p.id));
      }
      if (!here.has(p.id) && p.connected) {
        p.connected = false; changed = true;
        room.fixHost();
        if (room.state === 'playing') room.scheduleAuto();
        clearTimeout(host.dropTimers.get(p.id));
        host.dropTimers.set(p.id, setTimeout(() => {
          if (!host || host.room !== room) return;
          const s = room.seatOf(p.id);
          if (s < 0 || room.seats[s].connected) return;
          room.leave(p.id);
          hostHooks.emitState(room);
        }, AWAY_MS[room.gameType] || 45000));
      }
    });
    host.watchers.forEach((w, id) => {
      if (here.has(id)) { w.goneAt = 0; return; }
      if (!w.goneAt) w.goneAt = Date.now();
      if (Date.now() - w.goneAt > 30000) { host.watchers.delete(id); changed = true; }
    });
    clearTimeout(host.watchTimer);
    if (host.watchers.size) host.watchTimer = setTimeout(() => { if (host && host.room === room) hostPresence(); }, 15000);
    if (changed) hostHooks.emitState(room);
  }

  async function openRoomChannel(code) {
    closeRoom(false);
    roomCode = code;
    roomCh = transport.channel('room:' + code);
    const ch = roomCh; // kênh cũ đóng trễ một chút: đã rời phòng thì bỏ qua mọi tin còn sót, kẻo bị kéo vào lại
    roomCh.onMessage((m) => { if (ch === roomCh) onRoomMessage(m); });
    roomCh.onPresence(() => { if (ch !== roomCh) return; if (host) hostPresence(); else clientPresence(); });
    roomCh.track({ name: profile.name });
    try { await Promise.race([roomCh.ready, new Promise((_, rej) => setTimeout(() => rej(new Error('quá 9 giây không phản hồi')), 9000))]); }
    catch (e) { closeRoom(false); throw e; }
  }

  function becomeHost(room, members = []) {
    host = { room, members: new Map(members), dropTimers: new Map(), watchers: new Map() };
    host.members.set(playerId, { coins });
    room.hooks = hostHooks;
    store.set('lastRoom', room.code);
  }

  async function createRoom({ name, theme, isPublic = true, bots = 0, game = 'tienlen' } = {}) {
    const RoomClass = GAME_CLASSES[game] || Room;
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const code = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join('');
    toast('Đang tạo phòng… ⏳');
    store.set('host', null); // bỏ bản lưu phòng cũ
    try { await openRoomChannel(code); } catch (e) { return toast(`Không kết nối được máy chủ 🥲 (${(e && e.message) || e}). Thử lại nha`); }
    const room = new RoomClass({
      code, name: clean(name, 24) || `Phòng của ${profile.name}`,
      theme: THEMES.includes(theme) ? theme : THEMES.includes(profile.cos && profile.cos.room) ? profile.cos.room : randTheme(), isPublic: !!isPublic, hooks: hostHooks,
    });
    becomeHost(room);
    room.join({ id: playerId, name: profile.name, avatar: profile.avatar, acc: profile.acc, cos: profile.cos || {} });
    for (let i = 0; i < Math.min(3, bots | 0); i++) room.addBot();
    hostHooks.emitState(room);
  }

  async function restoreHost(snap) {
    try { await openRoomChannel(snap.code); } catch { return toast('Không kết nối được máy chủ 🥲'); }
    try {
      const room = (GAME_CLASSES[snap.room.game] || Room).restore(snap.room, hostHooks);
      becomeHost(room, snap.members);
      room.join({ id: playerId, name: profile.name, avatar: profile.avatar, acc: profile.acc, cos: profile.cos || {} });
      hostHooks.emitState(room);
      setTimeout(hostPresence, 6000); // cho mọi người kịp vào lại
      toast('Đã khôi phục phòng của bạn 🏠');
    } catch (e) {
      // Bản lưu phòng cũ hỏng: bỏ đi để không kẹt mãi
      console.error(e);
      store.set('host', null); store.set('lastRoom', null);
      closeRoom(false);
      toast('Phòng cũ không khôi phục được, đã dọn. Tạo phòng mới nha 🧹');
    }
  }

  async function joinRoom(code, watch = false) {
    code = clean(code, 6).toUpperCase();
    if (!code) return toast('Nhập mã phòng nha');
    const snap = store.get('host', null);
    if (snap && snap.code === code && Date.now() - snap.at < 3 * 3600e3) return restoreHost(snap);
    toast('Đang vào phòng… ⏳');
    try { await openRoomChannel(code); } catch (e) { return toast(`Không kết nối được máy chủ 🥲 (${(e && e.message) || e})`); }
    lastHostSeen = Date.now();
    const ask = () => roomCh && roomCh.send({ t: 'act', from: playerId, type: 'join', p: { ...profile, coins, ...wal(), watch } });
    ask();
    // Hỏi lại vài lần phòng khi kênh chưa sẵn sàng
    let tries = 0;
    clearInterval(joinTimer);
    joinTimer = setInterval(() => {
      if (++tries > 8) {
        clearInterval(joinTimer);
        closeRoom(false);
        store.set('lastRoom', null);
        toast('Không tìm thấy phòng này (hoặc chủ phòng đã thoát) 🔍');
        fire('left');
        return;
      }
      ask();
    }, 1500);
  }

  function onRoomMessage(m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'rtc') { if (m.to === playerId) fastLink().signal(m); return; }
    if (host) {
      if (m.t === 'fi' && typeof m.from === 'string') { fastLink().relayUp(m.from, m.d); return; }
      if (m.t === 'act' && typeof m.from === 'string') hostAction(m.from, m.type, m.p);
      return;
    }
    if (m.to && m.to !== playerId) return;
    lastHostSeen = Date.now();
    if (m.t === 'fs') { if (snapFn && fast.mode() !== 'direct') snapFn(m.d, false); return; }
    if (m.t === 'fi') return;
    switch (m.t) {
      case 'state': {
        const v = m.views && m.views[playerId];
        if (!v) return;
        clearInterval(joinTimer);
        store.set('lastRoom', roomCode);
        fire('state', v);
        break;
      }
      case 'event':
        fire('event', m.ev);
        if ((m.ev.kind === 'end' || m.ev.kind === 'coins') && !m.ev.debt && lastView) applyMyCoins(null, { ...m.ev, mySeat: lastView.mySeat });
        break;
      case 'toast': toast(m.msg); break;
      case 'full': clearInterval(joinTimer); toast('Phòng đã đầy mất rồi 🥲'); leave(); break;
      case 'kicked': toast('Bạn đã được mời ra khỏi phòng'); leave(); break;
      case 'closed': toast('Chủ phòng đã đóng phòng 🏠'); leave(); break;
    }
  }

  let lastView = null;
  on('state', (v) => { lastView = v; });

  function clientPresence() {
    if (!lastView) return;
    const here = new Set(roomCh.members().map((m) => m.key));
    const hostThere = here.has(lastView.hostId) || here.size === 0;
    clearTimeout(hostGoneTimer);
    if (!hostThere) {
      toast('Chủ phòng mất kết nối… chờ chút nha ⏳');
      hostGoneTimer = setTimeout(() => {
        if (!roomCh) return;
        const still = new Set(roomCh.members().map((m) => m.key));
        if (!still.has(lastView.hostId)) { toast('Chủ phòng đã rời, phòng đóng lại 🥲'); leave(); }
      }, AWAY_MS[lastView.game] || 60000);
    }
  }

  function closeRoom(notify = true) {
    clearInterval(joinTimer);
    clearTimeout(hostGoneTimer);
    if (roomCh) {
      if (notify && host) roomCh.send({ t: 'closed' });
      if (notify && !host) roomCh.send({ t: 'act', from: playerId, type: 'leave' });
      const ch = roomCh;
      setTimeout(() => ch.close(), 300);
    }
    if (link) { link.close(); link = null; }
    if (host) { host.room.destroy(); host.dropTimers.forEach(clearTimeout); clearTimeout(host.watchTimer); }
    roomCh = null; roomCode = null; host = null; lastView = null;
    updateLobbyPresence();
  }

  function leave() {
    if (host) store.set('host', null);
    store.set('lastRoom', null);
    closeRoom(true);
    fire('left');
  }

  // Ví đổi khi đang ở trong phòng (mua đồ, nhận thưởng): báo cho chủ phòng để cả bàn thấy đúng số xu
  function syncRoomCoins() {
    if (!roomCh) return;
    if (host) { const m = host.members.get(playerId); if (m) m.coins = coins + owed(host.room, playerId, wal()); hostHooks.emitState(host.room); }
    else roomCh.send({ t: 'act', from: playerId, type: 'syncCoins', p: { coins, ...wal() } });
  }

  function on(ev, fn) { (handlers[ev] ||= []).push(fn); }

  function emit(type, p = {}) {
    switch (type) {
      case 'hello':
        profile = { name: clean(p.name, 16) || 'Bạn Nhỏ', avatar: AVATARS.includes(p.avatar) ? p.avatar : AVATARS[0], acc: ACCS.includes(p.acc) ? p.acc : '', cos: cleanCos(p.cos) };
        start().then(() => {
          const gift = claimEventGift(store);   // 🎄 quà Noel: cộng thẳng vào ví, mỗi máy 1 lần
          if (gift) { coins += gift.amount; store.set('coins', coins); }
          fire('welcome', { coins });
          if (gift) fire('eventGift', { ...gift, coins });
          // Tự vào lại phòng cũ khi tải lại trang
          const urlRoom = new URLSearchParams(location.search).get('room');
          const snap = store.get('host', null);
          const last = store.get('lastRoom', null);
          if (!urlRoom && snap && Date.now() - snap.at < 3 * 3600e3) restoreHost(snap);
          else if (!urlRoom && last) joinRoom(last);
        });
        return;
      case 'listRooms': fire('rooms', roomList()); return;
      case 'lixi': {
        if (coins >= 500) { fire('toast', 'Còn nhiều xu mà, để dành lì xì cho người khác nha 😆'); return; }
        // Vòng quay may mắn: 1000 hiếm hơn
        const pool = [100, 100, 200, 200, 300, 300, 400, 400, 500, 500, 1000];
        const amount = pool[Math.floor(Math.random() * pool.length)];
        coins += amount; store.set('coins', coins);
        fire('lixi', { amount, coins });
        return;
      }
      case 'coins': fire('welcome', { coins }); return;
      case 'spend': { // 🛍️ mua đồ ở cửa hàng (xu lưu trên máy)
        const amt = Math.floor(Number(p.amount));
        if (!(amt > 0) || coins < amt) { fire('toast', 'Không đủ xu rồi 🥲'); p.cb && p.cb(false); return; }
        coins -= amt; store.set('coins', coins);
        fire('welcome', { coins });
        p.cb && p.cb(true);
        syncRoomCoins();
        return;
      }
      case 'refund': { const amt = Math.floor(Number(p.amount)); if (amt > 0) { coins += amt; store.set('coins', coins); fire('welcome', { coins }); syncRoomCoins(); } return; }
      case 'wallet': { const n = Math.round(Number(p.n)), d = n - (purse.k === p.k ? purse.n : 0); if (!Number.isFinite(n) || (!d && purse.k === p.k)) return coins; coins = Math.max(0, coins + d); purse = { k: p.k, n }; store.set('coins', coins); store.set('purse', purse); return coins; }
      case 'syncWallet': syncRoomCoins(); return;
      case 'myCoins': return coins;
      case 'createRoom': createRoom(p); return;
      case 'joinRoom': joinRoom(p.code, !!p.watch); return;
      case 'leaveRoom': leave(); return;
      case 'profile':
        profile = { name: clean(p.name, 16) || profile.name, avatar: AVATARS.includes(p.avatar) ? p.avatar : profile.avatar, acc: ACCS.includes(p.acc) ? p.acc : profile.acc, cos: cleanCos(p.cos) };
        break;
    }
    if (!roomCh) return;
    if (host) hostAction(playerId, type, p);
    else roomCh.send({ t: 'act', from: playerId, type, p });
  }

  let started = null;
  function start() {
    if (started) return started;
    started = (async () => {
      try {
        transport = useLocal ? localTransport(playerId) : await supabaseTransport(playerId);
      } catch (e) {
        console.error(e);
        toast('Không tải được kết nối online, đang dùng chế độ chơi trên máy này');
        transport = localTransport(playerId);
      }
      lobby = transport.channel('lobby');
      lobby.onPresence(() => fire('rooms', roomList()));
      lobby.ready.then(() => fire('rooms', roomList())).catch(() => toast('Không kết nối được sảnh 🥲'));
      fire('connect');
    })();
    return started;
  }

  // Chủ phòng đóng tab: báo mọi người (vẫn giữ bản lưu để mở lại tiếp tục)
  window.addEventListener('pagehide', () => { if (host && roomCh) roomCh.send({ t: 'event', ev: { kind: 'chat', seat: host.room.seatOf(playerId), name: '📢', text: 'Chủ phòng vừa rời trang, chờ xíu nha…' } }); });

  // Quay lại trang (chụp ảnh xong, mở khoá máy…): báo lại chủ phòng để giữ ghế và lấy tình hình mới nhất
  let backTimers = [];
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    backTimers.forEach(clearTimeout);
    backTimers = [400, 3000, 8000].map((ms) => setTimeout(() => {
      if (host) { hostHooks.emitState(host.room); return; }
      if (roomCh && lastView) roomCh.send({ t: 'act', from: playerId, type: 'join', p: { ...profile, coins, ...wal(), watch: !!lastView.spectator } });
    }, ms));
  });

  if (useLocal) window.__tlcHost = () => host; // chỉ dùng khi thử nghiệm (?local=1)
  return { on, emit, fast, get mode() { return useLocal ? 'local' : 'online'; } };
}
