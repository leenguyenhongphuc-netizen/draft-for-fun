// 📐 GẤP HÌNH ĐUA (1–8 người) — tờ giấy hình đa giác, tìm nếp gấp để phần giấy gấp lại khớp với hình đích.
// Cơ chế: kéo hai đầu nếp gấp (lưới 0,25 ô); phần giấy nhỏ hơn bên nếp gấp được gấp sang phía còn lại.
// Xong vòng khi nếp gấp trùng đúng đường đáp án (hoặc hình khớp gần tuyệt đối). Cả phòng cùng một màn (sinh từ hạt giống chung),
// ai khớp sớm nhất được điểm cao nhất. 5 vòng, mỗi vòng tối đa 75 giây; hết giờ thì tính như chưa xong.
// Màn chơi sinh bằng thuật toán có hạt giống (không tải từ mạng): cùng hạt giống thì máy chủ và máy khách ra đúng cùng một hình.
import { BaseRoom, POINTS } from './base.js';

export const SIZE = 10;            // tờ giấy là hình vuông 10×10 đơn vị
export const GRID = 0.25;          // nếp gấp chỉ đặt trên lưới này
export const N = 64;               // độ mịn lưới mẫu để so khớp
export const SOLVE_IOU = 0.999;    // hình khớp gần như tuyệt đối (dùng cho hình đối xứng)
export const ROUNDS = 5;
export const ROUND_MS = 75000;
export const COUNT_MS = 3000;
export const BETWEEN_MS = 5500;
export const RANK_PTS = [10, 7, 5, 4, 3, 2, 2, 1];
export const snap = (v) => Math.round(v / GRID) * GRID;
const clampP = (v) => Math.min(SIZE, Math.max(0, v));

function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Điểm có nằm trong đa giác không (thuật toán tia). */
export function inPoly(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
/** Dấu khoảng cách: >0 là một bên nếp gấp, <0 là bên kia, =0 là trên nếp gấp. L = [x1,y1,x2,y2]. */
const sdOf = (L, x, y) => (L[2] - L[0]) * (y - L[1]) - (L[3] - L[1]) * (x - L[0]);
function reflectOf(L, x, y) {
  const vx = L[2] - L[0], vy = L[3] - L[1], len2 = vx * vx + vy * vy;
  const t = ((x - L[0]) * vx + (y - L[1]) * vy) / len2;
  const px = L[0] + t * vx, py = L[1] + t * vy;
  return [2 * px - x, 2 * py - y];
}

const STEP = SIZE / N;
const polyArea = (poly) => Math.abs(poly.reduce((acc, [x, y], i) => { const [x2, y2] = poly[(i + 1) % poly.length]; return acc + x * y2 - x2 * y; }, 0)) / 2;
/** Cắt đa giác bằng nửa mặt phẳng (Sutherland–Hodgman): giữ phần có sdOf*sign >= 0. */
export function clipHalf(poly, L, sign) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i], nxt = poly[(i + 1) % poly.length];
    const dc = sdOf(L, cur[0], cur[1]) * sign, dn = sdOf(L, nxt[0], nxt[1]) * sign;
    if (dc >= 0) out.push(cur);
    if ((dc >= 0) !== (dn >= 0)) {
      const t = dc / (dc - dn);
      out.push([cur[0] + (nxt[0] - cur[0]) * t, cur[1] + (nxt[1] - cur[1]) * t]);
    }
  }
  return out;
}
/**
 * Tách hình sau khi gấp: phần giữ nguyên (kept) và phần bị gấp sang (flap, đã lật qua nếp).
 * Luật: phần giấy nhỏ hơn bên nếp được gấp. Hình sau gấp = kept ∪ flap.
 */
