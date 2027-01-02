// 🧟 Zombie V3 của Biệt Đội Pum, chơi trên các sân zombie trong fps-san.js. Các hàm ở đây được gắn vào lớp Match của fps.js.
// Mỗi hiệp: chuẩn bị (chạy tìm chỗ thủ) → một tới ba người (tuỳ phòng đông hay ít) hoá zombie ngay tại chỗ, một người thành Hero → hết giờ còn người trụ thì phe người thắng, bị lây hết thì zombie thắng.
// Người thường bị cào một cái là hoá zombie; Hero có máu riêng. Zombie bị hạ thì đứng dậy với đầy máu; phe người thắng nhờ bắn đẩy lùi và giữ chỗ cao, không phải nhờ zombie yếu đi.
import { GUNS, PUSH, GEAR, ZCH, NADES, WKEYS, MGS, DT, HP, KNIFE, isNade, kitOf, strike, eye, dir, turn } from './fps.js';
import { MAPS } from './fps-san.js';
import { walk, path, sees, claws, CLAWY, floorAt, HOLDS, DROPS, ZSPAWN, MAP, MOV, aboard, dock, nextStop } from './fps-map.js';
import { THU } from './fps-thu.js';

export const ROUNDS = [3, 5, 7], ZTIMES = [70, 100, 130], PREP = 14, REST = 5;
export const ZT = { grit: 0.01, boost: 1.08, heal: 0.2, wake: 2, wake2: 2, far: 22, back: 3, high: 4, hunt: 0.7, climb: 0.55, lui: 0.8, bot: [[0.35, 2.4, 0.68, 0.7], [0.45, 2, 0.74, 0.75], [0.5, 1.8, 0.78, 0.75]] }; // climb: phần bot phe người chịu leo chốt cao, số còn lại chạy và đánh dưới đất cho zombie còn có người mà cào. bot: zombie bot theo độ khó [tỉ lệ cào trúng, nhịp cào chậm gấp mấy, tốc độ chạy, máu], vụng hơn người thật để người lái zombie mới là con đáng sợ nhất
// // back: giây chờ đứng dậy, bằng các chế độ khác, high: đứng cao bắn xuống thì đẩy zombie lùi mạnh hơn. wake: giây biến hình của zombie đầu tiên, wake2: của người vừa bị lây, lúc đó chưa cào được. grit: bị bắn dồn thì mỗi phát đẩy lùi ít dần, nên cả nhóm cùng bắn zombie vẫn nhích tới được
export const ZHP = { first: 1900, inf: 900, n: { 4: 1.95, 5: 1.6, 6: 1, 7: 1.1, 8: 1.15, 9: 1, 10: 0.9, 12: 0.85, 14: 0.85, 16: 0.85 }, lv: [0.75, 1, 1.05] }, VIPHP = 260, DROP_EVERY = 22;
/** Số zombie đầu hiệp theo số người trong trận: tới 5 người 1 con, 6 tới 8 người 2 con, 9 tới 11 người 3 con, 12 tới 14 người 4 con, 16 người 5 con */
export const ZFIRST = (n) => (n <= 5 ? 1 : n <= 8 ? 2 : n <= 11 ? 3 : n <= 14 ? 4 : 5);
/** Ở chế độ Zombie ai cũng mang nhiều đạn dự trữ gấp chừng này */
export const AMMO = 2.5;
/** Cú đạp của người: đang thay đạn hay hết đạn mà zombie áp sát thì đạp văng ra, không gây sát thương */
export const KICK = { r: 2, cd: 1.4, q: 13 };
/** Cú lao của zombie, con nào cũng có như nhau. Người thì không ai có kỹ năng bấm nút */
export const LUNGE = { name: 'Phóng Tới', cd: 9 };
const BEN = {}; /** Sàn bến của vật chạy i ở bến j: [x, y, z], lấy từ các chốt có ghi ben trong fps-thu.js */
const ben = (i, j) => { const s = MOV[i].d.stops[j]; return (BEN[MAP + i + '_' + j] ||= THU[MAP].filter((c) => c.ben).map(({ t }) => [(t[0] + t[2]) / 2, t[4], (t[1] + t[3]) / 2]).sort((a, b) => Math.hypot(a[0] - s[0], a[2] - s[2]) - Math.hypot(b[0] - s[0], b[2] - s[2]))[0]); };
const tren = (p) => { for (let i = 0; i < MOV.length; i++) if (aboard(MOV[i], p.x, p.y, p.z)) return i; return -1; };
/** Hướng bước từ sàn bến P vào lòng cabin m (k = 1) hoặc bước ra (k = -1): canh thẳng cửa rồi mới đi */
const sang = (p, m, P, k) => { const c = m.c, z = Math.abs(P[2] - c[2]) > Math.abs(P[0] - c[0]), lat = z ? c[0] - p.x : c[2] - p.z, g = k > 0 ? c : P, go = z ? g[2] - p.z : g[0] - p.x, u = Math.max(-1, Math.min(1, lat * 3)), f = Math.abs(lat) > 0.3 ? 0 : Math.max(-1, Math.min(1, go * 2)); return z ? [u, f] : [f, u]; };
const cao = (q) => /^c\d/.test(q?.[4] || ''), hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), full = (k) => k[3].reduce((a, q) => a | (1 << NADES.indexOf(q)), 0);

