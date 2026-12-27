// Sân "Ngã Tư Nhà Pum" của game bắn súng: mọi thứ là khối hộp, dùng chung cho va chạm, tia đạn, đường đi của bot,
// và cho scripts/fps3d dựng hình (nên hình và chỗ chặn luôn khớp nhau). x: đông, y: lên, z: nam, đơn vị mét.
// Các sân cùng cỡ, hai sân đầu ở đây, các sân sau ở fps-san.js: 'nga' (Ngã Tư, đối xứng quay nửa vòng cho hai đội công bằng) và 'trai' (Nông Trại, cho zombie: nhiều chỗ thủ, sáu chỗ kín lưng chỉ một lối vào, còn lại thoáng nhiều lối).
// useMap(tên) đổi sân đang chơi; mỗi máy chỉ chơi một sân một lúc.
import { MAPS } from './fps-san.js';
import { chotBoxes, chotHolds } from './fps-chot.js';
export const XM = 32, ZM = 22, RAD = 0.36, TALL = 1.75, LOW = 1.2, BODY = 0.88, EYE = 1.55, EYE_LOW = 1.02, STEP = 0.46, GRAV = 17, JUMP = 6.6;
let B = [], ONE = 0; // { a: [x0,y0,z0], b: [x1,y1,z1], k: loại }
const put = (x0, y0, z0, x1, y1, z1, k, one) => { B.push({ a: [x0, y0, z0], b: [x1, y1, z1], k }); if (!one && !ONE) B.push({ a: [-x1, y0, -z1], b: [-x0, y1, -z0], k, m: 1 }); };
/** Tường dọc một trục, có chừa cửa: holes [từ, đến, đáy, đỉnh] */
const wall = (ax, c0, c1, from, to, h, holes, k) => {
  const seg = (u0, u1, y0, y1) => { if (u1 - u0 > 0.01 && y1 - y0 > 0.01) ax === 'x' ? put(u0, y0, c0, u1, y1, c1, k) : put(c0, y0, u0, c1, y1, u1, k); };
  let u = from; for (const [a, b, y0, y1] of holes) { seg(u, a, 0, h); seg(a, b, 0, y0); seg(a, b, y1, h); u = b; } seg(u, to, 0, h);
};
function nga() { // ---------- Sân Ngã Tư
// Vành ngoài
put(-XM - 1, 0, -ZM - 1, -XM, 6, ZM + 1, 'edge'); put(-XM, 0, -ZM - 1, XM, 6, -ZM, 'edge');
// Quán cà phê (tây bắc, đông nam): vào trong được, có sân thượng
wall('x', -5.4, -5, -19, -5, 3.2, [[-15, -13.3, 0, 2.4], [-11, -8, 1, 2.3]], 'cafe');
wall('z', -5.4, -5, -16, -5.4, 3.2, [[-11.6, -9.9, 0, 2.4], [-8.6, -6.6, 1, 2.3]], 'cafe');
wall('z', -19, -18.6, -16, -5.4, 3.2, [[-12.6, -10.9, 0, 2.4]], 'cafe');
wall('x', -16, -15.6, -18.6, -5.4, 3.2, [[-10.5, -8, 1, 2.3]], 'cafe');
put(-19, 3.2, -16, -5, 3.6, -5, 'roof');
put(-19, 3.6, -5.3, -5, 4.45, -5, 'rail'); put(-5.3, 3.6, -16, -5, 4.45, -5.3, 'rail'); put(-19, 3.6, -16, -18.7, 4.45, -5.3, 'rail'); put(-14.4, 3.6, -16, -5.3, 4.45, -15.7, 'rail'); put(-18.7, 3.6, -16, -16.4, 4.45, -15.7, 'rail');
for (let i = 0; i < 9; i++) put(-8.4 - 0.68 * (i + 1), 0, -17.7, -8.4 - 0.68 * i, 0.4 * (i + 1), -16, 'stair');
put(-16.4, 0, -17.7, -14.52, 3.6, -16, 'stair');
put(-12.4, 0, -12.6, -8.6, 1.1, -11.8, 'bar'); put(-17.6, 0, -8, -16.4, 1.2, -6.8, 'crate'); put(-10, 3.6, -11, -8.8, 4.8, -9.8, 'crate'); put(-15.6, 3.6, -8.2, -13.2, 4.6, -7.4, 'planter');
// Tiệm đồ chơi (đông bắc, tây nam): cao, không vào được, góc ngã tư có mái hiên cột
put(8.2, 0, -16, 19, 7.6, -5, 'shop'); put(5, 0, -16, 8.2, 7.6, -8.2, 'shop'); put(5, 3.2, -8.2, 8.2, 7.6, -5, 'shop'); put(5, 0, -5.55, 5.55, 3.2, -5, 'post');
// Giữa ngã tư: đài phun nước tượng heo
put(-2.3, 0, -1.1, 2.3, 0.95, 1.1, 'fount', 1); put(-1.1, 0, -2.3, 1.1, 0.95, 2.3, 'fount', 1); put(-1.75, 0, -1.75, 1.75, 0.95, 1.75, 'fount', 1); put(-0.75, 0.95, -0.75, 0.75, 3.1, 0.75, 'statue', 1);
// Phố chính
put(-15.8, 0, 0.5, -11, 2.5, 2.8, 'truck'); put(-22.5, 0, -3.6, -22, 2.4, 3.6, 'board'); put(-8.8, 0, -4.6, -7.6, 1.2, -3.4, 'crate'); put(-8.8, 0, -3.4, -7.6, 1.2, -2.2, 'crate'); put(-8.8, 1.2, -4.6, -7.6, 2.4, -3.4, 'crate');
// Phố ngang
put(0.7, 0, -13, 2.6, 1.3, -9.2, 'car'); put(-4, 0, -17.2, -1, 1.05, -16.5, 'bags');
// Hẻm sau
put(9.6, 0, -21.6, 10.8, 1.2, -20.4, 'crate'); put(10.8, 0, -21.6, 12, 1.2, -20.4, 'crate'); put(10.8, 1.2, -21.6, 12, 2.4, -20.4, 'crate'); put(14.4, 0, -17.6, 16.8, 1.4, -16.1, 'bin'); put(-6.4, 0, -21, -5.2, 1.2, -19.8, 'crate'); put(5.2, 0, -19.4, 8, 1.05, -18.7, 'bags');
// Sân nhà hai đội
put(-27.2, 0, -10.6, -26, 1.2, -9.4, 'crate'); put(-27.2, 0, -9.4, -26, 1.2, -8.2, 'crate'); put(-25.6, 0, 8.4, -23, 1, 9.2, 'planter'); put(-23, 0, -17, -22.3, 2.4, -13.4, 'board'); put(-23, 0, 13.4, -22.3, 2.4, 17, 'board'); put(-28.3, 0, 14.6, -27.5, 4, 15.4, 'tree'); put(-28.6, 0, -16.4, -27.8, 4, -15.6, 'tree');
}
function trai() { // ---------- Sân Nông Trại
put(-XM - 1, 0, -ZM - 1, -XM, 6, ZM + 1, 'edge'); put(XM, 0, -ZM - 1, XM + 1, 6, ZM + 1, 'edge'); put(-XM, 0, -ZM - 1, XM, 6, -ZM, 'edge'); put(-XM, 0, ZM, XM, 6, ZM + 1, 'edge');
// Kho thóc đỏ (tây bắc): cửa lớn, cửa hông. Gác xép là chỗ thủ kín lưng: chỉ lên được bằng cầu thang, ô nhìn ra ngoài quá hẹp để chui
wall('x', -6.3, -6, -26, -12, 5.2, [[-24.2, -22.2, 4.15, 4.7], [-18.4, -15, 0, 3.1]], 'barn'); wall('x', -18, -17.7, -26, -12, 5.2, [[-14, -12.8, 1.2, 2.4]], 'barn');
wall('z', -12.3, -12, -17.7, -6.3, 5.2, [[-15.6, -13.8, 0, 2.5], [-10.4, -8.4, 1, 2.4]], 'barn'); wall('z', -26, -25.7, -17.7, -6.3, 5.2, [[-13, -11, 3.9, 4.9]], 'barn'); put(-26, 5.2, -18, -12, 5.5, -6, 'broof');
put(-25.7, 2.7, -17.7, -19.5, 3, -6.3, 'loft'); for (let i = 0; i < 8; i++) put(-14.06 - 0.68 * (i + 1), 0, -17.7, -14.06 - 0.68 * i, 0.375 * (i + 1), -16.3, 'stair');
put(-19.65, 3, -15.9, -19.5, 3.75, -12.6, 'lrail'); put(-19.65, 3, -10.6, -19.5, 3.75, -6.3, 'lrail'); put(-25.5, 3, -15, -24.1, 4, -13.4, 'hay'); put(-22.4, 0, -10, -21.2, 1.15, -8.8, 'crate'); put(-14.2, 0, -8.2, -12.6, 1.05, -6.6, 'hay');
put(-25.2, 0, -6, -21.4, 2.1, -4.2, 'hay'); put(-21.4, 0, -6, -19.6, 1.05, -4.2, 'hay');
// Chòi canh (bắc): lên từ hai đống thùng, có ván bắc sang mái chuồng gà
put(9, 3.2, -17, 14, 3.4, -12, 'plat'); for (const [x, z] of [[9, -17], [13.6, -17], [9, -12.4], [13.6, -12.4]]) put(x, 0, z, x + 0.4, 3.2, z + 0.4, 'tpost');
put(9, 3.4, -17, 14, 4.1, -16.85, 'lrail'); put(9, 3.4, -16.85, 9.15, 4.1, -15.6, 'lrail'); put(9, 3.4, -14, 9.15, 4.1, -12, 'lrail'); put(9.15, 3.4, -12.15, 10.8, 4.1, -12, 'lrail'); put(12.4, 3.4, -12.15, 14, 4.1, -12, 'lrail'); put(13.85, 3.4, -16.85, 14, 4.1, -14.9, 'lrail');
put(6.6, 0, -15.4, 7.8, 1.15, -14.2, 'crate'); put(7.8, 0, -15.4, 9, 1.15, -14.2, 'crate'); put(7.8, 1.15, -15.4, 9, 2.3, -14.2, 'crate'); put(11, 0, -10.8, 12.2, 1.15, -9.6, 'crate'); put(11, 0, -12, 12.2, 1.15, -10.8, 'crate'); put(11, 1.15, -12, 12.2, 2.3, -10.8, 'crate');
put(14, 3.2, -14.8, 22, 3.4, -13.3, 'plank'); put(17.9, 0, -14.2, 18.2, 3.2, -13.9, 'tpost');
// Chuồng gà (đông bắc): một cửa phía nam, hai bên là khe ngắm; bao cát trước mặt
wall('x', -11.3, -11, 22, 29, 2.4, [[24.4, 26, 0, 2.2]], 'coop'); wall('x', -18, -17.7, 22, 29, 2.4, [], 'coop'); wall('z', 22, 22.3, -17.7, -11.3, 2.4, [[-17, -15.4, 1.25, 1.75]], 'coop'); wall('z', 28.7, 29, -17.7, -11.3, 2.4, [[-16, -14.4, 1.25, 1.75]], 'coop'); put(22, 2.4, -18, 29, 2.7, -11, 'croof');
put(29, 0, -12.6, 30.4, 1.05, -11.2, 'hay'); put(29, 0, -14, 30.4, 2.1, -12.6, 'hay'); put(26.6, 0, -17.5, 28.4, 0.9, -16.6, 'planter'); put(23.4, 0, -14.6, 25, 0.95, -14, 'bags');
// Nhà vườn (đông nam): hai phòng, phòng trong cùng chỉ một cửa; sân thượng lên bằng cầu thang sau nhà hoặc nhảy từ đống rơm
wall('x', 6, 6.3, 10, 24, 3.2, [[12.4, 14.1, 0, 2.4], [17, 20, 1, 2.3]], 'farm'); wall('x', 16.7, 17, 10, 24, 3.2, [[20, 21.7, 1.25, 1.75]], 'farm'); wall('z', 10, 10.3, 6.3, 16.7, 3.2, [[12.6, 14.3, 0, 2.4]], 'farm'); wall('z', 23.7, 24, 6.3, 16.7, 3.2, [[8.6, 10.8, 1, 2.3], [13, 15, 1.25, 1.75]], 'farm'); wall('z', 18.4, 18.65, 11.65, 16.7, 3.2, [[13.1, 14.9, 0, 2.4]], 'farm'); put(20.2, 0, 11.9, 20.8, 1, 14.9, 'bags'); wall('x', 11.4, 11.65, 10.3, 23.7, 3.2, [[15.6, 17.6, 0, 2.4]], 'farm'); put(10, 3.2, 6, 24, 3.5, 17, 'roof');
put(10, 3.5, 6, 24, 4.25, 6.2, 'rail'); put(23.8, 3.5, 6.2, 24, 4.25, 17, 'rail'); put(12.6, 3.5, 16.8, 23.8, 4.25, 17, 'rail'); put(10, 3.5, 6.2, 10.2, 4.25, 7.9, 'rail'); put(10, 3.5, 10, 10.2, 4.25, 17, 'rail');
for (let i = 0; i < 9; i++) put(18.64 - 0.68 * (i + 1), 0, 17, 18.64 - 0.68 * i, 3.5 * (i + 1) / 9, 18.6, 'stair'); put(10.6, 0, 17, 12.52, 3.5, 18.6, 'stair');
put(8.2, 0, 8, 10, 2.3, 9.8, 'hay'); put(6.4, 0, 8, 8.2, 1.15, 9.8, 'hay'); put(20.6, 3.5, 7.6, 21.8, 5.1, 8.8, 'chim'); put(15, 3.5, 12, 17.4, 4.5, 12.8, 'planter');
// Nhà kính (tây nam): cửa sổ nào cũng nhảy qua được
wall('x', 6, 6.2, -27, -15, 2.95, [[-26.4, -23.6, 0.95, 2.75], [-22, -20.2, 0, 2.6], [-18.6, -15.6, 0.95, 2.75]], 'green'); wall('x', 15.8, 16, -27, -15, 2.95, [[-26.4, -22.6, 0.95, 2.75], [-21.4, -18.6, 0.95, 2.75], [-17.6, -15.8, 0, 2.6]], 'green'); wall('z', -27, -26.8, 6.2, 15.8, 2.95, [[7, 10.4, 0.95, 2.75], [11.6, 15, 0.95, 2.75]], 'green'); wall('z', -15.2, -15, 6.2, 15.8, 2.95, [[7, 10, 0.95, 2.75], [11, 12.8, 0, 2.6]], 'green'); put(-27, 2.95, 6, -15, 3.1, 16, 'groof');
put(-25, 0, 8.4, -19, 0.95, 9.3, 'planter'); put(-25, 0, 12.2, -19, 0.95, 13.1, 'planter');
// Giữa sân: cối xay gió rỗng ruột (một cửa phía nam, khe ngắm hai bên), đài rơm (tường rơm ba phía, chỉ leo được từ phía đông), máy cày, thùng xe rỗng (một cửa phía tây)
wall('x', 1.6, 1.9, -1.9, 1.9, 6, [[-0.95, 0.95, 0, 2.4]], 'mill'); wall('x', -1.9, -1.6, -1.9, 1.9, 6, [], 'mill'); wall('z', 1.6, 1.9, -1.6, 1.6, 6, [[-0.95, 0.95, 1.25, 1.75]], 'mill'); wall('z', -1.9, -1.6, -1.6, 1.6, 6, [[-0.95, 0.95, 1.25, 1.75]], 'mill'); put(-1.6, 3, -1.6, 1.6, 3.2, 1.6, 'mill'); put(1.9, 0, -0.9, 3.5, 1.05, 0.7, 'hay'); put(4.6, 0, -6.2, 7.8, 1.45, -4.3, 'tractor'); put(-8.6, 0, -3.4, -6.8, 1.1, -1.6, 'hay'); put(-8.6, 0, -1.6, -6.8, 2.2, 0.2, 'hay');
put(-6, 0, 12, -1, 3.3, 18, 'hay'); put(-1, 0, 13.6, 0.6, 2.2, 16.4, 'hay'); put(0.6, 0, 13.6, 2.2, 1.1, 16.4, 'hay'); put(-6, 3.3, 12, -5.2, 4.3, 18, 'hay'); put(-5.2, 3.3, 12, -1, 4.3, 12.8, 'hay'); put(-5.2, 3.3, 17.2, -1, 4.3, 18, 'hay');
put(22, 0, -4.6, 29, 2.15, -4.45, 'cont'); put(22, 0, -2.15, 29, 2.15, -2, 'cont'); put(28.85, 0, -4.45, 29, 2.15, -2.15, 'cont'); put(22, 2.15, -4.6, 29, 2.35, -2, 'cont'); put(22.4, 0, -5.8, 23.6, 1.15, -4.6, 'crate'); put(29, 0, -4.2, 30.2, 1.15, -3, 'crate'); put(12.4, 0, -1.6, 14.3, 1.3, 2.2, 'car');
put(-30, 0, -2.1, -20, 0.95, -1.95, 'fence'); put(-17.6, 0, -2.1, -11.4, 0.95, -1.95, 'fence'); put(4, 0, 3.9, 11, 0.95, 4.05, 'fence'); put(16.4, 0, 3.9, 27, 0.95, 4.05, 'fence'); put(-10.7, 0, 6.6, -10.55, 0.95, 15.6, 'fence'); put(-9.6, 0, -13.8, -9.45, 0.95, -6.4, 'fence');
put(-4.6, 0, -9.7, -1.4, 1.05, -9, 'bags'); put(-5.6, 0, -19, -4.4, 1.15, -17.8, 'crate'); put(-4.4, 0, -19, -3.2, 1.15, -17.8, 'crate'); put(2, 0, -20.6, 4.6, 1.4, -19.2, 'bin'); put(-30.2, 0, -12.4, -29.4, 4, -11.6, 'tree'); put(28.6, 0, 9.6, 29.4, 4, 10.4, 'tree'); put(5, 0, 15.6, 5.8, 4, 16.4, 'tree'); put(-13, 0, 18.4, -12.2, 4, 19.2, 'tree'); put(19, 0, -9.4, 19.8, 4, -8.6, 'tree');
// Đồ trang trí cũng phải chặn người: hướng dương dọc rào, bù nhìn, cột nhà kính
put(-29.95, 0, 21, -17.75, 1.8, 22, 'dc'); put(8.65, 0, -22, 22.35, 1.8, -21.1, 'dc'); put(-13.5, 0, 8.7, -12.9, 2.3, 9.3, 'dc'); put(-13.3, 1.2, 8.3, -13.1, 1.6, 9.7, 'dc'); for (const x of [-23, -19]) put(x - 0.1, 0, 15.8, x + 0.1, 2.95, 16.05, 'dc');
}
/** Chỗ thủ ở Nông Trại (bot tìm tới): x, y, z, [hướng nhìn ra lối vào, tên chỗ, 1 = nhảy xuống thoát được]: chỉ có ở chỗ kín lưng, mỗi chỗ vài góc đứng để không chen nhau */
const HOLDS0 = [[-24.5, 3, -7.5, -1.2, 'gac', 1], [-20.5, 3, -8.5, -1.57, 'gac', 1], [-23.5, 3, -11.5, -0.9, 'gac', 1], [27.5, 0, -15.5, 2.1, 'ga'], [23.5, 0, -16.5, 0.9, 'ga'], [22.5, 0, 15.5, -2.8, 'hoa'], [22.5, 0, 12.5, 2.8, 'hoa'],
  [27.5, 0, -3.5, 3.14, 'xe'], [0.5, 0, -0.5, 1.57, 'xay'], [-1.5, 3.3, 13.5, 0, 'rom', 1], [-1.5, 3.3, 16.5, 0, 'rom', 1], [-3.5, 3.3, 14.5, 0, 'rom', 1], [11.5, 3.4, -14.5], [25.5, 2.7, -15], [14, 3.5, 10], [21, 3.5, 14.5], [-22, 0, 10.8], [25.5, 2.35, -3.3]];
