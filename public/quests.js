// 📅 Điểm danh mỗi ngày + 🎯 nhiệm vụ trong ngày. Lưu trên máy (localStorage), thưởng xu cộng thẳng vào ví.
export const STREAK = [200, 300, 400, 500, 700, 1000, 2000];     // phần thưởng ngày 1…7 của chuỗi điểm danh
export const BONUS = 500;                                         // làm xong cả 3 nhiệm vụ

const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayNum = (k) => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };

const G = {
  cards: ['tienlen', 'xidach', 'baicao', 'poker'],
  board: ['chess', 'chess4', 'xiangqi', 'caro', 'oanquan', 'bida'],
  quiz: ['duoihinh', 'noitu', 'trieuphu', 'spin', 'keoco'],
  family: ['cangua', 'typhu', 'loto', 'domino'],
  luck: ['baucua', 'taixiu'],
  action: ['banca', 'moba', 'fps', 'hippo', 'snake', 'fold', 'duathu', 'casau'],
};
// kind: 'any' (mọi ván) | 'win' | 'group:<tên nhóm>' | 'distinct'
export const POOL = [
  { id: 'play3', name: 'Chơi 3 ván bất kỳ', need: 3, reward: 300, kind: 'any', icon: '🎮' },
  { id: 'play5', name: 'Chơi 5 ván bất kỳ', need: 5, reward: 500, kind: 'any', icon: '🎮' },
  { id: 'win1', name: 'Thắng 1 ván', need: 1, reward: 400, kind: 'win', icon: '🏆' },
  { id: 'win2', name: 'Thắng 2 ván', need: 2, reward: 700, kind: 'win', icon: '🏆' },
  { id: 'distinct3', name: 'Chơi 3 game khác nhau', need: 3, reward: 600, kind: 'distinct', icon: '🌈' },
  { id: 'cards2', name: 'Chơi 2 ván bài (Tiến Lên, Xì Dách, Bài Cào, Poker)', need: 2, reward: 400, kind: 'group:cards', icon: '🃏' },
  { id: 'board2', name: 'Chơi 2 ván cờ (Vua, Tướng, Caro, Ô Ăn Quan)', need: 2, reward: 400, kind: 'group:board', icon: '♟️' },
  { id: 'quiz1', name: 'Chơi 1 ván đố vui (Đuổi Hình, Nối Từ, Triệu Phú, Vòng Quay)', need: 1, reward: 300, kind: 'group:quiz', icon: '🧠' },
  { id: 'family1', name: 'Chơi 1 ván bàn gia đình (Cá Ngựa, Tỷ Phú, Lô Tô, Domino)', need: 1, reward: 300, kind: 'group:family', icon: '🏠' },
  { id: 'luck3', name: 'Chơi 3 ván may rủi (Bầu Cua, Tài Xỉu)', need: 3, reward: 300, kind: 'group:luck', icon: '🎲' },
  { id: 'action1', name: 'Chơi 1 ván hành động (Phao Heo, Rắn, Gấp Hình, Đua Thú)', need: 1, reward: 300, kind: 'group:action', icon: '⚡' },
];
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ---------- Điểm danh ----------
export function dailyState(store) {
  const d = store.get('daily', { last: '', streak: 0 });
  const t = dayKey();
  const gap = d.last ? dayNum(t) - dayNum(d.last) : 99;
  const can = d.last !== t;
  const streak = gap > 1 ? 0 : d.streak;               // bỏ lỡ 1 ngày là về ngày 1
  return { can, streak, last: d.last, next: streak % 7, today: (Math.max(d.streak, 1) - 1) % 7, total: can ? streak : d.streak };
}
/** Nhận quà điểm danh hôm nay. Trả về { amount, day } hoặc null nếu đã nhận. */
export function claimCheckin(store) {
  const st = dailyState(store);
  if (!st.can) return null;
  const day = st.next;
  store.set('daily', { last: dayKey(), streak: st.streak + 1 });
  return { amount: STREAK[day], day };
}

