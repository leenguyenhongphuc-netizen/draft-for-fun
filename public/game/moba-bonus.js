// ✨ Phép bổ trợ và bảng ngọc của Đấu Trường Pum: chọn trước trận, đổi được theo từng tướng. Máy chủ phòng và máy khách dùng chung bảng này.
// need: phải có tướng địch trong tầm r mới dùng được
export const SPELLS = [
  { id: 'nhay', fit: 'heo meo soc cao vit cut', name: 'Nhảy Vèo', cd: 70, r: 4.5, dir: 1, tip: 'Nhảy ngay tới một chỗ gần đó để đuổi theo hoặc chạy thoát' },
  { id: 'keo', fit: 'tho gau meo coc', name: 'Kẹo Hồi Sức', cd: 75, r: 8, tip: 'Hồi máu cho mình và đồng đội yếu máu nhất ở gần' },
  { id: 'gio', fit: 'meo tho soc vit nhim', name: 'Giày Gió', cd: 60, r: 0, tip: 'Hết bị làm chậm, chạy nhanh hơn 45% trong 4,5 giây' },
  { id: 'bong', fit: 'tho gau heo cao cut', name: 'Bong Bóng', cd: 60, r: 0, tip: 'Có lá chắn trong 2,5 giây, bấm đúng lúc địch tung chiêu' },
  { id: 'ot', fit: 'soc cao meo heo nhim', name: 'Ớt Cay', cd: 70, r: 6.5, need: 1, tip: 'Địch gần nhất bị cay 4 giây: mất máu bỏ qua giáp, được hồi máu chỉ còn một nửa' },
  { id: 'ngu', fit: 'heo gau soc coc', name: 'Buồn Ngủ', cd: 75, r: 6.5, need: 1, tip: 'Địch gần nhất đi chậm 45% và đánh yếu đi 35% trong 3 giây' },
];
export const RUNES = [
  { id: 'ba', fit: 'soc meo nhim', name: 'Ba Ngôi Sao', tip: 'Trúng một tướng 3 lần trong 4 giây thì nổ thêm sát thương lớn. Hồi 14 giây' },
  { id: 'sao', fit: 'cao tho cut', name: 'Sao Chổi', tip: 'Chiêu trúng tướng thì gọi thêm sao rơi trúng người đó. Hồi 8 giây' },
  { id: 'hang', fit: 'meo cao vit', name: 'Vương Miện', tip: 'Mỗi lần trúng tướng thì mạnh thêm 3,5%, cộng dồn tới 5 lần, nghỉ đánh 4 giây là mất' },
  { id: 're', fit: 'heo gau nhim coc', name: 'Rễ Sồi', tip: 'Cứ 5 giây, đòn đánh thường trúng tướng hồi 3% máu và tăng 6 máu tối đa tới hết trận' },
  { id: 'tt', fit: 'tho gau', name: 'Tim Thiên Thần', tip: 'Hồi máu và lá chắn bạn tạo ra mạnh thêm 25%. Trúng tướng thì hồi máu cho mình và đồng đội yếu nhất ở gần, hồi 7 giây' },
  { id: 'may', fit: 'heo tho soc coc', name: 'Bước Mây', tip: 'Trúng tướng thì chạy nhanh 30% và hồi máu. Hồi 8 giây' },
];
// 3 hàng ngọc phụ, mỗi hàng chọn 1. s: chỉ số cộng thẳng, p: công dụng riêng
export const GEMS = [
  ['Tấn công', [{ ic: 'it_kiem', name: 'Công', tip: 'Công +8', s: { atk: 8 } }, { ic: 'it_gang', name: 'Tốc đánh', tip: 'Tốc đánh +12%', s: { as: 0.12 } }, { ic: 'it_gay', name: 'Phép', tip: 'Sát thương chiêu +9%', s: { sk: 0.09 } }]],
  ['Đỡ đòn', [{ ic: 'it_tim', name: 'Máu', tip: 'Máu +90', s: { hp: 90 } }, { ic: 'it_giap', name: 'Giáp', tip: 'Giáp +11', s: { ar: 11 } }, { ic: 'it_rua', name: 'Lì đòn', tip: 'Dưới 35% máu thì nhận ít hơn 15% sát thương', p: 'tough' }]],
  ['Tiện ích', [{ ic: 'it_xu', name: 'Heo đất', tip: 'Nhận thêm 12% vàng', p: 'rich' }, { ic: 'it_sach', name: 'Mau hồi', tip: 'Phép bổ trợ hồi nhanh hơn 20%, chiêu hồi nhanh hơn 4%', s: { cdr: 0.04 }, p: 'quick' }, { ic: 'it_giay', name: 'Chân nhẹ', tip: 'Tốc chạy +5%', s: { sp: 0.05 } }]],
];
/** Bộ gợi ý: sp = 2 phép, ru = [ngọc chính, 3 ngọc phụ] */
export const KIT = {
  heo: { sp: [0, 5], ru: [3, 0, 0, 1] }, meo: { sp: [0, 1], ru: [2, 1, 0, 0] }, tho: { sp: [1, 3], ru: [4, 2, 0, 1] },
  gau: { sp: [0, 3], ru: [4, 0, 1, 1] }, cao: { sp: [0, 4], ru: [1, 2, 0, 1] }, soc: { sp: [0, 4], ru: [0, 0, 2, 2] },
  vit: { sp: [0, 2], ru: [2, 0, 0, 0] }, coc: { sp: [5, 1], ru: [5, 0, 0, 1] }, nhim: { sp: [2, 4], ru: [3, 0, 1, 2] }, cut: { sp: [0, 3], ru: [1, 2, 0, 1] },
};
const int = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
export const okKit = (k) => !!k && Array.isArray(k.sp) && k.sp.length === 2 && k.sp[0] !== k.sp[1] && k.sp.every((v) => int(v, SPELLS.length)) && Array.isArray(k.ru) && k.ru.length === 4 && int(k.ru[0], RUNES.length) && k.ru.slice(1).every((v) => int(v, 3));
/** Chỉ số và công dụng của 3 ngọc phụ, gộp chung với trang bị trong sumItems */
export function gemStats(ru) { const s = { p: {} }; if (ru) GEMS.forEach(([, L], i) => { const g = L[ru[i + 1]]; Object.entries(g.s || {}).forEach(([k, v]) => { s[k] = (s[k] || 0) + v; }); if (g.p) s.p[g.p] = 1; }); return s; }
export const spellCd = (id, I) => SPELLS[id].cd * (I && I.p.quick ? 0.8 : 1);
