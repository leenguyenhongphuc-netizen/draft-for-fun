// Sân "Ngã Tư Nhà Pum" của game bắn súng: mọi thứ là khối hộp, dùng chung cho va chạm, tia đạn, đường đi của bot,
// và cho scripts/fps3d dựng hình (nên hình và chỗ chặn luôn khớp nhau). x: đông, y: lên, z: nam, đơn vị mét.
// Sân đối xứng quay nửa vòng: đổi dấu x và z là ra nửa bên kia, hai đội công bằng.
export const XM = 32, ZM = 22, RAD = 0.36, TALL = 1.75, LOW = 1.2, EYE = 1.55, EYE_LOW = 1.02, STEP = 0.46, GRAV = 17, JUMP = 6.6;
const B = []; // { a: [x0,y0,z0], b: [x1,y1,z1], k: loại }
const put = (x0, y0, z0, x1, y1, z1, k, one) => { B.push({ a: [x0, y0, z0], b: [x1, y1, z1], k }); if (!one) B.push({ a: [-x1, y0, -z1], b: [-x0, y1, -z0], k, m: 1 }); };
/** Tường dọc một trục, có chừa cửa: holes [từ, đến, đáy, đỉnh] */
const wall = (ax, c0, c1, from, to, h, holes, k) => {
  const seg = (u0, u1, y0, y1) => { if (u1 - u0 > 0.01 && y1 - y0 > 0.01) ax === 'x' ? put(u0, y0, c0, u1, y1, c1, k) : put(c0, y0, u0, c1, y1, u1, k); };
  let u = from; for (const [a, b, y0, y1] of holes) { seg(u, a, 0, h); seg(a, b, 0, y0); seg(a, b, y1, h); u = b; } seg(u, to, 0, h);
};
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
export const BOXES = B;
const N = B.length, F = new Float32Array(N * 6); B.forEach((b, i) => F.set([...b.a, ...b.b], i * 6));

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
/** Khối nào chặn người đứng ở (x, y, z) cao h */
export function blocked(x, y, z, h, r = RAD) { for (let o = 0; o < N * 6; o += 6) if (F[o + 1] < y + h - 0.01 && F[o + 4] > y + 0.01 && over(o, x, z, r)) return o / 6; return -1; }

/** Một bước đi. p: {x,y,z,vx,vy,vz,air,low}; wx, wz: hướng muốn đi (dài tối đa 1); dùng chung cho người và bot */
export function walk(p, wx, wz, speed, jump, low, dt) {
  const tall = () => (p.low ? LOW : TALL);
  if (low) p.low = true; else if (p.low && blocked(p.x, p.y, p.z, TALL) < 0) p.low = false;
  const k = 1 - Math.exp(-dt * (p.air ? 3.2 : 15)), s = speed * (p.low && !p.air ? 0.5 : 1); p.vx += (wx * s - p.vx) * k; p.vz += (wz * s - p.vz) * k;
  if (jump && !p.air) { p.vy = JUMP; p.air = true; }
  const go = (ax, d) => { // từng trục một nên chạm tường thì trượt theo tường
    const nx = ax ? p.x : p.x + d, nz = ax ? p.z + d : p.z; if (blocked(nx, p.y, nz, tall()) < 0) { p.x = nx; p.z = nz; return; }
    const g = floorAt(nx, nz, p.y, p.air ? 0.2 : STEP); if (g > p.y && blocked(nx, g, nz, tall()) < 0) { p.x = nx; p.z = nz; p.y = g; if (p.air) p.vy = Math.max(0, p.vy); return; } if (ax) p.vz = 0; else p.vx = 0; };
  const dx = p.vx * dt, dz = p.vz * dt, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.3)); for (let i = 0; i < n; i++) { if (dx) go(0, dx / n); if (dz) go(1, dz / n); }
  p.land = 0; const g = floorAt(p.x, p.z, p.y, 0.02);
  if (p.air || p.y > g + 0.001) {
    if (!p.air && p.y - g <= STEP + 0.05) { p.y = g; p.vy = 0; } else { // bậc thấp thì bước xuống luôn, cao hơn mới rơi
      p.air = true; p.vy -= GRAV * dt; let ny = p.y + p.vy * dt; if (p.vy > 0) { if (blocked(p.x, ny, p.z, tall()) >= 0) { p.vy = 0; ny = p.y; } } else { const f = floorAt(p.x, p.z, p.y, 0.02); if (ny <= f) { p.land = -p.vy; ny = f; p.vy = 0; p.air = false; } } p.y = ny;
    }
  }
  return p;
}

