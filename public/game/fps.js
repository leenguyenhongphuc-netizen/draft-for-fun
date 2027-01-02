// 🔫 Biệt Đội Pum: luật trận bắn súng góc nhìn thứ nhất. Đấu đội ('team'), đấu đơn, C4 và Sinh Tử nhặt súng ('st', xem fps-st.js) trên các sân đấu trong fps-san.js, có tủ súng.
// Máy nào tự lo bước đi và phát bắn của người đó (bấm là ra ngay, không đợi mạng); máy chủ phòng giữ máu, mạng hạ, bot, lựu đạn, đồng hồ.
// Zombie V3 (sân Nông Trại): mỗi hiệp có giờ chuẩn bị, rồi một người hoá zombie ngay tại chỗ và một người thành Hero cầm súng đẩy lùi mạnh. Bị cào là hoá zombie;
// còn người trụ hết giờ thì phe người thắng hiệp. Luật riêng nằm ở fps-zombie.js.
// Nhân vật chỉ khác hình dáng, ai cũng 100 máu, không kỹ năng riêng. Khác nhau nằm ở túi đồ: súng và giáp (ARMOR).
// Bước sau đã thống nhất với chủ nhà:
//  - Zombie V4: một zombie được chọn làm Terminator, ít bị đẩy lùi; bù lại sát thương của người cao hơn V3.
import { BaseRoom } from './base.js';
import { ray, sees, walk, path, nav, floorAt, blocked, setMovers, SPAWN, SCATTER, EYE, EYE_LOW, HIT, XM, ZM, useMap } from './fps-map.js';
import { mapsOf, kindOf } from './fps-san.js';
import { ZOMBIE, ROUNDS, ZTIMES } from './fps-zombie.js';
import { BOMB, CWINS, CTIMES } from './fps-c4.js';
import { LOOT } from './fps-roi.js';
import { DUEL } from './fps-st.js';

