// 🛒 Trang bị của Đấu Trường Pum. Mỗi món có 3 bậc, bậc 3 mở thêm công dụng riêng. Máy chủ phòng và máy khách dùng chung bảng này.
// atk công, as tốc đánh, ls hút máu, pen xuyên giáp, sk sát thương chiêu, cdr giảm hồi chiêu, hp máu, ar giáp, sp tốc chạy (số lẻ = phần trăm)
import { gemStats } from './moba-bonus.js';
export const SLOTS = 5, SELL = 0.7, GOLD0 = 350;
const it = (id, name, g, cost, lv, pass, p) => ({ id, name, g, cost, lv, pass, p });
export const ITEMS = [
  it('kiem', 'Kiếm Kẹo Gậy', 'Đánh thường', [350, 450, 650], [{ atk: 12 }, { atk: 26 }, { atk: 44 }], 'Đòn đánh thường thứ 4 mạnh thêm 60%', 'four'),
  it('gang', 'Găng Ong Mật', 'Đánh thường', [300, 450, 600], [{ as: 0.12 }, { as: 0.25 }, { as: 0.42 }], 'Đòn đánh thường làm chậm 20% trong 1 giây', 'chill'),
  it('nanh', 'Răng Sữa Cà Rồng', 'Đánh thường', [350, 450, 600], [{ atk: 6, ls: 0.06 }, { atk: 12, ls: 0.1 }, { atk: 20, ls: 0.15 }], 'Dưới 35% máu thì hút máu gấp đôi', 'thirst'),
  it('ot', 'Ngòi Ớt Cay', 'Đánh thường', [350, 450, 600], [{ atk: 8, pen: 0.1 }, { atk: 14, pen: 0.2 }, { atk: 22, pen: 0.32 }], 'Đánh trụ và nhà chính mạnh thêm 25%', 'siege'),
  it('gay', 'Gậy Sao Băng', 'Chiêu', [350, 450, 650], [{ sk: 0.12 }, { sk: 0.26 }, { sk: 0.45 }], 'Chiêu trúng tướng địch thì hồi 4% máu', 'drain'),
  it('sach', 'Sách Cổ Tích', 'Chiêu', [300, 450, 600], [{ cdr: 0.08, sk: 0.05 }, { cdr: 0.16, sk: 0.1 }, { cdr: 0.25, sk: 0.17 }], 'Hạ tướng địch thì hồi lại mọi chiêu', 'again'),
  it('giap', 'Giáp Bánh Quy', 'Đỡ đòn', [350, 450, 600], [{ ar: 14, hp: 60 }, { ar: 30, hp: 120 }, { ar: 50, hp: 200 }], 'Phản lại 15% sát thương đánh thường của tướng', 'thorn'),
  it('tim', 'Tim Kẹo Dẻo', 'Đỡ đòn', [350, 450, 650], [{ hp: 140 }, { hp: 300 }, { hp: 520 }], 'Không bị đánh 4 giây thì hồi 2% máu mỗi giây', 'regen'),
  it('rua', 'Khiên Mai Rùa', 'Đỡ đòn', [350, 450, 600], [{ ar: 6, hp: 80 }, { ar: 12, hp: 160 }, { ar: 20, hp: 260 }], 'Dưới 30% máu thì tự bật khiên, 45 giây 1 lần', 'shell'),
  it('giay', 'Giày Thỏ', 'Di chuyển', [250, 300, 400], [{ sp: 0.07 }, { sp: 0.12 }, { sp: 0.17 }], 'Bị làm chậm thì chỉ chậm một nửa', 'hop'),
];
const LAB = { atk: ['Công', 0], as: ['Tốc đánh', 1], ls: ['Hút máu', 1], pen: ['Xuyên giáp', 1], sk: ['Sát thương chiêu', 1], cdr: ['Giảm hồi chiêu', 1], hp: ['Máu', 0], ar: ['Giáp', 0], sp: ['Tốc chạy', 1] };
export const statLines = (s) => Object.entries(s).map(([k, v]) => `${LAB[k][0]} +${LAB[k][1] ? Math.round(v * 100) + '%' : v}`);
/** items: [[số thứ tự trong ITEMS, bậc 1-3], ...], ru: bảng ngọc -> tổng chỉ số */
export function sumItems(items, ru) {
  const S = { atk: 0, as: 0, ls: 0, pen: 0, sk: 0, cdr: 0, hp: 0, ar: 0, sp: 0, ...gemStats(ru) };
  for (const [i, lv] of items) { const I = ITEMS[i]; for (const [k, v] of Object.entries(I.lv[lv - 1])) S[k] += v; if (lv === 3) S.p[I.p] = 1; }
  return S;
}
export const lvOf = (items, i) => (items.find((x) => x[0] === i) || [0, 0])[1];
/** Vì sao chưa mua được (null = mua được) */
export function whyNoBuy(items, i, gold) {
  const I = ITEMS[i], lv = lvOf(items, i); if (!I) return 'Không có món này';
  if (lv >= 3) return `${I.name} đã lên bậc cao nhất rồi`;
  if (!lv && items.length >= SLOTS) return `Đã đủ ${SLOTS} món, bán bớt 1 món rồi mua nha`;
  return gold < I.cost[lv] ? `Còn thiếu ${Math.ceil(I.cost[lv] - gold)} vàng` : null;
}
export const sellOf = (items, i) => { const lv = lvOf(items, i); return Math.round(ITEMS[i].cost.slice(0, lv).reduce((a, b) => a + b, 0) * SELL); };
// Thứ tự gợi ý cho từng tướng: mỗi lần nhắc tên là lên thêm 1 bậc
const PATH = { heo: 'tim giay giap tim giap kiem giay giap tim gay kiem gay kiem giay gay', tho: 'sach giay gay tim sach gay giay sach tim gay giay tim giap giap giap',
  gau: 'tim giay giap tim sach giap giay tim giap sach rua giay rua sach rua', cao: 'gay giay sach gay sach gay giay tim sach tim ot giay ot tim ot', soc: 'kiem giay ot kiem nanh ot kiem giay nanh ot tim nanh tim giay tim', meo: 'kiem giay gang kiem nanh gang kiem nanh gang giay ot nanh ot giay ot' };
export function suggest(hero, items) {
  const n = {}; for (const id of PATH[hero].split(' ')) { n[id] = (n[id] || 0) + 1; const i = ITEMS.findIndex((x) => x.id === id), lv = lvOf(items, i); if (lv >= n[id] || (!lv && items.length >= SLOTS)) continue; return i; }
  const up = items.find((x) => x[1] < 3); return up ? up[0] : -1;
}
