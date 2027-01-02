// Sân "Ngã Tư Nhà Pum" của game bắn súng: mọi thứ là khối hộp, dùng chung cho va chạm, tia đạn, đường đi của bot,
// và cho scripts/fps3d dựng hình (nên hình và chỗ chặn luôn khớp nhau). x: đông, y: lên, z: nam, đơn vị mét.
// Các sân cùng cỡ, hai sân đầu ở đây, các sân sau ở fps-san.js: 'nga' (Ngã Tư, đối xứng quay nửa vòng cho hai đội công bằng) và 'trai' (Nông Trại, cho zombie: nhiều chỗ thủ, sáu chỗ kín lưng chỉ một lối vào, còn lại thoáng nhiều lối).
// useMap(tên) đổi sân đang chơi; mỗi máy chỉ chơi một sân một lúc.
import { MAPS } from './fps-san.js';
import { chotBoxes, chotHolds } from './fps-thu.js';
export let XM = 32, ZM = 22; /* nửa bề dài, bề rộng của sân đang chơi, đổi theo useMap */
export const RAD = 0.36, TALL = 1.75, LOW = 1.2, BODY = 0.88, EYE = 1.55, EYE_LOW = 1.02, STEP = 0.46, GRAV = 17, JUMP = 6.6;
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
const SAN = {};
export let BOXES = [], MAP = '', HOLDS = [], DROPS = [], ZSPAWN = [], SCATTER = [], SITE = [], WAIT = [], LAY = null, LECH = false; // LECH: sân không đối xứng, SPAWN[0] là nhà đội công, SPAWN[1] là nhà đội thủ
 let N = 0, NS = 0, F = null, NAV = null, CE = null, CW = 0;