export const DT = 1 / 30, HP = 100, GOAL = { team: [20, 30, 40, 50, 60], solo: 20 }, TIME = 300, BACK = 3, SAFE = 1.6;
export const CHARS = ['heo', 'meo', 'tho', 'gau', 'cao', 'soc', 'vit', 'coc', 'nhim', 'cut'];
export const TEAMS = ['Đội Xanh', 'Đội Đỏ'];
/** dmg: thân, head: đầu; gap: giây giữa hai phát; spread: độ tản (radian) đứng yên / thêm khi chạy / thêm mỗi phát; kick: giật lên, ngang */
export const GUNS = {
  ar: { name: 'Súng Cà Rốt', dmg: 25, head: 64, mag: 30, spare: 90, gap: 0.1, load: 2, auto: 1, spread: 0.004, run: 0.028, bloom: 0.0032, max: 0.03, kick: [0.0115, 0.004], speed: 5.2, draw: 0.45 },
  pt: { name: 'Súng Bắp', dmg: 30, head: 70, mag: 12, spare: 48, gap: 0.17, load: 1.4, auto: 0, spread: 0.004, run: 0.016, bloom: 0.008, max: 0.035, kick: [0.018, 0.004], speed: 5.6, draw: 0.3 },
  // súng mua bằng xu: khác kiểu chơi, không súng nào hơn hẳn. fall [gần, xa, còn mấy phần]: bắn xa thì yếu dần; hạt: số viên mỗi phát
  sm: { name: 'Súng Ớt', dmg: 20, head: 40, mag: 32, spare: 128, gap: 0.07, load: 1.7, auto: 1, spread: 0.011, run: 0.013, bloom: 0.0022, max: 0.026, kick: [0.0075, 0.005], speed: 5.7, draw: 0.35, fall: [11, 28, 0.5] },
  sg: { name: 'Súng Bí Ngô', dmg: 14, head: 18, mag: 6, spare: 30, gap: 0.8, load: 2.3, auto: 0, spread: 0.05, run: 0.012, bloom: 0, max: 0, kick: [0.045, 0.006], speed: 5.5, draw: 0.4, fall: [9, 23, 0.3], n: 9, cyc: 1 },
  sn: { name: 'Súng Mía', dmg: 85, head: 200, mag: 5, spare: 25, gap: 1.3, load: 2.7, auto: 0, spread: 0.055, run: 0.05, bloom: 0, max: 0, kick: [0.05, 0.004], speed: 4.8, draw: 0.6, zoom: 17, cyc: 1 },
  mg: { name: 'Súng Cà Tím', dmg: 22, head: 50, mag: 80, spare: 160, gap: 0.095, load: 3.8, auto: 1, spread: 0.017, run: 0.05, bloom: 0.0006, max: 0.012, kick: [0.0085, 0.006], speed: 4.4, draw: 0.8, fall: [24, 46, 0.7], zd: 1.15 },
  rv: { name: 'Súng Hành Tím', dmg: 48, head: 120, mag: 6, spare: 30, gap: 0.42, load: 2.1, auto: 0, spread: 0.003, run: 0.03, bloom: 0.02, max: 0.045, kick: [0.04, 0.007], speed: 5.4, draw: 0.35, fall: [20, 42, 0.7] },
  kn: { name: 'Dao Xương Cá', dmg: 55, back: 100, gap: 0.55, reach: 2.3, speed: 6.1, draw: 0.25 },
  nade: { name: 'Lựu Đạn Dưa', dmg: 115, R: 5.2, fuse: 1.9, speed: 5.6, draw: 0.3 },
  ak: { name: 'Súng Khoai Lang', dmg: 32, head: 84, mag: 22, spare: 88, gap: 0.148, load: 2.4, auto: 1, spread: 0.008, run: 0.04, bloom: 0.0052, max: 0.042, kick: [0.0175, 0.006], speed: 5, draw: 0.5 },
  pd: { name: 'Súng Dâu Tây', dmg: 17, head: 32, mag: 50, spare: 150, gap: 0.058, load: 2.4, auto: 1, spread: 0.013, run: 0.007, bloom: 0.0014, max: 0.02, kick: [0.0055, 0.005], speed: 5.8, draw: 0.4, fall: [10, 26, 0.5] },
  dm: { name: 'Súng Măng Tây', dmg: 39, head: 96, mag: 10, spare: 50, gap: 0.31, load: 2.2, auto: 0, spread: 0.0022, run: 0.05, bloom: 0.011, max: 0.035, kick: [0.024, 0.004], speed: 5, draw: 0.55, zoom: 32 },
  as: { name: 'Súng Lựu Đỏ', n: 6, dmg: 11, head: 14, mag: 8, spare: 40, gap: 0.33, load: 2.6, auto: 1, spread: 0.045, run: 0.012, bloom: 0.004, max: 0.02, kick: [0.026, 0.008], speed: 5.3, draw: 0.5, fall: [9, 23, 0.25] },
  mp: { name: 'Súng Nho', dmg: 17, head: 34, mag: 18, spare: 72, gap: 0.075, load: 1.5, auto: 1, spread: 0.014, run: 0.012, bloom: 0.004, max: 0.035, kick: [0.011, 0.007], speed: 5.7, draw: 0.28, fall: [9, 22, 0.5] },
  pn: { name: 'Chảo Gang', dmg: 80, back: 110, gap: 0.95, reach: 2.2, speed: 5.9, draw: 0.35 },
  sp: { name: 'Thìa Gỗ', dmg: 45, back: 80, gap: 0.62, reach: 2.85, speed: 6, draw: 0.3 },
  fl: { name: 'Lựu Đạn Tỏi', R: 11, fuse: 1.3, speed: 5.6, draw: 0.3 }, // choáng: loá mắt
  sk: { name: 'Lựu Đạn Khoai', R: 3.4, fuse: 1.1, life: 10, speed: 5.6, draw: 0.3 }, // khói che mắt
  ic: { name: 'Lựu Đạn Kem', R: 5, fuse: 1.3, speed: 5.6, draw: 0.3 }, // lạnh: chạy chậm
  // súng máy: bắn mãi không ngừng, chạy chậm, thay đạn lâu. zd: nhân sát thương lên zombie; wind: giây quay nòng trước khi ra đạn
  gt: { name: 'Súng Quế', dmg: 19, head: 35, mag: 150, spare: 150, gap: 0.055, load: 4.8, auto: 1, spread: 0.026, run: 0.045, bloom: 0, max: 0, kick: [0.0042, 0.0045], speed: 4, draw: 0.9, fall: [18, 40, 0.55], zd: 1.1, wind: 0.6 },
  cu: { name: 'Súng Dưa Leo', dmg: 21, head: 46, mag: 60, spare: 180, gap: 0.09, load: 2.9, auto: 1, spread: 0.012, run: 0.032, bloom: 0.0014, max: 0.018, kick: [0.0095, 0.005], speed: 4.9, draw: 0.6, fall: [22, 44, 0.65], zd: 1.15 },
  bd: { name: 'Súng Bí Đao', dmg: 36, head: 76, mag: 45, spare: 135, gap: 0.19, load: 4.2, auto: 1, spread: 0.012, run: 0.06, bloom: 0.004, max: 0.022, kick: [0.022, 0.007], speed: 4.2, draw: 0.85, fall: [30, 55, 0.75], zd: 1.35 },
  tl: { name: 'Súng Thanh Long', dmg: 19, head: 40, mag: 200, spare: 100, gap: 0.1, load: 6, auto: 1, spread: 0.018, run: 0.05, bloom: 0.0004, max: 0.01, kick: [0.0075, 0.006], speed: 4.15, draw: 0.85, fall: [24, 46, 0.65], zd: 1.25 },
  // VIP: bắn nhau đau hơn súng thường một bậc và thay đạn nhanh; đánh zombie thì nhân thêm zd. Dòng đầu thiên về zombie, bốn khẩu vh vb vd vu thiên về bắn nhau. Bot không được dùng, Sinh tử không có
  va: { name: 'Súng Sao Băng', dmg: 30, head: 78, mag: 35, spare: 105, gap: 0.1, load: 1.2, auto: 1, spread: 0.0035, run: 0.022, bloom: 0.0028, max: 0.026, kick: [0.0095, 0.0035], speed: 5.35, draw: 0.35, zd: 1.26 },
  vl: { name: 'Súng Sấm Sét', dmg: 40, head: 102, mag: 26, spare: 104, gap: 0.148, load: 1.45, auto: 1, spread: 0.0065, run: 0.032, bloom: 0.0045, max: 0.036, kick: [0.0145, 0.005], speed: 5.15, draw: 0.4, zd: 1.22 },
  vs: { name: 'Súng Hoa Đào', dmg: 15, head: 20, mag: 8, spare: 40, gap: 0.56, load: 1.5, auto: 1, spread: 0.047, run: 0.01, bloom: 0, max: 0, kick: [0.034, 0.005], speed: 5.6, draw: 0.32, fall: [10, 24, 0.3], n: 9, zd: 1.3 },
  vm: { name: 'Súng Rồng Ớt', dmg: 26, head: 58, mag: 100, spare: 200, gap: 0.09, load: 2.3, auto: 1, spread: 0.014, run: 0.036, bloom: 0.0005, max: 0.01, kick: [0.0075, 0.005], speed: 4.8, draw: 0.55, fall: [26, 48, 0.7], zd: 1.38 },
  vg: { name: 'Súng Cầu Vồng', dmg: 20, head: 37, mag: 180, spare: 180, gap: 0.053, load: 2.9, auto: 1, spread: 0.022, run: 0.036, bloom: 0, max: 0, kick: [0.0038, 0.004], speed: 4.5, draw: 0.6, fall: [20, 42, 0.6], zd: 1.45, wind: 0.35 },
  vp: { name: 'Súng Pha Lê', dmg: 38, head: 100, mag: 15, spare: 60, gap: 0.16, load: 0.95, auto: 0, spread: 0.0035, run: 0.014, bloom: 0.007, max: 0.03, kick: [0.016, 0.0035], speed: 5.7, draw: 0.22, zd: 1.38 },
  vk: { name: 'Kiếm Kẹo Que', dmg: 60, back: 110, gap: 0.52, reach: 2.75, speed: 6.2, draw: 0.22, zd: 1.3 },
  vn: { name: 'Pháo Hoa Tết', dmg: 135, R: 6.3, fuse: 1.6, speed: 5.7, draw: 0.25, zd: 1.35 },
  vi: { name: 'Lựu Đạn Bão Tuyết', R: 6.8, fuse: 1.1, speed: 5.7, draw: 0.25, hold: 1.4 }, // hold: lạnh lâu hơn Lựu Đạn Kem
  vh: { name: 'Súng Bạch Hổ', dmg: 34, head: 96, mag: 30, spare: 120, gap: 0.105, load: 1.35, auto: 1, spread: 0.0028, run: 0.024, bloom: 0.003, max: 0.027, kick: [0.0105, 0.0035], speed: 5.25, draw: 0.38, zd: 1.02 },
  vb: { name: 'Súng Thiên Thạch', dmg: 135, head: 300, mag: 5, spare: 25, gap: 1.35, load: 2.6, auto: 0, spread: 0.06, run: 0.06, bloom: 0, max: 0, kick: [0.085, 0.01], speed: 4.6, draw: 0.75, zoom: 17, cyc: 1, zd: 3.4, pen: 1.6, pk: 0.25, thru: 4, pa: 1 }, // trúng thân là hạ. pen: xuyên được chừng này mét tường, thùng; pk: mỗi mét xuyên qua mất mấy phần sát thương; thru: xuyên được mấy người; pa: giáp không đỡ được
  vd: { name: 'Súng Trăng Rằm', dmg: 56, head: 140, mag: 12, spare: 60, gap: 0.32, load: 1.6, auto: 0, spread: 0.002, run: 0.045, bloom: 0.009, max: 0.03, kick: [0.021, 0.004], speed: 5.1, draw: 0.45, zoom: 30, zd: 1.15, pen: 0.45, pk: 0.9, thru: 1 }, // xuyên được vách mỏng, đạn yếu đi nhiều
  vu: { name: 'Súng Đom Đóm', dmg: 21, head: 42, mag: 45, spare: 180, gap: 0.06, load: 1.15, auto: 1, spread: 0.0105, run: 0.006, bloom: 0.0013, max: 0.017, kick: [0.0058, 0.0045], speed: 5.95, draw: 0.3, fall: [13, 30, 0.55], zd: 1 },
  // chỉ có ở zombie: súng của Hero và vuốt, đồ của zombie (dmg: sát thương lên Hero, người thường trúng là lây)
  hr: { name: 'Pháo Sầu Riêng', dmg: 58, head: 108, mag: 40, spare: 240, gap: 0.12, load: 2.2, auto: 1, spread: 0.006, run: 0.012, bloom: 0.002, max: 0.02, kick: [0.012, 0.005], speed: 5.7, draw: 0.5 },
  zc: { name: 'Vuốt Zombie', dmg: 45, back: 45, gap: 0.8, reach: 2.25, speed: 6.45, draw: 0.2 },
  zs: { name: 'Lưỡi Hái', dmg: 60, back: 60, gap: 0.66, reach: 2.7, speed: 6.2, draw: 0.3 },
  zh: { name: 'Chày Giã Tỏi', dmg: 95, back: 95, gap: 1.15, reach: 2.45, speed: 6.35, draw: 0.35 },
};
/** Sức đẩy lùi zombie của mỗi phát trúng (mét/giây) */
export const PUSH = { ar: 1.7, sm: 1.1, sg: 1.3, sn: 11, mg: 1.6, ak: 2.3, pd: 0.9, dm: 4, as: 1.05, pt: 2, rv: 5, mp: 0.9, gt: 1, cu: 1.6, bd: 4.3, tl: 1.7, hr: 4.6, kn: 7, pn: 12, sp: 8, nade: 9, va: 2.4, vl: 3.4, vs: 1.7, vm: 2.3, vg: 1.35, vp: 3, vk: 11, vn: 12, vh: 2.2, vb: 20, vd: 5, vu: 1 };
export const WKEYS = ['ar', 'pt', 'kn', 'nade', 'sm', 'sg', 'sn', 'mg', 'rv', 'ak', 'pd', 'dm', 'as', 'mp', 'pn', 'sp', 'fl', 'sk', 'ic', 'hr', 'zc', 'zs', 'zh', 'gt', 'cu', 'bd', 'tl', 'va', 'vl', 'vs', 'vm', 'vg', 'vp', 'vk', 'vn', 'vi', 'vh', 'vb', 'vd', 'vu']; // thứ tự này đi qua mạng, chỉ được thêm vào cuối
export const VIP = ['vh', 'vb', 'vd', 'vu', 'va', 'vl', 'vs', 'vm', 'vg', 'vp', 'vk', 'vn', 'vi'], isVip = (k) => VIP.includes(k); // đồ VIP, chỉ người thật được mang
export const MGS = ['mg', 'cu', 'tl', 'bd', 'gt'], MAIN = ['ar', 'ak', 'dm', 'sm', 'pd', 'sg', 'as', 'sn', ...MGS, 'va', 'vl', 'vs', 'vm', 'vg', 'vh', 'vb', 'vd', 'vu'], SIDE = ['pt', 'mp', 'rv', 'vp'], KNIFE = ['kn', 'sp', 'pn', 'vk'], NADES = ['nade', 'fl', 'sk', 'ic', 'vn', 'vi'], CLAW = ['zc', 'zs', 'zh'], BAG = 3; // BAG: balo mang được mấy loại lựu đạn mỗi mạng
/** Đồ zombie mặc thêm, chỉ chọn một: được cái này thì mất cái kia */
export const GEAR = {
  none: { name: 'Không mặc gì' }, helm: { name: 'Nồi Cơm', head: 0.55, sp: 0.97 }, boot: { name: 'Giày Lò Xo', jmp: 1.22, hp: 0.9 }, soup: { name: 'Bình Nước Dùng', heal: 2.2, hp: 0.93 }, bone: { name: 'Giáp Xương', push: 0.72, hp: 0.95 },
};
/** Nhân vật zombie, mua ở cửa hàng, chọn khi hoá zombie; vuốt và đồ zombie vẫn giữ. hp máu, sp chạy, push bị đẩy lùi, big cỡ người; sk kỹ năng, cd giây hồi, t giây kéo dài, R tầm. Bot chỉ là Zombie Pum */
export const ZCH = {
  pum: { name: 'Zombie Pum', tag: 'Pum', sk: 'Phóng Tới', ic: '🐆', cd: 9 },
  yta: { name: 'Y Tá Sương', tag: 'Y Tá', hp: 0.72, sk: 'Tàng Hình', ic: '👻', cd: 17, t: 6, ar: ['yy', 'my'] },
  huy: { name: 'Kẻ Huỷ Diệt', tag: 'Huỷ Diệt', hp: 1.6, sp: 0.91, push: 0.85, big: 1.14, sk: 'Gồng Mình', ic: '🛡️', cd: 18, t: 3.5, ar: ['yk', 'mk'] },
  khoi: { name: 'Phù Thuỷ Khói', tag: 'Phù Thuỷ', hp: 0.9, sk: 'Thả Khói', ic: '💨', cd: 16, t: 6, ar: ['yp', 'mpp'] },
  hat: { name: 'Ca Sĩ Inh Ỏi', tag: 'Ca Sĩ', hp: 0.88, sk: 'Hét Vang', ic: '🎤', cd: 15, t: 2, R: 7.5, ar: ['yh', 'mh'] },
};
export const ZKEYS = Object.keys(ZCH), ZPICK = 9; // ZPICK: giây kể từ lúc hoá zombie hay đứng dậy còn đổi được nhân vật
export const isMelee = (k) => KNIFE.includes(k) || CLAW.includes(k), isNade = (k) => NADES.includes(k);
/** Giáp của người chơi, món nào cũng có được có mất. body, head: nhân sát thương vào thân, vào đầu; sp chạy; load, draw: giây thay đạn, rút súng; spare: đạn dự trữ.
 *  Giáp thân và giáp đầu dùng khi bắn nhau; giáp zombie chỉ có tác dụng khi còn là người ở chế độ Zombie. Cận chiến đánh xuyên giáp */
