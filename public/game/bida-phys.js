// 🎱 Vật lý bi-a lỗ (2D) — thuần JS, KHÔNG dùng sin/cos/pow trong vòng mô phỏng để mọi máy chạy ra cùng kết quả.
// Chủ phòng và mọi người chơi cùng chạy một mô phỏng từ cùng vị trí + cùng cú đánh => thấy cùng một cảnh.
export const W = 224;          // bàn dài
export const H = 112;          // bàn rộng
export const R = 4;            // bán kính bi
export const POCKETS = [[0, 0, 6.6], [W / 2, 0, 5.8], [W, 0, 6.6], [0, H, 6.6], [W / 2, H, 5.8], [W, H, 6.6]];
export const VMAX = 360;       // tốc độ cú đánh mạnh nhất
export const DT = 1 / 120;
const FRIC = 34, DRAG = 0.13, E_BALL = 0.96, E_WALL = 0.78, STOP = 2.2, MAXSTEPS = 120 * 16;
export const typeOf = (id) => (id === 8 ? 'e' : id === 0 ? 'c' : id < 8 ? 's' : 't');

/** Xếp 15 bi thành tam giác, bi 8 ở giữa, hai góc sau một trơn một sọc. rand: () => [0,1) */
export function rack(rand = Math.random) {
  const apexX = W * 0.72, gap = 2 * R + 0.02, dx = gap * 0.8660254;
  const slots = [];
  for (let k = 0; k < 5; k++) for (let j = 0; j <= k; j++) slots.push([apexX + k * dx, H / 2 + (j - k / 2) * gap]);
  const ids = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15];
  const sh = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  sh(ids);
  const put = new Array(15).fill(0);
  put[4] = 8;
  // hai góc sau (slot 10 và 14): một trơn một sọc
  const iS = ids.findIndex((v) => v < 8); put[10] = ids.splice(iS, 1)[0];
  const iT = ids.findIndex((v) => v > 8); put[14] = ids.splice(iT, 1)[0];
  for (let i = 0; i < 15; i++) if (!put[i]) put[i] = ids.shift();
  const balls = [{ id: 0, x: W * 0.25, y: H / 2, p: false }];
  put.forEach((id, i) => balls.push({ id, x: slots[i][0], y: slots[i][1], p: false }));
  return balls.sort((a, b) => a.id - b.id);
}

/**
 * Chạy một cú đánh. balls: [{id,x,y,p}] · shot: {dx,dy,power 0..1}
 * Trả về {final, pocketed:[id], first, railAfter, steps, frames?, events?}
 */