export function foldParts(poly, L) {
  const A = clipHalf(poly, L, 1), B = clipHalf(poly, L, -1);
  const foldA = polyArea(A) <= polyArea(B);
  const folded = foldA ? A : B, kept = foldA ? B : A;
  const flap = folded.map(([x, y]) => reflectOf(L, x, y));
  return { kept, flap, s: foldA ? 1 : -1 };
}

/** Hàm "điểm (x,y) có thuộc hình sau khi gấp không". */
export function foldFn(poly, L) {
  const { kept, flap } = foldParts(poly, L);
  return (x, y) => inPoly(kept, x, y) || inPoly(flap, x, y);
}

/** Mặt nạ mẫu (Uint8Array N×N) của hình sau khi gấp theo nếp L. */
export function maskOf(poly, L) {
  const f = foldFn(poly, L);
  const m = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) m[j * N + i] = f((i + 0.5) * STEP, (j + 0.5) * STEP) ? 1 : 0;
  return m;
}
export function iou(a, b) {
  let inter = 0, uni = 0;
  for (let k = 0; k < a.length; k++) { const x = a[k], y = b[k]; if (x && y) inter++; if (x || y) uni++; }
  return uni ? inter / uni : 0;
}
/** Độ khớp của một nếp gấp với màn chơi (0..1). */
export function matchOf(pz, L) {
  if (!L || L.some((v) => !Number.isFinite(v))) return 0;
  if (L[0] === L[2] && L[1] === L[3]) return 0;
  return iou(pz.target, maskOf(pz.poly, L));
}

const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
function segCross(p1, p2, p3, p4) {
  const d1 = cross(p3, p4, p1), d2 = cross(p3, p4, p2), d3 = cross(p1, p2, p3), d4 = cross(p1, p2, p4);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}
function isSimple(poly) {
  const n = poly.length;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    if (segCross(poly[i], poly[(i + 1) % n], poly[j], poly[(j + 1) % n])) return false;
  }
  return true;
}
/** Nếp gấp L có đúng là đường thẳng đáp án không (hai điểm đáp án đều nằm trên L). Tọa độ trên lưới 0,25 nên phép tính chính xác. */
export function sameLine(L, C) {
  const o = [L[0], L[1]], q = [L[2], L[3]];
  if (o[0] === q[0] && o[1] === q[1]) return false;
  return cross(o, q, [C[0], C[1]]) === 0 && cross(o, q, [C[2], C[3]]) === 0;
}
/** Có phải lời giải không: trùng đường đáp án, hoặc hình khớp gần tuyệt đối (đối xứng). */
export function isSolution(pz, L) {
  if (!L || L.some((v) => !Number.isFinite(v))) return false;
  return sameLine(L, pz.crease) || matchOf(pz, L) >= SOLVE_IOU;
}

const area = (poly) => Math.abs(poly.reduce((s, [x, y], i) => { const [x2, y2] = poly[(i + 1) % poly.length]; return s + x * y2 - x2 * y; }, 0)) / 2;

/**
 * Sinh màn chơi từ hạt giống: tờ giấy (đa giác lồi-lõm, đơn) và nếp gấp đáp án trên lưới.
 * Trả về { seed, poly, crease, target } — target là hình đích cần khớp.
 */