const DROPS0 = [[-3.5, 0, -6.5], [8, 0, 1], [-13, 0, 2.5], [16, 0, -7], [-9, 0, 19], [26, 0, 6.5], [13, 0, 14.6], [-16.8, 0, -12]];
const ZSPAWN0 = [[-30, 0, -20, 0.7], [30, 0, -20, 2.4], [-30, 0, 20, -0.7], [30, 0, 20, -2.4], [0, 0, -20.6, 1.57], [0, 0, 20.6, -1.57], [30, 0, 1, 3.14], [-30, 0, 2, 0]];
const SAN = {};
export let BOXES = [], MAP = '', HOLDS = [], DROPS = [], ZSPAWN = [], SCATTER = [], SITE = [], WAIT = []; let N = 0, F = null, NAV = null;
/** Đổi sân đang chơi: tên trong MAPS */
export function useMap(id) { if (MAP === id) return; SAN[MAP] && (SAN[MAP].nav = NAV); const S = (SAN[id] ||= (() => { B = []; ONE = MAPS[id].one; MAPS[id].build(put, wall); if (MAPS[id].cao) for (const [x0, z0, x1, z1] of [[-XM - 1, -ZM - 1, -XM, ZM + 1], [XM, -ZM - 1, XM + 1, ZM + 1], [-XM, -ZM - 1, XM, -ZM], [-XM, ZM, XM, ZM + 1]]) B.push({ a: [x0, 6, z0], b: [x1, 12, z1], k: 'dc' }); const L = B.concat(chotBoxes(id)), f = new Float32Array(L.length * 6); L.forEach((b, i) => f.set([...b.a, ...b.b], i * 6)); return { L, f, nav: null, H: chotHolds(id) }; })()); MAP = id; BOXES = S.L; N = S.L.length; F = S.f; NAV = S.nav; const I = MAPS[id]; HOLDS = [...(I.holds || []), ...S.H]; DROPS = I.drops || []; ZSPAWN = I.zspawn || []; SCATTER = I.scatter || []; SITE = I.site || []; WAIT = I.wait || []; }

