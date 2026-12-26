// Khuôn sân của Đấu Trường Pum. Máy chủ phòng và màn hình dùng chung tệp này nên hai bên luôn khớp nhau.
// - MAP2: một đường thẳng, hai đội (1v1, 2v2, 3v3). x từ -38 (nhà đội 0) tới 38 (nhà đội 1), z từ -8.4 tới 8.4.
// - MAP3: hình chữ Y, ba nhà cách nhau 120 độ (1v1v1). Trùng số với scripts/moba3d/ffa.py.
// Mọi vị trí nói theo "nhà của đội t": r = cách tâm sân bao xa về phía nhà đó, l = lệch ngang.
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI;
export const TOWER_R = 1.25, NEXUS_R = 1.9;
const listBuilds = (M) => Array.from({ length: M.n }, (_, team) => [...M.towers.map((r, tower) => ({ team, tower, ...M.pos(team, r, 0), r: TOWER_R })), { team, tower: -1, ...M.pos(team, M.nexus, 0), r: NEXUS_R }]).flat();
const inBush = (M, x, z) => M.bushes.findIndex((b) => { const c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dz = z - b.z; return ((dx * c + dz * s) / M.bushR[0]) ** 2 + ((dz * c - dx * s) / M.bushR[1]) ** 2 < 1; });

export const XM = 37, ZM = 8.4;
const C2 = 12.25;
/** Mép sân tại hoành độ x: bình thường là ZM, chỗ ô rừng thì lõm sâu thêm 3 */
export const zMax = (x) => { const q = (Math.abs(x) - C2) / 3.6; return q * q < 1 ? ZM + 3 * Math.sqrt(1 - q * q) : ZM; };
export const MAP2 = {
  n: 2, towers: [10, 21], nexus: 30.5, fount: 36.2, rot: (t) => (t ? PI : 0), bushR: [2.6, 1.6],
  bushes: [-17.5, -7, 7, 17.5].flatMap((x) => [{ x, z: -6.9, a: 0 }, { x, z: 6.9, a: 0 }]),
  camps: [{ x: -C2, z: -9.2, kind: 'nam' }, { x: -C2, z: 9.2, kind: 'cua' }, { x: C2, z: 9.2, kind: 'nam' }, { x: C2, z: -9.2, kind: 'cua' }].map((c) => ({ ...c, a: c.z > 0 ? -PI / 2 : PI / 2 })),
  fruits: [{ x: 0.3, z: -6.6 }, { x: -0.3, z: 6.6 }],
  pos: (t, r, l) => ({ x: (t ? 1 : -1) * r, z: l }),
  out: (t, p) => p.x * (t ? 1 : -1),
  side: () => ({ x: 0, z: 1 }),
  clamp(p) { p.x = clamp(p.x, -XM, XM); const m = zMax(p.x); p.z = clamp(p.z, -m, m); return p; },
  outside: (p) => Math.abs(p.z) - ZM,
  /** Lính đội t đi tới nhà đội e, giữ làn l */
  steer: (t, e, p, l) => ({ x: t ? -1 : 1, z: clamp((l - p.z) * 0.6, -0.6, 0.6) }),
  /** Đoạn đường từ nhà t sang nhà e: âm là còn ở nửa nhà mình, dương là đã sang nhà địch */
  fwd: (t, e, p) => p.x * (t ? -1 : 1),
  at: (t, e, u, l) => ({ x: (t ? -1 : 1) * u, z: l }),
  back: (t) => ({ x: t ? 1 : -1, z: 0 }),
  via: (p, q) => q,
};