export function makePuzzle(seed) {
  const r = rng(seed);
  for (let attempt = 0; attempt < 400; attempt++) {
    const n = 5 + Math.floor(r() * 4);
    const poly = [];
    for (let i = 0; i < n; i++) {
      const a = ((i + (r() - 0.5) * 0.6) * 2 * Math.PI) / n;
      const rad = 2.4 + r() * 2.0;
      poly.push([snap(5 + rad * Math.cos(a)), snap(5 + rad * Math.sin(a))]);
    }
    if (!isSimple(poly) || area(poly) < 16) continue;
    // nếp gấp đáp án: hai điểm trên lưới, cách nhau đủ xa, cắt tờ giấy và cả hai bên đều có giấy
    const A = [snap(1 + r() * 8), snap(1 + r() * 8)], B = [snap(1 + r() * 8), snap(1 + r() * 8)];
    if (Math.hypot(A[0] - B[0], A[1] - B[1]) < 4) continue;
    const L = [A[0], A[1], B[0], B[1]];
    let pos = 0, neg = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = (i + 0.5) * STEP, y = (j + 0.5) * STEP;
      if (!inPoly(poly, x, y)) continue;
      if (sdOf(L, x, y) > 0) pos++; else neg++;
    }
    const total = pos + neg;
    if (Math.min(pos, neg) < 0.2 * total || Math.abs(pos - neg) < 0.06 * total) continue;
    return { seed, poly, crease: L, target: maskOf(poly, L) };
  }
  // dự phòng hiếm khi không sinh được: một hình vuông gấp đôi
  const poly = [[2, 2], [8, 2], [8, 8], [2, 8]], L = [0, 5, 10, 5];
  return { seed, poly, crease: L, target: maskOf(poly, L) };
}

export class FoldRoom extends BaseRoom {
  static GAME = 'fold';
  static MAX = 8;

  inGame(s) { return !!(this.g && this.g.inGame && this.g.inGame[s]); }

  /** Màn của vòng hiện tại (tính lại từ hạt giống, cache theo hạt giống). */
  puzzle() {
    const g = this.g;
    if (!g || g.pzSeed == null) return null;
    if (!this._pz || this._pz.seed !== g.pzSeed) this._pz = makePuzzle(g.pzSeed);
    return this._pz;
  }

  begin() {
    const seed = (Math.random() * 1e9) | 0;
    this.g = {
      inGame: this.seats.map((p) => !!p), seed, round: -1, phase: 'count', startAt: Date.now() + COUNT_MS,
      pzSeed: null, roundStart: 0, endAt: 0, solved: {}, prog: {}, pts: {}, time: {}, lastOrder: [], reveal: null,
    };
    this.hooks.emitEvent(this, { kind: 'fd', what: 'start' });
    this.hooks.emitState(this);
    this.setTimer('next', COUNT_MS, () => this.nextRound());
  }

  nextRound() {
    const g = this.g;
    if (this.state !== 'playing' || !g) return;
    g.round++;
    if (g.round >= ROUNDS) return this.settle();
    g.pzSeed = g.seed + g.round * 7919;
    g.phase = 'play'; g.roundStart = Date.now(); g.endAt = g.roundStart + ROUND_MS;
    g.solved = {}; g.prog = {}; g.reveal = null; g.lastOrder = [];
    this.setTimer('roundEnd', ROUND_MS, () => this.endRound('time'));
    // bot và người mất mạng tự gấp sau một lúc
    g.inGame.forEach((on, s) => { if (on && this.isAuto(s)) this.scheduleAuto_(s); });
    this.hooks.emitState(this);
  }

  scheduleAuto_(s) {
    const skill = 0.6 + Math.random() * 0.4;
    this.setTimer('bot' + s, (8000 + Math.random() * 30000) / skill, () => {
      const pz = this.puzzle(); if (!pz) return;
      this.tryLine(s, { x1: pz.crease[0], y1: pz.crease[1], x2: pz.crease[2], y2: pz.crease[3] });
    });
  }

  progressTick() {
    if (this.timers.progTx) return;
    this.setTimer('progTx', 350, () => {
      if (this.state === 'playing' && this.g) this.hooks.emitEvent(this, { kind: 'fd', what: 'prog', prog: { ...this.g.prog } });
    });
  }

