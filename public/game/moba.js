// ⚔️ ĐẤU TRƯỜNG PUM — MOBA mini một đường, 1 với 1, 2 với 2 hoặc 3 với 3.
// - Toàn bộ trận đấu tính ở máy chủ phòng, 30 nhịp mỗi giây. Máy kia gửi "đang bấm gì", nhận lại hình trận.
// - Sân (vị trí nhà, trụ, bụi cỏ, ô rừng, mép sân) nằm ở moba-map.js: sân thẳng cho hai đội, sân chữ Y cho trận 1v1v1.
import { SPELLS, KIT, okKit, spellCd } from './moba-bonus.js';
import { MAP2, mapOf } from './moba-map.js';
import { BaseRoom } from './base.js';
import { ITEMS, FX, AURA_R, GOLD0, sumItems, lvOf, whyNoBuy, sellOf, suggest } from './moba-items.js';

export const DT = 1 / 30;
export const PICK_S = 60;
export const MAXLV = 10;
export const CAMP_S = 50, CAMP_AT = 20;
// kind: dir = theo hướng, spot = chọn chỗ, self = quanh mình. stat: con số của chiêu nghĩa là gì. air: giây bay lên. ally: tự ngắm vào đồng đội
export const HEROES = {
  heo: {
    name: 'Heo Pum', role: 'Đỡ đòn, áp sát', hp: 840, hpL: 107, atk: 63, atkL: 5.3, as: 0.85, range: 1.9, speed: 5.1, armor: 30, armorL: 3.8, r: 0.75,
    sk: [
      { name: 'Húc', icon: 'heo1', cd: 8, range: 5.5, kind: 'dir', w: 1.1, stat: 'sát thương', tip: 'Lao thẳng tới, trúng tướng thì hất văng và làm choáng' },
      { name: 'Khiên bùn', icon: 'heo2', cd: 11, range: 0, kind: 'self', w: 2.9, stat: 'sát thương', tip: 'Bọc lá chắn bùn 2,5 giây. Khiên vỡ hoặc hết giờ thì nổ bùn: địch quanh mình đau và chậm' },
      { name: 'Heo rơi', icon: 'heo3', cd: 48, range: 7, kind: 'spot', w: 2.8, air: 0.75, stat: 'sát thương', tip: 'Nhảy lên rồi ụp xuống chỗ đã chọn, ai trúng thì choáng' },
    ],
  },
  meo: {
    name: 'Mèo Mun', role: 'Bắn xa, lướt nhanh', hp: 570, hpL: 73, atk: 52, atkL: 5.4, as: 1, range: 5.6, speed: 5.3, armor: 18, armorL: 3, r: 0.65,
    sk: [
      { name: 'Phóng cá', icon: 'meo1', cd: 6, range: 9, kind: 'dir', w: 0.6, stat: 'sát thương', tip: 'Phóng cá bay thẳng, trúng mục tiêu đầu tiên và làm chậm' },
      { name: 'Lướt', icon: 'meo2', cd: 9, range: 3.8, kind: 'dir', w: 0.7, stat: 'cộng vào đòn kế', run: 1, tip: 'Lướt một đoạn, đòn đánh kế tiếp mạnh hơn' },
      { name: 'Mưa cá', icon: 'meo3', cd: 45, range: 8, kind: 'spot', w: 2.6, stat: 'sát thương mỗi nhịp', tip: 'Cá rơi liên tục xuống một vùng, kèm làm chậm' },
    ],
  },
  tho: {
    name: 'Thỏ Cà Rốt', role: 'Hồi máu cho đội', hp: 595, hpL: 75, atk: 46, atkL: 4.2, as: 0.9, range: 5.2, speed: 5.2, armor: 21, armorL: 3.2, r: 0.65,
    sk: [
      { name: 'Cà rốt bay', icon: 'tho1', cd: 7, range: 8.5, kind: 'dir', w: 0.75, stat: 'sát thương', tip: 'Ném cà rốt xuyên qua mọi kẻ địch trên đường, kèm làm chậm' },
      { name: 'Kẹo hồi máu', icon: 'tho2', cd: 14, range: 0, kind: 'self', w: 5, stat: 'hồi máu', tip: 'Hồi máu và cho mình cùng đồng đội đứng gần chạy nhanh hơn' },
      { name: 'Vườn cà rốt', icon: 'tho3', cd: 50, range: 7, kind: 'spot', w: 3.2, ally: 1, stat: 'hồi máu mỗi nhịp', tip: 'Mọc vườn 4 giây: đội mình được hồi máu, địch bị đau và chậm' },
    ],
  },
  gau: {
    name: 'Gấu Mật', role: 'Che chở đồng đội', hp: 825, hpL: 105, atk: 57, atkL: 4.7, as: 0.8, range: 1.9, speed: 5, armor: 31, armorL: 3.8, r: 0.8,
    sk: [
      { name: 'Hũ mật', icon: 'gau1', cd: 9, range: 7, kind: 'spot', w: 2.2, stat: 'sát thương', tip: 'Ném hũ mật, vũng mật dính làm địch đi rất chậm' },
      { name: 'Ôm ấm', icon: 'gau2', cd: 13, range: 0, kind: 'self', w: 4.8, stat: 'lá chắn', tip: 'Cho mình và mọi đồng đội đứng gần một lá chắn, địch sát bên bị chậm' },
      { name: 'Dậm đất', icon: 'gau3', cd: 50, range: 8, kind: 'dir', w: 1.7, stat: 'sát thương', tip: 'Dậm chân tạo sóng đất chạy thẳng, ai trúng thì choáng' },
    ],
  },
  cao: {
    name: 'Cáo Lửa', role: 'Phép lửa tầm xa', hp: 550, hpL: 70, atk: 42, atkL: 3.7, as: 0.88, range: 5.4, speed: 5.2, armor: 18, armorL: 2.8, r: 0.65,
    sk: [
      { name: 'Cầu lửa', icon: 'cao1', cd: 6, range: 8.5, kind: 'dir', w: 0.6, boom: 1.9, stat: 'sát thương', tip: 'Bắn cầu lửa, chạm ai là nổ lan ra xung quanh' },
      { name: 'Lửa ma trơi', icon: 'cao2', cd: 10, range: 0, kind: 'self', w: 5.8, stat: 'sát thương mỗi đốm', tip: 'Gọi 3 đốm lửa bay quanh mình, tự tìm địch gần nhất mà lao vào, ưu tiên tướng. Vừa chạy vừa bắn được' },
      { name: 'Sao băng', icon: 'cao3', cd: 50, range: 8.5, kind: 'spot', w: 3.2, stat: 'sát thương', tip: 'Gọi sao băng rơi xuống vùng lớn, sát thương rất cao' },
    ],
  },
  soc: {
    name: 'Sóc Nâu', role: 'Tàng hình, đánh lén', hp: 760, hpL: 104, atk: 80, atkL: 8.6, as: 1.08, range: 1.8, speed: 5.6, armor: 26, armorL: 3.4, r: 0.62,
    sk: [
      { name: 'Lăn vèo', icon: 'soc1', cd: 7, range: 5.2, kind: 'dir', w: 1, stat: 'sát thương', tip: 'Cuộn tròn lăn xuyên qua mọi kẻ địch trên đường' },
      { name: 'Tàng hình', icon: 'soc2', cd: 14, range: 0, kind: 'self', w: 1.2, stat: 'cộng vào đòn kế', tip: 'Địch không thấy mình, chạy nhanh hơn, đòn kế tiếp rất đau' },
      { name: 'Hạt dẻ rơi', icon: 'soc3', cd: 42, range: 6.5, kind: 'spot', w: 2, air: 0.55, stat: 'sát thương', tip: 'Nhảy bổ xuống chỗ đã chọn, địch yếu máu thì đau gấp rưỡi' },
    ],
  },
  vit: {
    name: 'Vịt Xạ Thủ', role: 'Bắn tỉa từ rất xa', hp: 525, hpL: 66, atk: 51, atkL: 5.4, as: 0.9, range: 6.4, speed: 5.1, armor: 17, armorL: 2.7, r: 0.65,
    sk: [
      { name: 'Bắn tỉa', icon: 'vit1', cd: 7, range: 12, kind: 'dir', w: 0.55, stat: 'sát thương', tip: 'Đạn xuyên qua lính, bay càng xa thì trúng tướng càng đau' },
      { name: 'Bẫy trứng', icon: 'vit2', cd: 12, range: 6, kind: 'spot', w: 1.1, stat: 'sát thương', tip: 'Đặt ổ trứng làm bẫy (tối đa 2 ổ). Tướng địch hoặc quái dẫm phải thì dính chân, Vịt bắn nhanh hẳn lên 3 giây' },
      { name: 'Trứng đại bác', icon: 'vit3', cd: 48, range: 16, kind: 'dir', w: 0.9, boom: 2.6, stat: 'sát thương', tip: 'Bắn trứng khổng lồ bay rất xa, địch càng ít máu càng đau' },
    ],
  },
  coc: {
    name: 'Ếch Cốm', role: 'Kéo địch, khống chế', hp: 800, hpL: 104, atk: 62, atkL: 5.4, as: 0.82, range: 2, speed: 5.1, armor: 28, armorL: 3.5, r: 0.75,
    sk: [
      { name: 'Thè lưỡi', icon: 'coc1', cd: 11, range: 7.5, kind: 'dir', w: 0.7, stat: 'sát thương', tip: 'Lưỡi phóng xuyên qua lính, dính tướng nào thì kéo người đó về sát mình' },
      { name: 'Phồng bụng', icon: 'coc2', cd: 11, range: 0, kind: 'self', w: 3.3, stat: 'sát thương', tip: 'Phồng to 1,5 giây, nhận ít hơn 35% sát thương, rồi xì hơi thổi văng mọi địch xung quanh ra xa' },
      { name: 'Ộp ộp!', icon: 'coc3', cd: 46, range: 0, kind: 'self', w: 4.2, stat: 'sát thương', tip: 'Kêu thật to, mọi địch quanh mình bị choáng, mình có lá chắn' },
    ],
  },
  nhim: {
    name: 'Nhím Gai', role: 'Đấu sĩ, quay gai', hp: 765, hpL: 99, atk: 69, atkL: 6.5, as: 0.95, range: 1.9, speed: 5.3, armor: 26, armorL: 3.3, r: 0.7,
    sk: [
      { name: 'Phóng gai', icon: 'nhim1', cd: 6.5, range: 5.6, kind: 'dir', w: 0.5, fan: 1, stat: 'sát thương mỗi gai', tip: 'Bắn 5 chiếc gai toả ra như quạt, đứng gần thì trúng nhiều gai' },
      { name: 'Quay gai', icon: 'nhim2', cd: 10, range: 0, kind: 'self', w: 2.4, stat: 'sát thương mỗi vòng', tip: 'Xoay tròn 2,4 giây: vừa chạy vừa cắt địch xung quanh, nhận ít hơn 20% sát thương' },
      { name: 'Rừng gai', icon: 'nhim3', cd: 46, range: 6.5, kind: 'spot', w: 2.8, stat: 'sát thương', tip: 'Gai nhọn đâm lên từ mặt đất, ai còn đứng đó thì bị choáng' },
    ],
  },
  cut: {
    name: 'Cụt Tuyết', role: 'Phép băng, làm chậm', hp: 570, hpL: 72, atk: 43, atkL: 3.8, as: 0.88, range: 5.4, speed: 5.1, armor: 19, armorL: 2.9, r: 0.65,
    sk: [
      { name: 'Cầu tuyết', icon: 'cut1', cd: 6.5, range: 9, kind: 'dir', w: 0.8, stat: 'sát thương', tip: 'Lăn cầu tuyết xuyên qua mọi địch trên đường, kèm làm chậm' },
      { name: 'Tường băng', icon: 'cut2', cd: 13, range: 6.5, kind: 'spot', w: 3.3, wall: 1, stat: 'sát thương', tip: 'Dựng tường băng chắn ngang 3 giây: địch không đi, không lướt qua được, đồng đội thì qua bình thường' },
      { name: 'Bão tuyết', icon: 'cut3', cd: 48, range: 8, kind: 'spot', w: 3.1, stat: 'sát thương mỗi nhịp', tip: 'Bão phủ một vùng 2,6 giây, ai còn ở trong lúc bão tan thì bị đóng băng' },
    ],
  },
};
export const HKEYS = Object.keys(HEROES);
/** Mỗi cấp được 1 điểm chiêu, người chơi tự chọn nâng. Chiêu 1, 2 tối đa bậc 4; chiêu cuối bậc 2 (cấp 4 và cấp 8) */
export const SKMAX = [4, 4, 2];
export const needLv = (i, rank) => (i === 2 ? rank * 4 : rank * 2 - 1);
/** Vì sao chưa nâng được chiêu (null = nâng được) */
export function whyNoUp(rk, pts, lv, i) {
  if (!(i in SKMAX)) return 'x'; if (rk[i] >= SKMAX[i]) return 'Chiêu này lên bậc cao nhất rồi';
  if (lv < needLv(i, rk[i] + 1)) return `Cấp ${needLv(i, rk[i] + 1)} mới nâng được chiêu này`;
  return pts > 0 ? null : 'Hết điểm rồi, lên cấp mới có thêm điểm nâng chiêu';
}
export const cdOf = (hero, i, rk, cdr = 0) => HEROES[hero].sk[i].cd * (1 - 0.07 * (Math.max(1, rk) - 1)) * (1 - cdr);
/** Sát thương gốc của chiêu theo bậc (chưa tính công và trang bị) */
/** Tướng trâu: hệ số cỡ trận chỉ đổi sức đánh, không làm trâu thêm */
const TANK = { heo: 1, gau: 1, coc: 1 };
/** Cân riêng theo cỡ trận [1v1, 2v2, 3v3, 1v1v1]: >1 là đánh tướng đau hơn và chịu đòn tốt hơn. Cận chiến khoẻ khi đấu đơn nhưng dễ bị dồn khi đánh hội, đánh xa thì ngược lại */
const LATE = 600; // sau 10 phút, công trình chịu sát thương tăng dần: phút 11 gấp 1,3; phút 15 gấp 4; phút 20 gấp 11; tướng thì mỗi phút thêm 10%
export const MODE = { heo: [1.02, 1.15, 1.19, 0.93], meo: [0.9, 0.9, 0.91, 0.79], tho: [1.16, 0.94, 0.85, 1.1], gau: [1.02, 1.08, 1, 0.97], cao: [0.98, 0.86, 0.84, 0.77], soc: [0.88, 0.97, 1.15, 1.05], vit: [0.93, 0.86, 0.87, 0.89], coc: [1.24, 1.26, 1.26, 1.35], nhim: [0.85, 0.98, 1.18, 0.75], cut: [1.13, 0.87, 0.81, 0.91] };
export const SKD = { heo: [65, 38, 44, 29, 137, 105], meo: [61, 40, 23, 24, 36, 31], tho: [42, 29, 24, 17, 12, 9], gau: [59, 38, 70, 53, 127, 100], cao: [60, 37, 24, 15, 126, 90], soc: [94, 61, 83, 61, 214, 159],
  vit: [50, 32, 44, 30, 130, 94], coc: [70, 45, 66, 42, 150, 115], nhim: [32, 19, 18, 11, 162, 119], cut: [50, 31, 34, 24, 30, 22] };