// ---------- Đường đi cho bot: lưới 1 mét, mỗi ô có thể có nhiều tầng (đất, thùng, sân thượng) ----------
let NAV = null;
const HOPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
export function nav() {
  if (NAV) return NAV; const cells = new Map(), V = [], key = (i, j) => i * 100 + j;
  for (let i = -XM; i < XM; i++) for (let j = -ZM; j < ZM; j++) {
    const x = i + 0.5, z = j + 0.5, hs = new Set([0]); for (let o = 0; o < N * 6; o += 6) if (over(o, x, z, RAD) && F[o + 4] < 5) hs.add(F[o + 4]);
    for (const h of hs) { if (blocked(x, h, z, TALL) >= 0 || Math.abs(floorAt(x, z, h, 0.02) - h) > 0.02) continue; const v = { i: V.length, x, y: h, z, to: [] }; V.push(v); (cells.get(key(i, j)) || cells.set(key(i, j), []).get(key(i, j))).push(v); }
  }
  const clear = (a, b) => { // đi thử bằng đúng luật đi thật
    const p = { x: a.x, y: a.y, z: a.z, vx: 0, vy: 0, vz: 0, air: false, low: false }; const l = Math.hypot(b.x - a.x, b.z - a.z); for (let t = 0; t < 45; t++) { const dx = b.x - p.x, dz = b.z - p.z, q = Math.hypot(dx, dz); if (q < 0.25 && Math.abs(p.y - b.y) < 0.1) return t / 30 / l * 5; const s = Math.min(1, q * 4) / (q || 1); walk(p, dx * s, dz * s, 5, 0, 0, 1 / 30); } return 0; };
  for (const v of V) for (const [a, b] of HOPS) for (const w of cells.get(key(Math.floor(v.x) + a, Math.floor(v.z) + b)) || []) { const d = w.y - v.y; if (d > 1 || d < -3.7) continue; if (Math.abs(d) < 0.01 && !(a && b) ? sweep(v, w) : clear(v, w)) v.to.push([w.i, Math.hypot(a, b) + (d < -0.6 ? 2 : Math.abs(d))]); }
  // chỉ giữ phần nối được từ sân nhà
  const near = (x, y, z) => { let b = null, m = 1e9; for (const v of V) { if (v.off) continue; const q = (v.x - x) ** 2 + (v.z - z) ** 2 + ((v.y - y) * 3) ** 2; if (q < m) { m = q; b = v; } } return b; };
  const s = near(-30, 0, 0), seen = new Set([s.i]), Q = [s]; while (Q.length) for (const [j] of Q.pop().to) if (!seen.has(j)) { seen.add(j); Q.push(V[j]); } V.forEach((v) => { v.off = !seen.has(v.i); });
  return (NAV = { V, near, open: V.filter((v) => !v.off) });
}
function sweep(a, b) { for (let t = 0; t <= 1; t += 0.25) if (blocked(a.x + (b.x - a.x) * t, a.y, a.z + (b.z - a.z) * t, TALL) >= 0) return false; return true; }
/** Đường ngắn nhất, trả về danh sách điểm */
export function path(x0, y0, z0, x1, y1, z1) {
  const { V, near } = nav(), s = near(x0, y0, z0), e = near(x1, y1, z1), g = new Map([[s.i, 0]]), from = new Map(), H = [[0, s.i]], done = new Set();
  const push = (q) => { let i = H.push(q) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return t; };
  while (H.length) { const [, i] = pop(); if (i === e.i) break; if (done.has(i)) continue; done.add(i); for (const [j, c] of V[i].to) { const n = g.get(i) + c; if (n < (g.get(j) ?? 1e9)) { g.set(j, n); from.set(j, i); push([n + Math.hypot(V[j].x - e.x, V[j].z - e.z), j]); } } }
  if (!g.has(e.i)) return []; const L = []; for (let i = e.i; i != null; i = from.get(i)) L.push(V[i]); return L.reverse().map((v) => ({ x: v.x, y: v.y, z: v.z }));
}
/** Chỗ hồi sinh: mỗi đội 8 chỗ ở sân nhà; đấu đơn thì rải khắp sân */
export const SPAWN = [[], []]; for (let i = 0; i < 8; i++) { const x = -30.2, z = -5.2 + i * 1.5; SPAWN[0].push([x, 0, z, 0]); SPAWN[1].push([-x, 0, -z, Math.PI]); }
export const SCATTER = [[-30, 0, -18], [-30, 0, 18], [30, 0, -18], [30, 0, 18], [-17, 0, -14], [17, 0, 14], [-14, 3.6, -13], [14, 3.6, 13], [0, 0, -20], [0, 0, 20], [-20.5, 0, 0], [20.5, 0, 0], [13, 0, -19], [-13, 0, 19]];