export const ARMOR = {
  tre: { name: 'Giáp Tre', body: 0.9, sp: 0.97 }, dong: { name: 'Giáp Trống Đồng', body: 0.85, sp: 0.935 }, gio: { name: 'Áo Khoác Gió', body: 1.08, sp: 1.045 },
  non: { name: 'Nón Lá', head: 1.08, draw: 0.7, load: 0.9 }, bao: { name: 'Mũ Bảo Hiểm', head: 0.8, draw: 1.2 }, lac: { name: 'Mũ Chim Lạc', head: 0.66, load: 1.12, sp: 0.985 },
  toi: { name: 'Áo Tỏi', sp: 0.96, ward: 1 }, dan: { name: 'Đai Đạn Bắp', spare: 1.5, load: 0.85 }, gai: { name: 'Giáp Sầu Riêng', sp: 0.98, spike: 1 },
};
export const BODYS = ['tre', 'dong', 'gio'], HEADS = ['non', 'bao', 'lac'], ZARMS = ['toi', 'dan', 'gai'];
/** Tác dụng gộp của bộ giáp đang mặc trong túi đồ k */
export const armorOf = (k, zombie) => { const o = { body: 1, head: 1, sp: 1, load: 1, draw: 1, spare: 1 }; for (const q of zombie ? [k?.[8]] : [k?.[6], k?.[7]]) { const A = ARMOR[q]; if (A) for (const f in A) if (f !== 'name') o[f] = f in o ? o[f] * A[f] : A[f]; } return o; };
/** Bộ giáp đang có tác dụng, gói thành một số để gửi qua mạng, và mở ra lại [thân, đầu, zombie] */
export const packArmor = (k, zombie) => (zombie ? (ZARMS.indexOf(k[8]) + 1) * 16 : BODYS.indexOf(k[6]) + 1 + (HEADS.indexOf(k[7]) + 1) * 4), openArmor = (n) => [BODYS[(n & 3) - 1] || '', HEADS[((n >> 2) & 3) - 1] || '', ZARMS[((n >> 4) & 3) - 1] || ''];
/** Giá trong tủ súng; không có tên ở đây là miễn phí. Mua rồi ghi mã 'gun:…' chung chỗ với đồ của cửa hàng */
export const PRICE = { vh: 130000, vb: 160000, vd: 120000, vu: 95000, yta: 45000, huy: 60000, khoi: 40000, hat: 40000, va: 90000, vl: 110000, vs: 80000, vm: 140000, vg: 180000, vp: 50000, vk: 45000, vn: 40000, vi: 35000, rv: 5000, mp: 6000, sm: 8000, pd: 10000, ak: 12000, sg: 12000, as: 14000, mg: 15000, cu: 13000, tl: 18000, bd: 20000, gt: 28000, dm: 16000, sn: 20000, sp: 4000, pn: 6000, sk: 3000, fl: 4000, ic: 5000, zh: 14000, zs: 18000, boot: 8000, helm: 9000, soup: 10000, bone: 12000,
  tre: 8000, dong: 14000, gio: 10000, non: 7000, bao: 9000, lac: 14000, toi: 14000, dan: 9000, gai: 12000, meo: 8000, tho: 8000, gau: 10000, soc: 10000, coc: 10000, cao: 12000, vit: 12000, nhim: 14000, cut: 14000 };
export const RULES = { all: 'Mọi loại súng', pt: 'Chỉ súng lục', sn: 'Chỉ bắn tỉa', kn: 'Chỉ dao' };
export const GOALS = [0, 15, 30, 50], TIMES = [180, 300, 480];
/** Túi đồ [súng chính, súng lục, cận chiến, [lựu đạn trong balo], vuốt zombie, đồ zombie, giáp thân, giáp đầu, giáp zombie, nhân vật zombie, súng ngắm cho luật bắn tỉa] sau khi áp luật trận; null: ô đó trống */
export const SNIPE = ['sn', 'dm', 'vb', 'vd']; // súng có ống ngắm, dùng được ở luật chỉ bắn tỉa
export const kitOf = (rule, k) => {
  const a = MAIN.includes(k?.[0]) ? k[0] : 'ar', b = SIDE.includes(k?.[1]) ? k[1] : 'pt', c = KNIFE.includes(k?.[2]) ? k[2] : 'kn', n = Array.isArray(k?.[3]) ? NADES.filter((q) => k[3].includes(q)).slice(0, BAG) : ['nade'], g = (L, q) => (L.includes(q) ? q : 'none'), z = [CLAW.includes(k?.[4]) ? k[4] : 'zc', GEAR[k?.[5]] ? k[5] : 'none', g(BODYS, k?.[6]), g(HEADS, k?.[7]), g(ZARMS, k?.[8]), ZCH[k?.[9]] ? k[9] : 'pum', SNIPE.includes(k?.[10]) ? k[10] : SNIPE.includes(a) ? a : 'sn']; // luật nào cũng giữ đồ đã chọn, chỉ cất loại súng mà luật không cho
  return rule === 'pt' ? [null, b, c, n, ...z] : rule === 'sn' ? [z[6], null, c, [], ...z] : rule === 'kn' ? [null, null, c, [], ...z] : [a, b, c, n, ...z];
};
/** Bỏ đồ VIP ra khỏi túi, dành cho bot (cả lúc bot cầm máy thay người rớt mạng) */
export const noVip = (k) => { if (!k) return k; const o = k.slice(), d = ['ar', 'pt', 'kn']; for (let i = 0; i < 3; i++) if (isVip(o[i])) o[i] = d[i]; if (Array.isArray(o[3])) { o[3] = [...new Set(o[3].map((q) => (q === 'vn' ? 'nade' : q === 'vi' ? 'ic' : q)))]; } if (o[9]) o[9] = 'pum'; if (isVip(o[10])) o[10] = 'sn'; return o; };
/** Đầu hiệp Sinh Tử: ai cũng như ai, chỉ có dao; giáp và lựu đạn cất hết */
export const bare = (k) => { const q = kitOf('kn', noVip(k)); return [null, null, q[2], [], q[4], q[5], 'none', 'none', 'none', k?.[9] in ZCH ? k[9] : 'pum', 'sn']; };
const top1 = (k) => k[0] || k[1] || k[2] || 'kn', bagOf = (k) => k[3].reduce((a, q) => a | (1 << NADES.indexOf(q)), 0);
/** Bắn xa thì sát thương giảm dần */
export const falloff = (G, l) => (G.fall ? 1 - (1 - G.fall[2]) * clamp((l - G.fall[0]) / (G.fall[1] - G.fall[0]), 0, 1) : 1);
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
export const turn = (a, b) => { const d = (b - a) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
/** Hướng nhìn: yaw 0 nhìn về phía đông (x tăng), pitch dương là ngước lên */
export const dir = (yaw, pit) => ({ x: Math.cos(yaw) * Math.cos(pit), y: Math.sin(pit), z: Math.sin(yaw) * Math.cos(pit) });
export const eye = (p) => p.y + (p.low ? EYE_LOW : EYE);
/** Khoảng giờ để tính là hạ liền tay */
export const multiGap = (n) => (n < 3 ? 6 : 9);

/** Tia trúng người đứng ở p không: trả về [khoảng cách, 1 nếu trúng đầu] hoặc null */
export const HEAD = [0.38, 1.24, 0.98], BODY = [[0.3, 0.3, 0.26], [0.37, 0.6, 0.45], [0.34, 0.86, 0.62]];
const ball = (ox, oy, oz, d, x, y, z, r) => { const a = x - ox, b = y - oy, c = z - oz, t = a * d.x + b * d.y + c * d.z; if (t < 0) return -1; const q = a * a + b * b + c * c - t * t; return q > r * r ? -1 : t - Math.sqrt(r * r - q); };
export function strike(ox, oy, oz, d, p, fat = 0) {
  const i = p.low ? 2 : 1, z = p.sz || 1, h = ball(ox, oy, oz, d, p.x, p.y + HEAD[i] * z, p.z, HEAD[0] * z); let b = -1; for (const q of BODY) { const t = ball(ox, oy, oz, d, p.x, p.y + q[i] * z, p.z, q[0] * z + fat); if (t >= 0 && (b < 0 || t < b)) b = t; }
  if (h >= 0 && (b < 0 || h <= b + 0.1 + fat)) return [h, 1]; return b >= 0 ? [b, 0] : null;
}
/** Lệch hướng ngẫu nhiên trong hình nón */
export function jitter(yaw, pit, s, rnd = Math.random) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * s; return dir(yaw + (Math.cos(a) * r) / Math.max(0.3, Math.cos(pit)), pit + Math.sin(a) * r); }

const SKILL = [ // bot: dễ, vừa, khó — react: giây mới kịp phản ứng, err: lệch ngắm, turn: tốc độ quay, rest: nghỉ giữa loạt
  { react: 0.75, err: 0.085, turn: 3.2, rest: 0.75, burst: [2, 4] }, { react: 0.45, err: 0.05, turn: 5, rest: 0.45, burst: [3, 6] }, { react: 0.25, err: 0.026, turn: 8, rest: 0.25, burst: [4, 9] }];

/** Bot cầm từng súng: near/far: thích đứng cách bao xa, max: xa hơn thì không bắn */
const PLAY = { ar: { near: 5, far: 16, max: 55 }, sm: { near: 3, far: 9, max: 30, burst: 1.6 }, sg: { near: 0, far: 4, max: 13, err: 0.6, rush: 1 }, sn: { near: 11, far: 34, max: 60, err: 0.5, wait: 0.2 }, mg: { near: 7, far: 20, max: 55, burst: 2 }, pt: { near: 4, far: 12, max: 38, err: 0.85 }, rv: { near: 6, far: 16, max: 45, err: 0.75 }, kn: { near: 0, far: 0.9, max: 2, rush: 1 }, ak: { near: 6, far: 18, max: 55, burst: 0.75 }, pd: { near: 3, far: 9, max: 28, burst: 1.8 }, dm: { near: 9, far: 28, max: 60, err: 0.65, wait: 0.1 }, as: { near: 0, far: 5, max: 17, err: 0.6, rush: 1 }, mp: { near: 3, far: 9, max: 24 }, hr: { near: 4, far: 14, max: 45, burst: 1.5 } }; Object.assign(PLAY, { gt: { near: 5, far: 14, max: 36, burst: 4, wait: 0.6 }, cu: { near: 6, far: 17, max: 50, burst: 1.5 }, bd: { near: 7, far: 20, max: 55, burst: 1.3 }, tl: { near: 7, far: 19, max: 50, burst: 2.6 } }); PLAY.pn = PLAY.sp = PLAY.kn;