/** Chia sân thành ô 2 mét, mỗi ô nhớ các khối chạm tới nó (nới 0,5 m): dò va chạm chỉ cần xem vài khối thay vì cả sân */
const OM = 2, grid = (L, X, Z) => { const w = Math.ceil((X * 2 + 4) / OM), h = Math.ceil((Z * 2 + 4) / OM), C = Array.from({ length: w * h }, () => []); L.forEach((b, i) => { const q = (v, m, n) => Math.max(0, Math.min(n - 1, Math.floor((v + m + 2) / OM))); for (let a = q(b.a[0] - 0.5, X, w), A = q(b.b[0] + 0.5, X, w); a <= A; a++) for (let c = q(b.a[2] - 0.5, Z, h), D = q(b.b[2] + 0.5, Z, h); c <= D; c++) C[c * w + a].push(i * 6); }); return { C, w }; }, NONE = [];
const near6 = (x, z) => CE[Math.floor((z + ZM + 2) / OM) * CW + Math.floor((x + XM + 2) / OM)] || NONE;
/** Đổi sân đang chơi: tên trong MAPS */
export function useMap(id) { if (MAP === id) return; SAN[MAP] && (SAN[MAP].nav = NAV); XM = MAPS[id].size?.[0] || 32; ZM = MAPS[id].size?.[1] || 22; const S = (SAN[id] ||= (() => { B = []; ONE = MAPS[id].one; MAPS[id].build(put, wall); if (MAPS[id].cao) for (const [x0, z0, x1, z1] of [[-XM - 1, -ZM - 1, -XM, ZM + 1], [XM, -ZM - 1, XM + 1, ZM + 1], [-XM, -ZM - 1, XM, -ZM], [-XM, ZM, XM, ZM + 1]]) B.push({ a: [x0, 6, z0], b: [x1, 14, z1], k: 'dc' }); const L = B.concat(chotBoxes(id)), V = (MAPS[id].mov || []).map((d) => ({ d, c: [0, -99, 0], L: null, sd: -1 })), f = new Float32Array((L.length + V.reduce((a, m) => a + m.d.boxes.length, 0)) * 6); L.forEach((b, i) => f.set([...b.a, ...b.b], i * 6)); let o = L.length * 6; for (const m of V) { m.o = o; o += m.d.boxes.length * 6; dat(m, f); } return { L, f, V, nav: null, H: chotHolds(id), g: grid(L, XM, ZM) }; })()); MAP = id; BOXES = S.L; NS = S.L.length; F = S.f; N = F.length / 6; MOV = S.V; NAV = S.nav; CE = S.g.C; CW = S.g.w; const I = MAPS[id]; HOLDS = [...(I.holds || []), ...S.H]; DROPS = I.drops || []; ZSPAWN = I.zspawn || []; SCATTER = I.scatter || []; SITE = I.site || []; WAIT = I.wait || []; LAY = I.lay || null; LECH = Array.isArray(I.spawn); datNha(I.spawn || 30.2); }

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
/** Đạn xuyên: đi tiếp qua các khối miễn tổng bề dày không quá pen mét. Trả về { l: đạn dừng ở đâu, wall: có dừng vì vướng không, ax, s: mặt nó dừng, holes: [[vào, ra, trục vào, phía vào, trục ra, phía ra]] } */
export function bore(x, y, z, dx, dy, dz, m, pen) {
  const I = [], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz, d = [dx, dy, dz]; for (let i = 0, o = 0; i < N; i++, o += 6) {
    let t0 = -1e9, t1 = 1e9, a0 = 0, a1 = 0; for (let k = 0; k < 3; k++) { const p = k === 0 ? x : k === 1 ? y : z, v = k === 0 ? ix : k === 1 ? iy : iz, a = (F[o + k] - p) * v, b = (F[o + 3 + k] - p) * v, lo = a < b ? a : b, hi = a < b ? b : a; if (lo > t0) { t0 = lo; a0 = k; } if (hi < t1) { t1 = hi; a1 = k; } } if (t0 < t1 && t0 >= 0 && t0 < m) I.push([t0, t1, a0, d[a0] > 0 ? -1 : 1, a1, d[a1] > 0 ? 1 : -1]);
  }
  I.sort((a, b) => a[0] - b[0]); const G = []; for (const q of I) { const e = G.at(-1); if (e && q[0] < e[1] + 0.02) { if (q[1] > e[1]) { e[1] = q[1]; e[4] = q[4]; e[5] = q[5]; } } else G.push(q); } // khối sát nhau tính là một
  const gr = dy < 0 ? Math.max(0, -y * iy) : 1e9, holes = []; let sum = 0; for (const q of G) { if (gr < q[1]) break; sum += q[1] - q[0]; if (sum > pen || Math.abs(x + dx * q[1]) > XM || Math.abs(z + dz * q[1]) > ZM /* tường rào ngoài cùng thì không xuyên */) return { l: q[0], wall: true, ax: q[2], s: q[3], holes }; holes.push(q); } return gr < m ? { l: gr, wall: true, ax: 1, s: 1, holes } : { l: m, wall: false, ax: 1, s: 1, holes };
}
const over = (o, x, z, r) => x + r > F[o] && x - r < F[o + 3] && z + r > F[o + 2] && z - r < F[o + 5];
/** Mặt đứng được cao nhất không quá y + lên, tại (x, z) */
export function floorAt(x, z, y, up = STEP, r = RAD) { let g = 0; for (const o of near6(x, z)) if (F[o + 4] > g && F[o + 4] <= y + up && over(o, x, z, r)) g = F[o + 4]; for (let o = NS * 6; o < N * 6; o += 6) if (F[o + 4] > g && F[o + 4] <= y + up && over(o, x, z, r)) g = F[o + 4]; return g; }
/** Tầm với của vuốt theo chiều cao: cứ trong tầm tay là cào tới, từ hướng nào cũng được. Chốt cao an toàn là nhờ tường cao hơn tầm này cộng với sức nhảy, không phải nhờ luật */
export const CLAWY = 1.6, claws = (ay, by) => Math.abs(by - ay) < CLAWY;
/** Khối nào chặn người đứng ở (x, y, z) cao h */
export function blocked(x, y, z, h, r = RAD) { for (const o of near6(x, z)) if (F[o + 1] < y + h - 0.01 && F[o + 4] > y + 0.01 && over(o, x, z, r)) return o / 6; for (let o = NS * 6; o < N * 6; o += 6) if (F[o + 1] < y + h - 0.01 && F[o + 4] > y + 0.01 && over(o, x, z, r)) return o / 6; return -1; }

