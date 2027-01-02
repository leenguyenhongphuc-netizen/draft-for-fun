// Các sân mới của Biệt Đội Pum. Mỗi sân: build(put, wall) xếp khối, one = 1 là không tự lấy đối xứng, zhp là máu zombie của riêng sân đó (dò bằng bot cho hai phe ngang nhau), còn lại là các chỗ bot cần biết.
// Sân đấu (kind 'duel') đối xứng quay nửa vòng nên hai đội như nhau: site là điểm A, B khi đội Đỏ giữ, wait là chỗ đội đặt tụ lại trước khi ập vào.
// Sân sinh tử (kind 'st') cũng đối xứng như vậy; lay là chỗ đặt sẵn súng của nửa sân đội Xanh [x, z]: home gần nhà, side súng lục, far dọc đường, mid giữa ngã tư.
// Sân zombie (kind 'zom'): cao: tầng cao nhất bot đi tới (mặc định 5), holds chỗ thủ [x, y, z, hướng nhìn ra lối vào, tên chỗ, 1 = nhảy xuống thoát được], door là lối vào duy nhất của từng chỗ kín lưng, drops hộp tiếp tế, zspawn chỗ zombie dậy lại.
import { NEW } from './fps-san2.js';
import { SAN3 } from './fps-san3.js';
import { SAN4 } from './fps-san4.js';
import { SAN5 } from './fps-san5.js';
import { SAN6 } from './fps-san6.js';
/** Khối 'dc' chặn người ở đúng chỗ đồ trang trí đã dựng hình (cột đèn, người tuyết, ngựa gỗ...), 'leaf' là tán lá thấp: bản thân khối không vẽ gì. [x, z, nửa bề ngang, cao, nửa bề dọc] */
const deco = (put, L) => { for (const [x, z, r, h, q = r] of L) put(x - r, 0, z - q, x + r, h, z + q, 'dc'); };
/** Cây thông: thân, và tán thấp ngang người nên người phải đi vòng */
const pine = (put, x, z) => { put(x - 0.4, 0, z - 0.4, x + 0.4, 4, z + 0.4, 'tree'); put(x - 1.05, 0.95, z - 0.55, x + 1.05, 4, z + 0.55, 'leaf'); put(x - 0.55, 0.95, z - 1.05, x + 0.55, 4, z + 1.05, 'leaf'); };
const steps = (put, n, f) => { for (let i = 0; i < n; i++) put(...f(i), 'stair'); };