/** Tia từ (x,y,z) theo hướng đơn vị d, dài tối đa m. Trả về khoảng cách tới khối đầu tiên (m nếu không vướng); đích ghi vào HIT */
export const HIT = { i: -1, ax: 1, s: 1 };
export function ray(x, y, z, dx, dy, dz, m) {
  const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let best = m; HIT.i = -1;
  if (dy < 0) { const t = -y * iy; if (t < best) { best = Math.max(0, t); HIT.i = -2; HIT.ax = 1; HIT.s = 1; } }
  for (let i = 0, o = 0; i < N; i++, o += 6) {
    let a = (F[o] - x) * ix, b = (F[o + 3] - x) * ix, t0 = a < b ? a : b, t1 = a < b ? b : a, ax = 0; if (t1 < 0 || t0 > best) continue;
    a = (F[o + 1] - y) * iy; b = (F[o + 4] - y) * iy; let q0 = a < b ? a : b, q1 = a < b ? b : a; if (q0 > t0) { t0 = q0; ax = 1; } if (q1 < t1) t1 = q1; if (t0 > t1 || t1 < 0) continue;
    a = (F[o + 2] - z) * iz; b = (F[o + 5] - z) * iz; q0 = a < b ? a : b; q1 = a < b ? b : a; if (q0 > t0) { t0 = q0; ax = 2; } if (q1 < t1) t1 = q1;
    if (t0 <= t1 && t1 >= 0 && t0 < best && t0 >= 0) { best = t0; HIT.i = i; HIT.ax = ax; HIT.s = [dx, dy, dz][ax] > 0 ? -1 : 1; }
  }
  return best;
}
/** Hai điểm có thấy nhau không */
export function sees(x0, y0, z0, x1, y1, z1) { const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, l = Math.hypot(dx, dy, dz) || 1; return ray(x0, y0, z0, dx / l, dy / l, dz / l, l) >= l - 0.01; }
const over = (o, x, z, r) => x + r > F[o] && x - r < F[o + 3] && z + r > F[o + 2] && z - r < F[o + 5];
/** Mặt đứng được cao nhất không quá y + lên, tại (x, z) */
export function floorAt(x, z, y, up = STEP, r = RAD) { let g = 0; for (let o = 0; o < N * 6; o += 6) if (F[o + 4] > g && F[o + 4] <= y + up && over(o, x, z, r)) g = F[o + 4]; return g; }
/** Tầm với của zombie theo chiều cao: chỗ đứng của người không được cao hơn chỗ đứng của zombie quá một bậc, và zombie phải nhảy lên ngang tầm chân mới cào tới. Đứng dưới chốt cao thì không với được */
export function claws(ax, ay, az, bx, by, bz) { const t = floorAt(bx, bz, by, 0.02); return Math.abs(by - ay) < 1.6 && t - ay <= 0.4 && t - floorAt(ax, az, ay, 0.02) <= 1.5; }
/** Khối nào chặn người đứng ở (x, y, z) cao h */
export function blocked(x, y, z, h, r = RAD) { for (let o = 0; o < N * 6; o += 6) if (F[o + 1] < y + h - 0.01 && F[o + 4] > y + 0.01 && over(o, x, z, r)) return o / 6; return -1; }