// ---------- Vật chạy trên sân: cabin cáp treo, tàu goòng, thuyền ----------
// Chỗ đứng của vật chạy là hàm của giờ trận và số hạt giống của trận, nên máy nào cũng tự tính ra như nhau, không phải gửi qua mạng.
// Khai báo trong sân (mov): k hình, stops các bến [x, y, z, chờ ít nhất, chờ nhiều nhất] đi tới rồi đi lui, v [chậm nhất, nhanh nhất], deck [x0, z0, x1, z1] mặt đứng được, top cao của mặt đó, boxes các khối chặn; tất cả tính từ tâm vật.
export let MOV = []; let TM = 0;
const may = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const dat = (m, f = F) => m.d.boxes.forEach((b, i) => { const o = m.o + i * 6, c = m.c; for (let k = 0; k < 6; k++) f[o + k] = b[k] + c[k % 3]; });
/** Chặng đang chạy lúc t: { t0 tới bến, t1 rời bến, t2 tới bến sau, a, b hai bến } */
function chang(m, t) {
  const S = m.d.stops, R = m.R; while (m.L.at(-1).t2 <= t) { const p = m.L.at(-1), a = p.b, dir = a + p.dir < 0 || a + p.dir >= S.length ? -p.dir : p.dir, b = a + dir, v = m.d.v[0] + R() * (m.d.v[1] - m.d.v[0]), w = S[a][3] + R() * (S[a][4] - S[a][3]), l = Math.hypot(S[b][0] - S[a][0], S[b][1] - S[a][1], S[b][2] - S[a][2]); m.L.push({ t0: p.t2, t1: p.t2 + w, t2: p.t2 + w + l / v + 1, a, b, v, l, dir }); if (m.L.length > 40) m.L.splice(0, 20); }
  let i = m.L.length - 1; while (i > 0 && m.L[i].t0 > t) i--; return m.L[i];
}
/** Tâm của vật chạy lúc t */
export function movAt(m, t) {
  const S = m.d.stops, q = chang(m, t), a = S[q.a], b = S[q.b]; if (t <= q.t1) return [a[0], a[1], a[2]]; const u = t - q.t1, T = q.t2 - q.t1, s = u < 1 ? (q.v * u * u) / 2 : u > T - 1 ? q.l - (q.v * (T - u) * (T - u)) / 2 : q.v * (u - 0.5), k = Math.min(1, s / q.l); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; // một giây lấy đà, một giây hãm
}
/** Đang đậu ở bến nào: [bến, còn mấy giây thì chạy] hoặc null */
export const dock = (m, t = TM) => { const q = chang(m, t); return t < q.t1 ? [q.a, q.t1 - t] : null; };
/** Bến sắp tới (đang đậu thì là bến đang đậu) */
export const nextStop = (m, t = TM) => { const q = chang(m, t); return t < q.t1 ? q.a : q.b; };
/** Đặt mọi vật chạy vào đúng chỗ của giờ t */
export function setMovers(t, seed = 1) { TM = t; MOV.forEach((m, i) => { if (m.sd !== seed) { m.sd = seed; m.R = may((seed % 1e9) * 7 + i * 7919); const a = m.d.from || 0; m.L = [{ t0: -99, t1: -99, t2: -2 + (m.d.wait || 0), a, b: a, v: 1, l: 1, dir: a ? -1 : 1 }]; } m.c = movAt(m, t); dat(m); }); }
/** Có đang đứng trong lòng vật chạy lúc t không */
export const aboard = (m, x, y, z, t = TM) => { const c = t === TM ? m.c : movAt(m, t), K = m.d.deck, lx = x - c[0], lz = z - c[2], ly = y - c[1] - m.d.top; return lx > K[0] - 0.25 && lx < K[2] + 0.25 && lz > K[1] - 0.25 && lz < K[3] + 0.25 && ly > -0.2 && ly < 1.8; };
/** Tính như không có vật chạy nào: dùng khi dò đường đi và tìm chỗ rơi của đồ */
export const still = (fn) => { const n = N, v = MOV; N = NS; MOV = []; try { return fn(); } finally { N = n; MOV = v; } };
const tinh = (x, y, z, h) => { const n = N; N = NS; const b = blocked(x, y, z, h); N = n; return b >= 0; };
/** Vật chạy chở người đứng trên nó; ai đứng chắn đường thì bị ủi dạt sang bên, không mất máu */
function cho(p, h, dt) {
  p.on = -1; for (let i = 0; i < MOV.length; i++) {
    const m = MOV[i], a = movAt(m, TM - dt), dx = m.c[0] - a[0], dy = m.c[1] - a[1], dz = m.c[2] - a[2];
    if (aboard(m, p.x, p.y, p.z, TM - dt)) { p.on = i; if (!dx && !dz && !dy) continue; if (!tinh(p.x + dx, p.y + dy, p.z + dz, h)) { p.x += dx; p.z += dz; p.y += dy; } continue; }
    if (!dx && !dz) continue; for (let o = m.o; o < m.o + m.d.boxes.length * 6; o += 6) {
      if (!(F[o + 1] < p.y + h - 0.01 && F[o + 4] > p.y + 0.01 && over(o, p.x, p.z, RAD))) continue; if (F[o + 4] <= p.y + STEP) { if (!tinh(p.x, F[o + 4], p.z, h)) p.y = F[o + 4]; continue; } // mạn thấp thì xúc người lên luôn
      if (!tinh(p.x + dx, p.y, p.z + dz, h)) { p.x += dx; p.z += dz; }
      const ngang = Math.abs(dx) >= Math.abs(dz), v = ngang ? p.z : p.x, lo = F[o + (ngang ? 2 : 0)] - RAD - 0.01 - v, hi = F[o + (ngang ? 5 : 3)] + RAD + 0.01 - v, ok = (q) => (ngang ? !tinh(p.x, p.y, p.z + q, h) : !tinh(p.x + q, p.y, p.z, h)), L = -lo < hi ? [lo, hi] : [hi, lo], go = ok(L[0]) ? L[0] : ok(L[1]) ? L[1] : 0, s = Math.sign(go) * Math.min(Math.abs(go), 9 * dt); if (ngang) p.z += s; else p.x += s; p.bump = 1; break;
    }
  }
}