const R0 = 10.5, W = 6.8, L = 31.5, A = [0, 1, 2].map((k) => PI + (k * 2 * PI) / 3), CS = A.map(Math.cos), SN = A.map(Math.sin);
const P3 = (k, r, l) => ({ x: CS[k] * r - SN[k] * l, z: SN[k] * r + CS[k] * l }), pr = (k, p) => p.x * CS[k] + p.z * SN[k], la = (k, p) => p.z * CS[k] - p.x * SN[k];
const armOf = (p) => { const v = [pr(0, p), pr(1, p), pr(2, p)]; return v[0] >= v[1] && v[0] >= v[2] ? 0 : v[1] >= v[2] ? 1 : 2; };
const DEN = [...[0, 1, 2].map((k) => ({ ...P3(k, 18.6, 8.2), kind: 'cua', rr: 3.4, a: A[k] - PI / 2 })), ...[0, 1, 2].map((k) => ({ x: Math.cos(A[k] + PI / 3) * 13, z: Math.sin(A[k] + PI / 3) * 13, kind: 'nam', rr: 3.3, a: A[k] + PI / 3 + PI }))];
/** Đang ở nhánh nào: 0..2 nhánh, 3..5 hang ở khe giữa hai nhánh, -1 khu giữa sân */
const area = (p) => { if (hyp(p.x, p.z) < 8.5) return -1; for (let k = 0; k < 3; k++) { const d = DEN[3 + k]; if (hyp(p.x - d.x, p.z - d.z) < d.rr + 0.3) return 3 + k; } return armOf(p); };
export const MAP3 = {
  n: 3, towers: [16], nexus: 24.5, fount: 30, rot: (t) => (t * 2 * PI) / 3, bushR: [2.4, 1.45],
  bushes: [0, 1, 2].flatMap((k) => [-1, 1].map((s) => ({ ...P3(k, 11.6, s * 5.3), a: A[k] }))),
  camps: DEN, fruits: [0, 1, 2].map((k) => ({ x: Math.cos(A[k] + PI / 3) * 7.6, z: Math.sin(A[k] + PI / 3) * 7.6 })),
  pos: P3, out: pr, side: (t) => ({ x: -SN[t], z: CS[t] }),
  /** Trong sân = nằm trong ít nhất một hình: vòng tròn giữa, ba nhánh, sáu ô rừng. Ra ngoài thì kéo về hình gần nhất */
  clamp(p) {
    let bx = 0, bz = 0, bd = Infinity; const r = hyp(p.x, p.z); if (r <= R0) return p;
    const put = (x, z) => { const d = hyp(x - p.x, z - p.z); if (d < bd) { bd = d; bx = x; bz = z; } };
    for (let k = 0; k < 3; k++) { const a = pr(k, p), l = la(k, p); if (a >= 0 && a <= L && Math.abs(l) <= W) return p; const q = P3(k, clamp(a, 0, L), clamp(l, -W, W)); put(q.x, q.z); }
    for (const c of DEN) { const dx = p.x - c.x, dz = p.z - c.z, d = hyp(dx, dz); if (d <= c.rr) return p; put(c.x + (dx / d) * c.rr, c.z + (dz / d) * c.rr); }
    put((p.x / r) * R0, (p.z / r) * R0); p.x = bx; p.z = bz; return p;
  },
  outside(p) { const q = this.clamp({ x: p.x, z: p.z }); return hyp(q.x - p.x, q.z - p.z); },
  steer(t, e, p, l) {
    const mid = hyp(p.x, p.z) < 3.5, on = mid || pr(e, p) > 1, k = on ? e : armOf(p), s = on ? 1 : -1, c = clamp(((on ? -l : l) - la(k, p)) * 0.6, -0.6, 0.6);
    return { x: CS[k] * s - SN[k] * c, z: SN[k] * s + CS[k] * c };
  },
  fwd(t, e, p) { const k = armOf(p), v = pr(k, p); return k === e ? v : -v; },
  at: (t, e, u, l) => (u < 0 ? P3(t, -u, l) : P3(e, u, -l)),
  back(t, p) { const k = armOf(p); if (k === t || hyp(p.x, p.z) < 3) return { x: CS[t], z: SN[t] }; return { x: -CS[k], z: -SN[k] }; },
  /** Muốn tới q mà đang ở nhánh khác thì đi vòng qua giữa sân trước */
  via(p, q) { const a = area(p), b = area(q); if (a === b || a < 0 || b < 0) return q; const g = b < 3 ? A[b] : A[b - 3] + PI / 3; return { x: Math.cos(g) * 5, z: Math.sin(g) * 5 }; },
};
for (const M of [MAP2, MAP3]) { M.builds = listBuilds(M); M.per = M.towers.length + 1; M.bushAt = (x, z) => inBush(M, x, z); }
export const mapOf = (ffa) => (ffa ? MAP3 : MAP2);