/** Phần cộng thêm theo sức đánh (nhân với công của tướng). Bảng giải thích chiêu trong trận dùng chung số này */
export const SKA = { heo: [0.3, 0.2, 0.5], meo: [0.45, 0, 0.14], tho: [0.35, 0, 0], gau: [0.3, 0, 0.5], cao: [0.4, 0.18, 0.5], soc: [0.4, 0, 0.6], vit: [0.5, 0.3, 0.7], coc: [0.3, 0.3, 0.4], nhim: [0.25, 0.2, 0.5], cut: [0.35, 0.25, 0.12] };
export const mudSh = (rk, max) => 90 + 68 * rk + max * 0.05, croakSh = (rk, max) => 60 + 50 * rk + max * 0.05, hideT = (rk) => 1.9 + 0.3 * rk;
export const skDmg = (hero, i, rk) => SKD[hero][i * 2] + SKD[hero][i * 2 + 1] * rk;
/** Hạ tiếp trong bấy nhiêu giây thì tính là hạ liền tay (double, triple...); càng về sau càng rộng, vì địch cần thời gian hồi sinh */
export const multiGap = (n) => (n < 3 ? 10 : n < 4 ? 20 : 30);
export const GOLD = { mel: 34, ran: 28, nam: 45, cua: 105, kill: 260, help: 110, tower: 180, tick: 1.6 };
const HEAT = 0.035, RICH = 1.12;
export const needXp = (lv) => 70 + 62 * lv;
/** Tên đội theo màu */
export const TEAMS = ['Đội Xanh', 'Đội Đỏ', 'Đội Vàng'];
/** Máu công trình theo số người mỗi đội */
export const buildHp = (tower, n, ffa = false) => Math.round((tower < 0 ? 1500 : 1200) * (ffa ? 1.25 : [1, 1.7, 2.4][n - 1])); // 1v1v1 mỗi nhà chỉ có một trụ nên trụ dày hơn
const TW = { r: 1.25, range: 6.4, atk: 125, cd: 1.15 }, NT = { r: 1.9, range: 7.4, atk: 150, cd: 0.95 };
/** Chỉ số bắn của công trình: nhà chính cũng bắn như trụ, tầm xa hơn và mau hơn */
export const twOf = (b) => (b.tower < 0 ? NT : TW);
/** Bệ hồi máu: đài pha lê phóng sét vào tướng và lính địch xông vào, càng đứng lâu càng đau */
export const MOB = 9; // mã đội của quái rừng
export const FT = { range: 5.6, cd: 0.45 };
/** Lúc vung tay thì đi chậm lại một chút, tướng bắn xa gần như không khựng */
export const windK = (D) => (D.range > 3 ? 0.75 : 0.6);
export const MIN = { mel: { hp: 250, atk: 13, range: 1.3, speed: 3.5, r: 0.45, xp: 26 }, ran: { hp: 160, atk: 21, range: 4.6, speed: 3.5, r: 0.4, xp: 20 },
  nam: { hp: 620, atk: 34, range: 1.5, speed: 4, r: 0.95, xp: 105, armor: 10 }, cua: { hp: 700, atk: 28, range: 1.6, speed: 3.6, r: 1, xp: 42, armor: 25 } }; // quái rừng: ai đánh thì đánh lại, đuổi xa thì về hang
const WAVE_S = 21, MK = { mel: 0, ran: 1, nam: 2, cua: 3 };
const LAND = { slam: 0, nut: 1, meteor: 3, croak: 6, spikes: 7 }, ZK = { slam: 0, rain: 1, garden: 2, honey: 3, meteor: 5, nut: 6, croak: 8, spikes: 9, wall: 10, blizz: 11, trap: 12 };
const SHK = { ball: 0, fish: 1, dot: 2, orb: 3, carrot: 4, fire: 5, wave: 6, seed: 7, ember: 8, snipe: 9, egg: 10, tongue: 11, quill: 12, snow: 13, cork: 14, ice: 15, wisp: 16 }, HITW = { ball: 2, orb: 3, seed: 4, ember: 5, cork: 6, ice: 7 }, BALL = { meo: 'ball', tho: 'seed', cao: 'ember', vit: 'cork', cut: 'ice' };
export const ZT = [0.75, 3, 4.2, 3.4, 0.6, 0.95, 0.55, 0.5, 0.35, 0.6, 3, 2.6, 30]; // vùng chiêu tồn tại bao lâu
/** Con số công dụng món đồ p đang đeo (0 = không đeo) */
const fxOf = (h, p) => (h.I.p[p] ? FX[p][h.I.p[p] - 1] : 0);
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Đi 1 bước, chặn ở mép sân và công trình. Máy khách dùng chung hàm này để đoán trước chuyển động của mình */
export function stepMove(p, mx, mz, speed, dt, solids, map = MAP2) {
  const l = hyp(mx, mz);
  if (l > 0.12) { const k = (speed * dt * Math.min(1, l * 1.15)) / l; p.x += mx * k; p.z += mz * k; }
  map.clamp(p);
  for (const s of solids) { const dx = p.x - s.x, dz = p.z - s.z, d = hyp(dx, dz), m = s.r + 0.5; if (d < m) { const q = d > 0.001 ? 1 / d : 0; p.x = s.x + (q ? dx * q : 0) * m; p.z = s.z + (q ? dz * q : 1) * m; } }
  return p;
}

/** Đánh thường: chọn mục tiêu nào trước (tướng → lính sắp chết → lính gần → trụ). d: khoảng cách tới mép mục tiêu. Máy khách dùng chung để đoán trước */
export const CHASE = 4.5; // đứng yên giữ nút đánh thì tự chạy tới mục tiêu trong khoảng này
export const aimScore = (o, R, atk, last) => o.d + (o.hero ? -3 : o.b ? 2 : o.mob ? 1 : 0) + (o.id === last ? -1.2 : 0) + (!o.hero && !o.b && o.hp < atk * 0.9 ? -1.5 : 0) + (o.d > R ? 4 : 0);
export const RAPID = 0.45; // Vịt bắn nhanh thêm khi có kẻ dính bẫy
export const atkGap = (D, lv, as = 0) => 1 / (D.as * (1 + 0.03 * (lv - 1) + as));

/** Trận đấu thuần tính toán (không đụng tới mạng, màn hình) nên kiểm thử được */
export class Match {
  /** picks: tên tướng (xen kẽ hai đội) hoặc { hero, team, sp: 2 phép bổ trợ, ru: bảng ngọc } */
  constructor(picks, bots = [], rnd = Math.random, ffa = false) {
    const M = this.map = mapOf(ffa), all = Array.from({ length: M.n }, (_, t) => t); this.ffa = ffa; this.gone = []; this.waveN = 0; this.mark = -1; this.first = ffa ? Math.floor(rnd() * 3) : 0; // gone: các đội đã sập nhà, theo thứ tự
    this.rnd = rnd; this.t = 0; this.n = 1; this.fx = []; this.fxId = 1; this.over = -1; this.waveAt = 6; this.kills = all.map(() => 0); const slot = all.map(() => 0);
    const L = picks.map((p, i) => (typeof p === 'string' ? { hero: p, team: i % M.n } : p)); this.size = ffa ? 1 : Math.max(1, Math.min(3, Math.ceil(L.length / 2)));
    this.heroes = L.map((p, ix) => this.mkHero(p.hero, p.team, !!bots[ix], ix, slot[p.team]++, p)); // id tướng = thứ tự + 1
    this.minions = []; this.camps = M.camps.map((c) => ({ ...c, at: CAMP_AT, id: 0 })); this.shots = []; this.zones = []; this.fruit = M.fruits.map((f) => ({ ...f, at: 20 }));
    this.builds = M.builds.map((b) => { const hp = buildHp(b.tower, this.size, ffa); return { ...b, id: this.n++, b: 1, hp, max: hp, armor: 40, cd: 0, tgt: 0, heat: 0 }; }); this.fz = all.map((t) => ({ ...M.pos(t, M.fount, 0), cd: 0, on: new Map() }));
  }
  walk(p, mx, mz, sp, dt, sol) { return stepMove(p, mx, mz, sp, dt, sol, this.map); }
  /** Về bệ của đội mình */
  home(h) { Object.assign(h, this.map.pos(h.team, this.map.fount, h.hz)); }
  mkHero(k, team, bot, ix, slot, { sp = [], ru = null } = {}) {
    const D = HEROES[k], I = sumItems([], ru), hp = D.hp + I.hp, hz = (slot - (this.size - 1) / 2) * 1.7;
    return { id: this.n++, ix, slot, hz, hero: k, team, bot, D, r: D.r, ...this.map.pos(team, this.map.fount, hz), a: this.map.rot(team), lv: 1, xp: 0, pts: 1, rk: [0, 0, 0], gold: GOLD0, items: [], I, sp, ru, rcd: 0, heat: 0, heatT: 0, ba: null, burn: null, weak: 0, aid: ru && ru[0] === 4 ? 1.25 : 1, hits: 0, shell: 0, hp, max: hp, sh: 0, shT: 0, stun: 0, slow: 0, slowK: 0, haste: 0, hasteK: 0, hide: 0, reveal: 0, hid: false, cd: [0, 0, 0, 0, 0], acd: 0, wind: null, dash: null, buff: 0, dead: 0, recall: 0, k: 0, d: 0, as: 0, cs: 0, hitT: 9, inp: { mx: 0, mz: 0, atk: 0 }, castN: 0, brain: { t: 0 }, by: new Map(), mk: MODE[k]?.[this.ffa ? 3 : this.size - 1] || 1, swing: 0, rapid: 0, spin: null, mud: null, puff: null, wisp: null, crack: 0, crackN: 0, crackK: 0, boomT: 0, pep: 0, pepK: 0, chill: 0, ice: 0, trail: 0, zapN: 0, starT: 0, auraT: 0, streak: 0, multi: 0, multiT: 0, st: { multi: 0, dh: 0, db: 0, dm: 0, tk: 0, hl: 0, sd: 0, g: GOLD0, best: 0, cc: 0, src: { a: 0, s: 0, i: 0, x: 0 }, it: {} } };
  }
  // ---------- Chỉ số ----------
  atkOf(h) { return h.D.atk + h.D.atkL * (h.lv - 1) + h.I.atk; }
  armorOf(u) { return u.D ? u.D.armor + u.D.armorL * (u.lv - 1) + u.I.ar : u.armor || 0; }
  /** Tốc đánh cộng thêm lúc này (đồ và Bẫy trứng của Vịt) */
  asOf(h) { return h.I.as + (h.rapid > 0 ? RAPID : 0); }
  speedOf(h) { return h.D.speed * (1 + h.I.sp) * (h.slow > 0 ? 1 - h.slowK : 1) * (h.haste > 0 ? 1 + h.hasteK : 1) * (h.spin ? 1.12 : 1) * (this.map.out(h.team, h) > this.map.fount - 4.2 ? 1.3 : 1); }
  emit(k, o = {}) { this.fx.push({ id: this.fxId++, at: this.t, k, ...o }); }
  /** Vật cản: công trình, và tường băng của đội kia */
  solids(team = -1) { const L = this.builds.filter((b) => b.hp > 0); if (team >= 0) for (const z of this.zones) if (z.k === 'wall' && z.team !== team) L.push(z); return L; }
  vulnerable(b) { // phải phá lần lượt: trụ ngoài → trụ trong → nhà chính
    const own = this.builds.filter((q) => q.team === b.team && q.tower >= 0 && q.hp > 0);
    return b.tower === 0 ? true : b.tower === 1 ? !own.some((q) => q.tower === 0) : !own.length;
  }
  mates(team) { return this.heroes.filter((h) => h.team === team && !h.dead); }
  /** Đứng trong bụi hoặc tàng hình thì đội kia không nhắm được; hid = 1: chiêu trúng vùng vẫn dính */
  foes(team, hid = 0) { return [...this.heroes.filter((h) => !h.dead && !h.air && (hid || !h.hid)), ...this.minions, ...this.builds.filter((b) => b.hp > 0 && this.vulnerable(b))].filter((u) => u.team !== team); }
  byId(id) { return this.heroes.find((h) => h.id === id && !h.dead) || this.minions.find((m) => m.id === id) || this.builds.find((b) => b.id === id && b.hp > 0); }

  sight() {
    for (const h of this.heroes) {
      const b = h.dead ? -1 : this.map.bushAt(h.x, h.z); h.bush = b; if (h.dead || h.reveal > 0) { h.hid = false; continue; }
      h.hid = h.hide > 0 || (b >= 0 && !this.heroes.some((q) => q.team !== h.team && !q.dead && (this.map.bushAt(q.x, q.z) === b || hyp(q.x - h.x, q.z - h.z) < 1.8)));
    }
  }
  /** Hồi máu lặng lẽ (hút máu, tự hồi): chỉ cộng máu và ghi sổ */
  mend(u, v, by = u, tag = '') { v *= Math.min(u.burn ? 0.5 : 1, u.pep > 0 ? 1 - u.pepK : 1); const o = u.hp; u.hp = Math.min(u.max, u.hp + v); const d = u.hp - o; if (d > 0) { by.st.hl += d; if (tag) this.note(by, tag, d); } return d; }
  /** Ghi sổ món đồ đã giúp được bao nhiêu, để cuối trận xem lại */
  note(h, tag, v) { h.st.it[tag] = (h.st.it[tag] || 0) + v; }
  heal(u, v, by = u) { if (u.dead) return; v = this.mend(u, v, by) || v * Math.min(u.burn ? 0.5 : 1, u.pep > 0 ? 1 - u.pepK : 1); this.emit('heal', { u: u.ix, x: u.x, z: u.z, v: Math.round(v) }); }
  shield(u, v, t, by = u, tag = '') { if (u.dead) return; if (v >= u.sh) { u.shBy = by; u.shTag = tag; } u.sh = Math.max(u.sh, v); u.shT = t; }

