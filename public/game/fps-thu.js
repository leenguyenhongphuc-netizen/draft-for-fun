// Chốt cao trên các sân zombie: nóc nhà, tháp, sàn treo... Mỗi chốt chỉ có MỘT đường lên, nhảy từng bậc 4 tới 7 lần, có chốt phải nhảy qua nhiều ô rời nhau.
// Bậc cách nhau 1,05 m là vừa một cú nhảy; mặt chốt cao từ 4,2 m trở lên nên đứng dưới đất nhảy lên cào cũng không tới, zombie muốn lên phải đi đúng đường đó, từng con một.
// Mỗi chốt: t mặt sàn [x0, z0, x1, z1, cao], kieu: 'dac' khối đặc, 'san' sàn có chân, 'co' mái nhà có sẵn (không thêm khối); b các bậc [x, z, cao, rộng, dài, 1 = bậc treo], loi: lõi tháp, cot: cột, rao: lan can, y: nền.
export const BAC = 1.05;
const B = BAC, r2 = (v) => Math.round(v * 100) / 100;
/** Đường bậc: [x, z, mấy bậc, rộng, dài, treo] */
const duong = (L, y = 0) => L.map(([x, z, n, w = 1.35, d = w, f = 0]) => [x, z, r2(y + n * B), w, d, f]);
/** Tháp bậc xoắn quanh lõi vuông 3 m: xoay r phần tư vòng, m = -1 thì lật gương, n bậc rồi tới sàn */
const thap = (x, z, { r = 0, m = 1, n = 5, y = 0 } = {}) => {
  const q = (a, b) => { a *= m; for (let i = 0; i < r; i++) [a, b] = [-b, a]; return [r2(x + a), r2(z + b)]; }, box = (a, b, c, d) => { const [p, s] = q(a, b), [u, v] = q(c, d); return [Math.min(p, u), Math.min(s, v), Math.max(p, u), Math.max(s, v)]; };
  const P = [[0, 2.18], [2.18, 2.18], [2.18, 0], [2.18, -2.18], [0, -2.18], [-2.18, -2.18]].slice(0, n), top = r2(y + (n + 1) * B);
  return { t: [...box(-3.3, -1.5, 1.5, 3.4), top], kieu: 'san', b: P.map(([a, b], i) => [...q(a, b), r2(y + (i + 1) * B), 1.35, 1.35, i > 1 ? 1 : 0]), loi: [...box(-1.5, -1.5, 1.5, 1.5), y, top - 0.35], cot: [q(-3.1, 3.2)], y };
};
const san = (t, n, L, o = {}) => ({ t: [...t, r2((o.y || 0) + n * B)], kieu: 'san', b: duong(L, o.y), ...o });
const dac = (t, n, L, o = {}) => ({ ...san(t, n, L, o), kieu: 'dac' }), co = (t, n, L, o = {}) => ({ ...san(t, n, L, o), kieu: 'co' });