// ---------- Nhiệm vụ ----------
function fresh() {
  const t = dayKey();
  let h = hash(t);
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; return h / 4294967296; };
  const pick = (arr) => arr.splice(Math.floor(rnd() * arr.length), 1)[0];
  const basics = POOL.filter((q) => ['any', 'win', 'distinct'].includes(q.kind));
  const groups = POOL.filter((q) => q.kind.startsWith('group:'));
  const list = [pick(basics), pick(groups), pick(groups)].map((q) => ({ id: q.id, have: 0, claimed: false, seen: [] }));
  return { date: t, list, bonus: false };
}
export function questState(store) {
  let q = store.get('quests', null);
  if (!q || q.date !== dayKey()) { q = fresh(); store.set('quests', q); }
  return q;
}
export const questDef = (id) => POOL.find((x) => x.id === id);
/** Ghi nhận 1 ván vừa xong: { game, won } */
export function recordGame(store, { game, won }) {
  const q = questState(store);
  let changed = false;
  q.list.forEach((it) => {
    const def = questDef(it.id);
    if (!def || it.have >= def.need) return;
    if (def.kind === 'any') it.have++;
    else if (def.kind === 'win') { if (won) it.have++; else return; }
    else if (def.kind === 'distinct') { if (it.seen.includes(game)) return; it.seen.push(game); it.have = it.seen.length; }
    else if (def.kind.startsWith('group:')) { if (!(G[def.kind.slice(6)] || []).includes(game)) return; it.have++; }
    changed = true;
  });
  if (changed) store.set('quests', q);
  return changed;
}
// ---------- 🎄 Quà sự kiện: ai mở game trong khung giờ (giờ Việt Nam) là nhận, mỗi máy 1 lần ----------
export const EVENT_GIFT = { id: 'noel26', amount: 1000000, from: Date.UTC(2026, 11, 23, 17), to: Date.UTC(2026, 11, 25, 17) };   // 00:00 24/12 → hết 25/12 (GMT+7)
export function claimEventGift(store, now = Date.now()) {
  if (now < EVENT_GIFT.from || now >= EVENT_GIFT.to || store.get('gift:' + EVENT_GIFT.id, false)) return null;
  store.set('gift:' + EVENT_GIFT.id, true);
  return { id: EVENT_GIFT.id, amount: EVENT_GIFT.amount };
}

// ---------- 🎟️ Mã nạp xu: gõ vào ô Mã phòng. Ở đây chỉ có dấu băm nên đọc mã nguồn không ra mã; mỗi máy dùng 1 lần ----------
const TOPUPS = [{ h: '0b1a2b10887a064ac2fae0bd28e48cc2918efdedfc1fa94ff117f9d8b0dee8b9', amount: 20000000, until: Date.UTC(2027, 0, 3, 17) },
  { h: '5dbb70465babd47053875603bae5d43ad97473ad4776d0a3c47df452f111f212', amount: 20000000, until: Date.UTC(2027, 0, 10, 17) }];
export async function redeem(store, code, now = Date.now()) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code.toUpperCase().replace(/\s/g, ''))), h = [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''), t = TOPUPS.find((x) => x.h === h);
  if (!t) return 'Mã này không đúng. Mã phòng có 4 ký tự, bạn xem lại nha';
  if (now >= t.until) return 'Mã nạp này hết hạn rồi'; const k = 'topup:' + h.slice(0, 12);
  if (store.get(k, false)) return 'Máy này đã dùng mã nạp này rồi'; store.set(k, true); return t.amount;
}