export class Match {
  /** who: [{hero, team}], bots: [bool]; mode 'team' | 'solo' */
  constructor(who, bots, { mode = 'team', lv = 1, goal = 30, time = TIME, rule = 'all', rnd = Math.random, rt = 100, map = '', seed = 1 } = {}) {
    useMap((this.map = mapsOf(mode).includes(map) ? map : mapsOf(mode)[0]));
    setMovers(-5, seed); Object.assign(this, { seed, mode, lv, goal, time, rule, rnd, t: -5, over: -1, fx: [], fxId: 1, nades: [], smokes: [], rt, kills: [0, 0], n: 0, noises: [] });
    this.men = who.map((w, ix) => ({ ix, hero: w.hero, next: w.hero, kit: kitOf(rule, bots[ix] ? noVip(w.kit) : w.kit), nkit: w.kit, kw: {}, team: mode === 'solo' ? ix : w.team, bot: !!bots[ix], x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, air: false, low: false, yaw: 0, pit: 0, hp: HP, dead: 0, safe: 0, w: 0, act: 0, k: 0, d: 0, hs: 0, dmg: 0, streak: 0, best: 0, multi: 0, multiT: 0, top: 0, by: new Map(), ack: 0, sp: 0, bag: 0, ar: armorOf(null), ward: 0, slow: 0, stun: 0, blind: 0, hitT: -9, max: HP, zom: 0, vip: 0, sz: 1, hid: 0, flash: 0, gong: 0, zT: -99, fireT: -9, B: null, ping: 0 }));
    this.loot = []; if (mode === 'zombie') this.zInit(); else if (mode === 'c4') this.cInit(); else if (mode === 'st') this.sInit(); else this.men.forEach((p) => this.spawn(p, 1));
  }
  /** Toạ độ làm tròn tới xăng-ti-mét, không thì mỗi viên đạn gửi đi cả chục số lẻ */
  emit(k, o) { for (const q in o) if (typeof o[q] === 'number') o[q] = Math.round(o[q] * 100) / 100; this.fx.push({ id: this.fxId++, at: this.n, k, ...o }); }
  foe(a, b) { return a.team !== b.team; }
  /** Tốc độ chạy hiện giờ của bot (người thật tự tính ở máy mình, cùng công thức) */
  pace(p, k) { return GUNS[k].speed * (p.zom ? 1 : p.ar.sp) * (p.stun > 0 ? 0.08 : p.slow > 0 ? 0.55 : 1) * (p.zom ? (GEAR[p.kit[5]]?.sp || 1) * (ZCH[p.kit[9]]?.sp || 1) : 1) * (p.vip ? 1.02 : 1); }
  /** Nhìn thấy nhau: không vướng tường, không vướng khói */
  clear(x0, y0, z0, x1, y1, z1) { for (const q of this.smokes) if (inSmoke(q, x0, y0, z0, x1, y1, z1)) return false; return sees(x0, y0, z0, x1, y1, z1); }
  spawn(p, first) {
    let s; if (this.mode === 'solo') { let b = -1; for (const q of SCATTER) { let m = 99; for (const o of this.men) if (o !== p && !o.dead && o.sp) m = Math.min(m, hyp(o.x - q[0], o.z - q[2]) + (o.y > 2) * 2); m += this.rnd() * 6; if (m > b) { b = m; s = q; } } s = [s[0], s[1], s[2], Math.atan2(-s[2], -s[0])]; } else { const L = SPAWN[p.team], free = L.filter((q) => !this.men.some((o) => o !== p && !o.dead && o.sp && hyp(o.x - q[0], o.z - q[2]) < 1)); s = first ? L[this.men.filter((o) => o.team === p.team && o.ix < p.ix).length % 8] : (free.length ? free : L)[Math.floor(this.rnd() * (free.length || 8))]; }
    Object.assign(p, { hero: p.next, x: s[0], y: s[1], z: s[2], yaw: s[3], pit: 0, vx: 0, vy: 0, vz: 0, air: false, low: false, dead: 0, safe: SAFE }); this.arm(p);
  }
  /** Trang bị lại từ đầu: súng, balo, máu, đầu óc của bot */
  arm(p) {
    Object.assign(p, { hp: HP, max: HP, jmp: 1, kit: this.C?.st ? bare(p.nkit) : this.kitNow(p), act: 0, slow: 0, stun: 0, blind: 0, hitT: -9, kx: 0, kz: 0 }); this.fit(p); p.bag = bagOf(p.kit); p.w = WKEYS.indexOf(top1(p.kit)); p.sp++; p.by.clear(); p.B = { w: top1(p.kit), mag: GUNS[top1(p.kit)].mag || 0, seen: 0, tgt: null, way: [], wt: 0, think: this.rnd() * 0.1, err: [0, 0], errT: 0, shots: 0, rest: 0, side: 1, sideT: 0, stuck: 0, last: null, load: 0 };
  }
  /** Mặc bộ giáp trong túi vào người */
  fit(p) { p.ar = armorOf(p.kit, !!this.Z); p.ward = p.ar.ward || 0; p.spikeT = 0; }
  hurt(p, n, by, head, w, x, z, cnt) {
    if (this.Z) return this.zHurt(p, n, by, head, w, x, z, cnt);
    if (this.C && this.C.ph !== 'play' && this.C.ph !== 'set') return false;
    if (p.dead || p.safe > 0 || this.over >= 0 || this.t < 0 || (by && by !== p && !this.foe(by, p))) return false;
    p.hitT = this.t; if ((!isMelee(w) || this.rule === 'kn') && !GUNS[w]?.pa) n *= head ? p.ar.head : p.ar.body;
    const real = Math.min(p.hp, n); p.hp -= n; if (by && by !== p) { by.dmg += real; p.by.set(by.ix, (p.by.get(by.ix) || 0) + real); }
    if (p.bot && by && by !== p) { const B = p.B; B.last = { x: by.x, y: by.y, z: by.z }; B.mad = this.t + 4; B.madBy = by.ix; if (!B.tgt) { B.tgt = by; B.seen = 0; B.alert = 1.2; } }
    this.emit('hurt', { u: p.ix, by: by ? by.ix : -1, x, z, n: Math.round(real), h: head ? 1 : 0 });
    if (p.hp <= 0) this.die(p, by, head, w); return true;
  }
  die(p, by, head, w) {
    this.lose(p); p.hp = 0; p.dead = this.C ? 99 : BACK; p.d++; if (this.C && !this.C.st) this.cDrop(p); const cut = p.streak; p.streak = 0; p.multi = 0; let m = 0, s = 0; const self = !by || by === p;
    if (!self) { by.k++; by.kw[w] = (by.kw[w] || 0) + 1; if (head) by.hs++; by.streak++; by.best = Math.max(by.best, by.streak); by.multi = this.t < by.multiT ? by.multi + 1 : 1; by.multiT = this.t + multiGap(by.multi); by.top = Math.max(by.top, by.multi); m = by.multi; s = by.streak; if (this.mode === 'team') this.kills[by.team]++; }
    const one = !self && this.men.reduce((a, q) => a + q.k, 0) === 1 ? 1 : 0; const help = [...p.by].filter(([i, n]) => n >= 35 && (self || i !== by.ix)).map(([i]) => i); help.forEach((i) => { this.men[i].as = (this.men[i].as || 0) + 1; });
    this.emit('kill', { u: p.ix, by: self ? -1 : by.ix, h: head ? 1 : 0, w, m, s, cut, one, x: p.x, y: p.y, z: p.z, as: help });
    if (this.C) return; const full = this.mode === 'team' ? this.kills.findIndex((k) => k >= this.goal) : this.men.findIndex((q) => q.k >= this.goal); if (full >= 0) this.over = full;
  }
  /** Phát bắn: hits [[ai, trúng đầu]], (x,y,z): chỗ đạn tới */
  shot(p, w, hit, x, y, z) {
    const G = GUNS[w]; if (!G || !G.mag || p.dead || p.zom || this.t < 0) return; p.act = 4; p.safe = 0; p.fireT = this.t; this.emit('shot', { by: p.ix, w, x, y, z, hit: hit ? 1 : 0 }); this.noise(p);
    if (hit) { const u = this.men[hit[0]]; if (u && u !== p) this.hurt(u, (hit[1] ? G.head : G.dmg) * falloff(G, hyp(u.x - p.x, u.y - p.y, u.z - p.z)), p, hit[1], w, p.x, p.z); }
  }
  /** Súng xuyên: hits [[ai, trúng đầu, đã xuyên qua mấy mét tường]] theo thứ tự gần tới xa; qua mỗi người đạn yếu đi một chút */
  rail(p, w, hits, x, y, z) {
    const G = GUNS[w]; if (!G?.pen || p.dead || p.zom || this.t < 0) return; p.act = 4; p.safe = 0; p.fireT = this.t; this.emit('shot', { by: p.ix, w, x, y, z, hit: hits.length ? 1 : 0 }); this.noise(p); const seen = new Set();
    for (const [i, h, d] of hits.slice(0, G.thru)) { const u = this.men[i]; if (!u || u === p || seen.has(i)) continue; this.hurt(u, (h ? G.head : G.dmg) * (1 - G.pk * clamp(+d || 0, 0, G.pen)) * 0.88 ** seen.size, p, h ? 1 : 0, w, p.x, p.z); seen.add(i); }
  }
  /** Súng bắn chùm: hits [[ai, số viên vào thân, số viên vào đầu]] */
  blast(p, w, hits, x, y, z) {
    const G = GUNS[w]; if (!G?.n || !G.mag || p.zom || p.dead || this.t < 0) return; p.act = 4; p.safe = 0; p.fireT = this.t; this.emit('shot', { by: p.ix, w, x, y, z, hit: hits.length ? 1 : 0 }); this.noise(p); let left = G.n;
    for (const [i, a, b] of hits) { const u = this.men[i], n = clamp(a | 0, 0, left), h = clamp(b | 0, 0, left - n); left -= n + h; if (u && u !== p && n + h) this.hurt(u, (n * G.dmg + h * G.head) * falloff(G, hyp(u.x - p.x, u.y - p.y, u.z - p.z)), p, h > n ? 1 : 0, w, p.x, p.z, n + h); }
  }
  /** Vũ khí cận chiến đang mang: người cầm dao, zombie dùng vuốt */
  blade(p) { return p.zom ? p.kit[4] : p.kit[2]; }
  stab(p, ix, back) { if (p.dead || p.wake > 0 || this.t < 0) return; const w = this.blade(p), G = GUNS[w]; p.act = 5; p.safe = 0; if (p.hid > 0) p.hid = 0; /* cào là lộ mình */ this.emit('stab', { by: p.ix, w, hit: ix >= 0 ? 1 : 0 }); const u = this.men[ix]; if (u && hyp(u.x - p.x, u.z - p.z) < G.reach + 2.2 && (!p.zom || p.y > u.y - 1.9)) this.hurt(u, back ? G.back : G.dmg, p, 0, w, p.x, p.z); }
  toss(p, x, y, z, d, pow = 1, k = 'nade') { const bit = 1 << NADES.indexOf(k); if (p.dead || p.zom || !isNade(k) || !(p.bag & bit) || this.t < 0) return; p.bag &= ~bit; p.safe = 0; const v = 15 * clamp(pow, 0.35, 1); this.nades.push({ id: this.fxId++, k, by: p.ix, x, y, z, vx: d.x * v, vy: d.y * v + 2.6, vz: d.z * v, t: GUNS[k].fuse }); this.emit('toss', { by: p.ix }); }
  kitNow(p) { return kitOf(this.rule, p.bot ? noVip(p.nkit) : p.nkit); }
  noise(p) { this.noises.push({ x: p.x, y: p.y, z: p.z, by: p, t: this.t }); }
  stepNades() {
    this.nades = this.nades.filter((q) => {
      q.t -= DT; q.vy -= 15 * DT; let m = hyp(q.vx, q.vy, q.vz) * DT;
      for (let i = 0; i < 3 && m > 0.0005; i++) { const v = hyp(q.vx, q.vy, q.vz) || 1, dx = q.vx / v, dy = q.vy / v, dz = q.vz / v, l = ray(q.x, q.y, q.z, dx || 1e-9, dy || 1e-9, dz || 1e-9, m + 0.12); if (l >= m + 0.12) { q.x += dx * m; q.y += dy * m; q.z += dz * m; break; } const go = Math.max(0, l - 0.12); q.x += dx * go; q.y += dy * go; q.z += dz * go; m -= go; const a = 'xyz'[HIT.ax]; q['v' + a] *= -0.42; for (const o of 'xyz') if (o !== a) q['v' + o] *= 0.72; if (hyp(q.vx, q.vy, q.vz) < 0.6) { q.vx = q.vz = 0; m = 0; } }
      q.y = Math.max(0.1, q.y); if (q.t > 0) return true; this.boom(q); return false;
    });
  }
  boom(q) {
    const k = q.k || 'nade', G = GUNS[k], by = this.men[q.by], hit = []; this.noise({ x: q.x, y: q.y, z: q.z, ...{ ix: -1 } });
    if (k === 'sk') { this.smokes.push({ id: q.id, x: q.x, y: q.y + 0.9, z: q.z, t: G.life }); this.emit('boom', { w: k, x: q.x, y: q.y, z: q.z }); return; }
    if (k === 'nade' || k === 'vn') this.emit('boom', { ...(k === 'vn' && { w: k }), x: q.x, y: q.y, z: q.z });
    for (const p of this.men) {
      if (p.dead) continue; const cy = p.y + 0.8, l = hyp(p.x - q.x, cy - q.y, p.z - q.z); if (l > G.R || !(this.clear(q.x, q.y + 0.15, q.z, p.x, cy, p.z) || this.clear(q.x, q.y + 0.15, q.z, p.x, p.y + 1.5, p.z))) continue;
      if (G.dmg) { this.hurt(p, Math.round(G.dmg * (1 - (l / G.R) ** 1.5 * 0.85) * (p === by ? 0.5 : 1)), by, 0, k, q.x, q.z); continue; }
      const own = p === by, foe = own || (by && this.foe(by, p)); if (!foe || p.safe > 0) continue;
      if (k === 'fl') { const face = Math.cos(turn(p.yaw, Math.atan2(q.z - p.z, q.x - p.x))), s = (face > 0.2 ? 2.6 : face > -0.4 ? 1.5 : 0.7) * (1 - (l / G.R) * 0.45) * (own ? 0.6 : 1); p.blind = Math.max(p.blind, s); if (p.zom) p.slow = Math.max(p.slow, s * 0.8); hit.push([p.ix, Math.round(s * 10) / 10]); } // quay lưng thì đỡ loá
      else { const s = (p.zom ? 3.6 : 2.6) * (1 - (l / G.R) * 0.4) * (own ? 0.5 : 1) * (G.hold || 1); p.slow = Math.max(p.slow, s); hit.push([p.ix, Math.round(s * 10) / 10]); }
    }
    if (!G.dmg) this.emit('boom', { w: k, x: q.x, y: q.y, z: q.z, b: hit });
  }
  step() {
    useMap(this.map); // màn hình có thể đang ở phòng chờ với sân khác, trận vẫn phải tính theo sân của mình
    this.n++; this.t += DT; setMovers(this.t, this.seed); this.fx = this.fx.filter((e) => this.n - e.at < 24); this.noises = this.noises.filter((q) => this.t - q.t < 0.4);
    if (this.over >= 0) return; if (this.t < 0) { return; }
    this.lootStep(); this.smokes = this.smokes.filter((q) => (q.t -= DT) > 0); if (this.mode === 'zombie') { this.zStep(); return; } if (this.C) { if (this.C.st) this.sStep(); else this.cStep(); return; }
    for (const p of this.men) { this.wear(p); if (p.act) p.act--; if (p.dead) { p.dead -= DT; if (p.dead <= 0) this.spawn(p); continue; } if (p.safe > 0) p.safe -= DT; if (p.bot) this.brain(p); }
    this.stepNades();
    if (this.t >= this.time) { if (this.mode === 'team') { if (this.kills[0] !== this.kills[1]) this.over = this.kills[0] > this.kills[1] ? 0 : 1; } else { const L = [...this.men].sort((a, b) => b.k - a.k); if (L.length < 2 || L[0].k > L[1].k) this.over = L[0].ix; } } // hoà thì chơi tiếp, ai hạ trước là thắng
  }
  /** Loá, chậm, choáng hết dần */
  wear(p) { for (const k of ['slow', 'stun', 'blind']) if (p[k] > 0) p[k] -= DT; }
  // ---------- Bot ----------
  spot(p, o) { // thấy được đối thủ: trong tầm nhìn và không bị che
    if (o.dead || p.blind > 0) return false; const dx = o.x - p.x, dz = o.z - p.z, l = hyp(dx, dz), B = p.B; if (l > 55) return false; if (l > 4 && B.tgt !== o && Math.abs(turn(p.yaw, Math.atan2(dz, dx))) > 1.15) return false; const e = eye(p); return this.clear(p.x, e, p.z, o.x, o.y + (o.low ? 0.9 : 1.35), o.z) || this.clear(p.x, e, p.z, o.x, o.y + 0.6, o.z);
  }
  brain(p) {
    const B = p.B, S = SKILL[this.lv], R = this.rnd, w = B.w, G = GUNS[w], K = PLAY[w]; B.think -= DT;
    if (B.think <= 0) {
      B.think = 0.1; let best = null, m = 1e9; for (const o of this.men) if (o !== p && this.foe(p, o) && !(o.safe > 0) && !(this.C?.st && this.sFar(p, o)) && this.spot(p, o)) { const l = hyp(o.x - p.x, o.z - p.z) * (o === B.tgt ? 0.6 : 1); if (l < m) { m = l; best = o; } }
      if (best) { if (best !== B.tgt || !B.vis) { if (best !== B.tgt) B.seen = 0; B.tgt = best; } B.vis = true; B.last = { x: best.x, y: best.y, z: best.z }; B.lost = 0; } else if (B.vis || B.tgt) { B.vis = false; B.lost = (B.lost || 0) + 0.1; if (B.lost > 2.5 || B.tgt.dead) { B.tgt = null; B.seen = 0; B.way = []; } }
      if (!B.tgt) for (const q of this.noises) if (q.by.ix >= 0 && this.foe(p, q.by) && hyp(q.x - p.x, q.z - p.z) < 26 && R() < 0.12) { B.last = { x: q.x, y: q.y, z: q.z }; B.way = []; B.goal = B.last; }
    }
    if (B.load > 0) { B.load -= DT; p.act = Math.max(p.act, 0); if (B.load <= 0) B.mag = G.mag; }
    if (p.blind > 0) { this.stride(p, Math.cos(p.yaw + 2.4), Math.sin(p.yaw + 2.4), this.pace(p, w) * 0.5, false, false); return; }
    if (this.C?.st && this.sFetch(p)) return;
    if (this.C && this.cBusy(p)) { walk(p, 0, 0, 1, false, true, DT); return; }
    let wx = 0, wz = 0, low = false, jump = false; const t = B.tgt;
    if (t && (B.vis || B.lost < 0.7)) {
      const dx = t.x - p.x, dz = t.z - p.z, l = hyp(dx, dz) || 1; B.seen += DT; B.errT -= DT; if (B.errT <= 0) { B.errT = 0.25 + R() * 0.3; const k = S.err * (K.err || 1) * (0.55 + 4 / (l + 3)) * (hyp(t.vx, t.vz) > 3 ? 1.35 : 1) * (B.seen < 1 ? 1.4 : 1); B.err = [(R() * 2 - 1) * k, (R() * 2 - 1) * k * 0.8]; }
      const ty = Math.atan2(dz, dx) + B.err[0], ey = eye(p), tp = Math.atan2(t.y + (t.low ? 0.4 : 0.6) - ey, l) + B.err[1], dy = turn(p.yaw, ty), dp = tp - p.pit, mx = S.turn * DT; p.yaw += clamp(dy, -mx, mx) * Math.min(1, 0.35 + Math.abs(dy)); p.pit += clamp(dp, -mx, mx) * 0.5;
      B.sideT -= DT; if (B.sideT <= 0) { B.sideT = 0.5 + R() * 0.9; B.side = R() < 0.25 ? 0 : R() < 0.5 ? 1 : -1; B.duck = R() < 0.14 && l > 8; }
      const f = l > K.far ? (K.rush ? 1 : 0.6) : l < K.near ? -0.5 : 0, sd = K.rush ? (l > 5 ? 0.4 : 0) : 0.8; wx = (-dz / l) * B.side * sd + (dx / l) * f; wz = (dx / l) * B.side * sd + (dz / l) * f; low = B.duck && !K.rush; if (isMelee(w) && l > 4 && R() < 0.012) jump = true;
      if (K.rush && l > K.far) { // chạy thẳng tới mà vướng thùng, đài phun nước thì đi vòng theo đường
        if (B.hop > 0) { B.hop -= DT; const q = B.way[0]; if (q) { const a = q.x - p.x, b = q.z - p.z, m = hyp(a, b); if (m < 0.35) B.way.shift(); else { wx = a / m; wz = b / m; } } if (!B.way.length) B.hop = 0; } else if (hyp(p.vx, p.vz) < this.pace(p, w) * 0.4) { if ((B.jam = (B.jam || 0) + DT) > 0.25) { jump = true; if (B.jam > 0.8) { B.jam = 0; B.hop = 2.2; B.way = path(p.x, p.y, p.z, t.x, t.y, t.z).slice(1); } } } else B.jam = 0;
      }
      B.rest -= DT; const ok = B.vis && B.seen > S.react + (K.wait || 0) && Math.abs(turn(p.yaw, ty)) < 0.06 + 0.5 / (l + 2) && B.load <= 0;
      if (isMelee(w)) { if (B.vis && B.seen > S.react * 0.5 && l < G.reach * 0.85 && Math.abs(t.y - p.y) < 1.4 && this.t - p.fireT > G.gap + S.rest * 0.3) { p.fireT = this.t; this.stab(p, t.ix, Math.cos(turn(t.yaw, p.yaw)) > 0.4); } }
      else if (ok && l < K.max && B.rest <= 0 && this.t - p.fireT >= G.gap * (G.auto ? 1 : 1.25) + (B.shots > 4 ? 0.03 : 0)) {
        if (!B.shots) B.shots = G.auto ? Math.round((S.burst[0] + Math.floor(R() * (S.burst[1] - S.burst[0] + 1))) * (K.burst || 1)) : 2; this.gun(p); B.mag--; B.shots--; if (!B.shots) B.rest = S.rest * (0.6 + R() * 0.8) * (G.auto ? 1 : 0.5); if (B.mag <= 0) { B.load = G.load * p.ar.load; this.emit('load', { by: p.ix }); }
      }
      if (p.bag && l > 7 && l < 20 && R() < (B.vis ? 0.003 : 0.02) * this.lv) { const L = NADES.filter((q, i) => p.bag & (1 << i) && (q !== 'nade' || !B.vis)); if (L.length) this.toss(p, p.x, ey, p.z, dir(p.yaw, 0.25), clamp(l / 18, 0.4, 1), L[Math.floor(R() * L.length)]); }
    } else if (this.C && !this.C.st) {
      const m = this.cMove(p); wx = m[0]; wz = m[1]; jump = m[2]; low = m[3]; if (B.mag < (G.mag || 0) * 0.4 && B.load <= 0) { B.load = G.load * p.ar.load; this.emit('load', { by: p.ix }); }
    } else {
      if (!B.way.length) { const N = nav().open; let g = B.last || (this.C ? this.sRoute(p) : null); B.last = null; if (!g || hyp(g.x - p.x, g.z - p.z) < 3) { const E = this.men.filter((o) => this.foe(p, o) && !o.dead), o = E.length && R() < 0.65 ? E[Math.floor(R() * E.length)] : null; g = o ? { x: clamp(o.x + (R() - 0.5) * 16, -XM + 1, XM - 1), y: 0, z: clamp(o.z + (R() - 0.5) * 16, -ZM + 1, ZM - 1) } : N[Math.floor(R() * N.length)]; } B.way = path(p.x, p.y, p.z, g.x, g.y, g.z).slice(1); B.stuck = 0; B.near = 1e9; if (B.mag < G.mag * 0.4 && B.load <= 0) { B.load = G.load * p.ar.load; this.emit('load', { by: p.ix }); } }
      const q = B.way[0]; if (q) {
        const dx = q.x - p.x, dz = q.z - p.z, l = hyp(dx, dz); if (l < 0.35 && Math.abs(q.y - p.y) < 0.6) { B.way.shift(); B.near = 1e9; B.stuck = 0; } else if (l < B.near - 0.05) { B.near = l; B.stuck = 0; } else if ((B.stuck += DT) > (q.hop ? 0.12 : 0.8)) { if (B.stuck < 1.2) jump = true; else B.way = []; }
        if (l > 0.01) { wx = dx / l; wz = dz / l; } const a = B.way[Math.min(3, B.way.length - 1)] || q, look = Math.atan2(a.z - p.z, a.x - p.x); if (hyp(a.x - p.x, a.z - p.z) > 0.6) p.yaw += clamp(turn(p.yaw, look), -S.turn * DT, S.turn * DT) * 0.5; p.pit *= 0.9;
      }
    }
    this.stride(p, wx, wz, this.pace(p, w) * 0.92, jump, low); p.yaw = turn(0, p.yaw);
  }
  /** Người thật cùng phe húc thẳng vào bot một lúc thì bot né hẳn sang bên còn trống (không né ra mép rơi xuống), khỏi bịt cửa với lối lên chốt */
  yield(p) {
    const B = p.B; if (!B || this.mode === 'solo') return null; if (B.yt > 0) { B.yt -= DT; return B.yv; }
    const o = this.men.find((q) => q !== p && !q.bot && !q.dead && !this.foe(p, q) && Math.abs(q.y - p.y) < 1.5 && hyp(q.x - p.x, q.z - p.z) < 1.02), dx = o ? p.x - o.x : 0, dz = o ? p.z - o.z : 0, l = hyp(dx, dz) || 1, cx = o ? Math.cos(o.yaw) : 0, cz = o ? Math.sin(o.yaw) : 0;
    if (!o || (dx * cx + dz * cz) / l < 0.5 || hyp(o.vx, o.vz) > 3) { B.yn = 0; return null; } if ((B.yn = (B.yn || 0) + DT) < 0.35) return null; B.yn = 0;
    const s = cx * dz - cz * dx >= 0 ? 1 : -1, free = ([x, z]) => { let n = 0; for (const k of [0.45, 0.9, 1.3]) { const X = p.x + x * k, Z = p.z + z * k, f = floorAt(X, Z, p.y); if (Math.abs(f - p.y) > 0.6 || blocked(X, f, Z, 1.75) >= 0 || this.men.some((q) => q !== p && !q.dead && Math.abs(q.y - p.y) < 1.5 && hyp(q.x - X, q.z - Z) < 0.8)) break; n++; } return n; };
    let best = null, m = 0; for (const v of [[-cz * s, cx * s], [cz * s, -cx * s], [(cx - cz * s) * 0.7, (cz + cx * s) * 0.7], [(cx + cz * s) * 0.7, (cz - cx * s) * 0.7], [cx, cz]]) { const n = free(v); if (n > m) { m = n; best = v; } } if (!best) return null; B.yv = best; B.yt = 0.16 + m * 0.1; B.way = []; return best;
  }
  /** Một bước của bot: vướng người cùng phe thì cả hai lách sang phải, đang đứng không mà đồng đội sát bên thì nhường chỗ (khỏi kẹt cửa) */
  stride(p, wx, wz, speed, jump, low) {
    p.mv = speed; const go = hyp(wx, wz); if (this.mode !== 'solo') for (const o of this.men) {
      if (o === p || o.dead || this.foe(p, o) || Math.abs(o.y - p.y) > 1.6) continue; const dx = o.x - p.x, dz = o.z - p.z, l = hyp(dx, dz) || 0.01; if (l > 1.3) continue;
      if (go > 0.1) { if ((wx * dx + wz * dz) / l / go > 0.35) { wx -= (dz / l) * go * 0.9; wz += (dx / l) * go * 0.9; } } else if (l < 0.98) { wx -= (dx / l) * 0.5; wz -= (dz / l) * 0.5; }
    }
    const Y = this.yield(p); if (Y) { [wx, wz] = Y; speed = Math.max(speed, 4.5); jump = false; }
    const m = hyp(wx, wz); if (m > 1) { wx /= m; wz /= m; } walk(p, wx, wz, speed, jump, low, DT, this.men);
  }
  gun(p) { // bot bắn: tính như người, đạn có tản
    const w = p.B.w, G = GUNS[w], e = eye(p), aim = G.zoom ? 0.004 : G.spread + G.run * 0.35, one = () => { const d = jitter(p.yaw, p.pit, aim, this.rnd), wall = ray(p.x, e, p.z, d.x, d.y, d.z, 80); let hit = null, l = wall; for (const o of this.men) { if (o === p || o.dead || !this.foe(p, o)) continue; const h = strike(p.x, e, p.z, d, o); if (h && h[0] < l) { l = h[0]; hit = [o.ix, h[1]]; } } return [hit, p.x + d.x * l, e + d.y * l, p.z + d.z * l]; };
    if (!G.n) { this.shot(p, w, ...one()); return; } const M = new Map(); let q; for (let i = 0; i < G.n; i++) { const [h, ...at] = one(); if (!q || h) q = at; if (h) { const m = M.get(h[0]) || M.set(h[0], [h[0], 0, 0]).get(h[0]); m[1 + h[1]]++; } } this.blast(p, w, [...M.values()], ...q);
  }
  rank() { if (this.C) return this.men.map((p) => p.ix).sort((a, b) => { const x = this.men[a], y = this.men[b]; return this.cScore(y) - this.cScore(x) || x.d - y.d || y.dmg - x.dmg; }); return this.men.map((p) => p.ix).sort((a, b) => { const x = this.men[a], y = this.men[b]; return y.k - x.k || x.d - y.d || y.dmg - x.dmg; }); }
  snap() {
    const r = (v) => Math.round(v * 100) / 100;
    const r3 = (v) => Math.round(v * 1000) / 1000; /* giờ và chỗ đứng cần mịn, làm tròn thô là người khác đi giật cục */ return { t: Math.round(this.t * 1e4) / 1e4, over: this.over, k: this.kills, m: this.men.map((p) => [r3(p.x), r3(p.y), r3(p.z), r3(p.yaw), r(p.pit), Math.max(0, Math.ceil(p.hp)), (p.air ? 1 : 0) | (p.low ? 2 : 0) | (p.safe > 0 ? 4 : 0) | (p.act ? 8 : 0) | ((p.bot ? p.B.load > 0 : p.load) ? 16 : 0) | (p.slow > 0 ? 32 : 0) | (p.stun > 0 ? 64 : 0) | (p.zom ? 128 : 0) | (p.vip ? 256 : 0) | (this.C?.b && this.C.b.s === 0 && this.C.b.by === p.ix ? 2048 : 0) | (p.use ? 4096 : 0) | (p.hid > 0 && !(p.flash > 0) ? 8192 : 0) | (p.gong > 0 ? 16384 : 0), p.w, Math.round(p.pts ?? p.k), p.d, p.sp, p.dead > 0 ? r(p.dead) : 0, p.ack, CHARS.indexOf(p.hero), p.bag, WKEYS.indexOf(p.kit[0]), WKEYS.indexOf(p.kit[1]), p.max, packArmor(p.kit, this.Z), ...(this.Z ? [Math.ceil(Math.max(0, p.cd)), p.zom ? Math.max(0, ZKEYS.indexOf(p.kit[9])) : 0] : [])]), g: this.nades.map((q) => [q.id, r(q.x), r(q.y), r(q.z), NADES.indexOf(q.k)]), ...(this.smokes.length ? { s: this.smokes.map((q) => [q.id, r(q.x), r(q.y), r(q.z), r(q.t)]) } : {}), ...(this.C?.st ? this.sLoot() : this.loot.length ? { l: this.lootSnap() } : {}), ...(this.Z ? { z: this.zSnap() } : {}), ...(this.C ? { b: this.C.st ? this.sSnap() : this.cSnap() } : {}), e: this.fx.filter((e) => this.n - e.at < (e.k === 'shot' || e.k === 'hurt' ? 9 : 20)).map(({ at, ...e }) => e) }; // tia đạn chỉ để ngắm: gửi lặp ít lần cho gói tin nhẹ
  }
  summary(who = []) { const L = this.rank(); return { mode: this.mode, t: Math.round(Math.max(0, this.t)), win: this.over, kills: this.kills.slice(), rows: L.map((ix, i) => { const p = this.men[ix]; return { ...(who[ix] || {}), ix, hero: p.hero, team: p.team, rank: i + 1, k: p.k, d: p.d, pts: p.pts ?? 0, inf: p.inf || 0, live: p.live || 0, set: p.set || 0, fix: p.fix || 0, as: p.as || 0, hs: p.hs, best: p.best, multi: p.top, dmg: Math.round(p.dmg), gun: Object.entries(p.kw).sort((a, b) => b[1] - a[1])[0]?.[0] || top1(p.kit) }; }), ...(this.Z ? { won: this.Z.won } : this.C ? { won: this.C.won.slice() } : {}) }; }
}
/** Đoạn thẳng có đi qua đám khói không */
export function inSmoke(q, x0, y0, z0, x1, y1, z1) { const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = dx * dx + dy * dy + dz * dz || 1, k = clamp(((q.x - x0) * dx + (q.y - y0) * dy + (q.z - z0) * dz) / L, 0, 1), R = GUNS.sk.R * 0.86 * Math.min(1, (GUNS.sk.life - q.t) * 2, q.t); return hyp(x0 + dx * k - q.x, (y0 + dy * k - q.y) * 1.2, z0 + dz * k - q.z) < R; }
Object.assign(Match.prototype, ZOMBIE, BOMB, LOOT, DUEL);