export const MAPS = {
  nga: { name: 'Phố Ngã Tư', say: 'Phố xá, quán cà phê, sân thượng', kind: 'duel' },
  dai: {
    name: 'Đài Phát Sóng', say: 'Nhà đài trên núi tuyết, đánh gần trong nhà, bắn xa ngoài sân', kind: 'duel',
    site: [[17.6, 0, 13.4], [16.5, 0, -14.2]], wait: [[11, -5.6], [10.6, 2.6], [14, 1.5], [5.5, -17.6], [10.4, 12], [4.5, 11.6], [15.5, -5.6]],
    scatter: [[-30, 0, -18], [30, 0, 18], [-30, 0, 18], [30, 0, -18], [-17.6, 0, -13.4], [17.6, 0, 13.4], [-5, 3.8, 4], [5, 3.8, -4], [7, 0, -19], [-7, 0, 19], [-20, 0, 0.5], [20, 0, -0.5], [-16.5, 0, 14.2], [16.5, 0, -14.2]],
    build(put, wall) {
      put(-33, 0, -23, -32, 6, 23, 'edge'); put(-32, 0, -23, 32, 6, -22, 'edge');
      // Nhà đài giữa sân: hành lang vòng quanh phòng thu, mái đi được, giữa mái là chân tháp
      wall('z', -9, -8.6, -7, 7, 3.4, [[-5.6, -3.8, 0, 2.4], [0.6, 3.6, 1, 2.3]], 'hall'); wall('x', -7, -6.6, -8.6, 8.6, 3.4, [[3.4, 5.2, 0, 2.4]], 'hall'); put(-9, 3.4, -7, 9, 3.8, 7, 'roof', 1);
      put(-6.7, 3.8, -7, 8.7, 4.6, -6.7, 'rail'); put(-9, 3.8, -7, -8.7, 4.6, 7, 'rail'); put(-1.3, 3.8, -1.3, 1.3, 5.2, 1.3, 'tower', 1); put(-5.8, 3.8, -4.4, -3.6, 5, -3, 'ac');
      wall('z', -3, -2.7, -2.6, 2.6, 3.4, [[-1.4, 1.4, 1, 2.3]], 'studio'); wall('x', -2.6, -2.3, -2.7, 2.7, 3.4, [[-2.3, -0.6, 0, 2.4]], 'studio'); put(-0.9, 0, -0.5, 0.9, 1, 0.5, 'desk', 1);
      put(-7.7, 0, -1.6, -6.7, 0.95, 1, 'sofa'); put(-5.4, 0, 3.2, -3.8, 2.2, 4, 'rack');
      steps(put, 9, (i) => [-0.6 - 0.68 * (i + 1), 0, -8.7, -0.6 - 0.68 * i, 0.4 * (i + 1), -7]); put(-8.7, 0, -8.7, -6.72, 3.8, -7, 'stair');
      // Phòng máy (tây bắc, đông nam): bốn cửa, mái lên được từ thùng phía sân nhà
      wall('x', -9.4, -9, -23, -12.5, 3.2, [[-21.9, -20, 0, 2.5], [-16.4, -13.8, 1, 2.3]], 'mach'); wall('z', -12.9, -12.5, -18.5, -9.4, 3.2, [[-13.6, -11.6, 0, 2.4]], 'mach'); wall('x', -18.5, -18.1, -22.6, -12.9, 3.2, [[-16.6, -14.8, 0, 2.4]], 'mach'); wall('z', -23, -22.6, -18.5, -9.4, 3.2, [[-16.4, -14.4, 0, 2.4]], 'mach');
      put(-23, 3.2, -18.5, -12.5, 3.6, -9, 'roof'); put(-23, 3.6, -9.3, -12.5, 4.4, -9, 'rail'); put(-12.8, 3.6, -18.5, -12.5, 4.4, -9.3, 'rail'); put(-24.2, 0, -13, -23, 1.2, -11.8, 'crate'); put(-24.2, 0, -11.8, -23, 2.4, -10.6, 'crate');
      put(-19.2, 0, -11, -17.2, 1.5, -9.9, 'gen'); put(-14.3, 0, -17, -13.1, 1.9, -14.6, 'rack'); put(-20.6, 0, -18, -18.4, 1.5, -17, 'gen');
      // Sân chảo (tây nam, đông bắc)
      put(-21.4, 0, 15.6, -18.8, 2.2, 18.2, 'dish'); put(-13.6, 0, 8.4, -11.2, 2.4, 14, 'cbox'); put(-20.6, 0, 8.2, -15, 2.4, 10.6, 'cbox'); put(-21.8, 0, 9.4, -20.6, 1.2, 10.6, 'crate'); put(-17.6, 0, 18.6, -14.4, 1.05, 19.3, 'bags'); put(-12.4, 0, 16.4, -11.2, 1.2, 17.6, 'crate'); put(-12.4, 0, 17.6, -11.2, 1.2, 18.8, 'crate'); put(-12.4, 1.2, 17.6, -11.2, 2.4, 18.8, 'crate');
      // Sân trước nhà đài, ngõ sau, sân nhà
      put(-17, 0, -3.4, -12.2, 2.5, -1.1, 'van'); put(-19.4, 0, 3.4, -16.4, 1, 4.2, 'planter'); put(-11.8, 0, 3.6, -10.6, 1.2, 4.8, 'crate'); put(-23.4, 0, -4.6, -22.8, 2.4, 4.8, 'board');
      put(-5, 0, -22, 0.6, 2.4, -19.6, 'cbox'); put(2.2, 0, -15.6, 4.8, 2, -13.4, 'gen'); put(-8.6, 0, -14.4, -5.4, 1.05, -13.7, 'bags'); put(8.2, 0, -21.4, 9.4, 1.2, -20.2, 'crate');
      put(-27.6, 0, -11, -26.4, 1.2, -9.8, 'crate'); put(-27.4, 0, 8, -25, 1, 9, 'snow'); pine(put, -28.2, -16.6); pine(put, -28, 14.4); pine(put, -25, -20.6);
      deco(put, [[-30.8, 12.6, 0.42, 1.4], [2.25, -1.95, 0.24, 1.5], [-23.8, 6.6, 0.12, 3.8], [-10.4, -8.2, 0.12, 3.8], [-10, 20.6, 0.12, 3.8]]);
    },
  },
};
/** Sân của chế độ Sinh Tử: bốn khối nhà đặc, bốn con đường cắt nhau ở giữa và một vòng đường rộng chạy quanh; giữa ngã tư để trống */
MAPS.mua = {
  name: 'Ngã Tư Bốn Mùa', say: 'Đường rộng, bốn khối nhà Xuân Hạ Thu Đông, súng nằm sẵn dưới đất', kind: 'st',
  scatter: [[-30, 0, -17], [30, 0, 17], [-30, 0, 17], [30, 0, -17], [0, 0, -18], [0, 0, 18], [-17, 0, 0], [17, 0, 0]],
  lay: { home: [[-26.6, -4.6], [-26.6, 4.6], [-26.2, 8.4], [-26.2, -8.4], [-22, -4.4], [-22, 4.4]], side: [[-27.2, 0], [-22.4, 0]], far: [[-6.4, 0.6], [-13.5, -17.6], [-13.5, 17.4], [-1.6, -13.4]], mid: [0, 0] },
  build(put) {
    put(-33, 0, -23, -32, 6, 23, 'edge'); put(-32, 0, -23, 32, 6, -22, 'edge');
    put(-20.5, 0, -14, -5, 6.4, -4, 'khoi'); put(-20.5, 0, 4, -5, 6.4, 14, 'khoi'); // cao và trơn: không ai leo lên được
    put(-25.3, 0, -1.5, -23.7, 2.2, 1.5, 'thung'); put(-24.6, 0, 11.6, -23.4, 1.2, 12.8, 'crate'); put(-24.8, 0, -12.4, -21.8, 1.05, -11.6, 'bags'); // sân nhà
    put(-14.6, 0, 1.7, -11.6, 1.05, 2.5, 'bags'); put(-9.4, 0, -3, -8.2, 1.2, -1.8, 'crate'); put(2.2, 0, -10.2, 3.4, 1.2, -9, 'crate'); // hai con đường giữa
    put(-11, 0, -19.6, -8, 1, -18.8, 'planter'); put(-18, 0, -15.2, -16.8, 1.2, -14, 'crate'); put(-16.8, 0, -15.2, -15.6, 2.4, -14, 'crate'); put(-6.6, 0, 19, -5.4, 1.2, 20.2, 'crate'); put(-19.4, 0, 18.4, -16.4, 1, 19.2, 'planter'); // vòng ngoài
    put(-31, 0, -20.6, -30.2, 4, -19.8, 'tree'); put(-31, 0, 19.8, -30.2, 4, 20.6, 'tree'); deco(put, [[-21.1, -3.4, 0.12, 3.8], [-21.1, 14.6, 0.12, 3.8], [-4.4, -14.6, 0.12, 3.8], [-4.4, 3.4, 0.12, 3.8]]); // cây, cột đèn
  },
};
{ const { gau, ...khac } = NEW; const { deo, ...san } = SAN5; Object.assign(MAPS, khac, SAN6, SAN4, san, SAN3, { gau, deo }); } // thứ tự này là thứ tự ở bảng chọn sân
export const kindOf = (mode) => (mode === 'zombie' ? 'zom' : mode === 'st' ? 'st' : 'duel');
/** Các sân chơi được ở một chế độ, sân đầu là mặc định */
export const mapsOf = (mode) => Object.keys(MAPS).filter((k) => MAPS[k].kind === kindOf(mode));