/** Hai người chồng chiều cao lên nhau thì mới cản nhau; BODY là khoảng cách gần nhất giữa hai người */
const touch = (p, o) => p.y < o.y + 1.6 && o.y < p.y + 1.6;
/** Một bước đi. p: {x,y,z,vx,vy,vz,air,low}; wx, wz: hướng muốn đi (dài tối đa 1); men: những người khác trên sân, ai còn sống thì cản đường; dùng chung cho người và bot */
export function walk(p, wx, wz, speed, jump, low, dt, men = null) {
  const tall = () => (p.low ? LOW : TALL);
  if (low) p.low = true; else if (p.low && blocked(p.x, p.y, p.z, TALL) < 0) p.low = false;
  const k = 1 - Math.exp(-dt * (p.air ? 3.2 : 15)), s = speed * (p.low && !p.air ? 0.5 : 1); p.vx += (wx * s - p.vx) * k; p.vz += (wz * s - p.vz) * k;
  if (jump && !p.air) { p.vy = JUMP * (p.jmp || 1); p.air = true; }
  if (p.kx || p.kz) { const q = Math.exp(-dt * 7); p.kx *= q; p.kz *= q; if (Math.abs(p.kx) + Math.abs(p.kz) < 0.05) p.kx = p.kz = 0; } // đang bị đẩy lùi
  const go = (ax, d) => { // từng trục một nên chạm tường thì trượt theo tường
    const nx = ax ? p.x : p.x + d, nz = ax ? p.z + d : p.z; if (blocked(nx, p.y, nz, tall()) < 0) { p.x = nx; p.z = nz; return; }
    const g = floorAt(nx, nz, p.y, p.air ? 0.2 : STEP); if (g > p.y && blocked(nx, g, nz, tall()) < 0) { p.x = nx; p.z = nz; p.y = g; if (p.air) p.vy = Math.max(0, p.vy); return; } if (ax) p.vz = 0; else p.vx = 0; };
  const dx = (p.vx + (p.kx || 0)) * dt, dz = (p.vz + (p.kz || 0)) * dt, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.3)), near = men ? men.filter((o) => o !== p && !(o.dead > 0) && Math.abs(o.x - p.x) < 2.2 && Math.abs(o.z - p.z) < 2.2) : [];
  for (let i = 0; i < n; i++) {
    let ux = dx / n, uz = dz / n; for (let q = 0; q < 2; q++) for (const o of near) { // chạm người thì bỏ phần đang húc vào, còn lại trượt vòng qua
      if (!touch(p, o)) continue; const ax = p.x - o.x, az = p.z - o.z, l = Math.hypot(ax, az); if (l < 0.01 || Math.hypot(ax + ux, az + uz) >= BODY) continue; const nx = ax / l, nz = az / l, cut = -(ux * nx + uz * nz) - Math.max(0, l - BODY); if (cut <= 0) continue; ux += nx * cut; uz += nz * cut; const v = -(p.vx * nx + p.vz * nz); if (v > 0) { p.vx += nx * v; p.vz += nz * v; }
    }
    if (ux) go(0, ux); if (uz) go(1, uz);
  }
  for (const o of near) { const ax = p.x - o.x, az = p.z - o.z, l = Math.hypot(ax, az); if (l >= BODY - (wx || wz ? 0.04 : 0.3) || !touch(p, o)) continue; const a = l < 0.01 ? (p.ix ?? 3) * 2.4 : Math.atan2(az, ax), s = Math.min(BODY - l, 3 * dt), { vx, vz } = p; go(0, Math.cos(a) * s); go(1, Math.sin(a) * s); p.vx = vx; p.vz = vz; } // lỡ chồng lên nhau (mạng trễ, rơi trúng đầu) thì tách ra từ từ; đang đứng yên thì không bị xô
  p.land = 0; const g = floorAt(p.x, p.z, p.y, 0.02);
  if (p.air || p.y > g + 0.001) {
    if (!p.air && p.y - g <= STEP + 0.05) { p.y = g; p.vy = 0; } else { // bậc thấp thì bước xuống luôn, cao hơn mới rơi
      p.air = true; p.vy -= GRAV * dt; let ny = p.y + p.vy * dt; if (p.vy > 0) { if (blocked(p.x, ny, p.z, tall()) >= 0) { p.vy = 0; ny = p.y; } } else { const f = floorAt(p.x, p.z, p.y, 0.02); if (ny <= f) { p.land = -p.vy; ny = f; p.vy = 0; p.air = false; } } p.y = ny;
    }
  }
  return p;
}