// ---------- Phòng ----------
const BOT_KIT = [['ar', 'pt', 'kn', ['nade', 'fl'], 'zc', 'none', 'tre', 'none', 'dan'], ['sm', 'pt', 'sp', ['nade', 'sk'], 'zc', 'none', 'gio', 'bao', 'toi'], ['ak', 'pt', 'kn', ['nade'], 'zs', 'none', 'none', 'non'], ['sg', 'mp', 'pn', ['fl'], 'zc', 'helm', 'dong', 'none', 'gai'], ['gt', 'pt', 'kn', ['nade', 'ic'], 'zh', 'none', 'none', 'lac'], ['cu', 'rv', 'sp', ['nade'], 'zc', 'none', 'tre', 'bao', 'dan'], ['dm', 'mp', 'kn', ['nade', 'sk'], 'zc', 'boot', 'gio', 'none', 'toi'], ['pd', 'rv', 'kn', ['nade', 'fl'], 'zc', 'none', 'dong', 'non', 'gai']].map((k) => kitOf('all', k));
/** Mỗi chế độ chơi được mấy người một đội (Zombie, Đấu đơn: nửa số người cả sân) */
export const NMAX = (mode) => (mode === 'zombie' ? 8 : mode === 'solo' ? 4 : 5);
export class FpsRoom extends BaseRoom {
  static GAME = 'fps';
  static MAX = 16;
  minPlayers() { return 1; }
  /** Luật ván: mode, n (số người mỗi đội, hoặc cả sân khi đấu đơn), lv (bot 0..2) */
  conf() { const c = this.meta.c || {}, mode = ['solo', 'zombie', 'c4', 'st'].includes(c.mode) ? c.mode : 'team', h = this.humans().length; let n = [1, 2, 3, 4, 5, 6, 7, 8].includes(c.n) ? c.n : 3; n = Math.min(n, NMAX(mode)); /* đấu đơn 10 người thì vừa sống lại đã bị bắn */ n = Math.max(n, Math.ceil(h / 2)); return { mode, n, cw: CWINS.includes(c.cw) ? c.cw : 4, ct: CTIMES.includes(c.ct) ? c.ct : 100, seats: mode === 'solo' || mode === 'zombie' ? Math.max(4, n * 2) : n * 2, zr: ROUNDS.includes(c.zr) ? c.zr : 5, zt: ZTIMES.includes(c.zt) ? c.zt : 100, lv: [0, 1, 2].includes(c.lv) ? c.lv : 1, map: this.mapOf(mode), rule: RULES[c.rule] ? c.rule : 'all', goal: GOALS.includes(c.goal) ? c.goal : 0, time: TIMES.includes(c.time) ? c.time : TIME }; }
  /** Sân chủ phòng chọn, nhớ riêng cho sân đấu và sân zombie; 'any' là để máy bốc */
  mapOf(mode) { const m = this.meta.c?.maps?.[kindOf(mode)]; return m === 'any' || mapsOf(mode).includes(m) ? m : mapsOf(mode)[0]; }
  goalOf(c) { return c.mode === 'zombie' ? c.zr : c.mode === 'c4' || c.mode === 'st' ? c.cw : c.goal || (c.mode === 'solo' ? GOAL.solo : GOAL.team[c.n - 1]); }
  fill() {
    const S = this.seats, st = this.state; S.forEach((p, i) => { if (p && p.leftMidGame) S[i] = null; }); const n = this.conf().seats; for (let i = S.length - 1; i >= 0 && this.playerCount() > n; i--) if (S[i] && S[i].isBot) S[i] = null;
    this.state = 'waiting'; while (this.playerCount() < n && !this.addBot()); this.state = st;
  }
  start() { if (this.state === 'playing') return 'Ván đang diễn ra'; this.fill(); return super.start(); }
  inGame(s) { return !!(this.g && this.g.order && this.g.order.includes(s)); }
  /** Nhân vật và đội của từng ghế; người thật giữ lựa chọn cũ */
  picks() {
    const M = (this.meta.p ||= {}), out = this.seats.map((p, i) => (p ? { hero: !p.isBot && CHARS.includes(M[p.id]?.hero) ? M[p.id].hero : '', team: !p.isBot && [0, 1].includes(M[p.id]?.team) ? M[p.id].team : -1, kit: p.isBot ? BOT_KIT[i % BOT_KIT.length] : kitOf('all', M[p.id]?.kit), bot: !!p.isBot, i } : null)), L = out.filter(Boolean), n = this.conf().n, cnt = (t) => L.filter((x) => x.team === t).length;
    for (const t of [0, 1]) while (cnt(t) > n) L.filter((x) => x.team === t).pop().team = -1; L.sort((a, b) => a.bot - b.bot).forEach((x) => { if (x.team < 0) x.team = cnt(0) <= cnt(1) ? 0 : 1; });
    L.forEach((x) => { if (!x.bot && !x.hero) x.hero = CHARS[0]; }); /* chưa mua ai thì dùng Heo Pum */ const used = new Set(L.map((x) => x.hero)); L.forEach((x) => { if (!x.hero) { x.hero = CHARS.find((k) => !used.has(k)) || CHARS[x.i % 10]; used.add(x.hero); } }); return out;
  }
  begin() {
    const c = this.conf(), P = this.picks(), all = mapsOf(c.mode), rest = all.filter((k) => k !== this.meta.last || all.length < 2), map = c.map === 'any' ? rest[Math.floor(Math.random() * rest.length)] : c.map, order = P.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); this.g = { phase: 'fight', id: Date.now(), order, picks: P, mode: c.mode, map, lv: c.lv, rule: c.mode === 'zombie' || c.mode === 'st' ? 'all' : c.rule, time: c.mode === 'c4' || c.mode === 'st' ? c.ct : c.time, goal: this.goalOf(c), zt: c.zt };
    this.match = new Match(order.map((i) => P[i]), order.map((i) => this.botSeat(this.seats[i])), { mode: c.mode, map, lv: c.lv, rule: this.g.rule, time: this.g.time, goal: this.g.goal, rt: c.zt, seed: this.g.id }); this.meta.last = map; nav(); this.last = performance.now(); this.acc = 0; this.nf = 0; this.hooks.emitState(this); clearInterval(this.iv); this.iv = setInterval(() => this.loop(), 1000 / 30);
  }
  resume() { this.state = 'waiting'; this.g = null; } // chủ phòng tải lại trang: trận đang bắn không giữ được
  destroy() { super.destroy(); clearInterval(this.iv); this.iv = null; }
  serialize() { return { ...super.serialize(), g: this.g ? { ...this.g } : null }; }
  botSeat(p) { return !p || p.isBot || !p.connected || !!p.leftMidGame; }
  onFrame() { if (this.g?.phase === 'fight' && this.match) this.loop(); }
  loop() {
    const M = this.match, g = this.g; if (!M || g.phase !== 'fight') return; const now = performance.now(); this.acc = Math.min(0.2, this.acc + (now - this.last) / 1000); this.last = now; let n = 0;
    while (this.acc >= DT) { this.acc -= DT; g.order.forEach((i, ix) => { const b = this.botSeat(this.seats[i]), p = M.men[ix]; if (p.bot !== b) { p.bot = b; if (b) { p.kit = noVip(p.kit); p.bag = p.zom ? 0 : p.bag & 15; p.B.w = p.zom ? p.kit[4] : top1(p.kit); p.B.mag = GUNS[p.B.w].mag || 0; p.w = WKEYS.indexOf(p.B.w); } } }); M.step(); n++; }
    if (n) { this.nf++; const s = M.snap(); s.a = Math.round(this.acc * 1000) / 1000; /* phần thời gian lẻ chưa tính tới, để máy xem canh giờ cho đều */ this.hooks.fast?.(this, s, this.nf); } if (M.over >= 0) this.done();
  }
  /** Máy khách gửi: p [x,y,z,yaw,pitch,cờ,vũ khí], sp: lần hồi sinh đang ở, c: các việc đã làm (gửi lặp tới khi được xác nhận) */
  onFast(seat, d) {
    const M = this.match, p = M && this.g?.order && M.men[this.g.order.indexOf(seat)]; if (!p || p.bot || !d || this.g.phase !== 'fight') return; useMap(M.map); const N = (v) => (Number.isFinite(v) ? v : 0);
    if (Array.isArray(d.p) && d.sp === p.sp && !p.dead && !(d.q < p.q)) { p.q = d.q; const [x, y, z, a, b, f, w] = d.p.map(N); const ox = p.x, oz = p.z; p.x = clamp(x, -XM, XM); p.y = clamp(y, 0, 14); p.z = clamp(z, -ZM, ZM); p.vx = (p.x - ox) / DT; p.vz = (p.z - oz) / DT; p.yaw = a; p.pit = b; p.air = !!(f & 1); p.low = !!(f & 2); p.load = !!(f & 16); p.w = p.zom ? WKEYS.indexOf(p.kit[4]) : clamp(w | 0, 0, WKEYS.length - 1); }
    for (const c of Array.isArray(d.c) ? d.c.slice(0, 24) : []) {
      if (!(c[0] === p.ack + 1)) continue; p.ack = c[0]; const [, k, a, b, x, y, z] = c; // làm đúng thứ tự, không làm hai lần
      if (k === 1) this.shoot(p, a, b, N(x), N(y), N(z)); else if (k === 2) M.stab(p, Number.isInteger(a) ? a : -1, b); else if (k === 3 && Array.isArray(a)) { const [px, py, pz, yw, pt, pw] = a.map(N); M.toss(p, px, py, pz, dir(yw, pt), pw, NADES[b | 0]); } else if (k === 8) { if (M.Z) M.skill(p); } else if (k === 10) { if (M.Z) M.kick(p); } else if (k === 11) M.chuck(p, WKEYS[a], b, x); else if (k === 12) M.grab(p, a, b, x); else if (k === 9) { if (M.C) M.cUse(p, a ? 1 : 0); } else if (k === 5) M.emit('load', { by: p.ix }); else if (k === 6 && this.may(p, a) && Array.isArray(b)) M.blast(p, WKEYS[a], b.filter((q) => Array.isArray(q) && Number.isInteger(q[0])).slice(0, 10), N(x), N(y), N(z)); else if (k === 13 && this.may(p, a) && Array.isArray(b)) M.rail(p, WKEYS[a], b.filter((q) => Array.isArray(q) && Number.isInteger(q[0])), N(x), N(y), N(z)); else if (k === 7) { p.nkit = kitOf('all', a); const me = this.seats[seat]; if (me) ((this.meta.p ||= {})[me.id] ||= {}).kit = p.nkit; if (M.t < 0 || (M.Z || M.C)?.ph === 'prep') { p.kit = M.C?.st ? bare(p.nkit) : kitOf(M.rule, p.nkit); p.bag = bagOf(p.kit); M.fit(p); } else if (M.Z && p.zom) M.zDress(p, M.t - p.zT < ZPICK || p.dead > 0); }
    }
  }
  may(p, w) { return p.kit.indexOf(WKEYS[w]) >= 0 && p.kit.indexOf(WKEYS[w]) < 2; }
  shoot(p, w, hit, x, y, z) { if (this.may(p, w)) this.match.shot(p, WKEYS[w], Array.isArray(hit) ? hit : null, x, y, z); }
  done() {
    clearInterval(this.iv); this.iv = null; const M = this.match, g = this.g, w = M.over; g.phase = 'done'; g.win = w; const sum = (this.meta.sum = M.summary(g.order.map((i) => ({ seat: i, name: this.seats[i] ? this.seats[i].name : 'Người chơi', bot: this.botSeat(this.seats[i]) })))); this.hooks.emitState(this);
    const n = M.men.length, duo = ['team', 'c4', 'st'].includes(g.mode), half = (r) => (r.rank <= Math.floor(n / 2) ? 1 : r.rank > Math.ceil(n / 2) ? -1 : 0); this.setTimer('end', 4200, () => { const L = sum.rows.map((r) => ({ seat: r.seat, parts: g.mode === 'zombie' ? half(r) : duo ? (r.team === w ? 1 : -1) : r.rank === 1 ? n - 1 : -1, rank: duo ? (r.team === w ? 1 : 2) : r.rank, badge: r.rank === 1 ? '⭐' : '', note: g.mode === 'zombie' ? `${r.pts} điểm, hạ ${r.k}, lây ${r.inf}` : g.mode === 'c4' ? `Hạ ${r.k}, đặt ${r.set}, gỡ ${r.fix}` : `Hạ ${r.k}, bị hạ ${r.d}, trúng đầu ${r.hs}` })); this.finish(L.filter((x) => this.seats[x.seat])); });
  }
  action(seat, p = {}) {
    const S = this.seats[seat]; if (!S) return null; const P = (this.meta.p ||= {}), me = (P[S.id] ||= {});
    if (this.state === 'playing') return null;
    if (p.a === 'conf') { if (S.id !== this.hostId) return 'Chỉ chủ phòng mới đổi được nha'; const c = { ...(this.meta.c || {}) }; if (['team', 'solo', 'zombie', 'c4', 'st'].includes(p.mode)) c.mode = p.mode; if (ROUNDS.includes(p.zr)) c.zr = p.zr; if (ZTIMES.includes(p.zt)) c.zt = p.zt; if (CWINS.includes(p.cw)) c.cw = p.cw; if (CTIMES.includes(p.ct)) c.ct = p.ct; if (p.mode && this.humans().length > NMAX(p.mode) * 2) return `Chế độ này tối đa ${NMAX(p.mode) * 2} người, phòng đang đông hơn`; if (Number.isInteger(p.n) && p.n >= 1 && p.n <= NMAX(c.mode || 'team')) { if (this.humans().length > p.n * 2) return `Phòng đang có ${this.humans().length} người, không xếp vừa`; c.n = p.n; } if ([0, 1, 2].includes(p.lv)) c.lv = p.lv; if (RULES[p.rule]) c.rule = p.rule; { const md = c.mode || 'team'; if (p.map === 'any' || mapsOf(md).includes(p.map)) c.maps = { ...c.maps, [kindOf(md)]: p.map }; } if (GOALS.includes(p.goal)) c.goal = p.goal; if (TIMES.includes(p.time)) c.time = p.time; this.meta.c = c; } else if (p.a === 'hero' && CHARS.includes(p.h)) me.hero = p.h; else if (p.a === 'kit') me.kit = kitOf('all', p.k); else if (p.a === 'team') { const L = this.picks(), now = L[seat].team, to = [0, 1].includes(p.t) ? p.t : 1 - now, n = this.conf().n; if (to === now) return null; if (L.filter((x) => x && !x.bot && x.team === to).length >= n) return n < 5 ? `Đội bên kia đủ ${n} người rồi, chủ phòng tăng số người lên nha` : 'Đội bên kia đủ người rồi'; for (const x of L) if (x && !x.bot) (P[this.seats[x.i].id] ||= {}).team = x.team; /* người khác đứng yên, đừng tự đẩy họ sang đội kia cho cân: để bạn bè vào chung đội được, bot sẽ lấp chỗ trống */ me.team = to; } else return null;
    this.hooks.emitState(this); return null;
  }
  viewFor(id) {
    const v = this.baseView(id), g = this.g, c = this.conf();
    v.fp = this.state === 'playing' && g ? { phase: g.phase, id: g.id, order: g.order, picks: g.picks, mode: g.mode, map: g.map, goal: g.goal, rule: g.rule, time: g.time, zt: g.zt, win: g.win ?? -1, sum: g.phase === 'done' ? this.meta.sum : null } : { phase: 'wait', picks: this.picks(), ...c, aim: this.goalOf(c), sum: this.state === 'ended' ? this.meta.sum || null : null }; return v;
  }
}
