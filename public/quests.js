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
  action: ['hippo', 'snake', 'fold', 'duathu', 'casau'],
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
  { id: 'action1', name: 'Chơi 1 ván hành động (Phao Heo, Rắn, Đua Thú)', need: 1, reward: 300, kind: 'group:action', icon: '⚡' },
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
  return n;
}