// ---------- Đường đi cho bot: lưới 1 mét, mỗi ô có thể có nhiều tầng (đất, thùng, sân thượng) ----------
const HOPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
export function nav() { if (!NAV) { const I = (SAN[MAP].gen ||= navGen()); while (!I.next().done); } return NAV; }
/** Tính dần bản đồ đường đi lúc rảnh ở phòng chờ, mỗi lần vài phần nghìn giây; trả về true khi xong */
export function warmNav(ms = 5) { const e = performance.now() + ms; while (!NAV && performance.now() < e) for (let k = 0; k < 4 && !NAV; k++) (SAN[MAP].gen ||= navGen()).next(); return !!NAV; }
function* navGen() {
  const cells = new Map(), V = [], key = (i, j) => i * 100 + j;
  for (let i = -XM; i < XM; i++) for (let j = -ZM; j < ZM; j++) {
    const x = i + 0.5, z = j + 0.5, hs = new Set([0]); for (let o = 0; o < N * 6; o += 6) if (over(o, x, z, RAD) && F[o + 4] < (MAPS[MAP].cao || 5)) hs.add(F[o + 4]);
    for (const h of hs) { if (blocked(x, h, z, TALL) >= 0 || Math.abs(floorAt(x, z, h, 0.02) - h) > 0.02) continue; const v = { i: V.length, x, y: h, z, to: [] }; V.push(v); (cells.get(key(i, j)) || cells.set(key(i, j), []).get(key(i, j))).push(v); }
  }
  const clear = (a, b, hop = false) => { // đi thử bằng đúng luật đi thật
    const p = { x: a.x, y: a.y, z: a.z, vx: 0, vy: 0, vz: 0, air: false, low: false }; const l = Math.hypot(b.x - a.x, b.z - a.z); let up = hop; for (let t = 0; t < 45; t++) { const dx = b.x - p.x, dz = b.z - p.z, q = Math.hypot(dx, dz); if (q < 0.25 && Math.abs(p.y - b.y) < 0.1) return t / 30 / l * 5; const s = Math.min(1, q * 4) / (q || 1); walk(p, dx * s, dz * s, 5, up, 0, 1 / 30); up = false; } return 0; };
  for (const v of V) { yield; for (const [a, b] of HOPS) for (const w of cells.get(key(Math.floor(v.x) + a, Math.floor(v.z) + b)) || []) { const d = w.y - v.y; if (d > 1.25 || d < -3.7) continue; if (d <= 1 && (Math.abs(d) < 0.01 && !(a && b) ? sweep(v, w) : clear(v, w))) v.to.push([w.i, Math.hypot(a, b) + (d < -0.6 ? 2 : Math.abs(d))]); else if (!(a && b) && d > -0.6 && clear(v, w, true)) v.to.push([w.i, 2.6 + Math.max(0, d), 1]); } } // [ô, giá, 1 = phải nhảy]
  // chỉ giữ phần nối được từ sân nhà
  const near = (x, y, z) => { let b = null, m = 1e9; for (const v of V) { if (v.off) continue; const q = (v.x - x) ** 2 + (v.z - z) ** 2 + ((v.y - y) * 3) ** 2; if (q < m) { m = q; b = v; } } return b; };
  const s = near(-30, 0, 0), seen = new Set([s.i]), Q = [s]; while (Q.length) for (const [j] of Q.pop().to) if (!seen.has(j)) { seen.add(j); Q.push(V[j]); } V.forEach((v) => { v.off = !seen.has(v.i); });
  NAV = { V, near, open: V.filter((v) => !v.off) }; SAN[MAP].gen = null;
}
function sweep(a, b) { for (let t = 0; t <= 1; t += 0.25) if (blocked(a.x + (b.x - a.x) * t, a.y, a.z + (b.z - a.z) * t, TALL) >= 0) return false; return true; }
/** Đường ngắn nhất, trả về danh sách điểm */
export function path(x0, y0, z0, x1, y1, z1) {
  const { V, near } = nav(), s = near(x0, y0, z0), e = near(x1, y1, z1), g = new Map([[s.i, 0]]), from = new Map(), H = [[0, s.i]], done = new Set();
  const push = (q) => { let i = H.push(q) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return t; };
  while (H.length) { const [, i] = pop(); if (i === e.i) break; if (done.has(i)) continue; done.add(i); for (const [j, c] of V[i].to) { const n = g.get(i) + c; if (n < (g.get(j) ?? 1e9)) { g.set(j, n); from.set(j, i); push([n + Math.hypot(V[j].x - e.x, V[j].z - e.z), j]); } } }
  if (!g.has(e.i)) return []; const L = []; for (let i = e.i; i != null; i = from.get(i)) { const f = from.get(i); L.push({ x: V[i].x, y: V[i].y, z: V[i].z, hop: f != null && !!V[f].to.find((q) => q[0] === i)?.[2] }); } return L.reverse();
}
/** Chỗ hồi sinh: mỗi đội 8 chỗ ở sân nhà; đấu đơn thì rải khắp sân */
export const SPAWN = [[], []]; for (let i = 0; i < 8; i++) { const x = -30.2, z = -5.2 + i * 1.5; SPAWN[0].push([x, 0, z, 0]); SPAWN[1].push([-x, 0, -z, Math.PI]); }
const SCATTER0 = [[-30, 0, -18], [-30, 0, 18], [30, 0, -18], [30, 0, 18], [-17, 0, -14], [17, 0, 14], [-14, 3.6, -13], [14, 3.6, 13], [0, 0, -20], [0, 0, 20], [-20.5, 0, 0], [20.5, 0, 0], [13, 0, -19], [-13, 0, 19]];
Object.assign(MAPS.nga, { build: nga, site: [[15, 0, 9.6], [20.8, 0, -18.5]], wait: [[7, -18.6], [7.4, 0.4], [12, 3.6], [6.6, 12], [3.6, 18.6], [10, -3], [4.2, -7]], scatter: SCATTER0 });
Object.assign(MAPS.trai, { build: trai, one: 1, holds: HOLDS0, drops: DROPS0, zspawn: ZSPAWN0, door: { gac: [-17.2, 1.5, -17], ga: [25.2, 0, -11.2], hoa: [18.5, 0, 14], xe: [22, 0, -3.3], xay: [0, 0, 1.75], rom: [0, 2, 15] } });
useMap('nga');
