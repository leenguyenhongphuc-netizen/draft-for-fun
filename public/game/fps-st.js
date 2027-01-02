// 🔪 Chế độ Sinh Tử của Biệt Đội Pum: vào hiệp ai cũng chỉ có dao, súng nằm sẵn trên đường, chạy tới nhặt rồi đấu nhau quanh ngã tư.
// Mỗi hiệp mỗi người một mạng, đội nào hạ hết đội kia thì thắng hiệp. Các hàm ở đây được gắn vào lớp Match của fps.js, dùng chung khung hiệp `this.C` với C4 (C.st = 1).
import { DT, GUNS, SIDE, WKEYS, isVip } from './fps.js';
import { walk, SPAWN, LAY } from './fps-map.js';

export const ST = { prep: 4, end: 4, max: 60 };
/** Súng gần nhà: khẩu nào cũng dùng được ngay. Súng xa nhà và giữa ngã tư: mạnh hơn hoặc lạ hơn, phải giành */
const HOME = ['ar', 'ak', 'sm', 'pd', 'cu', 'dm', 'sg'], FAR = ['ak', 'as', 'sn', 'mg', 'dm', 'cu', 'sg'], MID = ['sn', 'bd', 'tl', 'gt', 'sn'];
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Súng rải đầu hiệp cho đội n người: [tên, x, y, z]. Hai nửa sân giống hệt nhau (quay nửa vòng); đủ cho cả đội mỗi người một khẩu gần nhà */
export function stLoot(n, rnd = Math.random) {
  const mix = (L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }, out = [], two = (w, [x, z]) => { out.push([w, x, 0, z], [w, -x, 0, -z]); };
  const [first, ...more] = [rnd() < 0.5 ? 'ar' : 'ak', ...mix(HOME)], home = [first, ...more.filter((w, i) => w !== first || i > 3)], far = mix(FAR), side = mix(SIDE.filter((w) => !isVip(w)));
  mix(LAY.home.slice(0, n + 1)).forEach((q, i) => two(home[i % home.length], q)); LAY.side.slice(0, n > 2 ? 2 : 1).forEach((q, i) => two(side[i], q));
  LAY.far.slice(0, Math.min(LAY.far.length, n)).forEach((q, i) => two(far[i % far.length], q)); out.push([MID[Math.floor(rnd() * MID.length)], LAY.mid[0], 0, LAY.mid[1]]); return out;
}
export const DUEL = {
  sInit() { this.C = { st: 1, n: 1, ph: 'prep', left: ST.prep, won: [0, 0], last: -1, why: '' }; this.t = -0.6; this.men.forEach((p) => Object.assign(p, { set: 0, fix: 0 })); this.sRound(); },
  sSnap() { const C = this.C; return { st: 1, n: C.n, p: ['prep', 'play', 'set', 'end'].indexOf(C.ph), l: Math.round(C.left * 100) / 100, w: C.won, a: -1, r: C.last, y: C.why, s: 0, c: -1, i: -1, o: [0, 0, 0], u: [] }; },
  /** Súng dưới đất nhiều mà ít đổi: chỉ gửi lúc vừa đổi và lâu lâu nhắc lại, còn lại báo "như cũ" cho gói tin nhẹ */
  sLoot() { const k = this.loot.map((q) => q.id).join(); if (k !== this.lkey) { this.lkey = k; this.ln = 0; } return this.ln++ < 10 || this.ln % 11 === 0 ? { l: this.lootSnap() } : { lk: 1 }; },
  sRound() {
    const C = this.C; Object.assign(C, { ph: 'prep', left: ST.prep, why: '' }); this.loot = []; this.nades = []; this.smokes = []; const q = Math.floor(this.rnd() * 8);
    for (const t of [0, 1]) this.men.filter((p) => p.team === t).forEach((p, i) => { const s = SPAWN[t][(q + i * 2 + (i > 3 ? 1 : 0)) % 8]; Object.assign(p, { hero: p.next, x: s[0], y: s[1], z: s[2], yaw: s[3], pit: 0, vx: 0, vy: 0, vz: 0, air: false, low: false, dead: 0, safe: 0 }); this.arm(p); });
    for (const [w, x, y, z] of stLoot(Math.max(1, ...[0, 1].map((t) => this.men.filter((p) => p.team === t).length)), this.rnd)) this.lay(w, x, y, z, GUNS[w].mag, GUNS[w].spare);
  },
  /** w: đội thắng hiệp, -1 là hoà (không ai được điểm) */
  sEnd(w, why) { const C = this.C; if (C.ph === 'end') return; Object.assign(C, { ph: 'end', left: ST.end, last: w, why }); if (w >= 0) { C.won[w]++; this.kills[w]++; } this.emit('st', { a: 'end', w, y: why }); },
  sStep() {
    const C = this.C; C.left -= DT; const L = this.n & 1 ? this.men : [...this.men].reverse(); // đổi thứ tự mỗi bước để không đội nào luôn được bắn trước
    for (const p of L) { this.wear(p); if (p.act) p.act--; if (p.dead) continue; if (p.bot && C.ph === 'play') this.brain(p); else if (p.bot) walk(p, 0, 0, 1, false, false, DT); }
    this.stepNades(); const up = [0, 0], hp = [0, 0]; for (const p of this.men) if (!p.dead) { up[p.team]++; hp[p.team] += p.hp; }
    if (C.ph === 'prep') { if (C.left <= 0) { C.ph = 'play'; C.left = this.time; } }
    else if (C.ph === 'play') { if (!up[0] || !up[1]) this.sEnd(up[0] ? 0 : up[1] ? 1 : -1, 'kill'); else if (C.left <= 0) { const d = up[0] - up[1] || Math.round(hp[0] - hp[1]); this.sEnd(d > 0 ? 0 : d < 0 ? 1 : -1, up[0] !== up[1] ? 'more' : d ? 'hp' : 'draw'); } }
    else if (C.left <= 0) {
      if (C.won.some((w) => w >= this.goal)) this.over = C.won[0] > C.won[1] ? 0 : 1;
      else if (C.n >= this.goal * 2 + 4) { const K = [0, 1].map((t) => this.men.reduce((a, p) => a + (p.team === t ? p.k + p.dmg / 1e4 : 0), 0)); this.over = (C.won[0] - C.won[1] || K[0] - K[1]) >= 0 ? 0 : 1; } // hoà mãi thì xem ai hơn hiệp, rồi hơn mạng
      else { C.n++; this.sRound(); }
    }
  },
  // ---------- Bot ----------
  /** Khẩu súng nên chạy tới lấy lúc này: chưa có súng chính thì tìm khẩu gần nhất mà đồng đội chưa nhắm; địch áp sát rồi thì thôi, đánh luôn */
  sWant(p) {
    const B = p.B, t = B.tgt && B.vis ? hyp(B.tgt.x - p.x, B.tgt.z - p.z) : 99, arm = !!p.kit[1]; if (p.kit[0] || t < (arm ? 16 : 3.5)) return null;
    let g = null, m = arm ? 15 : 1e9; for (const q of this.loot) { if (SIDE.includes(q.w) && arm) continue; const d = hyp(q.x - p.x, q.z - p.z); if (this.men.some((o) => o !== p && !o.dead && o.bot && o.team === p.team && o.B?.want === q.id && hyp(o.x - q.x, o.z - q.z) < d + 1)) continue; const v = d + (SIDE.includes(q.w) ? 7 : 0) - (B.want === q.id ? 2 : 0); if (v < m) { m = v; g = q; } }
    B.want = g ? g.id : 0; return g;
  },
  /** Đường thẳng dài hơn 60 mét: bot không ngắm bắn từ tận sân nhà bên này sang sân nhà bên kia, để ai cũng kịp nhặt súng rồi gặp nhau quanh ngã tư. Ai bắn trúng nó thì nó bắn trả */
  sFar(p, o) { return hyp(o.x - p.x, o.z - p.z) > (this.lv > 1 ? 32 : 25) && !(p.B.mad > this.t && p.B.madBy === o.ix); },
  /** Có súng rồi thì mỗi bot chọn một ngả: thẳng qua giữa ngã tư, hoặc vòng đường ngoài phía bắc, phía nam; qua khỏi đó mới đi lùng. Trả về điểm cần tới hoặc null */
  sRoute(p) { const B = p.B, s = p.team ? -1 : 1; if (B.route == null) B.route = this.rnd() < 0.4 ? 0 : this.rnd() < 0.5 ? -18 : 18; if (B.route === 99) return null; const g = { x: (B.leg ? 1 : -13) * s, y: 0, z: B.route + (this.rnd() - 0.5) * 3 }; if (B.leg) B.route = 99; B.leg = 1; return g; },
  /** Chạy tới lấy súng; trả về true nếu đang lo việc đó */
  sFetch(p) {
    const B = p.B, q = this.sWant(p); if (!q) { if (B.fetch) { B.fetch = 0; B.way = []; } return false; } const dx = q.x - p.x, dz = q.z - p.z, l = hyp(dx, dz) || 1;
    if (l < 1) { this.grab(p, q.id, 0, 0); Object.assign(B, { w: q.w, mag: q.mag || GUNS[q.w].mag, load: 0, shots: 0, rest: 0.35, way: [], fetch: 0, want: 0 }); p.w = WKEYS.indexOf(q.w); return true; }
    if (B.fetch !== q.id || (!B.way.length && l > 2.2)) { B.fetch = q.id; this.zGo(p, [q.x, q.y, q.z]); } let [wx, wz, jump] = this.zFollow(p); if (!B.way.length) { wx = dx / l; wz = dz / l; }
    const a = Math.atan2(wz, wx), d = Math.atan2(Math.sin(a - p.yaw), Math.cos(a - p.yaw)); p.yaw += clamp(d, -6 * DT, 6 * DT); p.pit *= 0.9; this.stride(p, wx, wz, this.pace(p, B.w) * 0.92, jump, false); return true;
  },
};