export const ZOMBIE = {
  zInit() { this.Z = { n: 1, ph: 'prep', left: PREP, won: [0, 0], last: -1, drops: DROPS.map(() => 0) }; this.t = -0.6; this.men.forEach((p) => Object.assign(p, { pts: 0, inf: 0, live: 0, was: 0, wasV: 0 })); this.zRound(); },
  zSnap() { const Z = this.Z; return { n: Z.n, p: Z.ph === 'prep' ? 0 : Z.ph === 'play' ? 1 : 2, l: Math.round(Z.left * 10) / 10, w: Z.won, r: Z.last, d: Z.drops.reduce((a, t, i) => a | (t <= 0 ? 1 << i : 0), 0) }; },
  /** Đầu hiệp: ai cũng là người, đứng rải giữa sân */
  zRound() {
    const Z = this.Z; Z.ph = 'prep'; Z.left = PREP; Z.drops.fill(0); this.loot = []; this.nades = []; this.smokes = []; const mix = (Q) => Q.map((q) => [q, this.rnd()]).sort((a, b) => a[1] - b[1]).map((q) => q[0]), L = [...mix(DROPS), ...mix(ZSPAWN.filter((q) => DROPS.every((o) => hyp(o[0] - q[0], o[2] - q[2]) > 3)))]; // quá 8 người thì đứng thêm ở các góc sân
    this.men.forEach((p, i) => { const q = L[i % L.length]; Object.assign(p, { hero: p.next, sz: 1, hid: 0, flash: 0, gong: 0, zom: 0, vip: 0, team: 0, first: 0, boost: 1, grit: 0, cd: 0, dead: 0, safe: 0 }); this.zPut(p, q[0], q[1], q[2], Math.atan2(-q[2], -q[0])); this.arm(p); if (p.B) { p.B.hunt = this.rnd() < ZT.hunt; p.B.stayT = 0; p.B.climb = this.rnd() < ZT.climb; } });
  },
  zPut(p, x, y, z, yaw) { Object.assign(p, { x, y, z, yaw, pit: 0, vx: 0, vy: 0, vz: 0, kx: 0, kz: 0, air: false, low: false }); p.sp++; if (p.B) { p.B.way = []; p.B.tgt = null; p.B.hold = null; } },
  /** Thành zombie: nhân vật, vuốt và đồ đã chọn. pick: được lấy nhân vật vừa chọn, không thì giữ nhân vật đang chơi */
  zDress(p, pick = true) { const was = p.kit[9], ch = p.bot ? 'pum' : ZCH[pick ? p.nkit?.[9] : was] ? (pick ? p.nkit[9] : was) : 'pum', Q = ZCH[ch]; if (ch !== was) p.hid = p.gong = 0; p.sz = Q.big || 1; const G = GEAR[p.kit[5] in GEAR ? p.kit[5] : 'none'], hp = Math.round((p.first ? ZHP.first : ZHP.inf) * (ZHP.n[this.men.length] || 1) * ZHP.lv[this.lv] * (MAPS[this.map].zhp || 1) * (p.bot ? ZT.bot[this.lv][3] : 1) * (G.hp || 1) * (Q.hp || 1)), k = p.max > 0 && p.zom === 2 ? p.hp / p.max : 1; p.kit = [null, null, p.kit[2], p.kit[3], p.nkit?.[4] || p.kit[4] || 'zc', p.nkit?.[5] || p.kit[5] || 'none', 'none', 'none', 'none', ch]; p.max = hp; p.hp = hp * k; p.zom = 2; p.jmp = 1.08 * (G.jmp || 1); p.w = WKEYS.indexOf(p.kit[4]); p.bag = 0; if (p.B) { p.B.w = p.kit[4]; p.B.load = 0; p.B.way = []; p.B.tgt = null; } },
  /** Hoá zombie ngay tại chỗ đang đứng. Con nào lây được người thì hồi máu và khoẻ thêm */
  zTurn(p, by) {
    this.lose(p); p.zom = 1; p.vip = 0; p.team = 1; p.grit = 0; p.d++; p.streak = 0; p.stun = p.slow = p.blind = 0; p.ward = 0; p.cd = 3; p.hid = p.flash = p.gong = 0; p.zT = this.t; this.zDress(p); p.safe = p.wake = by ? ZT.wake2 : ZT.wake; let m = 0, s = 0; if (by) { const k = (by.boost || 1) < 1.5 ? ZT.boost : 1; by.boost = (by.boost || 1) * k; by.max = Math.round(by.max * k); by.hp = Math.min(by.max, by.hp * k + by.max * ZT.heal); by.inf++; by.pts += 3; [m, s] = this.zChain(by); }
    this.emit('inf', { u: p.ix, by: by ? by.ix : -1, w: by ? by.kit[4] : '', m, s });
  },
  zChain(by) { by.streak++; by.best = Math.max(by.best, by.streak); by.multi = this.t < by.multiT ? by.multi + 1 : 1; by.multiT = this.t + (by.multi < 3 ? 7 : 10); by.top = Math.max(by.top, by.multi); return [by.multi, by.streak]; },
  /** Hết giờ chuẩn bị: chọn zombie đầu và Hero, ưu tiên người chưa được làm */
  zPick() {
    const Z = this.Z, k0 = ZFIRST(this.men.length), by = (k) => (a, b) => a[k] - b[k], roll = this.men.map((p) => ({ p, a: p.was + this.rnd() * 0.9, b: p.wasV + this.rnd() * 0.9 })), first = [...roll].sort(by('a')).slice(0, k0).map((q) => q.p), rest = roll.filter((q) => !first.includes(q.p)).sort(by('b')), vip = rest.length > 1 ? rest[0].p : null;
    if (vip) { vip.wasV++; vip.vip = 1; vip.max = vip.hp = VIPHP; vip.kit = ['hr', vip.kit[1] || 'pt', ...vip.kit.slice(2)]; vip.w = WKEYS.indexOf('hr'); vip.bag = full(vip.kit); vip.B.w = 'hr'; vip.B.mag = GUNS.hr.mag; vip.B.load = 0; vip.B.res = {}; vip.B.need = 0; }
    first.forEach((p) => { p.was++; p.first = 1; this.zTurn(p, null); }); this.emit('pick', { z: first.map((p) => p.ix), v: vip ? vip.ix : -1 }); Z.ph = 'play'; Z.left = this.rt;
  },
  /** Zombie bị hạ đứng dậy ở rìa sân, cách người gần nhất chừng 22 mét, không hiện ra sát lưng mà vẫn mau quay lại săn */
  zSpawn(p) { let b = -99, s = ZSPAWN[0]; for (const q of ZSPAWN) { let m = 30; for (const o of this.men) if (!o.zom && !o.dead) m = Math.min(m, hyp(o.x - q[0], o.z - q[2])); m = -Math.abs(m - ZT.far) + this.rnd() * 4; if (m > b) { b = m; s = q; } } this.zPut(p, ...s); p.safe = 0.8; },
  zHurt(p, n, by, head, w, x, z, cnt) {
    if (p.dead || p.safe > 0 || this.Z.ph !== 'play' || !by || by === p || by.team === p.team) return false;
    if (p.zom) {
      const G = GEAR[p.kit[5]] || {}, melee = KNIFE.includes(w); if (head) n *= G.head || 1; if (isNade(w)) n *= 5 * (GUNS[w].zd || 1); else if (melee) n *= 3 * (GUNS[w].zd || 1); else n *= GUNS[w]?.zd || 1; if (p.gong > 0) n *= 0.45; if (p.hid > 0) p.flash = 0.4; /* người bắn đứng cao hơn ít nhất một bậc: đẩy mạnh, đang nhảy leo thì rơi xuống */ const f = floorAt(p.x, p.z, p.y, 0.02), high = floorAt(by.x, by.z, by.y, 0.02) > f + 0.8, real = Math.min(p.hp, n), q = Math.min(13, (PUSH[w] || 1) * (cnt || 1) * (head ? 1.25 : 1) * (G.push || 1) * (ZCH[p.kit[9]]?.push || 1) * (p.gong > 0 ? 0.15 : 1) * (p.first ? 0.85 : 1) * (high ? ZT.high : 1)) / (1 + (p.grit || 0) * ZT.grit); const drop = high && p.y > f + 0.12; if (drop && p.bot) p.vy = Math.min(p.vy, -1.5); p.grit = (p.grit || 0) + q; p.hp -= n; p.hitT = this.t; by.dmg += real; by.pts += real / 900; this.zShove(p, x, z, q);
      this.emit('hurt', { u: p.ix, by: by.ix, x, z, n: Math.round(real), h: head ? 1 : 0, q: Math.round(q * 10) / 10, ...(drop && { d: 1 }) }); if (p.hp <= 0) this.zDie(p, by, head, w); return true;
    }
    if (p.ward) { p.kit[8] = 'none'; this.fit(p); p.safe = 0.6; this.emit('ward', { u: p.ix, by: by.ix }); // Áo Tỏi đỡ một cào mỗi hiệp, đỡ xong thì rụng nên chạy lại như thường
      this.zShove(by, p.x, p.z, 8, 1); return false; }
    p.hitT = this.t;
    if (p.vip) { const real = Math.min(p.hp, n); p.hp -= n; by.dmg += real; by.pts += real / 90; this.emit('hurt', { u: p.ix, by: by.ix, x, z, n: Math.round(real), h: 0 }); this.zShove(by, p.x, p.z, 5, 1); if (p.hp > 0) { p.safe = 0.35; return true; } } // Hero trúng đòn thì có một nhịp thoát thân
    this.zTurn(p, by); return true;
  },
  /** Đẩy lùi: bot thì đẩy ngay, người thật thì máy họ tự lùi khi nhận tin */
  zShove(p, x, z, q, tell) { const dx = p.x - x, dz = p.z - z, l = hyp(dx, dz) || 1; if (p.bot) { p.kx = clamp((p.kx || 0) + (dx / l) * q, -13, 13); p.kz = clamp((p.kz || 0) + (dz / l) * q, -13, 13); } if (tell) this.emit('push', { u: p.ix, x, z, q }); },
  zDie(p, by, head, w) { p.hp = 0; p.dead = ZT.back; p.streak = 0; by.k++; by.pts += 2; by.kw[w] = (by.kw[w] || 0) + 1; if (head) by.hs++; const [m, s] = this.zChain(by); this.emit('kill', { u: p.ix, by: by.ix, h: head ? 1 : 0, w, m, s, cut: 0, one: 0, x: p.x, y: p.y, z: p.z, as: [] }); },
  zEnd(side) { const Z = this.Z; Z.ph = 'end'; Z.left = REST; Z.last = side; Z.won[side]++; for (const p of this.men) { if (!side && !p.zom) { p.pts += 4; p.live++; } if (side && p.first) p.pts += 4; } this.emit('round', { w: side }); },
  zStep() {
    const Z = this.Z, play = Z.ph === 'play'; Z.left -= DT;
    for (const p of this.men) {
      this.wear(p); if (p.act) p.act--; if (p.cd > 0) p.cd -= DT; for (const k of ['hid', 'flash', 'gong']) if (p[k] > 0) p[k] -= DT; if (p.grit) p.grit *= 1 - DT; if (p.safe > 0) p.safe -= DT; if (p.wake > 0) p.wake -= DT;
      if (p.dead) { p.dead -= DT; if (p.dead <= 0) { p.dead = 0; p.zom = 1; p.zT = this.t; p.hid = p.gong = 0; this.zDress(p); this.zSpawn(p); } continue; }
      if (p.zom && p.hp < p.max && this.t - p.hitT > 3.5) p.hp = Math.min(p.max, p.hp + p.max * 0.05 * (GEAR[p.kit[5]]?.heal || 1) * DT);
      if (p.bot && Z.ph !== 'end') { p.zom ? this.zBrain(p) : this.hBrain(p); } else if (p.bot) walk(p, 0, 0, 1, false, false, DT);
      for (let i = 0; play && i < DROPS.length; i++) if (Z.drops[i] <= 0 && hyp(p.x - DROPS[i][0], p.z - DROPS[i][2]) < 1.2 && Math.abs(p.y - DROPS[i][1]) < 1.2) { if (p.zom ? p.hp > p.max * 0.9 : p.bot && p.bag === full(p.kit) && !p.B.need) continue; Z.drops[i] = DROP_EVERY; this.zFill(p); }
    }
    Z.drops.forEach((t, i) => { if (t > 0) Z.drops[i] = t - DT; }); for (const q of this.men) if (q.ar.spike && !q.zom && play) for (const p of this.men) if (p.zom && !p.dead && hyp(p.x - q.x, p.z - q.z) < 3 && Math.abs(p.y - q.y) < 1.2) p.slow = Math.max(p.slow, 0.3); // Giáp Sầu Riêng: gai làm zombie lại gần chậm chân
    this.stepNades();
    if (play) { if (!this.men.some((p) => !p.zom)) this.zEnd(1); else if (Z.left <= 0) this.zEnd(0); } else if (Z.left <= 0) { if (Z.ph === 'prep') this.zPick(); else if (Z.n >= this.goal) this.over = this.rank()[0]; else { Z.n++; this.zRound(); } }
  },
  /** Hộp tiếp tế: người đầy đạn và balo, ô súng nào đã vứt thì có lại, zombie hồi máu */
  zFill(p) { if (p.zom) p.hp = Math.min(p.max, p.hp + p.max * 0.35); else { p.bag = full(p.kit); if (!p.vip && (!p.kit[0] || !p.kit[1])) { const K = this.kitNow(p); p.kit = p.kit.slice(); p.kit[0] ||= K[0]; p.kit[1] ||= K[1]; } if (p.bot) { const B = p.B; B.res = {}; B.need = 0; B.hold = null; B.w = p.kit[0] || p.kit[1]; p.w = WKEYS.indexOf(B.w); B.mag = GUNS[B.w].mag; B.load = 0; } } this.emit('sup', { u: p.ix }); },
  kick(p) {
    if (p.zom || p.dead || this.Z.ph !== 'play' || this.t < (p.kickT ?? -9) + KICK.cd - 0.15) return false; let n = 0; for (const o of this.men) if (o.zom && !o.dead && !(o.wake > 0) && hyp(o.x - p.x, o.z - p.z) < KICK.r + (p.bot ? 0 : 0.6) && Math.abs(o.y - p.y) < 1.7) { n++; if (o.bot) o.vy = Math.min(o.vy, 0); this.zShove(o, p.x, p.z, KICK.q, 1); }
    if (n) { p.kickT = this.t; p.act = 5; this.emit('kick', { by: p.ix, x: p.x, y: p.y, z: p.z }); } return n > 0;
  },
  /** Người p có để ý thấy zombie o không: đang tàng hình thì bot phải đứng rất gần, hoặc vừa bắn trúng, mới thấy */
  zSee(p, o) { return !(o.hid > 0) || o.flash > 0 || hyp(o.x - p.x, o.z - p.z) < 4.5; },
  /** Kỹ năng của nhân vật zombie đang chơi; Zombie Pum thì lao một đoạn dài về phía trước */
  skill(p) {
    if (!p.zom || p.dead || p.cd > 0 || p.stun > 0 || this.Z.ph !== 'play') return false; const ch = ZCH[p.kit[9]] ? p.kit[9] : 'pum', Q = ZCH[ch]; p.cd = Q.cd; this.emit('skill', { by: p.ix, h: ch, o: [p.x, p.y, p.z].map((v) => Math.round(v * 10) / 10) });
    if (ch === 'yta') p.hid = Q.t; else if (ch === 'huy') { p.gong = Q.t; p.slow = p.stun = 0; } else if (ch === 'khoi') { this.smokes.push({ id: this.fxId++, x: p.x, y: p.y + 0.9, z: p.z, t: Q.t }); this.emit('boom', { w: 'sk', x: p.x, y: p.y + 0.3, z: p.z }); } else if (ch === 'hat') { for (const o of this.men) if (!o.zom && !o.dead && hyp(o.x - p.x, o.z - p.z) < Q.R && this.clear(p.x, p.y + 1.4, p.z, o.x, o.y + 1.2, o.z)) o.slow = Math.max(o.slow, Q.t); }
    if (ch === 'pum' && p.bot) { p.vy = 5; p.air = true; p.kx = Math.cos(p.yaw) * 12; p.kz = Math.sin(p.yaw) * 12; } return true;
  },
  // ---------- Bot ----------
  /** Đi theo đường đã tìm; trả về [hướng x, hướng z, nhảy] */
  zFollow(p) {
    const B = p.B; let q = B.way[0]; if (!q) return [0, 0, false]; let l = hyp(q.x - p.x, q.z - p.z); const nx = B.way[1]?.hop; if (l < (nx ? 0.3 : 0.38) && (nx ? !p.air && Math.abs(q.y - p.y) < 0.3 : Math.abs(q.y - p.y) < 0.7)) { /* bậc kế phải nhảy thì đáp xuống hẳn đã */ B.way.shift(); B.near = 1e9; B.stuck = 0; if (!(q = B.way[0])) return [0, 0, false]; l = hyp(q.x - p.x, q.z - p.z); }
    if (!p.air && q.y - p.y > 1.35) { B.way = []; B.stuck = 0; return [0, 0, false]; } // trượt chân rơi xuống rồi thì tìm đường lại, đừng nhảy mãi vào bậc quá tầm
    if (l < B.near - 0.05) { B.near = l; B.stuck = 0; } else B.stuck += DT; if (B.stuck > 1.4) { B.way = []; B.stuck = 0; B.back = 1; } if (l < 0.01) return [0, 0, false]; const dx = (q.x - p.x) / l, dz = (q.z - p.z) / l;
    if (!q.hop) { const s = B.way[1]?.hop ? Math.min(1, l * 2 + 0.3) : 1; return [dx * s, dz * s, B.stuck > 0.5 && B.stuck < 0.6]; }
    if (!p.air && Math.abs(p.vx * dz - p.vz * dx) > 1.2) return [0, 0, false]; // đang lao ngang thì hãm lại rồi mới nhảy, kẻo trượt khỏi bậc
    const s = Math.min(1, l * 4, (q.l > 1.9 ? 4.2 : 5) / (p.mv || 5)); /* nhảy bằng đúng tốc độ đã thử lúc dò đường, chạy nhanh quá là bay lố bậc */ return [dx * s, dz * s, (l < Math.max(1.1, q.l + 0.35) && !(Math.abs(q.y - p.y) < 0.3 && l < q.l * 0.6)) || (B.stuck > 0.5 && B.stuck < 0.6)];
  },
  zGo(p, g) { const B = p.B; if (p.air && B.way.length && B.way[0].hop) return; if (this.goT !== this.t) { this.goT = this.t; this.goN = 0; } if (this.goN++ >= 2) return; /* mỗi nhịp chỉ tìm đường cho hai bot, bot khác đợi nhịp sau: khỏi dồn cục làm khựng máy chủ phòng */ const L = path(p.x, p.air ? floorAt(p.x, p.z, p.y, 0.02) : p.y, p.z, g[0], g[1], g[2]); B.way = L[1]?.hop || B.back ? L : L.slice(1); B.back = 0; B.near = 1e9; B.stuck = 0; }, // đang bay giữa hai bậc thì giữ đường cũ; bước kế là cú nhảy thì về đúng ô lấy đà trước
  /** Bot người ở trên bến cáp treo: có biến, hoặc đứng lâu, thì bước lên cabin đang đậu; tới bến sau yên thì xuống. Trả về hướng đi, hoặc null nếu không dính tới cabin */
  hRide(p) {
    const B = p.B, i = tren(p), zom = (f) => this.men.some((o) => o.zom && !o.dead && f(o)); if (this.Z.ph !== 'play') return null;
    if (i < 0) {
      if (B.rd?.in) { B.rd = null; B.hold = null; B.rdT = this.t + 9; } if (!B.rd) {
        if (p.air || this.t < (B.rdT || 0)) return null; B.rdT = this.t + 0.3; const near = B.near2 ?? 99; for (let k = 0; k < MOV.length && !B.rd; k++) { const q = dock(MOV[k]), P = q && q[1] > 1.4 && ben(k, q[0]); if (P && Math.abs(p.y - P[1]) < 0.5 && hyp(p.x - P[0], p.z - P[2]) < 3.6 && (near < 15 || this.rnd() < 0.12) && !zom((o) => tren(o) === k) && this.men.filter((o) => !o.dead && !o.zom && (tren(o) === k || o.B?.rd?.i === k)).length < 4) B.rd = { i: k, at: q[0], n: 0 }; } if (!B.rd) return null;
      } const q = dock(MOV[B.rd.i]); if (!q || q[0] !== B.rd.at || q[1] < 0.2) { B.rd = null; return null; } return sang(p, MOV[B.rd.i], ben(B.rd.i, q[0]), 1);
    }
    const m = MOV[i], q = dock(m), rd = B.rd?.i === i ? B.rd : (B.rd = { i, at: -1, n: 0 }); rd.in = 1;
    if (q && q[0] !== rd.at) { rd.at = q[0]; rd.n++; const P = ben(i, q[0]); rd.off = (rd.n > (p.ix % 2) || zom((o) => tren(o) === i)) && !zom((o) => Math.abs(o.y - P[1]) < 1.6 && hyp(o.x - P[0], o.z - P[2]) < 5); } else if (!q) rd.off = 0;
    if (q && rd.off) return sang(p, m, ben(i, q[0]), -1); const gx = m.c[0] + (p.ix & 1 ? 0.75 : -0.75), gz = m.c[2] + (p.ix & 2 ? 0.45 : -0.45), l = hyp(gx - p.x, gz - p.z); return l > 0.3 ? [(gx - p.x) / l * 0.5, (gz - p.z) / l * 0.5] : [0, 0];
  },
  zBrain(p) {
    const B = p.B, G = GUNS[p.kit[4]], R = this.rnd; B.think -= DT; if (this.Z.ph !== 'play') return;
    if (B.think <= 0) { B.think = 0.35 + R() * 0.15; let b = 1e9, t = null; for (const o of this.men) if (!o.zom) { const l = (hyp(o.x - p.x, o.z - p.z) + Math.abs(o.y - p.y) * 2 + (o.vip ? 4 : 0) + 5 * Math.min(3, this.men.reduce((a, q) => a + (q !== p && q.zom && !q.dead && q.B?.tgt === o ? 1 : 0), 0)) + (B.skip === o && this.t < B.skipT ? 25 : 0)) * (o === B.tgt ? 0.75 : 1); if (l < b) { b = l; t = o; } } if (t !== B.tgt) { B.tgt = t; B.way = []; B.tgtT = this.t; } else if (t && this.t - B.tgtT > 9) { B.skip = t; B.skipT = this.t + 8; B.tgtT = this.t; } if (t) { B.eye = p.blind <= 0 && this.clear(p.x, p.y + 1.4, p.z, t.x, t.y + 1.1, t.z); if (B.eye || !B.seenAt) B.seenAt = [t.x, t.y, t.z]; else if (!this.smokes.length || !sees(p.x, p.y + 1.4, p.z, t.x, t.y + 1.1, t.z)) B.seenAt = [t.x, t.y, t.z]; } }
    const t = B.tgt; let wx = 0, wz = 0, jump = false, cab = null; if (t && MOV.length) { const i = tren(t); if (i >= 0 && tren(p) !== i) { const m = MOV[i], P = ben(i, nextStop(m)), q = dock(m); B.seenAt = P; if (Math.abs(p.y - P[1]) < 0.5 && hyp(p.x - P[0], p.z - P[2]) < 3.4) cab = q ? sang(p, m, P, 1) : [0, 0]; else B.eye = false; } } /* mồi đi cáp treo thì chạy tới bến kế đợi, cabin vào bến là nhảy lên */
    if (t && B.seenAt && !(p.blind > 0)) {
      const dx = t.x - p.x, dz = t.z - p.z, l = hyp(dx, dz) || 1, dy = t.y - p.y; B.re = (B.re || 0) - DT;
      if (B.eye && l < 7 && Math.abs(dy) < 0.6 && !(B.block > 0)) { wx = dx / l; wz = dz / l; B.way = []; if (hyp(p.vx, p.vz) < 1 && l > 1.3) { if ((B.jam = (B.jam || 0) + DT) > 0.3) { B.block = 1.5; B.jam = 0; } } else B.jam = 0; } else { B.block = (B.block || 0) - DT; if (!B.way.length || B.re <= 0) { B.re = 1 + R() * 0.5; this.zGo(p, B.seenAt); if (!B.way.length) { wx = dx / l; wz = dz / l; } } if (B.way.length) [wx, wz, jump] = this.zFollow(p); }
      if (cab) { [wx, wz] = cab; B.way = []; jump = false; } const face = l < 6 && B.eye ? Math.atan2(dz, dx) : Math.atan2(wz, wx); if (wx || wz) p.yaw += clamp(turn(p.yaw, face), -9 * DT, 9 * DT); p.pit = clamp(Math.atan2(dy, l), -0.8, 0.8);
      if (B.eye && l > 3.2 && l < 8 && Math.abs(dy) < 1.2 && p.cd <= 0 && R() < 0.012 * (1 + this.lv) && Math.abs(turn(p.yaw, face)) < 0.3) this.skill(p);
      if (!jump && !p.air && l < G.reach + 0.2 && dy >= CLAWY && dy < 3.2) jump = true; // cao quá tầm tay thì nhảy lên cào
      if (!(p.wake > 0) && l < G.reach * 0.95 && B.eye !== false && claws(p.y, t.y) && this.t - p.fireT > G.gap * ZT.bot[this.lv][1]) { p.fireT = this.t; this.stab(p, R() < ZT.bot[this.lv][0] ? t.ix : -1, 0); }
    }
    this.stride(p, wx, wz, this.pace(p, p.kit[4]) * ZT.bot[this.lv][2], jump, false); p.yaw = turn(0, p.yaw);
  },
  /** Bot cũng có đạn dự trữ như người: hết băng thì lấy từ túi, hết túi thì đổi súng lục, cạn cả hai thì phải ra hộp tiếp tế */
  zMag(p) {
    const B = p.B, G = GUNS[B.w], r = (B.res ||= {}), left = r[B.w] ?? Math.round(G.spare * p.ar.spare * AMMO), n = Math.min(G.mag, left + Math.max(0, B.mag)); r[B.w] = left + Math.max(0, B.mag) - n; B.mag = n;
    if (n > 0) return; B.need = 1; const o = p.kit[1]; if (o && B.w !== o && r[o] !== 0) { B.w = o; p.w = WKEYS.indexOf(o); B.mag = GUNS[o].mag; B.load = GUNS[o].draw * p.ar.draw; B.swap = 1; }
  },
  hBrain(p) {
    const B = p.B, R = this.rnd, w = B.w, G = GUNS[w], lv = this.lv, S = [{ r: 0.6, e: 0.075, n: 0.6 }, { r: 0.4, e: 0.048, n: 0.4 }, { r: 0.22, e: 0.028, n: 0.22 }][lv]; B.think -= DT; if (B.load > 0) { B.load -= DT; if (B.load <= 0) { if (B.swap) B.swap = 0; else this.zMag(p); } }
    if (B.think <= 0) { // nhìn quanh tìm zombie, tính chỗ thủ
      B.think = 0.12; let b = 1e9, t = null, near = 1e9, up = 1e9; for (const o of this.men) if (o.zom && !o.dead && this.zSee(p, o)) { const l = hyp(o.x - p.x, o.z - p.z) + Math.abs(o.y - p.y); near = Math.min(near, l); up = Math.min(up, o.y > p.y - 0.5 ? l : 1e9); if (p.blind <= 0 && l < 48 && l < b * (o === B.tgt ? 1.4 : 1) && (this.clear(p.x, eye(p), p.z, o.x, o.y + 1.3, o.z) || this.clear(p.x, eye(p), p.z, o.x, o.y + 0.6, o.z))) { b = l; t = o; } } if (t !== B.tgt) { B.seen = B.tgt && t ? Math.min(B.seen, S.r - 0.12) : 0; B.tgt = t; } B.d = b; B.near2 = near;
      const deep = B.hold?.length > 3, perch = cao(B.hold) && Math.abs(B.hold[1] - p.y) < 0.4 && hyp(B.hold[0] - p.x, B.hold[2] - p.z) < 2.6, flee = (perch ? up < 2.6 : near < (B.out ? 10 : 6)) && this.t > (B.fleeT || 0) && (!deep || hyp(B.hold[0] - p.x, B.hold[2] - p.z) > 3 || (B.mag <= 0 && B.need) || perch || (B.hold[5] && near < 3.2)); // đã vào chỗ kín lưng thì đứng lại bắn
      if (B.need && near > 6 && !B.sup) { let d0 = 30; DROPS.forEach((q, i) => { const d = hyp(q[0] - p.x, q[2] - p.z) + Math.abs(q[1] - p.y) * 3; if (this.Z.drops[i] <= 0 && d < d0) { d0 = d; B.sup = q; } }); if (B.sup) { B.hold = B.sup; B.supT = this.t + 9; this.zGo(p, B.sup); } } else if (B.sup && (!B.need || this.t > B.supT)) { B.sup = null; B.hold = null; }
      const play = this.Z.ph === 'play'; if (play && !B.sup && !B.hunt && B.hold && near > 10) { B.stayT += 0.12; if (B.stayT > 14 + p.ix * 1.7 && this.men.reduce((q, o) => q + (o.zom ? 1 : -2), 0) < 0) { B.left = B.hold[4]; B.hold = null; B.stayT = 0; B.hunt = R() < 0.5; } } // yên quá lâu thì rời chỗ thủ đi tìm zombie
      const many = this.men.reduce((q, o) => q + (o.zom ? 1 : -2), 0) >= 0, out = play && B.hunt && !many && !B.sup && !flee && this.t > (B.fleeT || 0) && (!B.hold || near > (cao(B.hold) ? 14 : 10)); if (out) { let z = null, m = 1e9; for (const o of this.men) if (o.zom && !o.dead && this.zSee(p, o)) { const d = hyp(o.x - p.x, o.z - p.z) + Math.abs(o.y - p.y) * 2 + 6 * this.men.filter((q) => q !== p && !q.zom && q.B?.prey === o).length; if (d < m) { m = d; z = o; } } B.prey = z; B.hold = null; B.side = this.t % 5 < 2.5 ? 1 : -1; if (z && (!B.tgt || B.d > 15)) { if (!B.way.length || this.t > (B.goT || 0)) { B.goT = this.t + 1.5; this.zGo(p, [z.x, z.y, z.z]); } } else if (z) B.way = []; else if (!B.way.length) this.zGo(p, DROPS[Math.floor(R() * DROPS.length)]); } B.out = out; // đang săn: tới gần thì giữ khoảng cách mà bắn
      if (!B.sup && !out && (!B.hold || flee)) { let m = -1e9, g = null; for (const q of HOLDS) { const d = hyp(q[0] - p.x, q[2] - p.z) + Math.abs(q[1] - p.y) * 2, zs = this.men.reduce((a, o) => (o.zom && !o.dead ? Math.min(a, hyp(o.x - q[0], o.z - q[2])) : a), 22), mates = this.men.filter((o) => o !== p && !o.zom && o.B?.hold === q).length; const v = (cao(q) && !B.climb ? -30 : 0) + (flee ? (cao(q) && !perch && d < zs + 1.5 ? 34 - d * 1.6 : zs * 1.6 - d * 0.5 - (d < 5) * 12) : -d * 0.25) + (q.length > 3 ? [6, -7, -16][Math.min(2, mates)] + [0, 1, -9, -16][Math.min(3, this.men.filter((o) => o !== p && !o.zom && o.B?.hold?.[4] === q[4]).length)] - (q[4] === B.left ? 14 : 0) + (cao(q) ? 6 : 0) : [2, 3, -4, -9, -14][Math.min(4, mates)]) + R() * 9; if (v > m) { m = v; g = q; } } B.hold = g; B.fleeT = this.t + 2.6; const j = g.length > 3 ? 0 : 1.2; this.zGo(p, [g[0] + (R() - 0.5) * j, g[1], g[2] + (R() - 0.5) * j]); }
    }
    let wx = 0, wz = 0, jump = false; const g = B.hold; if (B.way.length) [wx, wz, jump] = this.zFollow(p); else if (g && !B.rd && (hyp(g[0] - p.x, g[2] - p.z) > 2 || Math.abs(g[1] - p.y) > 1.2)) this.zGo(p, g);
    const ride = MOV.length ? this.hRide(p) : null; if (ride) { B.way = []; [wx, wz] = ride; jump = false; }
    const t = B.tgt; if (t && B.out && !ride && !B.way.length) { const l = hyp(t.x - p.x, t.z - p.z) || 1, ux = (t.x - p.x) / l, uz = (t.z - p.z) / l, f = l > 12 ? 0.7 : l < 9 ? -0.8 : 0; wx = ux * f - uz * B.side * 0.6; wz = uz * f + ux * B.side * 0.6; }
    if (t) {
      const dx = t.x - p.x, dz = t.z - p.z, l = hyp(dx, dz) || 1, ey = eye(p); B.seen += DT; B.errT -= DT; if (B.errT <= 0) { B.errT = 0.25 + R() * 0.3; const k = S.e * (0.55 + 4 / (l + 3)) * (hyp(t.vx, t.vz) > 3 ? 1.3 : 1); B.err = [(R() * 2 - 1) * k, (R() * 2 - 1) * k * 0.8]; }
      const ty = Math.atan2(dz, dx) + B.err[0], mx = [4, 6, 9][lv] * DT; p.yaw += clamp(turn(p.yaw, ty), -mx, mx); p.pit += clamp(Math.atan2(t.y + 0.75 - ey, l) + B.err[1] - p.pit, -mx, mx) * 0.6;
      if ((B.load > 0 || B.mag <= 0) && l < KICK.r * 0.95 && R() < 0.12 * (1 + this.lv)) this.kick(p);
      B.rest -= DT; if (B.mag > 0 && B.seen > S.r + (G.wind || 0) && B.load <= 0 && B.rest <= 0 && !(t.safe > 0) && l < (G.fall ? G.fall[1] : 45) && Math.abs(turn(p.yaw, ty)) < 0.06 + 0.5 / (l + 2) && this.t - p.fireT >= G.gap * (G.auto ? 1 : 1.25)) { if (!(B.shots > 0)) B.shots = G.auto ? (5 + Math.floor(R() * 7) + lv * 3) * (MGS.includes(w) ? 2 : 1) : 2; this.gun(p); B.mag--; if (!--B.shots) B.rest = S.n * (0.6 + R() * 0.8) * (G.auto ? 1 : 0.5); if (B.mag <= 0) { B.load = G.load * p.ar.load; this.emit('load', { by: p.ix }); } }
      if (p.bag && l > 6 && l < 18 && R() < 0.004 * (1 + lv)) { const L = NADES.filter((q, i) => p.bag & (1 << i) && q !== 'sk'); if (L.length) this.toss(p, p.x, ey, p.z, dir(p.yaw, 0.25), clamp(l / 18, 0.4, 1), L[Math.floor(R() * L.length)]); }
    } else { if (wx || wz) p.yaw += clamp(turn(p.yaw, Math.atan2(wz, wx)), -5 * DT, 5 * DT); else p.yaw += g?.length > 3 ? clamp(turn(p.yaw, g[3] + Math.sin(this.t * 0.7 + p.ix) * 0.3), -5 * DT, 5 * DT) : Math.sin(this.t * 0.7 + p.ix) * 0.02; p.pit *= 0.92; if (B.mag < G.mag * 0.5 && B.load <= 0 && (B.res?.[w] ?? 1) > 0) { B.load = G.load * p.ar.load; this.emit('load', { by: p.ix }); } }
    const lui = wx * Math.cos(p.yaw) + wz * Math.sin(p.yaw) < -0.3 ? ZT.lui : 0.95; /* chạy lùi mà bắn thì chậm lại, như người thật */ this.stride(p, wx, wz, this.pace(p, w) * lui, jump, false); p.yaw = turn(0, p.yaw);
  },
};