// ---------- 🏆 Cấp độ & thành tích (lưu trên máy) ----------
export const statsOf = (store) => ({ xp: 0, games: 0, wins: 0, streak: 0, best: 0, by: {}, got: [], ...store.get('stats', {}) });
/** Cấp n cần 40·n·(n−1) điểm: cấp 2 = 80, cấp 5 = 800, cấp 10 = 3600 */
export function levelOf(xp) {
  let lv = 1; while (40 * (lv + 1) * lv <= xp) lv++;
  const a = 40 * lv * (lv - 1), b = 40 * (lv + 1) * lv;
  return { lv, have: xp - a, need: b - a };
}
export function recordStats(store, { game, won }) {
  const st = statsOf(store), before = levelOf(st.xp).lv, b = st.by[game] || [0, 0];
  st.games++; b[0]++;
  if (won) { st.wins++; b[1]++; st.streak++; st.best = Math.max(st.best, st.streak); } else st.streak = 0;
  st.by[game] = b; st.xp += won ? 50 : 20;
  store.set('stats', st);
  const lv = levelOf(st.xp).lv;
  return { up: lv > before ? lv : 0 };
}
const nGame = (...k) => (s) => k.reduce((a, g) => a + ((s.by[g] || [0])[0]), 0);
const nWin = (...k) => (s) => k.reduce((a, g) => a + ((s.by[g] || [0, 0])[1]), 0);
export const ACHV = [
  { id: 'g1', icon: '🌱', name: 'Ván đầu tiên', need: 1, reward: 500, val: (s) => s.games },
  { id: 'g25', icon: '🎮', name: 'Chơi 25 ván', need: 25, reward: 3000, val: (s) => s.games },
  { id: 'g100', icon: '🔥', name: 'Chơi 100 ván', need: 100, reward: 15000, val: (s) => s.games },
  { id: 'w10', icon: '🥇', name: 'Thắng 10 ván', need: 10, reward: 3000, val: (s) => s.wins },
  { id: 'w50', icon: '🏆', name: 'Thắng 50 ván', need: 50, reward: 15000, val: (s) => s.wins },
  { id: 'st3', icon: '⚡', name: 'Thắng 3 ván liền', need: 3, reward: 2000, val: (s) => s.best },
  { id: 'st7', icon: '🌪️', name: 'Thắng 7 ván liền', need: 7, reward: 10000, val: (s) => s.best },
  { id: 'tl10', icon: '🃏', name: 'Thắng 10 ván Tiến Lên', need: 10, reward: 5000, val: nWin('tienlen') },
  { id: 'ch5', icon: '♟️', name: 'Thắng 5 ván Cờ Vua', need: 5, reward: 6000, val: nWin('chess', 'chess4') },
  { id: 'xq5', icon: '🀄', name: 'Thắng 5 ván Cờ Tướng', need: 5, reward: 6000, val: nWin('xiangqi') },
  { id: 'fd10', icon: '📐', name: 'Chơi 10 ván Gấp Hình Đua', need: 10, reward: 4000, val: nGame('fold') },
  { id: 'all10', icon: '🌈', name: 'Thử 10 trò khác nhau', need: 10, reward: 5000, val: (s) => Object.keys(s.by).length },
  { id: 'all20', icon: '🗺️', name: 'Thử 20 trò khác nhau', need: 20, reward: 20000, val: (s) => Object.keys(s.by).length },
  { id: 'lv10', icon: '⭐', name: 'Lên cấp 10', need: 10, reward: 20000, val: (s) => levelOf(s.xp).lv },
];
export function achvState(store) { const s = statsOf(store); return ACHV.map((a) => ({ ...a, have: Math.min(a.need, a.val(s)), got: s.got.includes(a.id) })); }
export function claimAchv(store, id) {
  const a = achvState(store).find((x) => x.id === id);
  if (!a || a.got || a.have < a.need) return 0;
  const s = statsOf(store); s.got.push(id); store.set('stats', s);
  return a.reward;
}

export function claimQuest(store, id) {
  const q = questState(store);
  const it = q.list.find((x) => x.id === id), def = questDef(id);
  if (!it || !def || it.claimed || it.have < def.need) return 0;
  it.claimed = true; store.set('quests', q);
  return def.reward;
}
export function claimBonus(store) {
  const q = questState(store);
  if (q.bonus || !q.list.every((it) => it.claimed)) return 0;
  q.bonus = true; store.set('quests', q);
  return BONUS;
}
/** Có gì đang chờ nhận không (để hiện chấm đỏ ở nút Cửa hàng) */
export function pendingCount(store) {
  let n = dailyState(store).can ? 1 : 0;
  const q = questState(store);
  q.list.forEach((it) => { const d = questDef(it.id); if (d && !it.claimed && it.have >= d.need) n++; });
  if (!q.bonus && q.list.every((it) => it.claimed)) n++;
  n += achvState(store).filter((a) => !a.got && a.have >= a.need).length;
  return n;
}