/** Giờ trên máy nhảy từ t0 tới t1 (khung hình bị khựng, đồng hồ chỉnh lại): ai đang đứng trên vật chạy thì đi theo đúng đoạn đó, kẻo bị bỏ lại */
export function theo(p, t0, t1) { if (t0 === t1 || Math.abs(t1 - t0) > 8) return; for (const m of MOV) if (aboard(m, p.x, p.y, p.z, t0)) { const a = movAt(m, t0), b = movAt(m, t1), x = p.x + b[0] - a[0], y = p.y + b[1] - a[1], z = p.z + b[2] - a[2]; if (!tinh(x, y, z, p.low ? LOW : TALL)) { p.x = x; p.y = y; p.z = z; } return; } }

/** Hai người chồng chiều cao lên nhau thì mới cản nhau; BODY là khoảng cách gần nhất giữa hai người */
const touch = (p, o) => p.y < o.y + 1.6 && o.y < p.y + 1.6;
/** Một bước đi. p: {x,y,z,vx,vy,vz,air,low}; wx, wz: hướng muốn đi (dài tối đa 1); men: những người khác trên sân, ai còn sống thì cản đường; dùng chung cho người và bot */
export function walk(p, wx, wz, speed, jump, low, dt, men = null) {
  const tall = () => (p.low ? LOW : TALL); if (MOV.length) cho(p, tall(), dt);
  if (low) p.low = true; else if (p.low && blocked(p.x, p.y, p.z, TALL) < 0) p.low = false;
  const k = 1 - Math.exp(-dt * (p.air ? 3.2 : 15)), s = speed * (p.low && !p.air ? 0.5 : 1); p.vx += (wx * s - p.vx) * k; p.vz += (wz * s - p.vz) * k;
  if (jump && !p.air) { p.vy = JUMP * (p.jmp || 1); p.air = true; }
  if (p.kx || p.kz) { const q = Math.exp(-dt * 7); p.kx *= q; p.kz *= q; if (Math.abs(p.kx) + Math.abs(p.kz) < 0.05) p.kx = p.kz = 0; } // đang bị đẩy lùi
  const go = (ax, d) => { // từng trục một nên chạm tường thì trượt theo tường
    const nx = ax ? p.x : p.x + d, nz = ax ? p.z + d : p.z; if (blocked(nx, p.y, nz, tall()) < 0) { p.x = nx; p.z = nz; return; }
    const g = floorAt(nx, nz, p.y, p.air ? 0.2 : STEP); if (g > p.y && blocked(nx, g, nz, tall()) < 0) { p.x = nx; p.z = nz; p.y = g; if (p.air) p.vy = Math.max(0, p.vy); return; } if (ax) p.vz = 0; else p.vx = 0; };
  const w0 = Math.hypot(wx, wz), dx = (p.vx + (p.kx || 0)) * dt, dz = (p.vz + (p.kz || 0)) * dt, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.3)), near = men ? men.filter((o) => o !== p && !(o.dead > 0) && Math.abs(o.x - p.x) < 2.2 && Math.abs(o.z - p.z) < 2.2) : [];
  // người chơi: nhớ mình đang ở phía nào của từng người đứng gần; mạng trễ làm lỡ chồng lên nhau thì bị đẩy lùi về đúng phía đó, không lọt sang bên kia
  const side = men?.hard ? (() => { const S = p.sd, T = (p.sd = new Map()); for (const o of near) { const ax = p.x - o.x, az = p.z - o.z, l = Math.hypot(ax, az), q = S?.get(o.id); T.set(o.id, l > BODY - 0.06 || !q || !touch(p, o) ? [ax / (l || 1), az / (l || 1)] : q); } return T; })() : null;
  for (let i = 0; i < n; i++) {
    let ux = dx / n, uz = dz / n; for (let q = 0; q < 2; q++) for (const o of near) { // chạm người thì bỏ phần đang húc vào, còn lại trượt vòng qua
      if (!touch(p, o)) continue; const ax = p.x - o.x, az = p.z - o.z, l = Math.hypot(ax, az); if (l < 0.01 || Math.hypot(ax + ux, az + uz) >= BODY) continue; const sd = l < BODY - 0.06 && side?.get(o.id), nx = sd ? sd[0] : ax / l, nz = sd ? sd[1] : az / l, cut = -(ux * nx + uz * nz) - Math.max(0, l - BODY); if (cut <= 0) continue; ux += nx * cut; uz += nz * cut; const v = -(p.vx * nx + p.vz * nz); if (v > 0) { p.vx += nx * v; p.vz += nz * v; }
      if (men.hard && w0 > 0.1) { // người chơi: húc gần chính diện thì đứng khựng, muốn qua phải lái sang bên; chỉ sượt vai mới trượt qua
        const f = Math.min(1, Math.max(0, (0.85 + (wx * nx + wz * nz) / w0) / 0.35)), d = ux * nx + uz * nz; ux = nx * d + (ux - nx * d) * f; uz = nz * d + (uz - nz * d) * f; p.vx *= f; p.vz *= f; }
    }
    if (ux) go(0, ux); if (uz) go(1, uz);
  }
  for (const o of near) { const ax = p.x - o.x, az = p.z - o.z, l = Math.hypot(ax, az); if (l >= BODY - (wx || wz ? 0.04 : 0.3) || !touch(p, o)) continue; const sd = l < BODY - 0.06 && side?.get(o.id), huc = men.hard && w0 > 0.1 && -(wx * (sd ? sd[0] : ax / (l || 1)) + wz * (sd ? sd[1] : az / (l || 1))) / w0 > 0.5, a = huc ? Math.atan2(-wz, -wx) /* đang húc thì lùi thẳng lại, khỏi dạt ngang rồi lọt qua */ : sd ? Math.atan2(sd[1], sd[0]) : l < 0.01 ? (p.ix ?? 3) * 2.4 : Math.atan2(az, ax), s = Math.min(BODY - l, (sd || huc ? 2 : 3) * dt), { vx, vz } = p; go(0, Math.cos(a) * s); go(1, Math.sin(a) * s); p.vx = vx; p.vz = vz; } // lỡ chồng lên nhau (mạng trễ, rơi trúng đầu) thì tách ra từ từ; đang đứng yên thì không bị xô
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
export function nav() { if (!NAV) still(() => { const I = (SAN[MAP].gen ||= navGen()); while (!I.next().done); }); return NAV; }
/** Tính dần bản đồ đường đi lúc rảnh ở phòng chờ, mỗi lần vài phần nghìn giây; trả về true khi xong */
export function warmNav(ms = 5) { const e = performance.now() + ms; still(() => { while (!NAV && performance.now() < e) for (let k = 0; k < 4 && !NAV; k++) (SAN[MAP].gen ||= navGen()).next(); }); return !!NAV; }
function* navGen() {
  const cells = new Map(), V = [], key = (i, j) => i * 100 + j;
  for (let i = -XM; i < XM; i++) for (let j = -ZM; j < ZM; j++) {
    const x = i + 0.5, z = j + 0.5, hs = new Set([0]); for (const o of near6(x, z)) if (over(o, x, z, RAD) && F[o + 4] < (MAPS[MAP].cao || 5)) hs.add(F[o + 4]);
    for (const h of hs) { if (blocked(x, h, z, TALL) >= 0 || Math.abs(floorAt(x, z, h, 0.02) - h) > 0.02) continue; const v = { i: V.length, x, y: h, z, to: [] }; V.push(v); (cells.get(key(i, j)) || cells.set(key(i, j), []).get(key(i, j))).push(v); }
  }
  const clear = (a, b, hop = false, sp = 5) => { // đi thử bằng đúng luật đi thật
    const p = { x: a.x, y: a.y, z: a.z, vx: 0, vy: 0, vz: 0, air: false, low: false }; const l = Math.hypot(b.x - a.x, b.z - a.z); let up = hop; for (let t = 0; t < 45; t++) { const dx = b.x - p.x, dz = b.z - p.z, q = Math.hypot(dx, dz); if (q < 0.25 && Math.abs(p.y - b.y) < 0.1) return t / 30 / l * 5; const s = Math.min(1, q * 4) / (q || 1); walk(p, dx * s, dz * s, sp, up, 0, 1 / 30); up = false; } return 0; };
  for (const v of V) { yield; for (const [a, b] of HOPS) for (const w of cells.get(key(Math.floor(v.x) + a, Math.floor(v.z) + b)) || []) { const d = w.y - v.y; if (d > 1.25 || d < -3.7) continue; if (d <= 1 && (Math.abs(d) < 0.01 && !(a && b) ? sweep(v, w) : clear(v, w))) v.to.push([w.i, Math.hypot(a, b) + (d < -0.6 ? 2 : Math.abs(d))]); else if (!(a && b) && d > -0.6 && clear(v, w, true)) v.to.push([w.i, 2.6 + Math.max(0, d), 1]); } } // [ô, giá, 1 = phải nhảy]
  // nhảy qua khoảng trống giữa hai bệ cao: chỗ rơi cách 2 tới 3 ô, ở giữa là vực
  for (const v of V) { if (v.y < 0.9) continue; yield; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const l = Math.hypot(a, b); if (l < 1.9 || l > 3.2) continue; for (const w of cells.get(key(Math.floor(v.x) + a, Math.floor(v.z) + b)) || []) { const d = w.y - v.y; if (w.y < 0.9 || d > 1.15 || d < -1.3 || floorAt(v.x + a / 2, v.z + b / 2, Math.min(v.y, w.y), 0.3, 0.1) > Math.min(v.y, w.y) - 0.8) continue; if (clear(v, w, true, 4.2)) v.to.push([w.i, l + 2.2 + Math.max(0, d), 1]); } } }
  // chỉ giữ phần nối được từ sân nhà
  const near = (x, y, z) => { let b = null, m = 1e9; for (let i = Math.floor(x) - 2; i <= Math.floor(x) + 2; i++) for (let j = Math.floor(z) - 2; j <= Math.floor(z) + 2; j++) for (const v of cells.get(key(i, j)) || []) { if (v.off) continue; const q = (v.x - x) ** 2 + (v.z - z) ** 2 + ((v.y - y) * 3) ** 2 + (Math.abs(v.y - y) > 0.6 ? 60 : 0); if (q < m) { m = q; b = v; } } if (m < 4) return b; /* quanh chân đã có; không có mới dò cả sân */ for (const v of V) { if (v.off) continue; const q = (v.x - x) ** 2 + (v.z - z) ** 2 + ((v.y - y) * 3) ** 2 + (Math.abs(v.y - y) > 0.6 ? 60 : 0); if (q < m) { m = q; b = v; } } return b; };
  const s = MAPS[MAP].zspawn ? near(...MAPS[MAP].zspawn[0]) : LECH ? near(...SPAWN[0][3]) : near(SPAWN[0][3][0], 0, 0), seen = new Set([s.i]), Q = [s]; while (Q.length) for (const [j] of Q.pop().to) if (!seen.has(j)) { seen.add(j); Q.push(V[j]); } V.forEach((v) => { v.off = !seen.has(v.i); });
  NAV = { V, near, open: V.filter((v) => !v.off) }; SAN[MAP].gen = null;
}
function sweep(a, b) { for (let t = 0; t <= 1; t += 0.25) if (blocked(a.x + (b.x - a.x) * t, a.y, a.z + (b.z - a.z) * t, TALL) >= 0) return false; return true; }
/** Đường ngắn nhất, trả về danh sách điểm */
let PT = null, PK = 0; // bảng dùng lại giữa các lần tìm, khỏi cấp phát mới cho mỗi bot
export function path(x0, y0, z0, x1, y1, z1) {
  const nv = nav(), { V, near } = nv, s = near(x0, y0, z0), e = near(x1, y1, z1); if (PT?.nv !== nv) { PT = { nv, g: new Float64Array(V.length), from: new Int32Array(V.length), seen: new Int32Array(V.length), done: new Int32Array(V.length) }; PK = 0; }
  const { g, from, seen, done } = PT, k = ++PK, H = [0], I = [s.i], ex = e.x, ez = e.z; g[s.i] = 0; from[s.i] = -1; seen[s.i] = k;
  const push = (f, v) => { let i = H.length; H.push(f); I.push(v); while (i) { const p = (i - 1) >> 1; if (H[p] <= f) break; H[i] = H[p]; I[i] = I[p]; i = p; } H[i] = f; I[i] = v; }, pop = () => { const t = I[0], f = H.pop(), v = I.pop(), n = H.length; if (n) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && H[c + 1] < H[c]) c++; if (f <= H[c]) break; H[i] = H[c]; I[i] = I[c]; i = c; } H[i] = f; I[i] = v; } return t; };
  while (H.length) { const i = pop(); if (i === e.i) break; if (done[i] === k) continue; done[i] = k; const gi = g[i]; for (const q of V[i].to) { const j = q[0], n = gi + q[1]; if (seen[j] !== k || n < g[j]) { g[j] = n; seen[j] = k; from[j] = i; const a = V[j].x - ex, b = V[j].z - ez; push(n + Math.sqrt(a * a + b * b), j); } } }
  if (seen[e.i] !== k) return []; const L = []; for (let i = e.i; i >= 0; i = from[i]) { const f = from[i]; L.push({ x: V[i].x, y: V[i].y, z: V[i].z, hop: f >= 0 && !!V[f].to.find((q) => q[0] === i)?.[2], l: f >= 0 ? Math.hypot(V[i].x - V[f].x, V[i].z - V[f].z) : 0 }); } return L.reverse();
}
/** Chỗ hồi sinh: mỗi đội 8 chỗ ở sân nhà; đấu đơn thì rải khắp sân */
export const SPAWN = [[], []]; function datNha(X) {
  if (Array.isArray(X)) { X.forEach(([x, z, yaw, y = 0], t) => { SPAWN[t].length = 0; const c = Math.cos(yaw), s = Math.sin(yaw); for (let i = 0; i < 8; i++) { const u = (i % 4) * 1.5 - 2.25, v = i < 4 ? 0.8 : -0.8; SPAWN[t].push([x + c * v - s * u, y, z + s * v + c * u, yaw]); } }); return; } // sân lệch: [tâm x, tâm z, hướng nhìn, cao] của từng nhà, hai hàng bốn người
  if (SPAWN[0][0]?.[0] === -X) return; for (const L of SPAWN) L.length = 0; for (let i = 0; i < 8; i++) { const z = -5.2 + i * 1.5; SPAWN[0].push([-X, 0, z, 0]); SPAWN[1].push([X, 0, -z, Math.PI]); } } // sân rộng thì sân nhà lùi ra xa theo
const SCATTER0 = [[-30, 0, -18], [-30, 0, 18], [30, 0, -18], [30, 0, 18], [-17, 0, -14], [17, 0, 14], [-14, 3.6, -13], [14, 3.6, 13], [0, 0, -20], [0, 0, 20], [-20.5, 0, 0], [20.5, 0, 0], [13, 0, -19], [-13, 0, 19]];
Object.assign(MAPS.nga, { build: nga, site: [[15, 0, 9.6], [20.8, 0, -18.5]], wait: [[7, -18.6], [7.4, 0.4], [12, 3.6], [6.6, 12], [3.6, 18.6], [10, -3], [4.2, -7]], scatter: SCATTER0 });
useMap('nga');