  /** Người chơi thử một nếp gấp. Máy chủ tự tính độ khớp, không tin máy khách. */
  tryLine(s, p = {}) {
    const g = this.g;
    if (this.state !== 'playing' || !g) return 'Chưa bắt đầu';
    if (!g.inGame[s]) return 'Bạn không trong ván';
    if (g.phase !== 'play') return 'Đợi vòng sau nha ⏳';
    if (g.solved[s] != null) return null;
    const raw = [p.x1, p.y1, p.x2, p.y2].map(Number);
    if (!raw.every(Number.isFinite)) return 'Nếp gấp không hợp lệ';
    const L = raw.map((v, k) => clampP(snap(v)));
    if (L[0] === L[2] && L[1] === L[3]) return 'Hai đầu nếp gấp phải khác nhau';
    const pz = this.puzzle();
    const m = matchOf(pz, L);
    g.prog[s] = Math.round(m * 1000) / 1000;
    if (isSolution(pz, L)) {
      g.solved[s] = Date.now() - g.roundStart;
      this.hooks.emitEvent(this, { kind: 'fd', what: 'solved', seat: s, t: g.solved[s] });
      if (g.inGame.every((on, k) => !on || g.solved[k] != null)) this.endRound('all');
      else this.progressTick();
      return null;
    }
    this.progressTick();
    return null;
  }

  endRound(why) {
    const g = this.g;
    if (!g || g.phase !== 'play') return;
    this.clearTimer('roundEnd'); this.clearTimer('progTx');
    Object.keys(this.timers).forEach((k) => { if (k.startsWith('bot')) this.clearTimer(k); });
    g.phase = 'between';
    const order = Object.entries(g.solved).map(([s, t]) => ({ seat: +s, t })).sort((a, b) => a.t - b.t);
    order.forEach((row, k) => { g.pts[row.seat] = (g.pts[row.seat] || 0) + (RANK_PTS[k] ?? 1); });
    g.inGame.forEach((on, s) => { if (on) g.time[s] = (g.time[s] || 0) + (g.solved[s] != null ? g.solved[s] : ROUND_MS); });
    g.lastOrder = order; g.reveal = this.puzzle().crease.slice();
    this.hooks.emitEvent(this, { kind: 'fd', what: 'round', round: g.round + 1, why, order, crease: g.reveal });
    this.hooks.emitState(this);
    this.setTimer('next', BETWEEN_MS, () => this.nextRound());
  }

  settle() {
    const g = this.g;
    g.phase = 'done';
    const seats = [];
    g.inGame.forEach((on, s) => { if (on) seats.push(s); });
    const sorted = seats.slice().sort((a, b) => (g.pts[b] || 0) - (g.pts[a] || 0) || (g.time[a] || 0) - (g.time[b] || 0));
    const n = sorted.length;
    const pts = POINTS[n] || sorted.map((_, k) => (k === 0 ? 2 : k === n - 1 ? -2 : 0));
    const rows = sorted.map((s, k) => ({
      seat: s, parts: n > 1 ? pts[k] : 0, rank: k + 1,
      note: `${g.pts[s] || 0} điểm · tổng ${((g.time[s] || 0) / 1000).toFixed(1)}s`,
      badge: k === 0 ? '🏆' : '📐',
    }));
    this.hooks.emitEvent(this, { kind: 'fd', what: 'end', winner: sorted[0] });
    this.finish(rows);
  }

  action(s, p = {}) {
    if (p.a === 'try') return this.tryLine(s, p);
    return 'Không hiểu thao tác';
  }

  viewFor(id) {
    const v = this.baseView(id);
    const g = this.g;
    if (!g || this.state === 'waiting') return v;
    v.fold = {
      phase: g.phase, round: g.round + 1, rounds: ROUNDS, startAt: g.startAt, roundStart: g.roundStart, endAt: g.endAt,
      pseed: g.pzSeed != null ? g.pzSeed : g.seed, mine: v.mySeat,
      solved: Object.entries(g.solved).map(([s, t]) => [+s, t]), prog: { ...g.prog }, pts: { ...g.pts },
      order: g.lastOrder, reveal: g.reveal, inGame: g.inGame.map(Boolean),
    };
    v.deadline = 0; v.turnMs = 0;
    return v;
  }
}