  // ---------- Sát thương ----------
  /** kind: a đánh thường, s chiêu, r ngọc, t đốt bỏ qua giáp, i trang bị (tag: món nào). Trang bị không kích hoạt tiếp ngọc hay trang bị khác */
  hurt(u, dmg, src, kind = 'a', tag = '') {
    if (!u || u.hp <= 0 || u.dead || u.air) return 0;
    if (u.b && !this.vulnerable(u)) return 0;
    const I = src && src.D ? src.I : null; if (I) { if (src.weak > 0) dmg *= 0.65; if (kind !== 't' && src.ru && src.ru[0] === 2) dmg *= 1 + HEAT * src.heat; if (kind === 's') dmg *= 1 + I.sk; if (u.b && I.p.siege) dmg *= 1 + fxOf(src, 'siege'); }
    const am = this.armorOf(u) * (u.crack > 0 ? 1 - u.crackN * u.crackK : 1), ar = kind === 't' ? 1 : 100 / (100 + am * (I && (kind === 'a' || kind === 's') ? 1 - I.pen : 1)); let d = dmg * ar; if (src && u.D && kind !== 't') { if (!TANK[u.hero]) d /= u.mk; if (src.D) d *= TANK[src.hero] ? src.mk * src.mk : src.mk; }
    if (u.b && src && src.D) { // đánh trụ khi không có lính đi cùng thì rất yếu
      if (!this.minions.some((m) => m.team === src.team && hyp(m.x - u.x, m.z - u.z) < TW.range)) d *= 0.2;
      if (kind === 's') d *= 0.35;
    }
    if (this.t > LATE && (u.b || u.D)) { const q = (this.t - LATE) / 60; d *= u.b ? 1 + q * 0.2 + q * q * 0.08 : 1 + q * 0.1; } // đánh lâu thì trụ, nhà chính mềm dần và tướng cũng đau hơn, để ván nào cũng có hồi kết
    if (u.D && u.I.p.tough && u.hp < u.max * 0.35) d *= 0.8; if (u.spin) d *= 0.8; if (u.puff) d *= 0.65; if (u.mob && src && src.D && !u.home && u.hp > 0) u.tgt = src.id;
    const real = Math.min(d, u.hp + (u.sh || 0)); // phần thật sự ăn vào, tính cả lá chắn
    if (u.sh > 0) { const q = Math.min(u.sh, d); u.sh -= q; d -= q; const w = u.shBy || u; w.st.sd += q; if (u.shTag) this.note(w, u.shTag, q); }
    u.hp -= d; if (u.D) u.st.tk += real;
    if (I) {
      const S = src.st; S[u.D ? 'dh' : u.b ? 'db' : 'dm'] += real; if (u.D) S.src[tag ? 'i' : kind === 'a' || kind === 's' || kind === 'i' ? kind : 'x'] += real; if (tag) this.note(src, tag, real);
      if ((kind === 'a' || kind === 's') && I.p.siege) this.note(src, 'ot', real * (1 - (100 + am * (1 - I.pen)) / (100 + am) / (u.b ? 1 + fxOf(src, 'siege') : 1)));
    }
    if (I && !src.dead) { // công dụng trang bị của người đánh
      if (kind === 'a' && I.ls) this.mend(src, d * I.ls * (I.p.thirst && src.hp < src.max * 0.35 ? fxOf(src, 'thirst') : 1), src, 'nanh');
      if (kind === 's' && u.D && I.p.star && !(src.starT > 0)) { src.starT = 3; this.emit('star', { h: src.ix, x: u.x, z: u.z }); const v = fxOf(src, 'star') + src.lv * 3; this.foes(src.team, 1).forEach((q) => { if (!q.b && hyp(q.x - u.x, q.z - u.z) < 2.2) this.hurt(q, v, src, 'i', 'gay'); }); }
      if (kind === 'a' && !u.b && I.p.chill && u.hp > 0) { this.slow(u, fxOf(src, 'chill'), 1); u.chill = 1; if (u.D) this.note(src, 'gang', 1); }
      if ((kind === 'a' || kind === 's') && u.D && u.hp > 0) {
        if (I.p.frost && kind === 's') { this.slow(u, fxOf(src, 'frost'), 1.2); if (!(src.frostAt > this.t - 0.4)) { src.frostAt = this.t; this.note(src, 'kem', 1); this.emit('frost', { h: src.ix, x: u.x, z: u.z }); if (I.p.frost === 3) this.foes(src.team, 1).forEach((q) => { if (q !== u && !q.b && hyp(q.x - u.x, q.z - u.z) < 2.4) this.slow(q, fxOf(src, 'frost'), 1.2); }); } }
        if (I.p.pepper) { if (!(u.pep > 0)) { this.note(src, 'tieu', 1); this.emit('pepper', { h: src.ix, x: u.x, z: u.z }); } u.pep = 3; u.pepK = fxOf(src, 'pepper'); }
        if (I.p.crack && !(src.crackAt === this.t)) { src.crackAt = this.t; u.crackK = Math.max(u.crack > 0 ? u.crackK : 0, fxOf(src, 'crack')); u.crackN = Math.min(4, (u.crack > 0 ? u.crackN : 0) + 1); u.crack = 4; this.note(src, 'bua', real * am * (1 - I.pen) * u.crackN * u.crackK / 100);
          if (u.crackN === 4 && !(u.boomT > 0)) { u.boomT = 6; this.emit('crack', { h: src.ix, x: u.x, z: u.z }); if (I.p.crack === 3) this.hurt(u, u.max * 0.06, src, 't', 'bua'); } }
      }
      if (kind === 'a' && u.D && u.I.p.thorn && u.hp > 0) { src.by.set(u.ix, this.t); this.emit('thorn', { h: u.ix, to: src.ix, x: src.x, z: src.z }); this.hurt(src, d * fxOf(u, 'thorn'), u, 'i', 'giap'); }
    }
    if (u.D && u.hp > 0 && u.I.p.shell && !(u.shell > 0) && u.hp < u.max * 0.3) { u.shell = 45; this.shield(u, u.max * fxOf(u, 'shell'), 3.5, u, 'rua'); this.emit('shell', { h: u.ix }); }
    if (u.D) { u.hitT = 0; u.recall = 0; if (src && src.D) { u.by.set(src.ix, this.t); if (kind !== 'i') src.hitHero = 2.5; } } // giáp lửa, phản đòn không tính là gây sự
    if ((src && src.D ? !src.bot || (u.D && !u.bot) : u.D && !u.bot) && !(tag === 'lua' && !u.D)) this.emit('n', { u: u.id, x: u.x, z: u.z, v: Math.round(src && src.D ? dmg * ar : d), by: src && src.D ? src.ix : -1, s: kind === 'a' ? 0 : tag === 'dien' ? 2 : tag === 'lua' ? 3 : 1 }); // chỉ gửi con số mà có người cần xem
    if (u.hp <= 0) this.die(u, src); else if (I && u.D && src.ru && !src.dead && (kind === 'a' || kind === 's')) this.rune(src, u, kind);
    return d;
  }
  /** Dao Sấm: tia sét nhảy từ mục tiêu sang địch gần nhất kế tiếp */
  zap(h, u) {
    const v = fxOf(h, 'zap') + h.lv * 3, hit = [u], p = [h.x, h.z, u.x, u.z]; let c = u;
    while (hit.length < (h.I.p.zap === 3 ? 4 : 3)) { const n = this.foes(h.team, 1).filter((q) => !q.b && !hit.includes(q) && hyp(q.x - c.x, q.z - c.z) < 4).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0]; if (!n) break; hit.push(n); p.push(n.x, n.z); c = n; }
    this.emit('zap', { h: h.ix, p: p.map((q) => Math.round(q * 10) / 10) }); hit.forEach((q) => this.hurt(q, v, h, 'i', 'dien'));
  }
  /** Đòn đánh thường chạm mục tiêu. big: nhát chém thứ 4 của Kiếm Kẹo Gậy (hệ số), z: có sét */
  land(h, u, dmg, w, fx, fz, big, z) {
    const all = () => h.st.src.a + h.st.dm + h.st.db, o = all(); this.hurt(u, dmg, h); if (big) this.note(h, 'kiem', (all() - o) * (1 - 1 / big));
    this.emit('hit', { x: u.x, z: u.z, w, fx, fz, h: h.ix, ...(big ? { f: 1 } : {}), ...(u.b ? { b: 1 } : {}) }); if (z && !h.dead) this.zap(h, u);
  }
  /** Ngọc chính: tính mỗi lần đòn đánh hoặc chiêu trúng tướng */
  rune(h, u, kind) {
    const k = h.ru[0], A = this.atkOf(h), pop = (o) => this.emit('rune', { h: h.ix, r: k, x: u.x, z: u.z, ...o });
    if (k === 2) { if (h.heat < 5 && !(this.t - h.heatAt < 0.3)) { h.heatAt = this.t; h.heat++; if (h.heat === 5) pop({ x: h.x, z: h.z }); } h.heatT = 4; return; }
    if (h.rcd > 0) return;
    if (k === 0) { const b = h.ba && h.ba.u === u.ix && this.t - h.ba.t < 4 ? h.ba : (h.ba = { u: u.ix, t: this.t, n: 0, at: -1 }); if (this.t - b.at < 0.25) return; b.at = this.t; if (++b.n >= 3) { h.ba = null; h.rcd = 14; pop(); this.hurt(u, 34 + 13 * h.lv + A * 0.35, h, 'r'); } }
    if (k === 1 && kind === 's') { h.rcd = 8; pop(); this.hurt(u, (22 + 10 * h.lv + A * 0.15) * (1 + h.I.sk), h, 'r'); }
    if (k === 3 && kind === 'a') { h.rcd = 5; h.max += 6; pop({ x: h.x, z: h.z }); this.heal(h, 6 + h.max * 0.028); }
    if (k === 4) { h.rcd = 7; const v = (16 + 6 * h.lv) * h.aid, q = this.mates(h.team).filter((q) => q !== h && hyp(q.x - h.x, q.z - h.z) < 8).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; pop({ x: h.x, z: h.z }); this.heal(h, v); if (q) this.heal(q, v, h); }
    if (k === 5) { h.rcd = 8; h.haste = 2; h.hasteK = 0.3; pop({ x: h.x, z: h.z }); this.heal(h, 22 + 8 * h.lv); }
  }
  /** Phép bổ trợ j (0 hoặc 1). Trả về lý do nếu chưa dùng được */
  spell(h, j, aim) {
    const id = h.sp[j], S = SPELLS[id]; if (!S) return 'x'; if (h.dead || h.stun > 0 || h.dash || h.air) return 'busy'; if (h.cd[3 + j] > 0) return 'cd';
    let ax = Number(aim && aim.x) || 0, az = Number(aim && aim.z) || 0, u = null; const l = hyp(ax, az), d = (q) => hyp(q.x - h.x, q.z - h.z);
    if (S.need) { u = this.heroes.filter((q) => q.team !== h.team && !q.dead && !q.air && !q.hid && d(q) < S.r + 0.5).sort((a, b) => d(a) - d(b))[0]; if (!u) return 'far'; }
    h.cd[3 + j] = spellCd(id, h.I); h.recall = 0; const x = h.x, z = h.z;
    if (id === 0) { if (l < 0.05) { ax = Math.cos(h.a) * S.r; az = Math.sin(h.a) * S.r; } else if (l > S.r) { ax *= S.r / l; az *= S.r / l; } h.x += ax; h.z += az; h.push = null; h.a = Math.atan2(az, ax); this.walk(h, 0, 0, 0, DT, this.solids()); }
    if (id === 1) { const v = (76 + 21 * h.lv) * h.aid, q = this.mates(h.team).filter((q) => q !== h && d(q) < S.r).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; this.heal(h, v); if (q) this.heal(q, v, h); }
    if (id === 2) { h.slow = 0; h.haste = 4.5; h.hasteK = 0.45; }
    if (id === 3) this.shield(h, (100 + 27 * h.lv) * h.aid, 2.5);
    if (id === 4) { u.burn = { t: 4, next: 3.5, d: (60 + 19 * h.lv) / 8, h }; h.reveal = 1.2; h.hide = 0; }
    if (id === 5) { this.slow(u, 0.45, 3); u.weak = 3; h.reveal = 1.2; h.hide = 0; }
    this.emit('spell', { h: h.ix, s: id, x, z, tx: u ? u.x : h.x, tz: u ? u.z : h.z }); return null;
  }
  die(u, src) {
    u.hp = 0;
    if (u.D) {
      const cut = u.streak; u.dead = 4 + u.lv * 1.6; u.d++; u.streak = 0; u.multi = 0; // cut: chuỗi của người vừa ngã u.dash = null; u.wind = null; u.stun = 0; u.slow = 0; u.haste = 0; u.hide = 0; u.sh = 0; u.recall = 0; u.buff = 0; u.burn = null; u.weak = 0; u.heat = 0; u.ba = null; u.spin = null; u.rapid = 0; u.mud = u.puff = u.wisp = null; u.crack = 0; u.pep = 0; u.chill = 0; u.ice = 0; u.trail = 0;
      const hit = [...u.by].filter(([, t]) => this.t - t < 8).sort((a, b) => b[1] - a[1]).map(([i]) => this.heroes[i]), foe = (src && src.D && src) || hit[0], help = hit.filter((q) => q !== foe); u.by.clear();
      if (foe) {
        const q = this.size > 1 ? clamp(1 + (u.lv - foe.lv) * 0.22, 0.35, 1.8) : 1; // hạ người mạnh hơn được thưởng nhiều, hạ người yếu hơn được ít
        foe.k++; foe.streak++; foe.st.best = Math.max(foe.st.best, foe.streak); foe.multi = this.t < foe.multiT ? foe.multi + 1 : 1; foe.multiT = this.t + multiGap(foe.multi); foe.st.multi = Math.max(foe.st.multi, foe.multi); this.kills[foe.team]++; this.addXp(foe, (90 + 32 * u.lv) * q); this.pay(foe, Math.round(GOLD.kill * q), u); if (foe.I.p.again === 3) foe.cd = [0, 0, 0, ...foe.cd.slice(3)];
        help.forEach((q) => { q.as++; this.addXp(q, 45 + 16 * u.lv); this.pay(q, GOLD.help, u); });
      }
      this.emit('kill', { team: u.team, u: u.ix, by: foe ? foe.ix : -1, as: help.map((q) => q.ix), x: u.x, z: u.z, m: foe ? foe.multi : 0, s: foe ? foe.streak : 0, cut, one: foe && this.kills.reduce((a, b) => a + b, 0) === 1 ? 1 : 0, ace: foe && this.size > 1 && this.heroes.every((q) => q.team !== u.team || q.dead > 0) ? 1 : 0 });
    } else if (u.b) {
      this.emit('tower', { team: u.team, x: u.x, z: u.z, i: u.tower, by: src ? src.team : -1 }); const own = this.ffa && src ? src.team : -1; // 1v1v1: chỉ đội phá được mới có thưởng
      if (u.tower < 0 && this.ffa) { this.heroes.forEach((h) => { if (h.team === own) { this.addXp(h, 220); this.pay(h, GOLD.tower * 2, u); } }); this.fall(u.team); return; }
      if (u.tower >= 0) this.heroes.forEach((h) => { if (own < 0 ? h.team !== u.team : h.team === own) { this.addXp(h, 110); this.pay(h, GOLD.tower, u); } });
      else if (this.over < 0) { this.over = 1 - u.team; }
    } else if (u.mob) { // quái rừng: người hạ được đủ, đồng đội đứng gần được một phần
      const c = this.camps[u.camp]; c.at = this.t + CAMP_S; c.id = 0; const foe = src && src.D ? src : null; if (!foe) return; foe.cs++; foe.jg = (foe.jg || 0) + 1;
      for (const q of this.mates(foe.team)) if (q === foe || hyp(q.x - u.x, q.z - u.z) < 8) { const k = q === foe ? 1 : 0.4; this.pay(q, Math.round(GOLD[u.kind] * u.g * k), u); this.addXp(q, MIN[u.kind].xp * u.g * k); }
      this.emit('camp', { h: foe.ix, x: u.x, z: u.z, k2: u.kind === 'nam' ? 0 : 1 });
    } else {
      const L = this.heroes.filter((h) => h.team !== u.team && !h.dead && hyp(h.x - u.x, h.z - u.z) < 10), sh = [1, 1, 0.68, 0.54][this.ffa ? 1 : L.length] || 0.54; // đứng chung thì chia bớt kinh nghiệm
      for (const foe of L) { const last = src === foe; if (last) foe.cs++; this.pay(foe, Math.round(GOLD[u.kind] * (last ? 1 : 0.4)), u); /* tự tay hạ: đủ vàng; đứng gần: được một phần */ this.addXp(foe, MIN[u.kind].xp * sh * (last ? 1.4 : 1)); }
    }
  }
  /** 1v1v1: nhà chính sập thì đội đó bị loại; còn một đội thì đội đó thắng */
  fall(team) {
    if (this.gone.includes(team) || this.over >= 0) return; this.gone.push(team);
    for (const b of this.builds) if (b.team === team) b.hp = 0; for (const m of this.minions) if (m.team === team) m.hp = 0;
    for (const h of this.heroes) if (h.team === team) { Object.assign(h, { dead: 999, hp: 0, dash: null, push: null, air: 0, recall: 0, wind: null, spin: null, burn: null, mud: null, puff: null, wisp: null, stun: 0, slow: 0 }); this.home(h); }
    this.shots = this.shots.filter((s) => s.team !== team); this.zones = this.zones.filter((z) => z.team !== team);
    const left = this.fz.map((_, t) => t).filter((t) => !this.gone.includes(t)); this.emit('fall', { team, left: left.length }); if (left.length === 1) this.over = left[0];
  }
  pay(h, v, u) { if (h.I.p.rich) v = Math.round(v * RICH); h.gold += v; h.st.g += v; if (!h.bot) this.emit('gold', { h: h.ix, v, x: u.x, z: u.z }); }
  /** Nâng chiêu, mua / nâng, bán trang bị. Trả về lý do nếu không được */
  upSkill(h, i) { const e = whyNoUp(h.rk, h.pts, h.lv, i); if (e) return e; h.pts--; h.rk[i]++; return null; }
  gear(h, items) { const o = h.I; h.items = items; h.I = sumItems(items, h.ru); const dh = h.I.hp - o.hp; h.max += dh; if (!h.dead) h.hp = Math.max(1, Math.min(h.max, h.hp + Math.max(0, dh))); }
  buy(h, i) { if (!ITEMS[i]) return 'x'; const e = whyNoBuy(h.items, i, h.gold); if (e) return e; const lv = lvOf(h.items, i); h.gold -= ITEMS[i].cost[lv]; this.gear(h, lv ? h.items.map((x) => (x[0] === i ? [i, lv + 1] : x)) : [...h.items, [i, 1]]); this.emit('buy', { h: h.ix, i, lv: lv + 1, x: h.x, z: h.z }); return null; }
  sell(h, i) { if (!ITEMS[i] || !lvOf(h.items, i)) return 'x'; h.gold += sellOf(h.items, i); this.gear(h, h.items.filter((x) => x[0] !== i)); return null; }
  /** Bot tự tiêu điểm và vàng */
  spend(h) { while (h.pts > 0) { const i = [2, 0, 1].filter((q) => !whyNoUp(h.rk, h.pts, h.lv, q)).sort((a, b) => (b === 2) - (a === 2) || h.rk[a] - h.rk[b])[0]; if (i == null) break; this.upSkill(h, i); } const i = suggest(h.hero, h.items); if (i >= 0 && h.gold >= ITEMS[i].cost[lvOf(h.items, i)]) this.buy(h, i); }
  addXp(h, n) {
    h.xp += n;
    while (h.lv < MAXLV && h.xp >= needXp(h.lv)) { h.xp -= needXp(h.lv); h.lv++; h.pts++; h.max += h.D.hpL; h.hp += h.dead ? 0 : h.D.hpL + (h.max - h.hp) * 0.15; h.hp = Math.min(h.hp, h.max); this.emit('lv', { h: h.ix }); }
    if (h.lv >= MAXLV) h.xp = 0;
  }
  slow(u, k, t) { if (u.b) return; if (u.D && u.I.p.hop) k *= 1 - fxOf(u, 'hop'); u.slowK = u.slow > 0 ? Math.max(k, u.slowK) : k; u.slow = Math.max(u.slow || 0, t); }
  stun(u, t) { if (u.b) return; u.stun = Math.max(u.stun || 0, t); if (u.D) { u.wind = null; u.recall = 0; u.spin = null; } }
  /** Cú Ộp, chớp băng: báo cho máy khách vẽ khối băng */
  freeze(u, t) { if (u.b) return; this.stun(u, t); u.ice = Math.max(u.ice || 0, t); }

  // ---------- Ra chiêu ----------
  /** aim: {x,z} hướng hoặc độ lệch so với tướng (đơn vị sân). Trả về lý do nếu chưa dùng được */
  cast(h, i, aim) {
    const S = h.D.sk[i]; if (!S) return 'x';
    const rk = h.rk[i], dm = skDmg(h.hero, i, rk);
    if (h.dead || h.stun > 0 || h.dash || h.air) return 'busy';
    if (!rk) return 'lock';
    if (h.cd[i] > 0) return 'cd';
    let ax = Number(aim && aim.x) || 0, az = Number(aim && aim.z) || 0; const l = hyp(ax, az);
    if (S.kind === 'dir') { if (l < 0.05) { ax = Math.cos(h.a); az = Math.sin(h.a); } else { ax /= l; az /= l; } h.a = Math.atan2(az, ax); }
    if (S.kind === 'spot') { if (l > S.range) { ax *= S.range / l; az *= S.range / l; } if (l > 0.1) h.a = Math.atan2(az, ax); }
    h.cd[i] = cdOf(h.hero, i, rk, h.I.cdr); if (h.I.p.again) { const v = fxOf(h, 'again'); for (const q of [0, 1, 2]) if (q !== i && h.cd[q] > 0) { this.note(h, 'sach', Math.min(v, h.cd[q])); h.cd[q] = Math.max(0, h.cd[q] - v); } } h.recall = 0; h.wind = null; h.hide = 0; h.reveal = 1.2;
    this.emit('cast', { h: h.ix, i, x: h.x, z: h.z, ax, az });
    const A = this.atkOf(h), aid = (1 + h.I.sk) * h.aid, { x: px, z: pz } = this.map.clamp({ x: h.x + ax, z: h.z + az }), P = dm + A * SKA[h.hero][i], near = (r) => this.mates(h.team).filter((u) => hyp(u.x - h.x, u.z - h.z) < r);
    const zone = (k, t, o) => this.zones.push({ id: this.n++, k, team: h.team, x: px, z: pz, r: S.w, t, h, ...o }), shot = (k, sp, o) => this.shots.push({ id: this.n++, k, team: h.team, x: h.x + ax * 0.6, z: h.z + az * 0.6, vx: ax * sp, vz: az * sp, t: S.range / sp, w: S.w, src: h, ...o });
    const leap = () => { h.air = S.air; h.airT = S.air; h.airFrom = { x: h.x, z: h.z }; h.airTo = { x: px, z: pz }; };
    if (h.hero === 'heo') {
      if (i === 0) h.dash = { vx: ax * 17, vz: az * 17, t: S.range / 17, hit: new Set(), dmg: P, ram: true };
      if (i === 1) {
        h.sh = 0; this.shield(h, mudSh(rk, h.max) * h.aid, 3); h.mud = { t: 2.5, dmg: P };
      }
      if (i === 2) { leap(); zone('slam', S.air, { dmg: P, stun: 0.9 }); }
    } else if (h.hero === 'meo') {
      if (i === 0) shot('fish', 17, { dmg: P, slow: 0.35 });
      if (i === 1) { h.dash = { vx: ax * 16, vz: az * 16, t: S.range / 16 }; h.buff = dm; h.buffT = 4; h.acd = 0; }
      if (i === 2) zone('rain', 3, { next: 2.5, dmg: P });
    } else if (h.hero === 'tho') {
      if (i === 0) shot('carrot', 16, { dmg: P, slow: 0.3, hit: new Set() });
      if (i === 1) near(S.w).forEach((u) => { this.heal(u, (dm + u.max * 0.035) * aid, h); u.haste = 1.6; u.hasteK = 0.25; });
      if (i === 2) zone('garden', 4.2, { next: 3.9, dmg: dm });
    } else if (h.hero === 'gau') {
      if (i === 0) zone('honey', 3.4, { next: 3, dmg: P });
      if (i === 1) { near(S.w).forEach((u) => this.shield(u, (dm + h.max * 0.05) * aid, 3.5, h)); this.foes(h.team, 1).forEach((u) => { if (!u.b && hyp(u.x - h.x, u.z - h.z) < 3 + u.r) this.slow(u, 0.35, 1.5); }); }
      if (i === 2) shot('wave', 13, { dmg: P, stun: 1.1, hit: new Set() });
    } else if (h.hero === 'cao') {
      if (i === 0) shot('fire', 15, { dmg: P, boom: S.boom });
      if (i === 1) h.wisp = { n: 3, t: 6, next: 0.45, dmg: P };
      if (i === 2) zone('meteor', 0.95, { dmg: P, slow: 0.45 });
    } else if (h.hero === 'soc') {
      if (i === 0) h.dash = { vx: ax * 17, vz: az * 17, t: S.range / 17, hit: new Set(), dmg: P };
      if (i === 1) { h.hide = hideT(rk); h.reveal = 0; h.haste = h.hide; h.hasteK = 0.3; h.buff = dm; h.buffT = h.hide + 2.5; h.acd = 0; }
      if (i === 2) { leap(); zone('nut', S.air, { dmg: P }); }
    } else if (h.hero === 'vit') {
      if (i === 0) shot('snipe', 24, { dmg: P, far: 0.6, pass: new Set() });
      if (i === 1) { const own = this.zones.filter((z) => z.k === 'trap' && z.h === h); if (own.length > 1) this.zones.splice(this.zones.indexOf(own[0]), 1); zone('trap', 30, { dmg: P }); }
      if (i === 2) shot('egg', 15, { dmg: P, boom: S.boom, fly: 1, exec: 0.5, stun: 0.4 });
    } else if (h.hero === 'coc') {
      if (i === 0) shot('tongue', 21, { dmg: P, fly: 1, yank: 1 });
      if (i === 1) h.puff = { t: 1.5, dmg: P };
      if (i === 2) { this.shield(h, croakSh(rk, h.max) * h.aid, 3.5); zone('croak', 0.35, { dmg: P, stun: 0.9 }); }
    } else if (h.hero === 'nhim') {
      if (i === 0) { const seen = new Map(), a0 = Math.atan2(az, ax); for (const q of [-0.44, -0.22, 0, 0.22, 0.44]) shot('quill', 18, { x: h.x + Math.cos(a0 + q) * 0.6, z: h.z + Math.sin(a0 + q) * 0.6, vx: Math.cos(a0 + q) * 18, vz: Math.sin(a0 + q) * 18, dmg: P, seen, hit: new Set() }); }
      if (i === 1) h.spin = { t: 2.4, next: 2.4, dmg: P };
      if (i === 2) zone('spikes', 0.6, { dmg: P, stun: 0.8 });
    } else if (h.hero === 'cut') {
      if (i === 0) shot('snow', 14, { dmg: P, slow: 0.35, hit: new Set() });
      if (i === 1) this.wall(h, px, pz, P);
      if (i === 2) zone('blizz', 2.6, { next: 2.5, dmg: P });
    }
    return null;
  }
  /** Tường băng: 5 khối xếp ngang hướng ngắm, trồi lên trúng ai thì đau và chậm */
  wall(h, x, z, dmg) {
    const a = h.a + Math.PI / 2, ux = Math.cos(a), uz = Math.sin(a), L = [-2, -1, 0, 1, 2].map((q) => ({ x: x + ux * q * 1.35, z: z + uz * q * 1.35 }));
    this.foes(h.team, 1).forEach((u) => { if (!u.b && L.some((p) => hyp(p.x - u.x, p.z - u.z) < 0.9 + u.r)) { this.hurt(u, dmg, h, 's'); this.slow(u, 0.4, 1.4); } });
    L.forEach((p) => this.zones.push({ id: this.n++, k: 'wall', team: h.team, x: p.x, z: p.z, r: 0.75, t: 3, h })); this.emit('slam', { x, z, r: 3.3, k2: 10 });
  }
  /** Nổ quanh tướng h (khiên bùn vỡ, bụng xì hơi). push: thổi văng ra xa */
  burst(h, w, dmg, k2, slow, push = 0) {
    this.foes(h.team, 1).forEach((u) => {
      const dx = u.x - h.x, dz = u.z - h.z, l = hyp(dx, dz); if (l > w + u.r) return; this.hurt(u, dmg, h, 's'); if (u.b || u.hp <= 0) return; this.slow(u, slow, 1.5);
      if (push) { const q = 1 / Math.max(l, 0.1); if (u.D) { u.dash = null; u.wind = null; u.push = { vx: dx * q * push / 0.22, vz: dz * q * push / 0.22, t: 0.22 }; } else { u.x += dx * q * push * 0.7; u.z += dz * q * push * 0.7; } }
    }); this.emit('slam', { x: h.x, z: h.z, r: w, k2 });
  }
  target(h) { // đánh thường: ưu tiên mục tiêu đang đánh, rồi tướng, lính sắp chết, lính gần, trụ
    const R = h.D.range, A = this.atkOf(h), L = this.foes(h.team).map((u) => ({ u, id: u.id, hero: !!u.D, b: u.b, mob: u.mob, hp: u.hp, d: hyp(u.x - h.x, u.z - h.z) - u.r })).filter((o) => o.d < R + CHASE);
    if (!L.length) return null; const score = (o) => aimScore(o, R, A, h.tgt);
    return L.sort((a, b) => score(a) - score(b))[0];
  }

  // ---------- Một nhịp ----------
  step() {
    if (this.over >= 0) return;
    const dt = DT; this.t += dt;
    if (this.t >= this.waveAt) { this.waveAt += WAVE_S; this.spawnWave(); }
    for (const h of this.heroes) { this.stepHero(h, dt); if (this.over >= 0) return; } // nhà chính vừa sập giữa nhịp thì dừng luôn
    this.sight(); this.stepCamps(dt); this.stepMinions(dt); this.stepTowers(dt); this.stepFount(dt); this.stepShots(dt); this.stepZones(dt);
    this.fruit.forEach((f) => { if (this.t < f.at) return; const h = this.heroes.find((q) => !q.dead && !q.air && hyp(q.x - f.x, q.z - f.z) < 1.1); if (h) { f.at = this.t + 28; this.heal(h, 60 + h.max * 0.14); } });
    this.minions = this.minions.filter((m) => m.hp > 0);
    while (this.fx.length && this.t - this.fx[0].at > 0.45) this.fx.shift();
  }
  spawnWave() {
    const g = 1 + Math.min(4, this.t / 170 + Math.max(0, this.t - 330) / 90);
    const M = this.map, w = this.waveN++, on = this.fz.map((_, t) => t).filter((t) => !this.gone.includes(t)); if (this.ffa) this.mark = on.length > 2 && w > 1 ? (this.first + [0, 1, 2, 2, 1, 0][((w >> 1) - 1) % 6]) % 3 : -1; // 1v1v1: cứ 2 đợt lính lại có một nhà bị hai nhà kia cùng dồn lính vào, lượt đi rồi lượt về cho công bằng
    for (let team = 0; team < M.n; team++) {
      if (this.gone.includes(team)) continue; let to = (team + 1 + (w % (M.n - 1))) % M.n; if (this.ffa && this.mark >= 0 && this.mark !== team) to = this.mark; if (this.gone.includes(to)) to = 3 - team - to;
      ['mel', 'mel', 'mel', 'ran', 'ran', ...(this.size > 1 ? ['ran'] : [])].forEach((kind, i) => { const D = MIN[kind], lane = [-0.9, 0.9, 0, -0.7, 0.7, 0][i], hp = Math.round(D.hp * g); this.minions.push({ id: this.n++, kind, team, to, ...M.pos(team, M.nexus - 2.5 + i * 0.85, lane), lane, a: M.rot(team), r: D.r, hp, max: hp, atk: D.atk * (1 + (g - 1) * 0.8), cd: 0, armor: 0, slow: 0, stun: 0, tgt: 0, look: 0 }); });
    }
  }
  /** Quái rừng: đứng yên trong hang, ai đánh thì đuổi theo đánh lại; bị kéo ra xa hoặc mất dấu thì chạy về và hồi đầy máu */
  stepCamps(dt) {
    this.camps.forEach((c, ix) => {
      if (c.id || this.t < c.at) return; const M = MIN[c.kind], g = 1 + Math.min(1.6, this.t / 300), hp = Math.round(M.hp * g); c.id = this.n++;
      this.minions.push({ id: c.id, mob: 1, camp: ix, g: 1 + (g - 1) * 0.6, kind: c.kind, team: MOB, x: c.x, z: c.z, a: c.a, r: M.r, hp, max: hp, atk: M.atk * g, cd: 0, armor: M.armor, slow: 0, stun: 0, tgt: 0 });
    });
    for (const m of this.minions) {
      if (!m.mob || m.hp <= 0) continue; const M = MIN[m.kind], c = this.camps[m.camp]; for (const k of ['slow', 'chill', 'ice', 'cd']) if (m[k] > 0) m[k] -= dt; if (m.stun > 0) { m.stun -= dt; continue; }
      const u = m.tgt ? this.heroes.find((h) => h.id === m.tgt && !h.dead && !h.air && !h.hid) : null, gap = (p, q) => hyp(p.x - q.x, p.z - q.z); if (m.tgt && (!u || gap(u, c) > 7 || gap(m, c) > 5.5)) { m.tgt = 0; m.home = true; }
      const to = m.home ? c : u; if (!to) continue; const dx = to.x - m.x, dz = to.z - m.z, d = hyp(dx, dz) || 1;
      if (m.home) { m.hp = Math.min(m.max, m.hp + m.max * 0.35 * dt); if (d < 0.3) { m.home = false; m.hp = m.max; m.a = c.a; continue; } } else { m.a = Math.atan2(dz, dx); if (d - u.r <= M.range) { if (!(m.cd > 0)) { m.cd = 1.3; m.hitAt = this.t; this.hurt(u, m.atk, m); } continue; } }
      m.a = Math.atan2(dz, dx); this.walk(m, dx / d, dz / d, M.speed * (m.home ? 1.6 : m.slow > 0 ? 1 - m.slowK : 1), dt, this.solids());
    }
  }
  /** Chiêu còn đang chạy trên người: khiên bùn, bụng phồng, đốm lửa */
  stepBody(h, dt) {
    if (h.mud && ((h.mud.t -= dt) <= 0 || h.sh <= 0)) { const m = h.mud; h.mud = null; h.sh = 0; this.burst(h, h.D.sk[1].w, m.dmg, 11, 0.4); }
    if (h.puff && (h.puff.t -= dt) <= 0) { const p = h.puff; h.puff = null; this.burst(h, h.D.sk[1].w, p.dmg, 12, 0.3, 3.4); }
    if (h.wisp) {
      const W = h.wisp; W.t -= dt; W.next -= dt; if (W.t <= 0) { h.wisp = null; return; } if (W.next > 0) return;
      const d = (u) => hyp(u.x - h.x, u.z - h.z) - u.r, u = this.foes(h.team).filter((q) => !q.b && d(q) < h.D.sk[1].w && (!q.mob || q.tgt)).sort((a, b) => d(a) - (a.D ? 6 : 0) - d(b) + (b.D ? 6 : 0))[0]; if (!u) return;
      W.next = 0.3; this.shots.push({ id: this.n++, k: 'wisp', team: h.team, x: h.x, z: h.z, to: u.id, sp: 13, src: h, dmg: W.dmg, sk: 1 }); if (--W.n <= 0) h.wisp = null;
    }
  }
  stepHero(h, dt) {
    const dec = (k) => { if (h[k] > 0) h[k] = Math.max(0, h[k] - dt); };
    h.cd = h.cd.map((c) => Math.max(0, c - dt)); h.hitT += dt; dec('hitHero'); dec('swing'); dec('haste'); dec('hide'); dec('reveal'); dec('shell'); dec('rcd'); dec('weak'); dec('heatT'); dec('starT'); dec('rapid'); dec('crack'); dec('pep'); dec('chill'); dec('ice'); dec('boomT'); if (!(h.heatT > 0)) h.heat = 0; if (this.t > 8) { const v = GOLD.tick * dt * (h.I.p.rich ? RICH : 1); h.gold += v; h.st.g += v; } if (h.bot) this.spend(h);
    if (h.dead > 0) {
      if (this.gone.includes(h.team)) return;
      h.dead -= dt;
      if (h.dead <= 0) { h.dead = 0; h.hp = h.max; this.home(h); h.by.clear(); h.air = 0; this.emit('spawn', { h: h.ix }); }
      return;
    }
    if (h.sh > 0) { h.shT -= dt; if (h.shT <= 0) h.sh = 0; }
    if (h.buff > 0) { h.buffT -= dt; if (h.buffT <= 0) h.buff = 0; }
    dec('slow'); dec('stun'); dec('acd'); this.stepBody(h, dt); if (h.dead || this.over >= 0) return;
    h.hp = Math.min(h.max, h.hp + dt * (2 + h.lv * 0.5) * (h.hitT > 6 ? 2.5 : 1));
    if (h.I.p.regen && h.hitT > 4) this.mend(h, h.max * fxOf(h, 'regen') * dt, h, 'tim');
    if (h.I.p.burn && !h.hid && !h.air && (h.auraT -= dt) <= 0) { h.auraT = 0.5; const v = (fxOf(h, 'burn') + (h.I.p.burn === 3 ? h.max * 0.006 : 0)) / 2; this.foes(h.team).forEach((u) => { if (!u.b && hyp(u.x - h.x, u.z - h.z) < AURA_R + u.r) this.hurt(u, v * (u.D ? 1 : 1.4), h, 'i', 'lua'); }); if (h.dead) return; }
    if (hyp(h.x - this.fz[h.team].x, h.z - this.fz[h.team].z) < 3.4) h.hp = Math.min(h.max, h.hp + h.max * 0.16 * dt);
    if (h.dead) return;
    if (h.spin && !h.air) { const P = h.spin; P.t -= dt; if (P.t <= P.next) { P.next -= 0.4; this.foes(h.team, 1).forEach((u) => { if (!u.b && hyp(u.x - h.x, u.z - h.z) < h.D.sk[1].w + u.r * 0.6) { this.hurt(u, P.dmg, h, 's'); this.emit('hit', { x: u.x, z: u.z, w: 1, fx: h.x, fz: h.z }); } }); if (h.dead) return; } if (h.spin && P.t <= 0) h.spin = null; }
    if (h.burn) { const b = h.burn; b.t -= dt; if (b.t <= b.next) { b.next -= 0.5; const v = h.sh; h.sh = 0; this.hurt(h, b.d, b.h, 't'); if (h.dead) return; h.sh = v; } if (b.t <= 0) h.burn = null; }
    const sol = this.solids(h.team);
    if (h.air > 0) { h.air -= dt; const k = clamp(1 - h.air / h.airT, 0, 1); h.x = h.airFrom.x + (h.airTo.x - h.airFrom.x) * k; h.z = h.airFrom.z + (h.airTo.z - h.airFrom.z) * k; if (h.air <= 0) { h.air = 0; this.walk(h, 0, 0, 0, dt, sol); } return; }
    if (h.push) { h.push.t -= dt; h.x += h.push.vx * dt; h.z += h.push.vz * dt; this.walk(h, 0, 0, 0, dt, sol); if (h.push.t <= 0) h.push = null; }
    if (h.dash) {
      const D = h.dash; D.t -= dt; h.x += D.vx * dt; h.z += D.vz * dt; this.walk(h, 0, 0, 0, dt, sol);
      if (D.hit) for (const u of this.foes(h.team, 1)) {
        if (u.b || D.hit.has(u.id) || hyp(u.x - h.x, u.z - h.z) > u.r + 1) continue;
        D.hit.add(u.id); this.hurt(u, D.dmg, h, 's'); if (!D.ram) { this.emit('hit', { x: u.x, z: u.z, w: 1, fx: h.x, fz: h.z }); continue; } this.stun(u, u.D ? 0.75 : 0.5);
        if (u.D) { u.push = { vx: D.vx * 0.5, vz: D.vz * 0.5, t: 0.22 }; D.t = 0; this.emit('ram', { x: u.x, z: u.z, ax: D.vx / 17, az: D.vz / 17 }); }
      }
      if (D.t <= 0) h.dash = null;
      return;
    }
    if (h.stun > 0) return;
    if (h.bot) this.think(h, dt);
    if (h.dash || h.air || h.dead) return;
    const I = h.inp, moving = hyp(I.mx, I.mz) > 0.12;
    if (h.recall > 0) {
      if (moving || I.atk) h.recall = 0;
      else { h.recall -= dt; if (h.recall <= 0) { h.recall = 0; this.home(h); this.emit('spawn', { h: h.ix }); } return; }
    }
    if (h.wind) { h.wind.t -= dt; if (h.wind.t <= 0) { const u = this.byId(h.wind.id); h.wind = null; if (u) this.strike(h, u); } } // đã vung tay là ra đòn, không bị mất đòn
    let mx = I.mx, mz = I.mz;
    const auto = !h.bot && !I.atk && !moving; // đứng yên thì tự đánh mục tiêu trong tầm (không tự đánh công trình, không tự gây sự dưới trụ địch)
    if ((I.atk || auto) && !h.wind && !h.spin) {
      const T = this.target(h);
      if (T && !(auto && (T.d > h.D.range || T.u.b || (T.u.mob && T.u.tgt !== h.id) || (T.u.D && this.builds.some((b) => b.team !== h.team && b.hp > 0 && hyp(b.x - h.x, b.z - h.z) < twOf(b).range + 1))))) {
        h.tgt = T.u.id;
        if (T.d <= h.D.range) { if (h.acd <= 0) { h.a = Math.atan2(T.u.z - h.z, T.u.x - h.x); h.acd = atkGap(h.D, h.lv, this.asOf(h)); h.wind = { t: 0.16, id: T.u.id }; h.swing = 0.34; h.hide = 0; h.reveal = 1.2; this.emit('atk', { h: h.ix, to: T.u.id, x: T.u.x, z: T.u.z }); } }
        else if (!moving) { const l = hyp(T.u.x - h.x, T.u.z - h.z); mx = (T.u.x - h.x) / l; mz = (T.u.z - h.z) / l; }
      }
    }
    if (h.wind) { const k = windK(h.D); mx *= k; mz *= k; } if (h.I.p.hop && moving) this.note(h, 'giay', h.D.speed * h.I.sp * dt);
    if (hyp(mx, mz) > 0.12) { if (!h.wind) h.a = Math.atan2(mz, mx); this.walk(h, mx, mz, this.speedOf(h), dt, sol); }
  }
  strike(h, u) {
    h.hits = (h.hits + 1) % 4; const big = h.I.p.four && !h.hits ? 1 + fxOf(h, 'four') : 0, dmg = (this.atkOf(h) + h.buff) * (big || 1), z = h.I.p.zap && !u.b && ++h.zapN >= 4; if (z) h.zapN = 0; h.buff = 0;
    if (h.D.range < 3) { if (hyp(u.x - h.x, u.z - h.z) - u.r < h.D.range + 0.8) this.land(h, u, dmg, 1, h.x, h.z, big, z); } else this.shots.push({ id: this.n++, k: BALL[h.hero], team: h.team, x: h.x, z: h.z, to: u.id, sp: 17, src: h, dmg, big, zap: z });
  }
  stepMinions(dt) {
    const L = this.minions;
    for (const m of L) {
      if (m.hp <= 0 || m.mob) continue;
      if (m.slow > 0) m.slow -= dt; if (m.chill > 0) m.chill -= dt; if (m.ice > 0) m.ice -= dt; m.cd -= dt;
      if (m.stun > 0) { m.stun -= dt; continue; }
      const M = MIN[m.kind]; m.look -= dt; let u = m.tgt ? this.byId(m.tgt) : null;
      if (u && (u.air || u.hid)) u = null;
      if (!u || m.look <= 0) {
        m.look = 0.5;
        const foe = this.heroes.find((q) => q.team !== m.team && !q.dead && !q.air && !q.hid && q.hitHero > 0 && hyp(q.x - m.x, q.z - m.z) < 6), help = foe && this.mates(m.team).some((q) => hyp(q.x - m.x, q.z - m.z) < 7);
        let best = null, bd = 6.2;
        if (help) best = foe; else for (const q of this.foes(m.team)) { if (q.mob || (this.ffa && q.to === m.to && q.lane != null)) continue; const d = hyp(q.x - m.x, q.z - m.z) - q.r + (q.D ? 1.8 : 0); if (d < bd) { bd = d; best = q; } }
        u = best; m.tgt = u ? u.id : 0;
      }
      if (this.gone.includes(m.to)) m.to = 3 - m.team - m.to; const go = this.map.steer(m.team, m.to, m, m.lane); let gx = go.x, gz = go.z;
      if (u) {
        const dx = u.x - m.x, dz = u.z - m.z, d = hyp(dx, dz) || 1; m.a = Math.atan2(dz, dx);
        if (d - u.r <= M.range) { gx = 0; gz = 0; if (m.cd <= 0) { m.cd = 1.25; m.hitAt = this.t; if (m.kind === 'mel') this.hurt(u, m.atk * (u.b ? 1.6 : 1), m); else this.shots.push({ id: this.n++, k: 'dot', team: m.team, x: m.x, z: m.z, to: u.id, sp: 11, src: m, dmg: m.atk * (u.b ? 1.6 : 1) }); } } else { gx = dx / d; gz = dz / d; }
      } else m.a = Math.atan2(gz, gx);
      for (const q of L) { if (q === m || q.mob) continue; const dx = m.x - q.x, dz = m.z - q.z, d = hyp(dx, dz); if (d < 0.85) { const f = (0.85 - d) * 1.7; gx += d > 0.01 ? (dx / d) * f : 0.1; gz += d > 0.01 ? (dz / d) * f : (m.id % 2 ? f : -f); } }
      for (const b of this.builds) { if (b.hp <= 0 || (u && u.id === b.id)) continue; const dx = m.x - b.x, dz = m.z - b.z, d = hyp(dx, dz); if (d < b.r + 1.1) { const n = this.map.side(b.team), q = (dx * n.x + dz * n.z >= 0 ? 1 : -1) * 1.3; gx += n.x * q; gz += n.z * q; } }
      const l = hyp(gx, gz); if (l > 0.05) this.walk(m, l > 1 ? gx / l : gx, l > 1 ? gz / l : gz, M.speed * (m.slow > 0 ? 1 - m.slowK : 1), dt, this.solids(m.team));
    }
  }
  stepTowers(dt) {
    for (const b of this.builds) {
      if (b.hp <= 0) continue; const W = twOf(b);
      b.cd -= dt;
      const gap = (u) => hyp(u.x - b.x, u.z - b.z), inR = (u) => u && !u.air && !u.hid && gap(u) - u.r < W.range, far = (u) => this.map.out(b.team, u), near = (L) => L.sort((p, q) => gap(p) - gap(q))[0];
      const H = this.heroes.filter((q) => q.team !== b.team && !q.dead && inR(q)); let u = b.tgt ? this.byId(b.tgt) : null; if (!inR(u)) u = null;
      // Tướng băng trụ = vừa đánh tướng nhà, hoặc đã vượt qua trụ, hoặc áp sát tướng nhà đang nép trụ → bắn tướng đó trước, bỏ qua lính. Đã nhắm tướng nào thì bắn tới khi họ ra khỏi tầm
      if (!(u && u.D)) { const dive = near(H.filter((q) => q.hitHero > 0 || far(q) - far(b) > 0.8 || this.mates(b.team).some((m) => gap(m) < W.range && hyp(m.x - q.x, m.z - q.z) < 3.2))); if (dive) u = dive; }
      if (!u) u = near(this.minions.filter((m) => m.team !== b.team && !m.mob && m.hp > 0 && inR(m))) || near(H);
      if ((u ? u.id : 0) !== b.tgt) { b.tgt = u ? u.id : 0; b.heat = 0; }
      if (u && b.cd <= 0) { b.cd = W.cd; const A = W.atk * (0.7 + 0.3 * this.size), dmg = u.D ? A * (1 + 0.3 * b.heat) : A * 1.1; if (u.D) b.heat = Math.min(4, b.heat + 1); this.shots.push({ id: this.n++, k: 'orb', team: b.team, x: b.x, z: b.z, to: u.id, sp: 13, src: b, dmg }); }
    }
  }
  /** Bệ hồi máu tự vệ: phóng sét vào mọi tướng địch và lính địch trong vòng, mỗi nhịp một đau hơn, bỏ qua giáp */
  stepFount(dt) {
    this.fz.forEach((F, team) => {
      F.cd -= dt; if (F.cd > 0 || this.gone.includes(team)) return; const inn = (u) => hyp(u.x - F.x, u.z - F.z) - u.r < FT.range, L = this.heroes.filter((h) => h.team !== team && !h.dead && !h.air && inn(h)), M = this.minions.filter((m) => m.team !== team && !m.mob && m.hp > 0 && inn(m)).slice(0, 2);
      if (!L.length && !M.length) { F.on.clear(); return; } F.cd = FT.cd; for (const k of [...F.on.keys()]) if (!L.some((h) => h.ix === k)) F.on.delete(k);
      for (const u of [...L, ...M]) { const n = u.D ? F.on.get(u.ix) || 0 : 0; if (u.D) { F.on.set(u.ix, n + 1); u.hide = 0; u.reveal = 1.2; } this.emit('fount', { t: team, u: u.D ? u.ix : -1, x: u.x, z: u.z, n }); this.hurt(u, u.D ? (90 + u.max * 0.13) * (1 + 0.4 * n) : 400, null, 't'); }
    });
  }
  stepShots(dt) {
    this.shots = this.shots.filter((s) => {
      if (s.to) {
        const u = this.byId(s.to); if (!u) return false;
        const dx = u.x - s.x, dz = u.z - s.z, d = hyp(dx, dz), st = s.sp * dt;
        if (d <= st + 0.35 && s.sk) { this.hurt(u, s.dmg, s.src, 's'); this.slow(u, 0.15, 0.8); this.emit('splash', { x: u.x, z: u.z, k2: 7 }); return false; }
        if (d <= st + 0.35) { if (s.src.D) { this.land(s.src, u, s.dmg, HITW[s.k], s.x, s.z, s.big, s.zap); return false; } this.hurt(u, s.dmg, s.src); this.emit('hit', { x: u.x, z: u.z, w: HITW[s.k] || 0, fx: s.x, fz: s.z }); return false; }
        s.x += (dx / d) * st; s.z += (dz / d) * st; return true;
      }
      s.t -= dt; s.x += s.vx * dt; s.z += s.vz * dt;
      const boom = () => { this.foes(s.team, 1).forEach((u) => { if (!u.b && hyp(u.x - s.x, u.z - s.z) < s.boom + u.r * 0.6) { this.hurt(u, s.dmg * (s.exec && u.D ? 1 + s.exec * (1 - u.hp / u.max) : 1), s.src, 's'); if (s.stun) this.stun(u, s.stun); } }); this.emit('boom', { x: s.x, z: s.z, r: s.boom, ...(s.k === 'egg' ? { k2: 1 } : {}) }); return false; };
      for (const u of this.foes(s.team, 1)) if (!u.b && !(s.hit && s.hit.has(u.id)) && hyp(u.x - s.x, u.z - s.z) < u.r + s.w) {
        if (s.fly && !u.D) continue; // bay vượt qua lính
        if (s.boom) return boom();
        if (s.pass && !u.D) { if (!s.pass.has(u.id)) { s.pass.add(u.id); this.hurt(u, s.dmg, s.src, 's'); this.emit('splash', { x: u.x, z: u.z, k2: 3 }); } continue; }
        if (s.far) { const S = s.src.D.sk[0], q = 1 - Math.max(0, s.t) * hyp(s.vx, s.vz) / S.range; this.hurt(u, s.dmg * (1 + s.far * q), s.src, 's'); this.emit('splash', { x: u.x, z: u.z, k2: 3, big: q > 0.6 ? 1 : 0 }); return false; }
        if (s.yank) { this.hurt(u, s.dmg, s.src, 's'); const h = s.src, a = Math.atan2(u.z - h.z, u.x - h.x), T = 0.26, tx = h.x + Math.cos(a) * (h.r + u.r + 0.2), tz = h.z + Math.sin(a) * (h.r + u.r + 0.2); if (u.hp > 0) { u.dash = null; u.push = { vx: (tx - u.x) / T, vz: (tz - u.z) / T, t: T }; this.stun(u, 0.55); } this.emit('yank', { h: h.ix, u: u.ix, x: u.x, z: u.z }); return false; }
        if (s.seen) { const n = s.seen.get(u.id) || 0; s.seen.set(u.id, n + 1); s.hit.add(u.id); this.hurt(u, s.dmg * (n ? 0.4 : 1), s.src, 's'); this.slow(u, 0.2, 1); this.emit('splash', { x: u.x, z: u.z, k2: 4 }); continue; }
        this.hurt(u, s.dmg, s.src, 's'); if (s.slow) this.slow(u, s.slow, 1.5); if (s.stun) this.stun(u, s.stun);
        this.emit('splash', { x: u.x, z: u.z, k2: { fish: 0, carrot: 1, wave: 2, snow: 5 }[s.k] }); if (!s.hit) return false; s.hit.add(u.id);
      }
      if (s.boom && s.t <= 0) return boom();
      return s.t > 0 && this.map.outside(s) < 3.6;
    });
  }
  stepZones(dt) {
    this.zones = this.zones.filter((z) => {
      z.t -= dt;
      const area = (f) => this.foes(z.team, 1).forEach((u) => { if (hyp(u.x - z.x, u.z - z.z) < z.r + u.r * 0.6) f(u); });
      if (LAND[z.k] != null && z.t <= 0) { // rơi xuống / bùng lên một lần
        if (['slam', 'nut', 'croak'].includes(z.k) ? !z.h.dead : true) { area((u) => { this.hurt(u, z.dmg * (z.k === 'nut' && u.D && u.hp < u.max * 0.4 ? 1.5 : 1), z.h, 's'); if (z.stun) this.stun(u, z.stun); if (z.slow) this.slow(u, z.slow, 1.5); }); this.emit('slam', { x: z.x, z: z.z, r: z.r, k2: LAND[z.k] }); }
        return false;
      }
      if (z.k === 'garden' && z.t <= z.next) { z.next -= 0.5; this.mates(z.team).forEach((u) => { if (hyp(u.x - z.x, u.z - z.z) < z.r + 0.3 && u.hp < u.max) this.heal(u, z.dmg * (1 + z.h.I.sk) * z.h.aid, z.h); }); area((u) => { this.hurt(u, z.dmg * 0.7, z.h, 's'); this.slow(u, 0.3, 0.7); }); }
      if (z.k === 'honey' && z.t <= z.next) { if (z.next === 3) { area((u) => this.hurt(u, z.dmg, z.h, 's')); this.emit('slam', { x: z.x, z: z.z, r: z.r, k2: 4 }); } z.next -= 0.25; area((u) => this.slow(u, 0.45, 0.45)); }
      if (z.k === 'rain' && z.t <= z.next) { z.next -= 0.4; area((u) => { this.hurt(u, z.dmg, z.h, 's'); this.slow(u, 0.3, 0.6); }); this.emit('drop', { x: z.x, z: z.z, r: z.r }); }
      if (z.k === 'trap' && z.t < 29.4) { // lính bước qua không sao, tướng và quái thì dính
        const u = this.foes(z.team, 1).find((q) => (q.D || (q.mob && q.tgt)) && hyp(q.x - z.x, q.z - z.z) < z.r + q.r * 0.6);
        if (u) { this.hurt(u, z.dmg, z.h, 's'); this.slow(u, 0.96, 1.3); if (u.D) { u.hide = 0; u.reveal = 1.5; u.dash = null; } z.h.rapid = 3; z.h.acd = 0; this.emit('slam', { x: z.x, z: z.z, r: z.r, k2: 9 }); return false; }
      }
      if (z.k === 'blizz') { if (z.t <= z.next && z.t > 0) { z.next -= 0.5; area((u) => { this.hurt(u, z.dmg, z.h, 's'); this.slow(u, 0.4, 0.7); }); } if (z.t <= 0) { area((u) => this.freeze(u, 1)); this.emit('slam', { x: z.x, z: z.z, r: z.r, k2: 8 }); } }
      return z.t > 0;
    });
  }

  // ---------- Bot ----------
  think(h, dt) {
    const B = h.brain, I = h.inp, M = this.map, R = this.rnd;
    if (h.hp < h.max * 0.3) B.mob = 0; B.t -= dt; if (B.t > 0) return; B.t = 0.13 + R() * 0.12;
    const dd = (u) => hyp(u.x - h.x, u.z - h.z), hpK = h.hp / h.max, K = (u) => u.hp / u.max, foes = this.heroes.filter((q) => q.team !== h.team && !q.dead && !q.air && !q.hid), foe = foes.sort((a, b) => dd(a) + K(a) * 3.5 - dd(b) - K(b) * 3.5)[0], d = foe ? dd(foe) : 99, foeK = foe ? K(foe) : 1;
    const pals = this.mates(h.team).filter((q) => dd(q) < 9), pow = (u) => K(u) * (u.lv + 3 + u.items.reduce((a, x) => a + x[1], 0) * 0.4);
    const go = (x, z) => { const v = M.via(h, { x, z }), dx = v.x - h.x, dz = v.z - h.z, l = hyp(dx, dz); if (l < 0.35) { I.mx = I.mz = 0; } else { I.mx = dx / l; I.mz = dz / l; } }, off = (h.slot - (this.size - 1) / 2) * 1.8;
    const ours = this.minions.filter((m) => m.team === h.team), theirs = this.minions.filter((m) => m.team !== h.team && !m.mob), ok = (i) => h.rk[i] && h.cd[i] <= 0;
    if (!this.ffa) B.e = 1 - h.team; else if (B.e == null || this.gone.includes(B.e) || !ours.some((m) => m.to === B.e)) { const L = ours[0]; B.e = L ? L.to : B.e != null && !this.gone.includes(B.e) ? B.e : this.fz.findIndex((_, t) => t !== h.team && !this.gone.includes(t)); } // sân ba nhà: đi theo đợt lính nhà mình
    const e = B.e, mine = this.ffa ? ours.filter((m) => m.to === e) : ours, fwd = (p) => M.fwd(h.team, e, p), bk = M.back(h.team, h), away = (k) => { I.mx = bk.x; I.mz = bk.z; if (k) { const n = M.side(h.team); I.mx += n.x * k; I.mz += n.z * k; } };
    const home = M.pos(h.team, M.fount, h.hz), dest = this.builds.filter((b) => b.team === e && b.hp > 0).sort((a, b) => M.out(e, a) - M.out(e, b))[0];
    const under = this.builds.find((b) => b.team !== h.team && b.hp > 0 && dd(b) < twOf(b).range + 1.6);
    const tank = under && ours.filter((m) => hyp(m.x - under.x, m.z - under.z) < twOf(under).range).length, H = h.hero, low = pals.some((q) => K(q) < 0.62);
    I.atk = 0; if (this.fz.some((F, t) => t !== h.team && !this.gone.includes(t) && hyp(h.x - F.x, h.z - F.z) < FT.range + 1.6)) return away(); // không lao vào bệ của địch
    if (H === 'tho' && ok(1) && low) { this.cast(h, 1, {}); return; }
    if (H === 'tho' && ok(2) && d < 9 && low) { const q = pals.sort((a, b) => K(a) - K(b))[0]; this.cast(h, 2, { x: q.x - h.x, z: q.z - h.z }); return; }
    if (H === 'gau' && ok(1) && d < 6 && pals.some((q) => q.hitT < 0.8 && K(q) < 0.85)) { this.cast(h, 1, {}); return; }
    if (h.sp.length && R() < 0.4) { // phép bổ trợ: thoát chết trước, rồi mới tới hạ gục
      const S = (id) => { const j = h.sp.indexOf(id); return j >= 0 && h.cd[3 + j] <= 0 ? j : -1; }, use = (id, aim) => { const j = S(id); return j >= 0 && !this.spell(h, j, aim); }, hot = h.hitT < 1 && d < 8;
      if (hot && hpK < 0.4 && (use(3) || use(1) || (d < 5 && use(5)) || (hpK < 0.24 && (use(0, { x: bk.x * 4.5, z: bk.z * 4.5 }) || use(2))))) return;
      if (pals.some((q) => q !== h && K(q) < 0.3 && q.hitT < 1) && use(1)) return;
      if (foe && !under && ((d < 6 && foeK < 0.45 && use(4)) || (d < 4.5 && foeK < 0.6 && hpK > 0.4 && use(5)) || (foeK < 0.2 && hpK > 0.45 && d > h.D.range + 1.5 && d < h.D.range + 5 && (use(2) || use(0, { x: foe.x - h.x, z: foe.z - h.z }))))) return;
    }
    if (B.retreat ? hpK < 0.85 : hpK < 0.26) {
      B.retreat = true;
      if ((H === 'heo' || H === 'soc') && d < 5 && ok(1)) this.cast(h, 1, {});
      if (H === 'meo' && d < 5 && ok(1)) this.cast(h, 1, bk);
      if ((H === 'vit' || H === 'cut') && d < 6 && ok(1)) this.cast(h, 1, { x: (foe.x - h.x) * 0.5, z: (foe.z - h.z) * 0.5 });
      if (H === 'coc' && d < 3.4 && ok(1)) this.cast(h, 1, {});
      if (H === 'soc' && d < 5 && ok(0) && !(h.hide > 0)) this.cast(h, 0, bk);
      if (H === 'cao' && d < 5.5 && ok(1)) this.cast(h, 1, {});
      if (H === 'gau' && d < 5 && ok(0)) this.cast(h, 0, { x: foe.x - h.x, z: foe.z - h.z });
      const safe = d > 13 && h.hitT > 3 && !theirs.some((m) => dd(m) < 8);
      if (safe && hyp(h.x - home.x, h.z - home.z) > 9) { I.mx = I.mz = 0; if (!h.recall) h.recall = 4; return; }
      return go(home.x, home.z);
    }
    B.retreat = false;
    if (under && (!tank || under.tgt === h.id) && !(foeK < 0.18 && d < h.D.range + 1)) { const n = M.side(h.team), l = h.x * n.x + h.z * n.z; return away(this.ffa ? 0 : clamp(-l * 0.2, -0.4, 0.4)); }
    const lead = mine.length ? Math.max(...mine.map(fwd)) : null, spot = (u, l) => { const q = M.at(h.team, e, u, l); return go(q.x, q.z); };
    const duel = foe && d < 9 && !(M.out(foe.team, foe) > 0 && this.builds.some((b) => b.team === foe.team && b.hp > 0 && hyp(b.x - foe.x, b.z - foe.z) < twOf(b).range && !tank)) && !(foe && hyp(foe.x - this.fz[foe.team].x, foe.z - this.fz[foe.team].z) < FT.range + 2);
    const sum = (L) => L.reduce((a, q) => a + pow(q), 0), fight = duel && (sum(pals) > sum(foes.filter((q) => hyp(q.x - foe.x, q.z - foe.z) < 8)) * 0.82 || foeK < 0.3);
    if (foe && d < 11 && R() < 0.5) {
      const miss = () => (R() - 0.5) * 1.6, vx = foe.inp.mx * foe.D.speed, vz = foe.inp.mz * foe.D.speed, aim = (t) => ({ x: foe.x + vx * t - h.x + miss(), z: foe.z + vz * t - h.z + miss() }), use = (i, t) => { this.cast(h, i, aim(t)); return true; }, held = foe.slow > 0 || foe.stun > 0, crowd = foes.filter((q) => hyp(q.x - foe.x, q.z - foe.z) < 3).length > 1;
      const did = H === 'meo' ? (d < 8.5 && ok(0) && use(0, d / 17)) || (d < 7.5 && ok(2) && (held || foeK < 0.55 || crowd) && use(2, 0.3)) || (d < 3 && ok(1) && (this.cast(h, 1, { x: bk.x, z: bk.z + R() - 0.5 }), true))
        : H === 'tho' ? d < 8 && ok(0) && use(0, d / 16)
        : H === 'cao' ? (d < 8.8 && ok(2) && (held || foeK < 0.5 || crowd) && use(2, 0.5)) || (d < 5.6 && ok(1) && (this.cast(h, 1, {}), true)) || (d < 8.2 && ok(0) && use(0, d / 15))
        : H === 'gau' ? (d < 6.8 && ok(0) && fight && use(0, 0.3)) || (d < 7 && ok(2) && fight && (held || crowd || foeK < 0.6) && use(2, d / 13))
        : H === 'vit' ? (d < 11.5 && ok(0) && use(0, d / 24)) || (d < 14 && ok(2) && foeK < 0.5 && use(2, d / 15)) || (d < 6.8 && ok(1) && use(1, 0.55))
        : H === 'cut' ? (d < 8 && ok(2) && (held || foeK < 0.6 || crowd) && use(2, 0.4)) || (d < 8.6 && ok(0) && use(0, d / 14)) || (d < 6.5 && ok(1) && (d < 3.4 ? use(1, 0.1) : fight && foeK < 0.5 && (this.cast(h, 1, { x: (foe.x - h.x) * (1 + 1.6 / d), z: (foe.z - h.z) * (1 + 1.6 / d) }), true)))
        : H === 'coc' ? fight && ((d < 3.6 && ok(2) && (crowd || foeK < 0.75) && (this.cast(h, 2, {}), true)) || (d > 2.6 && d < 7.2 && ok(0) && use(0, d / 21)) || (d < 2.6 && ok(1) && (this.cast(h, 1, {}), true)))
        : H === 'nhim' ? (d < 5 && ok(0) && use(0, d / 18)) || (fight && ((d < 2.6 && ok(1) && (this.cast(h, 1, {}), true)) || (d < 6.3 && ok(2) && (held || foeK < 0.65 || crowd) && use(2, 0.4))))
        : H === 'soc' ? fight && ((d > 3 && d < 8 && ok(1) && (this.cast(h, 1, {}), true)) || (d < 6.3 && ok(2) && foeK < 0.6 && use(2, 0.3)) || (d < 4.8 && ok(0) && !(h.hide > 0) && use(0, d / 17)))
        : fight && ((d < 5.2 && d > 1.6 && ok(0) && use(0, d / 17)) || (d < 3 && ok(1) && (this.cast(h, 1, {}), true)) || (d < 6.8 && ok(2) && (foeK < 0.7 || crowd) && use(2, 0.4)));
      if (did) return;
    }
    if ((H === 'heo' || H === 'nhim') && ok(1) && theirs.filter((m) => dd(m) < (H === 'heo' ? 3 : 2.3)).length >= 3) this.cast(h, 1, {});
    if (H === 'cao' && ok(1) && theirs.filter((m) => dd(m) < 5).length >= 3 && R() < 0.15) this.cast(h, 1, {});
    if (H === 'gau' && R() < 0.2) { const L = theirs.filter((m) => dd(m) < 5.5); if (ok(0) && L.length >= 3 && hpK > 0.4) { this.cast(h, 0, { x: L[1].x - h.x, z: L[1].z - h.z }); return; } }
    if ((H === 'cao' || H === 'tho' || H === 'cut') && ok(0) && R() < 0.12) { const L = theirs.filter((m) => dd(m) < 7.5); if (L.length >= 4) { this.cast(h, 0, { x: L[0].x - h.x, z: L[0].z - h.z }); return; } }
    const f = this.fruit.find((q) => this.t >= q.at && dd(q) < 8); if (f && hpK < 0.7 && d > 5) return go(f.x, f.z);
    const want = h.D.range * 0.85, far = h.D.range > 3;
    if (fight) { I.atk = h.hide > 0 && d > h.D.range ? 0 : 1; if (d > want + foe.r) return go(foe.x, foe.z + (d > 4 ? off * 0.6 : 0)); if (far && d < 3.6) { I.atk = 0; const n = M.side(h.team), q = h.x * n.x + h.z * n.z > 0 ? -1 : 1; return go(h.x + bk.x * 3 + n.x * q, h.z + bk.z * 3 + n.z * q); } I.mx = I.mz = 0; return; }
    if (far && d < 4.2) return away(R() - 0.5);
    if (!theirs.some((q) => dd(q) < 8) || B.mob) { // rảnh tay thì vào rừng nhà mình kiếm thêm; mỗi lúc một bot mỗi đội
      const L = this.minions.filter((q) => q.mob && fwd(q) < 2 && dd(q) < 15).sort((a, b) => dd(a) - dd(b)), q = (B.mob && L.find((x) => x.id === B.mob)) || L[0], busy = this.heroes.some((p) => p !== h && p.bot && p.team === h.team && !p.dead && p.brain.mob);
      if (q && d > 8 && !busy && hpK > (B.mob ? 0.38 : 0.62) && h.lv > 1) {
        B.mob = q.id; I.atk = 1; const v = { x: q.x - h.x, z: q.z - h.z }; if (dd(q) < 6.5 && R() < 0.3 && ok(0) && h.D.sk[0].kind !== 'self') this.cast(h, 0, v); else if (dd(q) < 2.8 && ok(1) && ['heo', 'nhim', 'coc', 'cao'].includes(H)) this.cast(h, 1, {});
        if (dd(q) > want + q.r) return go(q.x, q.z); I.mx = I.mz = 0; return;
      }
    } B.mob = 0;
    const m = theirs.filter((q) => dd(q) < 11).sort((a, b) => a.hp - b.hp || fwd(a) - fwd(b))[0];
    if (m && mine.length) { const dm = dd(m); I.atk = 1; if (dm > want + m.r) { const q = M.back(h.team, m), n = M.side(h.team), l = this.size > 1 ? off * 0.5 : h.team ? 0.5 : -0.5; return go(m.x + (q.x * want) * 0.8 + n.x * l, m.z + (q.z * want) * 0.8 + n.z * l); } I.mx = I.mz = 0; return; }
    if (dest && lead != null && fwd(dest) - lead < twOf(dest).range && !theirs.some((m) => !this.ffa || dd(m) < 9)) { I.atk = 1; const q = want + dest.r; if (dd(dest) > q) return spot(M.out(e, dest), 0.6 + off); I.mx = I.mz = 0; return; }
    if (lead != null) return spot(lead - (far ? 3.2 : 1.8), this.size > 1 ? off : 0.9 * (h.id % 2 ? 1 : -1));
    const own = this.builds.filter((b) => b.team === h.team && b.hp > 0).sort((a, b) => fwd(b) - fwd(a))[0]; spot(fwd(own) + 1.5, off || 1.8);
  }

  // ---------- Bảng tổng kết ----------
  /** who: [{ seat, name, bot }] theo thứ tự tướng. Trả về bảng số liệu gọn để xem lại sau trận */
  /** Hạng của đội: 1 là thắng; trận ba nhà thì ai bị loại sau xếp trên */
  rankOf(t) { const i = this.gone.indexOf(t); return t === this.over ? 1 : !this.ffa || i < 0 ? 2 : this.map.n - i; }
  summary(who = []) {
    const i = Math.round, T = this.heroes, team = (t, f) => T.filter((h) => this.ffa || h.team === t).reduce((a, h) => a + f(h), 0) || 1;
    const pts = T.map((h) => { const s = h.st, t = h.team; return h.k * 2.5 + h.as * 1.6 - h.d * 1.3 + this.size * (7 * (s.dh / team(t, (q) => q.st.dh)) + 3.5 * (s.tk / team(t, (q) => q.st.tk)) + 3 * ((s.hl + s.sd) / team(t, (q) => q.st.hl + q.st.sd)) + 2.5 * (s.db / team(t, (q) => q.st.db))) + (t === this.over ? 3 : 0); });
    const mvp = pts.reduce((b, v, ix) => (T[ix].team === this.over && (b < 0 || v > pts[b]) ? ix : b), -1);
    return { t: i(this.t), win: this.over, kills: this.kills.slice(), size: this.size, ffa: this.ffa, rank: T.map((h) => this.rankOf(h.team)), mvp, rows: T.map((h, ix) => { const s = h.st, it = {}; for (const k in s.it) it[k] = Math.round(s.it[k] * 10) / 10; return { ...(who[ix] || {}), hero: h.hero, team: h.team, lv: h.lv, k: h.k, d: h.d, as: h.as, cs: h.cs, g: i(s.g), dh: i(s.dh), db: i(s.db), dm: i(s.dm), tk: i(s.tk), hl: i(s.hl), sd: i(s.sd), best: s.best, multi: s.multi, src: [s.src.a, s.src.s, s.src.i, s.src.x].map(i), it, items: h.items, sp: h.sp, ru: h.ru, pt: Math.round(pts[ix] * 10) / 10 }; }) };
  }

  // ---------- Hình trận gửi đi (gọn) ----------
  /** full: kèm vàng, chiêu, trang bị (4 khung mới gửi 1 lần cho nhẹ); máy nhận tự ghép phần thiếu từ khung trước */
  snap(full = true) {
    const r = (v) => Math.round(v * 100) / 100, i = Math.round;
    return {
      t: r(this.t),
      h: this.heroes.map((h) => { const q = [r(h.x), r(h.z), r(h.a), i(h.hp), i(h.max), i(h.sh), h.lv, i(h.xp), r(h.dead), h.cd.map(r), (h.stun > 0 ? 1 : 0) | (h.slow > 0 ? 2 : 0) | (h.dash ? 4 : 0) | (h.air ? 8 : 0) | (h.recall > 0 ? 16 : 0) | (h.buff > 0 ? 32 : 0) | (h.swing > 0 ? 64 : 0) | (h.push ? 128 : 0) | (h.hid ? 256 : 0) | (h.hide > 0 ? 512 : 0) | (h.haste > 0 ? 1024 : 0) | (h.burn ? 2048 : 0) | (h.weak > 0 ? 4096 : 0) | (h.heat === 5 ? 8192 : 0) | (h.I.p.four && h.hits === 3 ? 16384 : 0) | (h.I.p.zap && h.zapN === 3 ? 32768 : 0) | (h.I.p.shell && !(h.shell > 0) ? 65536 : 0) | (h.chill > 0 ? 131072 : 0) | (h.crack > 0 ? (h.crackN > 3 ? 786432 : 262144 * Math.min(2, h.crackN)) : 0) | (h.pep > 0 ? 1048576 : 0) | (h.spin ? 2097152 : 0) | (h.ice > 0 ? 4194304 : 0) | (h.rapid > 0 ? 8388608 : 0) | (h.wisp ? 16777216 * h.wisp.n : 0) | (h.puff ? 67108864 : 0) | (h.mud ? 134217728 : 0), h.k, h.d, h.as, r(h.air ? h.air : h.recall), h.castN]; if (full) q.push(Math.floor(h.gold), h.pts, h.rk.slice(), h.items); q.push(r(this.speedOf(h))); return q; }),
      m: this.minions.map((m) => [m.id, MK[m.kind], m.team, r(m.x), r(m.z), r(m.a), r(m.hp / m.max), (this.t - (m.hitAt || -9) < 0.25 ? 1 : 0) | (m.chill > 0 ? 2 : 0) | (m.ice > 0 ? 4 : 0)]),
      b: this.builds.map((b) => i(b.hp)), bt: this.builds.map((b) => b.tgt || 0),
      s: this.shots.map((s) => [s.id, SHK[s.k], s.team, r(s.x), r(s.z), s.vx ? r(Math.atan2(s.vz, s.vx)) : 0]),
      z: this.zones.map((z) => [z.id, ZK[z.k], z.team, r(z.x), r(z.z), z.r, r(z.t)]),
      f: this.fruit.map((f) => (this.t >= f.at ? 1 : 0)), k: this.kills, c: this.camps.map((c) => (c.id ? 0 : Math.ceil(c.at - this.t))), ...(full ? { x: this.heroes.map((h) => [h.cs, i(h.st.dh), i(h.st.tk), i(h.st.hl + h.st.sd)]) } : {}),
      ...(this.gone.length ? { g: this.gone } : {}), ...(this.mark >= 0 ? { mk: this.mark } : {}), e: this.fx.map(({ at, ...e }) => ({ ...e, ...(e.x != null ? { x: r(e.x), z: r(e.z) } : {}) })), over: this.over,
    };
  }
}