export function simulate(balls, shot, record = false) {
  const n = balls.length;
  const x = balls.map((b) => b.x), y = balls.map((b) => b.y);
  const vx = new Array(n).fill(0), vy = new Array(n).fill(0);
  const alive = balls.map((b) => !b.p);
  const ci = balls.findIndex((b) => b.id === 0);
  let len = Math.sqrt(shot.dx * shot.dx + shot.dy * shot.dy) || 1;
  const pw = Math.min(1, Math.max(0.03, Number(shot.power) || 0.3));
  if (ci >= 0 && alive[ci]) { vx[ci] = (shot.dx / len) * pw * VMAX; vy[ci] = (shot.dy / len) * pw * VMAX; }
  const pocketed = []; let first = -1, railAfter = false;
  const frames = [], events = [];
  const snap = () => { const f = new Float32Array(n * 3); for (let i = 0; i < n; i++) { f[i * 3] = x[i]; f[i * 3 + 1] = y[i]; f[i * 3 + 2] = alive[i] ? 1 : 0; } return f; };
  if (record) frames.push(snap());
  let step = 0;
  for (; step < MAXSTEPS; step++) {
    let moving = false;
    for (let i = 0; i < n; i++) if (alive[i]) { x[i] += vx[i] * DT; y[i] += vy[i] * DT; }
    for (let i = 0; i < n; i++) {
      if (!alive[i]) continue;
      for (let k = 0; k < 6; k++) {
        const pk = POCKETS[k]; const ddx = x[i] - pk[0], ddy = y[i] - pk[1];
        if (ddx * ddx + ddy * ddy < pk[2] * pk[2]) {
          alive[i] = false; vx[i] = 0; vy[i] = 0; pocketed.push(balls[i].id);
          if (record) events.push({ f: frames.length, t: 'p', k });
          break;
        }
      }
    }
    for (let i = 0; i < n; i++) {
      if (!alive[i]) continue;
      let hit = 0;
      if (x[i] < R) { x[i] = R; if (vx[i] < 0) { hit = -vx[i]; vx[i] = -vx[i] * E_WALL; } }
      else if (x[i] > W - R) { x[i] = W - R; if (vx[i] > 0) { hit = vx[i]; vx[i] = -vx[i] * E_WALL; } }
      if (y[i] < R) { y[i] = R; if (vy[i] < 0) { hit = Math.max(hit, -vy[i]); vy[i] = -vy[i] * E_WALL; } }
      else if (y[i] > H - R) { y[i] = H - R; if (vy[i] > 0) { hit = Math.max(hit, vy[i]); vy[i] = -vy[i] * E_WALL; } }
      if (hit > 0) { if (first !== -1) railAfter = true; if (record && hit > 8) events.push({ f: frames.length, t: 'r', v: Math.min(1, hit / 200) }); }
    }
    for (let i = 0; i < n; i++) {
      if (!alive[i]) continue;
      for (let j = i + 1; j < n; j++) {
        if (!alive[j]) continue;
        const ddx = x[j] - x[i], ddy = y[j] - y[i]; const d2 = ddx * ddx + ddy * ddy;
        if (d2 >= 4 * R * R) continue;
        const d = Math.sqrt(d2) || 1e-6; const nx = ddx / d, ny = ddy / d;
        const ov = (2 * R - d) / 2;
        x[i] -= nx * ov; y[i] -= ny * ov; x[j] += nx * ov; y[j] += ny * ov;
        const vn = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny;
        if (vn < 0) {
          const imp = -(1 + E_BALL) * vn / 2;
          vx[i] -= imp * nx; vy[i] -= imp * ny; vx[j] += imp * nx; vy[j] += imp * ny;
          if (first === -1 && (balls[i].id === 0 || balls[j].id === 0)) first = balls[i].id === 0 ? balls[j].id : balls[i].id;
          if (record) events.push({ f: frames.length, t: 'b', v: Math.min(1, -vn / 200) });
        }
      }
    }
    for (let i = 0; i < n; i++) {
      if (!alive[i]) continue;
      const s = Math.sqrt(vx[i] * vx[i] + vy[i] * vy[i]);
      if (s > 0) {
        const s2 = s - FRIC * DT - s * DRAG * DT;
        if (s2 <= STOP) { vx[i] = 0; vy[i] = 0; } else { const f = s2 / s; vx[i] *= f; vy[i] *= f; moving = true; }
      }
    }
    if (record && (step & 1)) frames.push(snap());
    if (!moving) { step++; break; }
  }
  if (record) frames.push(snap());
  const final = balls.map((b, i) => ({ id: b.id, x: x[i], y: y[i], p: !alive[i] }));
  return { final, pocketed, first, railAfter, steps: step, frames, events };
}

/** Tia ngắm: cú đánh từ (ox,oy) theo (dx,dy) chạm bi nào / băng nào trước. */
export function castRay(balls, ox, oy, dx, dy, skipId = 0) {
  const len = Math.sqrt(dx * dx + dy * dy) || 1; dx /= len; dy /= len;
  let best = { type: 'none', t: 1e9 };
  for (const b of balls) {
    if (b.p || b.id === skipId) continue;
    const cx = b.x - ox, cy = b.y - oy;
    const along = cx * dx + cy * dy; if (along <= 0) continue;
    const perp2 = cx * cx + cy * cy - along * along;
    if (perp2 >= 4 * R * R) continue;
    const t = along - Math.sqrt(4 * R * R - perp2);
    if (t < best.t) best = { type: 'ball', id: b.id, t, gx: ox + dx * t, gy: oy + dy * t, bx: b.x, by: b.y };
  }
  const tw = [];
  if (dx > 1e-9) tw.push((W - R - ox) / dx); else if (dx < -1e-9) tw.push((R - ox) / dx);
  if (dy > 1e-9) tw.push((H - R - oy) / dy); else if (dy < -1e-9) tw.push((R - oy) / dy);
  const t = Math.min(...tw.filter((v) => v > 0));
  if (t < best.t) best = { type: 'wall', t, gx: ox + dx * t, gy: oy + dy * t };
  return best;
}