export const THU = {
  trai: [
    co([-26, -21, -18, -9], 6, [-9.8, -11.9, -14, -16.1, -18.2].map((z, i) => [-17.3, z, i + 1]), { rao: 1 }), // nóc kho thóc
    san([-31.7, -20.7, -27.9, -13.6], 4, [[-23.2, -19.9, 1], [-25.3, -19.9, 2], [-27.2, -18.8, 3]], { rao: 1 }), // gác xép trong kho
    thap(2, -6), // cối xay gió
    san([23, -20.8, 27.4, -16.4], 5, [[13, -20, 1], [15.3, -20.6, 2], [17.7, -20.2, 3], [20, -19.4, 3], [22.3, -18.4, 4]]), // tháp nước
    dac([-10, 13.5, -5.4, 17.6], 5, [[-6, 12.8, 1], [-8.15, 12.8, 2], [-10.7, 12.8, 3], [-10.7, 14.95, 4]]), // núi rơm
    co([14, 7, 20.5, 17], 5, [16.2, 14.1, 12, 9.9].map((z, i) => [13.3, z, i + 1]), { rao: 1 }), // mái nhà vườn
    thap(30.5, -3, { r: 1, m: -1 }), // tháp ủ thóc
    san([8.6, 19.6, 13, 23.8], 5, [[-0.9, 21.6, 1], [1.4, 20.6, 2], [3.7, 21.5, 2], [5.8, 20.5, 3], [7.9, 21.6, 4]]), // chòi trên cây
  ],
  hoc: [
    co([-24, -24, -11, -12], 6, [-13, -15.1, -17.2, -19.3, -21.4].map((z, i) => [-24.7, z, i + 1]), { rao: 1 }), // nóc dãy lớp học
    thap(0, 0, { n: 6, r: 2 }), // tháp đồng hồ
    co([22, 2, 35, 9.6], 5, [34, 31.9, 29.8, 27.7].map((x, i) => [x, 1.3, i + 1]), { rao: 1 }), // mái nhà thể thao
    san([-21, 18.6, -16.4, 23.2], 6, [[-32.4, 15.4, 1], [-32.4, 17.7, 2], [-30.4, 19.5, 3], [-28.2, 20.9, 3], [-25.9, 20.6, 4], [-23.6, 21.4, 4], [-21.7, 20.9, 5]]), // chồng sách khổng lồ
    thap(-15, 3, { m: -1 }), // nhà cây
    san([12.6, 19.4, 17, 23.6], 5, [[3.6, 23.2, 1], [5.8, 22.2, 2], [8.1, 23, 3], [9.9, 21.3, 3], [11.9, 22.4, 4]]), // khối xếp hình
    san([26.6, -22.6, 31, -18.2], 5, [[17.4, -17.4, 1], [19.5, -18.6, 2], [21.6, -19.9, 3], [23.9, -20.6, 3], [25.9, -19.6, 4]]), // khán đài bóng rổ
    dac([9.4, -5.6, 13.4, -1.4], 5, [[9.9, -0.7, 1], [12.05, -0.7, 2], [14.1, -0.7, 3], [14.1, -2.85, 4]]), // tủ đồ chơi
  ],
  vien: [
    co([20, -24, 34, -12], 5, [33, 30.9, 28.8, 26.7].map((x, i) => [x, -11.3, i + 1]), { rao: 1 }), // mặt thành lâu đài
    san([0.1, -23, 4.7, -18.4], 6, [[-10.6, -20.4, 1], [-8.2, -21.2, 2], [-5.9, -20.4, 3], [-3.5, -21.2, 4], [-0.6, -20.4, 5]]), // đu quay
    san([-8.4, 13, -4, 17.2], 6, [[0.7, 15, 1], [-1.3, 17, 3, 1.35, 1.35, 1], [-3.4, 17.9, 4, 1.35, 1.35, 1], [-3.3, 15.6, 5, 1.35, 1.35, 1]], { cot: [[-6.2, 15.1]] }), // đài quan sát trên cột buồm
    san([-35.5, -19.4, -31.4, -13], 5, [[-24, -10, 1], [-26.3, -10, 2], [-28.6, -10.4, 3], [-31, -10, 3], [-32.9, -11.6, 4]]), // sàn đu dây trong rạp xiếc
    thap(17, 6, { r: 3 }), // tháp nấm kẹo
    thap(-19, 3, { r: 1, m: -1, n: 6 }), // tháp đèn
    san([10, 19.8, 23, 22.6], 5, [[1.3, 23, 1], [3.5, 22.2, 2], [5.7, 21.2, 3], [7.9, 20.2, 3], [9.3, 22.2, 4]], { cot: [[10.2, 20], [16.5, 20], [22.8, 20], [10.2, 22.4], [16.5, 22.4], [22.8, 22.4]] }), // đường ray tàu lượn
    dac([-32, 14, -27.4, 18.4], 5, [[-28, 13.3, 1], [-30.15, 13.3, 2], [-32.7, 13.3, 3], [-32.7, 15.45, 4]]), // bánh kem khổng lồ
  ],
  gau: [
    thap(-11.2, 4.4, { r: 2, m: -1 }), // tháp gấu ở sân tây
    thap(14, 0.4), // tháp cầu trượt ở sân đông
    san([-6.1, -21.4, -1.9, -17.4], 4, [[-13.2, -20.9, 1], [-11, -20.9, 2], [-8.8, -20.5, 3], [-6.8, -20.5, 3]], { y: 3.5 }),
    san([17.5, -13.6, 21.6, -10], 4, [[12.3, -11.2, 1], [14.5, -11.4, 2], [16.8, -11.4, 3]], { y: 3.5 }),
    san([-30.2, 18.6, -25.8, 21.8], 4, [[-20.6, 20.9, 1], [-22.9, 20.9, 2], [-25.1, 20.4, 3]], { y: 3.5 }),
    san([-29.6, 1, -25.6, 4.8], 4, [[-20.6, 2.6, 1], [-22.7, 2.6, 2], [-24.9, 3, 3]], { y: 3.5 }),
    san([5.9, 17, 10.4, 21.2], 4, [[4.4, 13.6, 1], [4.4, 15.8, 2], [5.2, 18, 3]], { y: 3.5 }),
  ],
  cang: [
    thap(-39, -23, { n: 6, r: 3 }), // hải đăng
    co([-20, -29, -8, -17], 6, [-28.3, -26.2, -24.1, -22, -19.9].map((z, i) => [-20.7, z, i + 1]), { rao: 1 }), // mái nhà kho
    dac([30, -24, 36.2, -19], 6, [[39.6, -14, 1], [35.4, -14, 2, 6.2, 2.5], [30.3, -14, 3], [27.4, -15, 4, 2.5, 6.2], [28.4, -19.6, 5]]), // núi thùng hàng đông
    thap(12, -12, { r: 2, m: -1 }), // cần cẩu
    co([-12.4, 21, -6, 29], 6, [[7.8, 20.6, 1, 1.35, 1.35], [1.2, 27.4, 3], [-1, 27, 4], [-3.2, 27.2, 4], [-5.3, 26, 5]], { rao: 1 }), // đài chỉ huy trên tàu
    san([24, 21.6, 40, 24.2], 6, [[15.4, 15.6, 1], [17.5, 16.8, 2], [19.2, 18.5, 3], [20.6, 20.5, 4], [22.4, 22.2, 5]], { cot: [[24.2, 21.8], [32, 21.8], [39.8, 21.8], [24.2, 24], [32, 24], [39.8, 24]] }), // giàn cẩu dài
    dac([-36.4, 6, -30, 10.8], 6, [[-25.6, 14, 1], [-29.6, 14, 2, 6.2, 2.5], [-34.8, 14, 3], [-38, 12.6, 4, 2.5, 6.2], [-38, 8.2, 5]]), // núi thùng hàng tây
    san([-2.2, -3, 2.4, 1.6], 5, [[-11.6, 3, 1], [-9.4, 2.4, 2], [-7.2, 1.4, 3], [-5, 0.4, 3], [-3, -0.9, 4]]), // phao giữa bến
    thap(41, 4, { r: 2 }), // tháp nước
  ],
};
/** Khối của các chốt: 'ct' mặt sàn, 'cb' bậc đặc, 'cn' bậc treo, 'cl' cột, 'cc' lõi tháp, 'cr' lan can; v là số thứ tự chốt để dựng hình */
export function chotBoxes(id) {
  const L = []; (THU[id] || []).forEach((c, v) => {
    const y = c.y || 0, add = (x0, y0, z0, x1, y1, z1, k) => L.push({ a: [x0, y0, z0].map(r2), b: [x1, y1, z1].map(r2), k, v }), [x0, z0, x1, z1, h] = c.t;
    for (const [x, z, q, w, d, f] of c.b) add(x - w / 2, f ? q - 0.3 : y, z - d / 2, x + w / 2, q, z + d / 2, f ? 'cn' : 'cb');
    if (c.loi) { const [a, b, e, g, lo, hi] = c.loi; add(a, lo, b, e, hi, g, 'cc'); }
    if (c.kieu === 'dac') add(x0, y, z0, x1, h, z1, 'ct'); else if (c.kieu === 'san') { add(x0, h - 0.35, z0, x1, h, z1, 'ct'); for (const [x, z] of c.cot || [[x0 + 0.2, z0 + 0.2], [x1 - 0.2, z0 + 0.2], [x0 + 0.2, z1 - 0.2], [x1 - 0.2, z1 - 0.2]]) add(x - 0.16, y, z - 0.16, x + 0.16, h - 0.35, z + 0.16, 'cl'); }
    if (c.rao) { // lan can quanh mái, chừa đúng chỗ bậc cuối bước lên
      const e = c.b.at(-1), g = (u0, u1, at, ax) => { const gap = ax === 'x' ? [Math.abs(e[1] - at) < 1.5, e[0]] : [Math.abs(e[0] - at) < 1.5, e[1]], S = gap[0] ? [[u0, gap[1] - 0.9], [gap[1] + 0.9, u1]] : [[u0, u1]]; for (const [p, q] of S) if (q - p > 0.3) ax === 'x' ? add(p, h, at - 0.09, q, h + 0.55, at + 0.09, 'cr') : add(at - 0.09, h, p, at + 0.09, h + 0.55, q, 'cr'); };
      g(x0, x1, z0 + 0.09, 'x'); g(x0, x1, z1 - 0.09, 'x'); g(z0 + 0.18, z1 - 0.18, x0 + 0.09, 'z'); g(z0 + 0.18, z1 - 0.18, x1 - 0.09, 'z');
    }
  }); return L;
}
/** Chỗ đứng trên chốt cho bot: [x, y, z, hướng nhìn ra bậc cuối, tên 'c' + số, 1 = nhảy xuống thoát được]; chốt rộng thì nhiều chỗ hơn, rải đều */
export function chotHolds(id) {
  return (THU[id] || []).flatMap((c, v) => {
    const [x0, z0, x1, z1, h] = c.t, e = c.b.at(-1), P = [], le = c.rao ? 0.6 : 0.45; for (let x = Math.floor(x0) + 0.5; x < x1; x++) for (let z = Math.floor(z0) + 0.5; z < z1; z++) if (x > x0 + le && x < x1 - le && z > z0 + le && z < z1 - le) { const d = Math.hypot(x - e[0], z - e[1]); if (d > 1.8 && d < 9) P.push([x, z]); }
    const n = Math.min(P.length, c.kieu === 'co' ? 6 : 5), O = []; while (O.length < n) { let b = null, m = -1; for (const p of P) { const q = O.length ? Math.min(...O.map((o) => Math.hypot(o[0] - p[0], o[1] - p[1]))) : 9 - Math.hypot(p[0] - e[0], p[1] - e[1]); if (q > m) { m = q; b = p; } } O.push(b); }
    return O.map(([x, z]) => [x, h, z, r2(Math.atan2(e[1] - z, e[0] - x)), 'c' + v, 1]);
  });
}