/** Cỡ trận chọn được trong phòng */
export const SIZES = [1, 2, 3, 'ffa'];
export class MobaRoom extends BaseRoom {
  static GAME = 'moba';
  static MAX = 6;
  minPlayers() { return 1; } // thiếu người thì bot đánh thay
  start() { this.fill(); return super.start(); }
  /** Chọn cỡ trận: 1, 2, 3 là số người mỗi đội; 'ffa' là 1v1v1. Đông người hơn chỗ thì tự nâng cỡ */
  fit(n) { const v = this.meta.size; this.ffa = v === 'ffa' && n <= 3; this.teams = this.ffa ? 3 : 2; this.size = this.ffa ? 1 : Math.max([1, 2, 3].includes(v) ? v : v === 'ffa' ? 2 : 3, Math.ceil(n / 2)); }
  full() { return this.size * this.teams; }
  /** Đủ người theo cỡ trận: thiếu thì thêm bot, thừa thì mời bot ra. Người thật đông hơn thì tự nâng cỡ trận */
  fill() {
    const S = this.seats; S.forEach((p, i) => { if (p && p.leftMidGame) S[i] = null; });
    this.fit(this.humans().length); const n = this.full(), st = this.state; for (let i = S.length - 1; i >= 0 && this.playerCount() > n; i--) if (S[i] && S[i].isBot) S[i] = null;
    this.state = 'waiting'; while (this.playerCount() < n && !this.addBot()); this.state = st;
  }
  leave(id) { // đối thủ thoát lúc chọn tướng: ai còn lại đã sẵn sàng thì vào trận luôn, bot đánh thay
    super.leave(id); if (this.state === 'playing' && this.g && this.g.phase === 'pick' && this.humans().some((p) => p.connected && !p.leftMidGame)) this.tryGo();
  }
  inGame(s) { return !!(this.g && this.g.picks && this.g.picks[s]); }
  begin() {
    const pre = (this.lobP || []).map((x) => x && { ...x }), go = this.seats.every((p, i) => !p || p.isBot || !p.connected || (pre[i] && pre[i].pid === p.id && pre[i].ok)); this.lobP = null; // ai cũng sẵn sàng từ phòng chờ thì vào trận luôn
    this.match = null; this.fill(); this.g = { picks: pre, phase: 'pick', size: this.size, ffa: this.ffa, until: Date.now() + PICK_S * 1000 }; this.deal();
    if (go) return this.go();
    this.setTimer('pick', PICK_S * 1000, () => this.go());
    this.hooks.emitState(this);
  }
  /** Xếp đội và tướng: giữ lựa chọn cũ của người thật, chia đều hai đội, trong một đội không trùng tướng */
  deal() {
    const g = this.g, last = this.meta.last && !Array.isArray(this.meta.last) ? this.meta.last : {}, old = g.picks, cnt = (t) => g.picks.filter((x) => x && x.team === t).length; g.size = this.size; g.ffa = this.ffa; const N = Array.from({ length: this.teams }, (_, t) => t), free = () => N.slice().sort((a, b) => cnt(a) - cnt(b))[0];
    g.picks = this.seats.map((p, i) => (p ? (old[i] && old[i].pid === p.id && old[i]) || { hero: '', team: -1, ok: !!p.isBot, pid: p.id } : null));
    this.seats.forEach((p, i) => { const x = g.picks[i], L = p && !p.isBot && last[p.id]; if (x && L && x.team < 0) { x.hero = HEROES[L.hero] ? L.hero : ''; x.team = N.includes(L.team) ? L.team : -1; if (L.hero === x.hero && okKit(L)) { x.kh = L.hero; x.sp = L.sp.slice(); x.ru = L.ru.slice(); } } });
    for (const x of g.picks) if (x && x.team >= this.teams) x.team = -1;
    this.order().sort((a, b) => !!this.seats[a].isBot - !!this.seats[b].isBot).forEach((i) => { const x = g.picks[i]; if (x.team < 0) x.team = free(); });
    for (const t of N) while (cnt(t) > this.size) { const L = this.order().filter((i) => g.picks[i].team === t); g.picks[L.find((i) => this.seats[i].isBot) ?? L[L.length - 1]].team = free(); }
    this.unclash();
  }
  order() { return this.g.picks.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); }
  unclash() {
    const g = this.g; for (let t = 0; t < this.teams; t++) {
      const used = new Set(), L = this.order().filter((i) => g.picks[i].team === t).sort((a, b) => !!this.seats[a].isBot - !!this.seats[b].isBot);
      for (const i of L) { const x = g.picks[i]; if (!x.hero || used.has(x.hero)) { const free = HKEYS.filter((k) => !used.has(k)); x.hero = this.seats[i].isBot ? free[Math.floor(Math.random() * free.length)] : free[0]; if (!this.seats[i].isBot) x.ok = false; } used.add(x.hero); }
    }
    for (const i of this.order()) { const x = g.picks[i]; if (x.kh !== x.hero) { x.kh = x.hero; Object.assign(x, structuredClone(KIT[x.hero])); } } // đổi tướng thì về bộ phép, ngọc gợi ý
  }
  /** Phòng chờ: chưa vào trận vẫn chọn tướng, đội, phép, ngọc được. Trả về lựa chọn theo ghế */
  lobby(fn) {
    const keep = this.g; this.fit(this.playerCount()); this.g = { picks: this.lobP || [], phase: 'wait' };
    try { this.deal(); const r = fn ? fn(this.g) : null; if (fn) this.unclash(); this.lobP = this.g.picks; return fn ? r : this.lobP; } finally { this.g = keep; }
  }
  crowd(n) { return `Phòng đang có ${this.humans().length} người, không xếp vừa trận ${n === 'ffa' ? '1 với 1 với 1' : `${n} với ${n}`}`; }
  /** Đổi đội trong nhóm đang có. Trận ba nhà: sang nhà kế tiếp, đổi chỗ với bot ở đó */
  swap(me, bot) {
    const g = this.g, L = this.order(); for (let k = 1; k < this.teams; k++) { const t = (me.team + k) % this.teams, on = L.filter((i) => g.picks[i].team === t); if (on.length < this.size) { me.team = t; return null; } const o = on.find(bot); if (o != null) { g.picks[o].team = me.team; me.team = t; return null; } }
    return this.ffa ? 'Hai nhà kia đều có người thật rồi' : 'Đội bên kia đủ người thật rồi, hết chỗ trống';
  }
  lobAct(seat, p) {
    const S = this.seats, host = S[seat]?.id === this.hostId; if (!S[seat]) return null;
    if (p.a === 'size' && SIZES.includes(p.n)) {
      const max = p.n === 'ffa' ? 3 : p.n * 2; if (!host) return 'Chỉ chủ phòng mới đổi cỡ trận được nha'; if (this.humans().length > max) return this.crowd(p.n);
      for (let i = S.length - 1; i >= 0 && this.playerCount() > max; i--) if (S[i] && S[i].isBot) S[i] = null; this.meta.size = p.n; this.hooks.emitState(this); return null;
    }
    const e = this.lobby((g) => {
      const me = g.picks[seat], L = this.order(), bot = (i) => S[i] && S[i].isBot;
      if (p.a === 'hero' && HEROES[p.h]) { const o = L.find((i) => i !== seat && g.picks[i].team === me.team && g.picks[i].hero === p.h); if (o != null && !bot(o)) return `${S[o].name} chọn ${HEROES[p.h].name} rồi, bạn chọn tướng khác nha`; me.hero = p.h; me.ok = false; } else if (p.a === 'team') {
        const e = this.swap(me, bot); if (e) return e;
      } else if (p.a === 'kit') { if (!okKit(p)) return 'Chọn đủ 2 phép và 4 ngọc nha'; me.sp = p.sp.slice(); me.ru = p.ru.slice(); } else if (p.a === 'ready') me.ok = p.off ? false : true;
      return null;
    });
    if (!e) { const x = this.lobP[seat]; (this.meta.last ||= {}); if (Array.isArray(this.meta.last)) this.meta.last = {}; this.meta.last[S[seat].id] = { hero: x.hero, team: x.team, sp: x.sp, ru: x.ru }; this.hooks.emitState(this); }
    return e;
  }
  resume() { // chủ phòng tải lại trang: trận đang đánh không giữ được, quay về chọn tướng
    if (this.g && this.g.phase !== 'done') { this.begin(); }
  }
  destroy() { super.destroy(); clearInterval(this.iv); this.iv = null; }
  serialize() { return { ...super.serialize(), g: this.g ? { ...this.g } : null }; }
  tryGo() { if (this.order().every((i) => this.g.picks[i].ok || this.botSeat(this.seats[i]))) this.go(); else this.hooks.emitState(this); }
  go() {
    const g = this.g; if (!g || g.phase !== 'pick') return;
    this.clearTimer('pick'); g.order = this.order(); this.meta.last = {}; g.order.forEach((i) => { const p = this.seats[i]; if (p && !p.isBot) this.meta.last[p.id] = { hero: g.picks[i].hero, team: g.picks[i].team, sp: g.picks[i].sp, ru: g.picks[i].ru }; });
    this.match = new Match(g.order.map((i) => g.picks[i]), g.order.map((i) => this.botSeat(this.seats[i])), Math.random, this.ffa); this.sur = new Set();
    g.phase = 'fight'; g.id = Date.now(); this.last = performance.now(); this.acc = 0; this.nf = 0;
    this.hooks.emitState(this);
    clearInterval(this.iv); this.iv = setInterval(() => this.loop(), 1000 / 30);
  }
  botSeat(p) { return !p || p.isBot || !p.connected || !!p.leftMidGame; }
  push() { // vừa có người bấm mua / nâng thì gửi đủ thêm vài khung cho bảng hiện ngay
    const c = this.match.heroes.reduce((a, h) => a + h.castN, 0); this.nf++; if (c !== this.cn) { this.cn = c; this.fullTo = this.nf + 9; }
    this.hooks.fast?.(this, this.match.snap(this.nf < 8 || this.nf <= this.fullTo || this.nf % 4 === 0 || this.match.over >= 0), this.nf);
  }
  /** Máy chủ phòng gọi trước mỗi khung hình; đồng hồ 30 lần/giây vẫn chạy để giữ trận khi hình đứng */
  onFrame() { if (this.g?.phase === 'fight' && this.match) this.loop(); }
  loop() {
    const M = this.match, g = this.g; if (!M || g.phase !== 'fight') return;
    const now = performance.now(); this.acc = Math.min(0.2, this.acc + (now - this.last) / 1000); this.last = now;
    let n = 0; while (this.acc >= DT) { this.acc -= DT; g.order.forEach((i, ix) => { const b = this.botSeat(this.seats[i]), h = M.heroes[ix]; if (h.bot !== b) { h.bot = b; h.inp = { mx: 0, mz: 0, atk: 0 }; } }); M.step(); n++; }
    if (this.ffa && M.over < 0 && M.gone.length && M.heroes.every((h) => h.bot || M.gone.includes(h.team))) M.over = M.heroes.filter((h) => !M.gone.includes(h.team)).sort((a, b) => b.lv - a.lv || b.k - a.k)[0].team; // người thật bị loại hết thì không bắt ngồi xem bot
    if (n) this.push();
    if (M.over >= 0) this.done();
  }
  /** Thao tác đánh nhau đi đường nhanh, không qua action() */
  onFast(seat, p) {
    const M = this.match, h = M && this.g && this.g.order && M.heroes[this.g.order.indexOf(seat)]; if (!h || this.g.phase !== 'fight' || h.bot || !p) return;
    if (Array.isArray(p.m)) { const x = Number(p.m[0]) || 0, z = Number(p.m[1]) || 0, l = Math.max(1, hyp(x, z)); if (!(p.q < h.q)) { h.q = p.q; h.inp.mx = x / l; h.inp.mz = z / l; h.inp.atk = p.a ? 1 : 0; } }
    for (const c of Array.isArray(p.c) ? p.c.slice(0, 6) : []) { // chiêu gửi lặp tới khi được xác nhận
      if (!(c[0] > h.castN)) continue; h.castN = c[0];
      if (c[1] >= 60) M.sell(h, c[1] - 60); else if (c[1] >= 20) M.buy(h, c[1] - 20); else if (c[1] >= 10) M.upSkill(h, c[1] - 10); else if (c[1] === 3) { if (!h.dead && !h.recall && !h.dash && !h.air && !(h.stun > 0)) h.recall = 4; } else if (c[1] === 4 || c[1] === 5) M.spell(h, c[1] - 4, { x: c[2], z: c[3] }); else M.cast(h, c[1] | 0, { x: c[2], z: c[3] });
    }
  }
  done() {
    clearInterval(this.iv); this.iv = null; const M = this.match, w = M.over, g = this.g; g.phase = 'done'; g.win = w;
    g.sum = M.summary(g.order.map((i) => ({ seat: i, name: this.seats[i] ? this.seats[i].name : 'Người chơi', bot: this.botSeat(this.seats[i]) }))); const best = M.heroes[g.sum.mvp];
    this.setTimer('end', 3600, () => this.finish(M.heroes.map((h, ix) => ({ seat: g.order[ix], parts: h.team === w ? M.map.n - 1 : -1, rank: M.rankOf(h.team), badge: h === best && M.size > 1 ? '⭐' : h.team === w ? '🏆' : '', note: `${TEAMS[h.team]} · ${h.D.name} cấp ${h.lv}, hạ ${h.k}, bị hạ ${h.d}, ${M.size > 1 ? `giúp ${h.as}, ` : ''}ăn ${h.cs} lính` })).filter((x) => this.seats[x.seat]).sort((a, b) => a.rank - b.rank)));
  }
  action(seat, p = {}) {
    if (this.state !== 'playing') return this.lobAct(seat, p);
    const g = this.g; if (!g || !g.picks) return null; const me = g.picks[seat], bot = (i) => this.seats[i] && this.seats[i].isBot;
    if (g.phase === 'pick') {
      if (p.a === 'size' && SIZES.includes(p.n)) {
        if (this.seats[seat]?.id !== this.hostId) return 'Chỉ chủ phòng mới đổi cỡ trận được nha'; if (this.humans().length > (p.n === 'ffa' ? 3 : p.n * 2)) return this.crowd(p.n);
        this.meta.size = p.n; this.fill(); this.deal(); this.hooks.emitState(this); return null;
      }
      if (!me) return null;
      if (p.a === 'hero' && HEROES[p.h]) {
        const o = this.order().find((i) => i !== seat && g.picks[i].team === me.team && g.picks[i].hero === p.h); if (o != null && !bot(o)) return `${this.seats[o].name} chọn ${HEROES[p.h].name} rồi, bạn chọn tướng khác nha`;
        me.hero = p.h; me.ok = false; this.unclash(); this.hooks.emitState(this);
      } else if (p.a === 'team') { // đổi chỗ với một bot bên kia
        const e = this.swap(me, bot); if (e) return e; me.ok = false; this.unclash(); this.hooks.emitState(this);
      } else if (p.a === 'kit') { if (!okKit(p)) return 'Chọn đủ 2 phép và 4 ngọc nha'; me.sp = p.sp.slice(); me.ru = p.ru.slice(); this.hooks.emitState(this);
      } else if (p.a === 'ready') { me.ok = true; this.tryGo(); }
      return null;
    }
    if (p.a === 'quit' && g.phase === 'fight' && me) { // đầu hàng: mọi người thật trong đội cùng đồng ý
      this.sur.add(seat); const wait = g.order.filter((i) => g.picks[i].team === me.team && !this.botSeat(this.seats[i]) && !this.sur.has(i)); if (wait.length) return `Đã xin đầu hàng, chờ ${wait.map((i) => this.seats[i].name).join(', ')} cũng bấm đầu hàng`;
      if (this.ffa) { this.match.fall(me.team); this.push(); if (this.match.over >= 0) this.done(); return null; }
      this.match.over = 1 - me.team; this.push(); this.done();
    }
    return null;
  }
  viewFor(id) {
    const v = this.baseView(id), g = this.g;
    if (this.state !== 'playing') { v.mb = { phase: 'wait', picks: this.lobby(), size: this.size, ffa: this.ffa, sum: (this.state === 'ended' && g && g.sum) || null }; return v; }
    v.mb = g && g.picks ? { phase: g.phase, picks: g.picks, order: g.order || null, size: g.size, ffa: !!g.ffa, until: g.until, id: g.id || 0, win: g.win ?? -1 } : null;
    return v;
  }
}
