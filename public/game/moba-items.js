// 🛒 Trang bị của Đấu Trường Pum. Mỗi món có 3 bậc và một công dụng nhìn thấy được trên sân, bậc càng cao càng mạnh. Máy chủ phòng và máy khách dùng chung bảng này.
// atk công, as tốc đánh, ls hút máu, pen xuyên giáp, sk sát thương chiêu, cdr giảm hồi chiêu, hp máu, ar giáp, sp tốc chạy (số lẻ = phần trăm)
import { gemStats } from './moba-bonus.js';
export const SLOTS = 5, SELL = 0.7, GOLD0 = 350;
const it = (id, name, g, cost, lv, look, fx, pass, p) => ({ id, name, g, cost, lv, look, fx, pass, p });
/** Con số của công dụng theo bậc [bậc 1, bậc 2, bậc 3]. Trận đấu và phần chữ mô tả cùng đọc bảng này */
export const FX = { four: [0.25, 0.4, 0.6], zap: [16, 30, 48], chill: [0.1, 0.15, 0.2], thirst: [1.3, 1.6, 2], siege: [0.1, 0.17, 0.25], star: [18, 32, 50], again: [0.4, 0.7, 1], thorn: [0.08, 0.12, 0.16], burn: [8, 13, 19], regen: [0.01, 0.015, 0.02], shell: [0.1, 0.15, 0.2], hop: [0.2, 0.35, 0.5], crack: [0.05, 0.07, 0.09], frost: [0.15, 0.22, 0.3], pepper: [0.25, 0.35, 0.5] };
export const AURA_R = 2.7;
const pc = (v) => Math.round(v * 100) + '%', num = (v) => String(v).replace('.', ',');
// look: nhìn thấy gì trên sân, fx(v): công dụng ở bậc đó, pass: phần thêm của riêng bậc 3
export const ITEMS = [
  it('kiem', 'Kiếm Kẹo Gậy', 'Đánh thường', [350, 450, 650], [{ atk: 12 }, { atk: 26 }, { atk: 44 }], 'Kiếm sáng hồng khi sắp ra nhát chém lớn', (v) => `Đòn thứ 4 chém mạnh thêm ${pc(v)}`, '', 'four'),
  it('dien', 'Dao Sấm', 'Đánh thường', [300, 450, 600], [{ as: 0.1 }, { as: 0.2 }, { as: 0.32 }], 'Tay nổ tia điện, đòn đánh giật sét lan sang địch đứng gần', (v) => `Đòn thứ 4 giật sét ${v} sát thương, lan 3 mục tiêu`, 'Sét lan thêm 1 mục tiêu nữa', 'zap'),
  it('gang', 'Găng Mật Ong', 'Đánh thường', [300, 450, 600], [{ as: 0.1, atk: 3 }, { as: 0.21, atk: 7 }, { as: 0.35, atk: 12 }], 'Trúng đòn là dính mật, chân địch kéo theo vệt mật vàng', (v) => `Đòn đánh làm chậm ${pc(v)} trong 1 giây`, '', 'chill'),
  it('nanh', 'Răng Sữa Cà Rồng', 'Đánh thường', [350, 450, 600], [{ atk: 6, ls: 0.06 }, { atk: 12, ls: 0.1 }, { atk: 20, ls: 0.15 }], 'Giọt máu đỏ bay từ địch về người bạn', (v) => `Dưới 35% máu thì hút máu gấp ${num(v)} lần`, '', 'thirst'),
  it('ot', 'Ngòi Ớt Cay', 'Đánh thường', [350, 450, 600], [{ atk: 8, pen: 0.1 }, { atk: 14, pen: 0.2 }, { atk: 22, pen: 0.32 }], 'Đòn đánh nổ vụn ớt đỏ, đánh trụ nổ to hơn', (v) => `Đánh trụ và nhà chính mạnh thêm ${pc(v)}`, '', 'siege'),
  it('gay', 'Gậy Sao Băng', 'Chiêu', [350, 450, 650], [{ sk: 0.13, pen: 0.05 }, { sk: 0.27, pen: 0.1 }, { sk: 0.46, pen: 0.18 }], 'Chiêu trúng tướng là nổ ngôi sao tím', (v) => `Chiêu trúng tướng nổ thêm ${v} sát thương quanh đó, 3 giây 1 lần`, '', 'star'),
  it('sach', 'Sách Cổ Tích', 'Chiêu', [300, 450, 600], [{ cdr: 0.08, sk: 0.05 }, { cdr: 0.15, sk: 0.1 }, { cdr: 0.22, sk: 0.17 }], 'Trang sách bay quanh người, ra chiêu là lật trang', (v) => `Mỗi lần ra chiêu, các chiêu khác hồi nhanh ${num(v)} giây`, 'Hạ tướng địch thì hồi lại mọi chiêu', 'again'),
  it('giap', 'Giáp Bánh Quy', 'Đỡ đòn', [350, 450, 600], [{ ar: 14, hp: 60 }, { ar: 30, hp: 120 }, { ar: 50, hp: 200 }], 'Ai đánh vào là vụn bánh bắn ngược lại', (v) => `Phản lại ${pc(v)} sát thương đánh thường của tướng`, '', 'thorn'),
  it('lua', 'Giáp Lửa', 'Đỡ đòn', [350, 450, 650], [{ ar: 6, hp: 90 }, { ar: 13, hp: 180 }, { ar: 22, hp: 300 }], 'Cả người rực lửa, địch đứng gần bị bén lửa', (v) => `Đốt mọi địch đứng gần, ${v} sát thương mỗi giây`, 'Lửa mạnh thêm theo 0,6% máu tối đa', 'burn'),
  it('tim', 'Tim Kẹo Dẻo', 'Đỡ đòn', [350, 450, 650], [{ hp: 130 }, { hp: 270 }, { hp: 450 }], 'Trái tim bay lên quanh người khi đang tự hồi máu', (v) => `Không bị đánh 4 giây thì hồi ${num(v * 100)}% máu mỗi giây`, '', 'regen'),
  it('rua', 'Khiên Mai Rùa', 'Đỡ đòn', [350, 450, 600], [{ ar: 6, hp: 80 }, { ar: 12, hp: 160 }, { ar: 20, hp: 260 }], 'Mai rùa xoay quanh người, máu thấp thì úp lại che chắn', (v) => `Dưới 30% máu tự bật khiên bằng ${pc(v)} máu tối đa, 45 giây 1 lần`, '', 'shell'),
  it('giay', 'Giày Thỏ', 'Di chuyển', [250, 300, 400], [{ sp: 0.07 }, { sp: 0.12 }, { sp: 0.17 }], 'Chạy để lại vệt gió và dấu chân thỏ', (v) => `Bị làm chậm thì nhẹ đi ${pc(v)}`, '', 'hop'),
  it('bua', 'Búa Hạt Dẻ', 'Đánh thường', [350, 450, 650], [{ atk: 9 }, { atk: 18 }, { atk: 30 }], 'Áo giáp của địch nứt dần, nứt đủ 4 lần thì vỡ tung', (v) => `Đánh hoặc ra chiêu trúng tướng thì địch mất ${pc(v)} giáp, cộng dồn 4 lần`, 'Giáp vỡ thì địch mất ngay 6% máu tối đa, 6 giây 1 lần', 'crack'),
  it('kem', 'Kem Băng Giá', 'Chiêu', [350, 450, 600], [{ sk: 0.08, hp: 50 }, { sk: 0.17, hp: 100 }, { sk: 0.29, hp: 180 }], 'Chiêu trúng tướng là băng nở ra, chân địch đóng tuyết', (v) => `Chiêu trúng tướng làm chậm ${pc(v)} trong 1,2 giây`, 'Băng lan sang địch đứng cạnh', 'frost'),
  it('tieu', 'Lọ Tiêu Cay', 'Đa dụng', [300, 450, 600], [{ atk: 5, sk: 0.05 }, { atk: 11, sk: 0.11 }, { atk: 19, sk: 0.19 }], 'Địch dính tiêu hắt xì, trên đầu có đám bụi tiêu', (v) => `Trúng tướng thì địch hồi máu ít đi ${pc(v)} trong 3 giây`, '', 'pepper'),
];
export const fxLine = (i, lv) => ITEMS[i].fx(FX[ITEMS[i].p][lv - 1]) + (lv === 3 && ITEMS[i].pass ? '. ' + ITEMS[i].pass : '');
const LAB = { atk: ['Công', 0], as: ['Tốc đánh', 1], ls: ['Hút máu', 1], pen: ['Xuyên giáp', 1], sk: ['Sát thương chiêu', 1], cdr: ['Giảm hồi chiêu', 1], hp: ['Máu', 0], ar: ['Giáp', 0], sp: ['Tốc chạy', 1] };
export const statLines = (s) => Object.entries(s).map(([k, v]) => `${LAB[k][0]} +${LAB[k][1] ? Math.round(v * 100) + '%' : v}`);
/** items: [[số thứ tự trong ITEMS, bậc 1-3], ...], ru: bảng ngọc -> tổng chỉ số */
export function sumItems(items, ru) {
  const S = { atk: 0, as: 0, ls: 0, pen: 0, sk: 0, cdr: 0, hp: 0, ar: 0, sp: 0, ...gemStats(ru) };
  for (const [i, lv] of items) { const I = ITEMS[i]; for (const [k, v] of Object.entries(I.lv[lv - 1])) S[k] += v; S.p[I.p] = lv; }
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
const PATH = { heo: 'tim giay lua tim lua giap giay tim lua giap rua giap rua giay rua', tho: 'sach giay kem tim sach kem giay sach tim kem giay tim giap giap giap',
  gau: 'tim giay lua tim sach lua giay tim lua sach rua giay rua sach rua', cao: 'gay giay sach gay tieu gay giay sach tieu kem sach tieu kem giay kem', soc: 'kiem giay ot kiem nanh ot kiem giay nanh ot bua nanh bua giay bua', meo: 'kiem giay dien kiem dien bua kiem dien bua giay nanh bua nanh giay nanh',
  vit: 'kiem giay ot kiem gang ot kiem bua gang ot bua giay bua gang giay', coc: 'tim giay bua tim lua bua giay tim lua bua rua lua giay rua', nhim: 'kiem giay lua kiem bua lua kiem giay nanh bua lua nanh bua giay nanh', cut: 'kem giay gay kem sach gay kem giay sach gay tieu sach tieu giay tieu' };
export function suggest(hero, items) {
  const n = {}; for (const id of PATH[hero].split(' ')) { n[id] = (n[id] || 0) + 1; const i = ITEMS.findIndex((x) => x.id === id), lv = lvOf(items, i); if (lv >= n[id] || (!lv && items.length >= SLOTS)) continue; return i; }
  const up = items.find((x) => x[1] < 3); return up ? up[0] : -1;
}
