// ⚔️ ĐẤU TRƯỜNG PUM (thử nghiệm 1 đấu 1) — MOBA mini một đường.
// - Toàn bộ trận đấu tính ở máy chủ phòng, 30 nhịp mỗi giây. Máy kia gửi "đang bấm gì", nhận lại hình trận.
// - Toạ độ: x từ -38 (căn cứ đội 0) tới 38 (căn cứ đội 1), z từ -6.2 (trên) tới 6.2 (dưới).
import { BaseRoom } from './base.js';
import { ITEMS, GOLD0, sumItems, lvOf, whyNoBuy, sellOf, suggest } from './moba-items.js';

export const DT = 1 / 30;
export const XM = 37, ZM = 6.2;
export const PICK_S = 25;
export const MAXLV = 10;
export const HEROES = {
  heo: {
    name: 'Heo Pum', role: 'Đỡ đòn, áp sát', hp: 760, hpL: 98, atk: 58, atkL: 5, as: 0.85, range: 1.9, speed: 5.1, armor: 32, armorL: 4.5, r: 0.75,
    sk: [
      { name: 'Húc', icon: 'heo1', cd: 8, range: 5.5, kind: 'dir', w: 1.1, tip: 'Lao thẳng tới, trúng tướng thì hất văng và làm choáng' },
      { name: 'Khiên bùn', icon: 'heo2', cd: 11, range: 0, kind: 'self', w: 2.9, tip: 'Có lá chắn, quẫy bùn gây sát thương và làm chậm quanh mình' },
      { name: 'Heo rơi', icon: 'heo3', cd: 48, range: 7, kind: 'spot', w: 2.8, tip: 'Nhảy lên rồi ụp xuống chỗ đã chọn, ai trúng thì choáng' },
    ],
  },
  meo: {
    name: 'Mèo Mun', role: 'Bắn xa, lướt nhanh', hp: 600, hpL: 78, atk: 55, atkL: 5.5, as: 1, range: 5.6, speed: 5.3, armor: 18, armorL: 3, r: 0.65,
    sk: [
      { name: 'Phóng cá', icon: 'meo1', cd: 6, range: 9, kind: 'dir', w: 0.6, tip: 'Phóng cá bay thẳng, trúng mục tiêu đầu tiên và làm chậm' },
      { name: 'Lướt', icon: 'meo2', cd: 9, range: 3.8, kind: 'dir', w: 0.7, tip: 'Lướt một đoạn, đòn đánh kế tiếp mạnh hơn' },
      { name: 'Mưa cá', icon: 'meo3', cd: 45, range: 8, kind: 'spot', w: 2.6, tip: 'Cá rơi liên tục xuống một vùng, kèm làm chậm' },
    ],
  },
};
/** Mỗi cấp được 1 điểm chiêu, người chơi tự chọn nâng. Chiêu 1, 2 tối đa bậc 4; chiêu cuối bậc 2 (cấp 4 và cấp 8) */
export const SKMAX = [4, 4, 2];
export const needLv = (i, rank) => (i === 2 ? rank * 4 : rank * 2 - 1);
/** Vì sao chưa nâng được chiêu (null = nâng được) */
export function whyNoUp(rk, pts, lv, i) {
  if (!(i in SKMAX)) return 'x'; if (rk[i] >= SKMAX[i]) return 'Chiêu này lên bậc cao nhất rồi';
  if (lv < needLv(i, rk[i] + 1)) return `Cấp ${needLv(i, rk[i] + 1)} mới nâng được chiêu này`;
  return pts > 0 ? null : 'Hết điểm rồi, lên cấp mới có thêm điểm nâng chiêu';
}
export const cdOf = (hero, i, rk, cdr = 0) => HEROES[hero].sk[i].cd * (1 - 0.07 * (Math.max(1, rk) - 1)) * (1 - cdr);
/** Sát thương gốc của chiêu theo bậc (chưa tính công và trang bị) */
export const skDmg = (hero, i, rk) => (hero === 'heo' ? [70 + 46 * rk, 45 + 35 * rk, 150 + 130 * rk] : [65 + 46 * rk, 25 + 27 * rk, 42 + 36 * rk])[i];
const GOLD = { mel: 34, ran: 28, kill: 260, tower: 180, tick: 1.6 };
export const needXp = (lv) => 70 + 62 * lv;
export const TOWERS = [10, 21];
const NEXUS = 30.5, FOUNT = 36.2;
const TW = { hp: 1200, r: 1.25, range: 6.4, atk: 125, cd: 1.15 };
const NX = { hp: 1500, r: 1.9 };
const MIN = { mel: { hp: 250, atk: 13, range: 1.3, speed: 3.5, r: 0.45, xp: 26 }, ran: { hp: 160, atk: 21, range: 4.6, speed: 3.5, r: 0.4, xp: 20 } };
const WAVE_S = 21;
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Đi 1 bước, chặn ở mép sân và công trình. Máy khách dùng chung hàm này để đoán trước chuyển động của mình */
export function stepMove(p, mx, mz, speed, dt, solids) {
  const l = hyp(mx, mz);
  if (l > 0.12) { const k = (speed * dt * Math.min(1, l * 1.15)) / l; p.x += mx * k; p.z += mz * k; }
  p.x = clamp(p.x, -XM, XM); p.z = clamp(p.z, -ZM, ZM);
  for (const s of solids) { const dx = p.x - s.x, dz = p.z - s.z, d = hyp(dx, dz), m = s.r + 0.5; if (d < m) { const q = d > 0.001 ? 1 / d : 0; p.x = s.x + (q ? dx * q : 0) * m; p.z = s.z + (q ? dz * q : 1) * m; } }
  return p;
}

/** Đánh thường: chọn mục tiêu nào trước (tướng → lính sắp chết → lính gần → trụ). d: khoảng cách tới mép mục tiêu. Máy khách dùng chung để đoán trước */
export const CHASE = 4.5; // đứng yên giữ nút đánh thì tự chạy tới mục tiêu trong khoảng này
export const aimScore = (o, R, atk, last) => o.d + (o.hero ? -3 : o.b ? 2 : 0) + (o.id === last ? -1.2 : 0) + (!o.hero && !o.b && o.hp < atk * 0.9 ? -1.5 : 0) + (o.d > R ? 4 : 0);
export const atkGap = (D, lv, as = 0) => 1 / (D.as * (1 + 0.03 * (lv - 1) + as));

/** Trận đấu thuần tính toán (không đụng tới mạng, màn hình) nên kiểm thử được */
export class Match {
  constructor(picks, bots = [false, false], rnd = Math.random) {
    this.rnd = rnd; this.t = 0; this.n = 1; this.fx = []; this.fxId = 1; this.over = -1; this.waveAt = 6; this.kills = [0, 0];
    this.heroes = picks.map((k, team) => this.mkHero(k, team, bots[team]));
    this.minions = []; this.shots = []; this.zones = []; this.fruit = [{ x: 0.3, z: -4.9, at: 20 }, { x: -0.3, z: 4.9, at: 20 }];
    this.builds = [0, 1].flatMap((team) => { const s = team ? 1 : -1; return [
      ...TOWERS.map((x, i) => ({ id: this.n++, b: 1, tower: i, team, x: s * x, z: 0, r: TW.r, hp: TW.hp, max: TW.hp, armor: 40, cd: 0, tgt: 0, heat: 0 })),
      { id: this.n++, b: 1, tower: -1, team, x: s * NEXUS, z: 0, r: NX.r, hp: NX.hp, max: NX.hp, armor: 40, cd: 0 }]; });
  }
  mkHero(k, team, bot) {
    const D = HEROES[k];
    return { id: this.n++, hero: k, team, bot, D, r: D.r, x: (team ? 1 : -1) * FOUNT, z: 0, a: team ? Math.PI : 0, lv: 1, xp: 0, pts: 1, rk: [0, 0, 0], gold: GOLD0, items: [], I: sumItems([]), hits: 0, shell: 0, hp: D.hp, max: D.hp, sh: 0, shT: 0, stun: 0, slow: 0, slowK: 0, cd: [0, 0, 0], acd: 0, wind: null, dash: null, buff: 0, dead: 0, recall: 0, k: 0, d: 0, cs: 0, hitT: 9, inp: { mx: 0, mz: 0, atk: 0 }, castN: 0, brain: { t: 0 }, dmgBy: 0, swing: 0 };
  }
  // ---------- Chỉ số ----------
  atkOf(h) { return h.D.atk + h.D.atkL * (h.lv - 1) + h.I.atk; }
  armorOf(u) { return u.D ? u.D.armor + u.D.armorL * (u.lv - 1) + u.I.ar : u.armor || 0; }
  speedOf(h) { return h.D.speed * (1 + h.I.sp) * (h.slow > 0 ? 1 - h.slowK : 1) * (h.x * (h.team ? 1 : -1) > 32 ? 1.3 : 1); }
  emit(k, o = {}) { this.fx.push({ id: this.fxId++, at: this.t, k, ...o }); }
  solids() { return this.builds.filter((b) => b.hp > 0); }
  vulnerable(b) { // phải phá lần lượt: trụ ngoài → trụ trong → nhà chính
    const own = this.builds.filter((q) => q.team === b.team && q.tower >= 0 && q.hp > 0);
    return b.tower === 0 ? true : b.tower === 1 ? !own.some((q) => q.tower === 0) : !own.length;
  }
  foes(team) { return [...this.heroes.filter((h) => !h.dead && !h.air), ...this.minions, ...this.builds.filter((b) => b.hp > 0 && this.vulnerable(b))].filter((u) => u.team !== team); }
  byId(id) { return this.heroes.find((h) => h.id === id && !h.dead) || this.minions.find((m) => m.id === id) || this.builds.find((b) => b.id === id && b.hp > 0); }

  // ---------- Sát thương ----------
  hurt(u, dmg, src, kind = 'a') {
    if (!u || u.hp <= 0 || u.dead || u.air) return 0;
    if (u.b && !this.vulnerable(u)) return 0;
    const I = src && src.D ? src.I : null; if (I) { if (kind === 's') dmg *= 1 + I.sk; if (u.b && I.p.siege) dmg *= 1.25; }
    const ar = 100 / (100 + this.armorOf(u) * (I && kind === 'a' ? 1 - I.pen : 1)); let d = dmg * ar;
    if (u.b && src && src.D) { // đánh trụ khi không có lính đi cùng thì rất yếu
      if (!this.minions.some((m) => m.team === src.team && hyp(m.x - u.x, m.z - u.z) < TW.range)) d *= 0.2;
      if (kind === 's') d *= 0.35;
    }
    if (u.sh > 0) { const q = Math.min(u.sh, d); u.sh -= q; d -= q; }
    u.hp -= d;
    if (I && !src.dead) { // công dụng trang bị của người đánh
      if (kind === 'a' && I.ls) src.hp = Math.min(src.max, src.hp + d * I.ls * (I.p.thirst && src.hp < src.max * 0.35 ? 2 : 1));
      if (kind === 's' && u.D && I.p.drain) src.hp = Math.min(src.max, src.hp + src.max * 0.04);
      if (kind === 'a' && !u.b && I.p.chill && u.hp > 0) this.slow(u, 0.2, 1);
      if (kind === 'a' && u.D && u.I.p.thorn) { src.dmgBy = u.id; src.dmgT = 0; this.hurt(src, d * 0.15, null); }
    }
    if (u.D && u.hp > 0 && u.I.p.shell && !(u.shell > 0) && u.hp < u.max * 0.3) { u.shell = 45; u.sh = Math.max(u.sh, u.max * 0.22); u.shT = 3.5; this.emit('shell', { h: u.team }); }
    if (u.D) { u.hitT = 0; u.recall = 0; if (src && src.D) { u.dmgBy = src.id; u.dmgT = 0; src.hitHero = 1.6; } }
    if (src && src.D) this.emit('n', { u: u.id, x: u.x, z: u.z, v: Math.round(dmg * ar), by: src.team, s: kind === 's' ? 1 : 0 });
    else if (u.D) this.emit('n', { u: u.id, x: u.x, z: u.z, v: Math.round(d), by: 1 - u.team, s: 0 });
    if (u.hp <= 0) this.die(u, src);
    return d;
  }
  die(u, src) {
    u.hp = 0;
    if (u.D) {
      u.dead = 4 + u.lv * 1.6; u.d++; u.dash = null; u.wind = null; u.stun = 0; u.slow = 0; u.sh = 0; u.recall = 0; u.buff = 0;
      const foe = this.heroes[1 - u.team];
      const credit = (src && src.D) || (u.dmgBy === foe.id && u.dmgT < 8);
      if (credit) { foe.k++; this.kills[foe.team]++; this.addXp(foe, 90 + 32 * u.lv); this.pay(foe, GOLD.kill, u); if (foe.I.p.again) foe.cd = [0, 0, 0]; }
      this.emit('kill', { team: u.team, x: u.x, z: u.z, solo: credit ? 1 : 0 });
    } else if (u.b) {
      this.emit('tower', { team: u.team, x: u.x, i: u.tower });
      if (u.tower >= 0) { this.addXp(this.heroes[1 - u.team], 110); this.pay(this.heroes[1 - u.team], GOLD.tower, u); }
      else if (this.over < 0) { this.over = 1 - u.team; }
    } else {
      const foe = this.heroes[1 - u.team];
      if (!foe.dead && hyp(foe.x - u.x, foe.z - u.z) < 10) { const last = src === foe; if (last) foe.cs++; this.pay(foe, Math.round(GOLD[u.kind] * (last ? 1 : 0.4)), u); /* tự tay hạ: đủ vàng; đứng gần: được một phần */ this.addXp(foe, MIN[u.kind].xp * (last ? 1.4 : 1)); }
    }
  }
  pay(h, v, u) { h.gold += v; this.emit('gold', { h: h.team, v, x: u.x, z: u.z }); }
  /** Nâng chiêu, mua / nâng, bán trang bị. Trả về lý do nếu không được */
  upSkill(h, i) { const e = whyNoUp(h.rk, h.pts, h.lv, i); if (e) return e; h.pts--; h.rk[i]++; return null; }
  gear(h, items) { const o = h.I; h.items = items; h.I = sumItems(items); const dh = h.I.hp - o.hp; h.max += dh; if (!h.dead) h.hp = Math.max(1, Math.min(h.max, h.hp + Math.max(0, dh))); }
  buy(h, i) { if (!ITEMS[i]) return 'x'; const e = whyNoBuy(h.items, i, h.gold); if (e) return e; const lv = lvOf(h.items, i); h.gold -= ITEMS[i].cost[lv]; this.gear(h, lv ? h.items.map((x) => (x[0] === i ? [i, lv + 1] : x)) : [...h.items, [i, 1]]); return null; }
  sell(h, i) { if (!ITEMS[i] || !lvOf(h.items, i)) return 'x'; h.gold += sellOf(h.items, i); this.gear(h, h.items.filter((x) => x[0] !== i)); return null; }
  /** Bot tự tiêu điểm và vàng */
  spend(h) { while (h.pts > 0) { const i = [2, 0, 1].filter((q) => !whyNoUp(h.rk, h.pts, h.lv, q)).sort((a, b) => (b === 2) - (a === 2) || h.rk[a] - h.rk[b])[0]; if (i == null) break; this.upSkill(h, i); } const i = suggest(h.hero, h.items); if (i >= 0 && h.gold >= ITEMS[i].cost[lvOf(h.items, i)]) this.buy(h, i); }
  addXp(h, n) {
    h.xp += n;
    while (h.lv < MAXLV && h.xp >= needXp(h.lv)) { h.xp -= needXp(h.lv); h.lv++; h.pts++; h.max += h.D.hpL; h.hp += h.dead ? 0 : h.D.hpL + (h.max - h.hp) * 0.15; h.hp = Math.min(h.hp, h.max); this.emit('lv', { h: h.team }); }
    if (h.lv >= MAXLV) h.xp = 0;
  }
  slow(u, k, t) { if (u.b) return; if (u.D && u.I.p.hop) k *= 0.5; u.slowK = u.slow > 0 ? Math.max(k, u.slowK) : k; u.slow = Math.max(u.slow || 0, t); }
  stun(u, t) { if (u.b) return; u.stun = Math.max(u.stun || 0, t); if (u.D) { u.wind = null; u.recall = 0; } }

  // ---------- Ra chiêu ----------
  /** aim: {x,z} hướng hoặc độ lệch so với tướng (đơn vị sân). Trả về lý do nếu chưa dùng được */
  cast(h, i, aim) {
    const S = h.D.sk[i]; if (!S) return 'x';
    const rk = h.rk[i], dm = skDmg(h.hero, i, rk);
    if (h.dead || h.stun > 0 || h.dash || h.air) return 'busy';
    if (!rk) return 'lock';
    if (h.cd[i] > 0) return 'cd';
    let ax = Number(aim && aim.x) || 0, az = Number(aim && aim.z) || 0; const l = hyp(ax, az);
    if (S.kind === 'dir') { if (l < 0.05) { ax = Math.cos(h.a); az = Math.sin(h.a); } else { ax /= l; az /= l; } h.a = Math.atan2(az, ax); }
    if (S.kind === 'spot') { if (l > S.range) { ax *= S.range / l; az *= S.range / l; } if (l > 0.1) h.a = Math.atan2(az, ax); }
    h.cd[i] = cdOf(h.hero, i, rk, h.I.cdr); h.recall = 0; h.wind = null;
    this.emit('cast', { h: h.team, i, x: h.x, z: h.z, ax, az });
    const A = this.atkOf(h);
    if (h.hero === 'heo') {
      if (i === 0) h.dash = { vx: ax * 17, vz: az * 17, t: S.range / 17, hit: new Set(), dmg: dm + A * 0.3, ram: true };
      if (i === 1) {
        h.sh = 90 + 68 * rk + h.max * 0.05; h.shT = 3.5;
        this.foes(h.team).forEach((u) => { if (hyp(u.x - h.x, u.z - h.z) < S.w + u.r) { this.hurt(u, dm + A * 0.2, h, 's'); this.slow(u, 0.35, 1.6); } });
      }
      if (i === 2) { const p = { x: clamp(h.x + ax, -XM, XM), z: clamp(h.z + az, -ZM, ZM) }; h.air = 0.75; h.airFrom = { x: h.x, z: h.z }; h.airTo = p; this.zones.push({ id: this.n++, k: 'slam', team: h.team, x: p.x, z: p.z, r: S.w, t: 0.75, h, dmg: dm + A * 0.5 }); }
    } else {
      if (i === 0) this.shots.push({ id: this.n++, k: 'fish', team: h.team, x: h.x + ax * 0.6, z: h.z + az * 0.6, vx: ax * 17, vz: az * 17, t: S.range / 17, w: S.w, src: h, dmg: dm + A * 0.45 });
      if (i === 1) { h.dash = { vx: ax * 16, vz: az * 16, t: S.range / 16 }; h.buff = dm; h.buffT = 4; h.acd = 0; }
      if (i === 2) this.zones.push({ id: this.n++, k: 'rain', team: h.team, x: clamp(h.x + ax, -XM, XM), z: clamp(h.z + az, -ZM, ZM), r: S.w, t: 3, next: 2.5, h, dmg: dm + A * 0.14 });
    }
    return null;
  }
  target(h) { // đánh thường: ưu tiên mục tiêu đang đánh, rồi tướng, lính sắp chết, lính gần, trụ
    const R = h.D.range, A = this.atkOf(h), L = this.foes(h.team).map((u) => ({ u, id: u.id, hero: !!u.D, b: u.b, hp: u.hp, d: hyp(u.x - h.x, u.z - h.z) - u.r })).filter((o) => o.d < R + CHASE);
    if (!L.length) return null; const score = (o) => aimScore(o, R, A, h.tgt);
    return L.sort((a, b) => score(a) - score(b))[0];
  }

  // ---------- Một nhịp ----------
  step() {
    if (this.over >= 0) return;
    const dt = DT; this.t += dt;
    if (this.t >= this.waveAt) { this.waveAt += WAVE_S; this.spawnWave(); }
    this.heroes.forEach((h) => this.stepHero(h, dt));
    this.stepMinions(dt); this.stepTowers(dt); this.stepShots(dt); this.stepZones(dt);
    this.fruit.forEach((f) => { if (this.t < f.at) return; const h = this.heroes.find((q) => !q.dead && !q.air && hyp(q.x - f.x, q.z - f.z) < 1.1); if (h) { f.at = this.t + 28; const v = 60 + h.max * 0.14; h.hp = Math.min(h.max, h.hp + v); this.emit('heal', { x: h.x, z: h.z, v: Math.round(v) }); } });
    this.minions = this.minions.filter((m) => m.hp > 0);
    while (this.fx.length && this.t - this.fx[0].at > 0.6) this.fx.shift();
  }
  spawnWave() {
    const g = 1 + Math.min(4, this.t / 170 + Math.max(0, this.t - 330) / 90);
    for (const team of [0, 1]) ['mel', 'mel', 'mel', 'ran', 'ran'].forEach((kind, i) => { const M = MIN[kind], s = team ? 1 : -1, hp = Math.round(M.hp * g); this.minions.push({ id: this.n++, kind, team, x: s * (28 + i * 0.85), z: [-0.9, 0.9, 0, -0.7, 0.7][i], lane: [-0.9, 0.9, 0, -0.7, 0.7][i], a: team ? Math.PI : 0, r: M.r, hp, max: hp, atk: M.atk * (1 + (g - 1) * 0.8), cd: 0, armor: 0, slow: 0, stun: 0, tgt: 0, look: 0 }); });
  }
  stepHero(h, dt) {
    const dec = (k) => { if (h[k] > 0) h[k] = Math.max(0, h[k] - dt); };
    h.cd = h.cd.map((c) => Math.max(0, c - dt)); h.hitT += dt; h.dmgT = (h.dmgT || 0) + dt; dec('hitHero'); dec('swing'); dec('shell'); if (this.t > 8) h.gold += GOLD.tick * dt; if (h.bot) this.spend(h);
    if (h.dead > 0) {
      h.dead -= dt;
      if (h.dead <= 0) { h.dead = 0; h.hp = h.max; h.x = (h.team ? 1 : -1) * FOUNT; h.z = 0; h.dmgBy = 0; h.air = 0; this.emit('spawn', { h: h.team }); }
      return;
    }
    if (h.sh > 0) { h.shT -= dt; if (h.shT <= 0) h.sh = 0; }
    if (h.buff > 0) { h.buffT -= dt; if (h.buffT <= 0) h.buff = 0; }
    dec('slow'); dec('stun'); dec('acd');
    h.hp = Math.min(h.max, h.hp + dt * (2 + h.lv * 0.5) * (h.hitT > 6 ? 2.5 : 1) + (h.I.p.regen && h.hitT > 4 ? h.max * 0.02 * dt : 0));
    if (hyp(h.x - (h.team ? 1 : -1) * FOUNT, h.z) < 3.4) h.hp = Math.min(h.max, h.hp + h.max * 0.16 * dt);
    if (hyp(h.x + (h.team ? 1 : -1) * FOUNT, h.z) < 4.2) this.hurt(h, 420 * dt, null);
    if (h.dead) return;
    const sol = this.solids();
    if (h.air > 0) { h.air -= dt; const k = clamp(1 - h.air / 0.75, 0, 1); h.x = h.airFrom.x + (h.airTo.x - h.airFrom.x) * k; h.z = h.airFrom.z + (h.airTo.z - h.airFrom.z) * k; if (h.air <= 0) { h.air = 0; stepMove(h, 0, 0, 0, dt, sol); } return; }
    if (h.push) { h.push.t -= dt; h.x += h.push.vx * dt; h.z += h.push.vz * dt; stepMove(h, 0, 0, 0, dt, sol); if (h.push.t <= 0) h.push = null; }
    if (h.dash) {
      const D = h.dash; D.t -= dt; h.x += D.vx * dt; h.z += D.vz * dt; stepMove(h, 0, 0, 0, dt, sol);
      if (D.ram) for (const u of this.foes(h.team)) {
        if (u.b || D.hit.has(u.id) || hyp(u.x - h.x, u.z - h.z) > u.r + 1) continue;
        D.hit.add(u.id); this.hurt(u, D.dmg, h, 's'); this.stun(u, u.D ? 0.75 : 0.5);
        if (u.D) { u.push = { vx: D.vx * 0.5, vz: D.vz * 0.5, t: 0.22 }; D.t = 0; this.emit('ram', { x: u.x, z: u.z, ax: D.vx / 17, az: D.vz / 17 }); }
      }
      if (D.t <= 0) h.dash = null;
      return;
    }
    if (h.stun > 0) return;
    if (h.bot) this.think(h, dt);
    if (h.dash || h.air || h.dead) return;
    const I = h.inp, moving = hyp(I.mx, I.mz) > 0.12;
    if (h.recall > 0) {
      if (moving || I.atk) h.recall = 0;
      else { h.recall -= dt; if (h.recall <= 0) { h.recall = 0; h.x = (h.team ? 1 : -1) * FOUNT; h.z = 0; this.emit('spawn', { h: h.team }); } return; }
    }
    if (h.wind) { h.wind.t -= dt; if (h.wind.t <= 0) { const u = this.byId(h.wind.id); h.wind = null; if (u) this.strike(h, u); } } // đã vung tay là ra đòn, không bị mất đòn
    let mx = I.mx, mz = I.mz;
    const auto = !h.bot && !I.atk && !moving; // đứng yên thì tự đánh mục tiêu trong tầm (không tự đánh công trình, không tự gây sự dưới trụ địch)
    if ((I.atk || auto) && !h.wind) {
      const T = this.target(h);
      if (T && !(auto && (T.d > h.D.range || T.u.b || (T.u.D && this.builds.some((b) => b.team !== h.team && b.hp > 0 && b.tower >= 0 && hyp(b.x - h.x, b.z - h.z) < TW.range + 1))))) {
        h.tgt = T.u.id;
        if (T.d <= h.D.range) { if (h.acd <= 0) { h.a = Math.atan2(T.u.z - h.z, T.u.x - h.x); h.acd = atkGap(h.D, h.lv, h.I.as); h.wind = { t: 0.16, id: T.u.id }; h.swing = 0.34; this.emit('atk', { h: h.team, to: T.u.id, x: T.u.x, z: T.u.z }); } }
        else if (!moving) { const l = hyp(T.u.x - h.x, T.u.z - h.z); mx = (T.u.x - h.x) / l; mz = (T.u.z - h.z) / l; }
      }
    }
    if (h.wind) { mx *= 0.35; mz *= 0.35; }
    if (hyp(mx, mz) > 0.12) { if (!h.wind) h.a = Math.atan2(mz, mx); stepMove(h, mx, mz, this.speedOf(h), dt, sol); }
  }
  strike(h, u) {
    h.hits = (h.hits + 1) % 4; const dmg = (this.atkOf(h) + h.buff) * (h.I.p.four && !h.hits ? 1.6 : 1); h.buff = 0;
    if (h.D.range < 3) { if (hyp(u.x - h.x, u.z - h.z) - u.r < h.D.range + 0.8) { this.hurt(u, dmg, h); this.emit('hit', { x: u.x, z: u.z, w: 1, fx: h.x, fz: h.z }); } } else this.shots.push({ id: this.n++, k: 'ball', team: h.team, x: h.x, z: h.z, to: u.id, sp: 15, src: h, dmg });
  }
  stepMinions(dt) {
    const L = this.minions;
    for (const m of L) {
      if (m.hp <= 0) continue;
      if (m.slow > 0) m.slow -= dt; m.cd -= dt;
      if (m.stun > 0) { m.stun -= dt; continue; }
      const M = MIN[m.kind]; m.look -= dt; let u = m.tgt ? this.byId(m.tgt) : null;
      if (u && u.air) u = null;
      if (!u || m.look <= 0) {
        m.look = 0.5;
        const foe = this.heroes[1 - m.team], mate = this.heroes[m.team];
        const help = !foe.dead && !foe.air && foe.hitHero > 0 && !mate.dead && hyp(mate.x - m.x, mate.z - m.z) < 7 && hyp(foe.x - m.x, foe.z - m.z) < 6;
        let best = null, bd = 6.2;
        if (help) best = foe; else for (const q of this.foes(m.team)) { const d = hyp(q.x - m.x, q.z - m.z) - q.r + (q.D ? 1.8 : 0); if (d < bd) { bd = d; best = q; } }
        u = best; m.tgt = u ? u.id : 0;
      }
      let gx = m.team ? -1 : 1, gz = clamp((m.lane - m.z) * 0.6, -0.6, 0.6);
      if (u) {
        const dx = u.x - m.x, dz = u.z - m.z, d = hyp(dx, dz) || 1; m.a = Math.atan2(dz, dx);
        if (d - u.r <= M.range) { gx = 0; gz = 0; if (m.cd <= 0) { m.cd = 1.25; m.hitAt = this.t; if (m.kind === 'mel') this.hurt(u, m.atk * (u.b ? 1.6 : 1), m); else this.shots.push({ id: this.n++, k: 'dot', team: m.team, x: m.x, z: m.z, to: u.id, sp: 11, src: m, dmg: m.atk * (u.b ? 1.6 : 1) }); } } else { gx = dx / d; gz = dz / d; }
      } else m.a = Math.atan2(gz, gx);
      for (const q of L) { if (q === m) continue; const dx = m.x - q.x, dz = m.z - q.z, d = hyp(dx, dz); if (d < 0.85) { const f = (0.85 - d) * 1.7; gx += d > 0.01 ? (dx / d) * f : 0.1; gz += d > 0.01 ? (dz / d) * f : (m.id % 2 ? f : -f); } }
      for (const b of this.builds) { if (b.hp <= 0 || (u && u.id === b.id)) continue; const dx = m.x - b.x, dz = m.z - b.z, d = hyp(dx, dz); if (d < b.r + 1.1) gz += (dz >= 0 ? 1 : -1) * 1.3; }
      const l = hyp(gx, gz); if (l > 0.05) stepMove(m, l > 1 ? gx / l : gx, l > 1 ? gz / l : gz, M.speed * (m.slow > 0 ? 1 - m.slowK : 1), dt, this.solids());
    }
  }
  stepTowers(dt) {
    for (const b of this.builds) {
      if (b.hp <= 0 || b.tower < 0) continue;
      b.cd -= dt;
      const foe = this.heroes[1 - b.team], inR = (u) => u && !u.air && hyp(u.x - b.x, u.z - b.z) - u.r < TW.range, mate = this.heroes[b.team];
      let u = b.tgt ? this.byId(b.tgt) : null; if (!inR(u)) u = null;
      if (!foe.dead && foe.hitHero > 0 && inR(foe) && !mate.dead && hyp(mate.x - b.x, mate.z - b.z) < TW.range + 3) u = foe; // đánh tướng dưới trụ là bị trụ bắn
      if (!u) { let bd = 99; for (const m of this.minions) if (m.team !== b.team && m.hp > 0 && inR(m)) { const d = hyp(m.x - b.x, m.z - b.z); if (d < bd) { bd = d; u = m; } } if (!u && !foe.dead && inR(foe)) u = foe; }
      if ((u ? u.id : 0) !== b.tgt) { b.tgt = u ? u.id : 0; b.heat = 0; }
      if (u && b.cd <= 0) { b.cd = TW.cd; const dmg = u.D ? TW.atk * (1 + 0.3 * b.heat) : TW.atk * 1.1; if (u.D) b.heat = Math.min(4, b.heat + 1); this.shots.push({ id: this.n++, k: 'orb', team: b.team, x: b.x, z: b.z, to: u.id, sp: 13, src: b, dmg }); }
    }
  }
  stepShots(dt) {
    this.shots = this.shots.filter((s) => {
      if (s.to) {
        const u = this.byId(s.to); if (!u) return false;
        const dx = u.x - s.x, dz = u.z - s.z, d = hyp(dx, dz), st = s.sp * dt;
        if (d <= st + 0.35) { this.hurt(u, s.dmg, s.src); this.emit('hit', { x: u.x, z: u.z, w: { ball: 2, orb: 3 }[s.k] || 0, fx: s.x, fz: s.z }); return false; }
        s.x += (dx / d) * st; s.z += (dz / d) * st; return true;
      }
      s.t -= dt; s.x += s.vx * dt; s.z += s.vz * dt;
      for (const u of this.foes(s.team)) if (!u.b && hyp(u.x - s.x, u.z - s.z) < u.r + s.w) { this.hurt(u, s.dmg, s.src, 's'); this.slow(u, 0.35, 1.5); this.emit('splash', { x: s.x, z: s.z }); return false; }
      return s.t > 0 && Math.abs(s.z) < ZM + 2;
    });
  }
  stepZones(dt) {
    this.zones = this.zones.filter((z) => {
      z.t -= dt;
      const area = (f) => this.foes(z.team).forEach((u) => { if (hyp(u.x - z.x, u.z - z.z) < z.r + u.r * 0.6) f(u); });
      if (z.k === 'slam' && z.t <= 0) { if (!z.h.dead) { area((u) => { this.hurt(u, z.dmg, z.h, 's'); this.stun(u, 0.9); }); this.emit('slam', { x: z.x, z: z.z, r: z.r }); } return false; }
      if (z.k === 'rain' && z.t <= z.next) { z.next -= 0.4; area((u) => { this.hurt(u, z.dmg, z.h, 's'); this.slow(u, 0.3, 0.6); }); this.emit('drop', { x: z.x, z: z.z, r: z.r }); }
      return z.t > 0;
    });
  }

  // ---------- Bot ----------
  think(h, dt) {
    const B = h.brain, I = h.inp, foe = this.heroes[1 - h.team], s = h.team ? -1 : 1, R = this.rnd; // s: hướng tiến
    B.t -= dt; if (B.t > 0) return; B.t = 0.13 + R() * 0.12;
    const d = foe.dead || foe.air ? 99 : hyp(foe.x - h.x, foe.z - h.z), hpK = h.hp / h.max, foeK = foe.hp / foe.max;
    const go = (x, z) => { const dx = x - h.x, dz = z - h.z, l = hyp(dx, dz); if (l < 0.35) { I.mx = I.mz = 0; } else { I.mx = dx / l; I.mz = dz / l; } };
    const mine = this.minions.filter((m) => m.team === h.team), theirs = this.minions.filter((m) => m.team !== h.team);
    const home = -s * FOUNT, dest = this.builds.filter((b) => b.team !== h.team && b.hp > 0).sort((a, b) => a.x * s - b.x * s)[0];
    const under = this.builds.find((b) => b.team !== h.team && b.hp > 0 && b.tower >= 0 && hyp(b.x - h.x, b.z - h.z) < TW.range + 1.6);
    const tank = under && mine.filter((m) => hyp(m.x - under.x, m.z - under.z) < TW.range).length;
    I.atk = 0;
    if (B.retreat ? hpK < 0.85 : hpK < 0.26) {
      B.retreat = true;
      if (h.hero === 'heo' && d < 4 && h.cd[1] <= 0) this.cast(h, 1, {});
      if (h.hero === 'meo' && d < 5 && h.cd[1] <= 0) this.cast(h, 1, { x: -s, z: 0 });
      const safe = d > 13 && h.hitT > 3 && !theirs.some((m) => hyp(m.x - h.x, m.z - h.z) < 8);
      if (safe && Math.abs(h.x - home) > 9) { I.mx = I.mz = 0; if (!h.recall) h.recall = 4; return; }
      return go(home, 0);
    }
    B.retreat = false;
    if (under && (!tank || (under.tgt === h.id)) && !(foeK < 0.18 && d < h.D.range + 1)) { I.mx = -s; I.mz = clamp(-h.z * 0.2, -0.4, 0.4); return; }
    const lead = mine.length ? Math.max(...mine.map((m) => m.x * s)) * s : null;
    const duel = d < 9 && !(foe.x * s > 0 && this.builds.some((b) => b.team === foe.team && b.hp > 0 && b.tower >= 0 && hyp(b.x - foe.x, b.z - foe.z) < TW.range && !tank));
    const fight = duel && (hpK * (h.lv + 3) > foeK * (foe.lv + 3) * 0.82 || foeK < 0.35);
    const miss = () => (R() - 0.5) * 1.6;
    if (d < 11 && R() < 0.5) {
      const vx = foe.inp.mx * foe.D.speed, vz = foe.inp.mz * foe.D.speed, lead2 = d / 17, tx = foe.x + vx * lead2 - h.x + miss(), tz = foe.z + vz * lead2 - h.z + miss();
      if (h.hero === 'meo') {
        if (d < 8.5 && h.cd[0] <= 0) { this.cast(h, 0, { x: tx, z: tz }); return; }
        if (d < 7.5 && h.cd[2] <= 0 && h.rk[2] && (foe.slow > 0 || foe.stun > 0 || foeK < 0.55)) { this.cast(h, 2, { x: tx, z: tz }); return; }
        if (d < 3 && h.cd[1] <= 0) { this.cast(h, 1, { x: -s, z: R() - 0.5 }); return; }
      } else if (fight) {
        if (d < 5.2 && d > 1.6 && h.cd[0] <= 0) { this.cast(h, 0, { x: tx, z: tz }); return; }
        if (d < 3 && h.cd[1] <= 0) { this.cast(h, 1, {}); return; }
        if (d < 6.8 && h.cd[2] <= 0 && h.rk[2] && foeK < 0.7) { this.cast(h, 2, { x: tx, z: tz }); return; }
      }
    }
    if (h.hero === 'heo' && h.cd[1] <= 0 && theirs.filter((m) => hyp(m.x - h.x, m.z - h.z) < 3).length >= 3) this.cast(h, 1, {});
    const f = this.fruit.find((q) => this.t >= q.at && hyp(q.x - h.x, q.z - h.z) < 8); if (f && hpK < 0.7 && d > 5) return go(f.x, f.z);
    const want = h.D.range * 0.85;
    if (fight) { I.atk = 1; if (d > want + foe.r) return go(foe.x, foe.z); if (h.D.range > 3 && d < 3.6) { I.atk = 0; return go(h.x - s * 3, h.z + (h.z > 0 ? -1 : 1)); } I.mx = I.mz = 0; return; }
    if (h.D.range > 3 && d < 4.2 && !foe.dead) { I.mx = -s; I.mz = R() - 0.5; return; }
    const m = theirs.filter((q) => hyp(q.x - h.x, q.z - h.z) < 11).sort((a, b) => a.hp - b.hp || a.x * s - b.x * s)[0];
    if (m && mine.length) { const dm = hyp(m.x - h.x, m.z - h.z); I.atk = 1; if (dm > want + m.r) return go(m.x - s * want * 0.8, m.z + (h.team ? 0.5 : -0.5)); I.mx = I.mz = 0; return; }
    if (dest && lead != null && (dest.x - lead) * s < TW.range && !theirs.length) { I.atk = 1; const q = want + dest.r; if (hyp(dest.x - h.x, dest.z - h.z) > q) return go(dest.x, dest.z + 0.6); I.mx = I.mz = 0; return; }
    if (lead != null) return go(lead - s * (h.D.range > 3 ? 3.2 : 1.8), 0.9 * (h.id % 2 ? 1 : -1));
    const own = this.builds.filter((b) => b.team === h.team && b.hp > 0).sort((a, b) => b.x * s - a.x * s)[0]; go(own.x + s * 1.5, 1.8);
  }

  // ---------- Hình trận gửi đi (gọn) ----------
  snap() {
    const r = (v) => Math.round(v * 100) / 100, i = Math.round;
    return {
      t: r(this.t),
      h: this.heroes.map((h) => [r(h.x), r(h.z), r(h.a), i(h.hp), i(h.max), i(h.sh), h.lv, i(h.xp), r(h.dead), h.cd.map(r), (h.stun > 0 ? 1 : 0) | (h.slow > 0 ? 2 : 0) | (h.dash ? 4 : 0) | (h.air ? 8 : 0) | (h.recall > 0 ? 16 : 0) | (h.buff > 0 ? 32 : 0) | (h.swing > 0 ? 64 : 0) | (h.push ? 128 : 0), h.k, h.d, h.cs, r(h.air ? h.air : h.recall), h.castN, Math.floor(h.gold), h.pts, h.rk.slice(), h.items, r(this.speedOf(h))]),
      m: this.minions.map((m) => [m.id, m.kind === 'mel' ? 0 : 1, m.team, r(m.x), r(m.z), r(m.a), r(m.hp / m.max), this.t - (m.hitAt || -9) < 0.25 ? 1 : 0]),
      b: this.builds.map((b) => i(b.hp)), bt: this.builds.map((b) => b.tgt || 0),
      s: this.shots.map((s) => [s.id, { ball: 0, fish: 1, dot: 2, orb: 3 }[s.k], s.team, r(s.x), r(s.z), s.vx ? r(Math.atan2(s.vz, s.vx)) : 0]),
      z: this.zones.map((z) => [z.id, z.k === 'slam' ? 0 : 1, z.team, r(z.x), r(z.z), z.r, r(z.t)]),
      f: this.fruit.map((f) => (this.t >= f.at ? 1 : 0)), k: this.kills,
      e: this.fx.map(({ at, ...e }) => ({ ...e, ...(e.x != null ? { x: r(e.x), z: r(e.z) } : {}) })), over: this.over,
    };
  }
}

export class MobaRoom extends BaseRoom {
  static GAME = 'moba';
  static MAX = 2;
  start() { while (this.playerCount() < 2) this.addBot(); return super.start(); }   // 1 người thì đánh với bot
  minPlayers() { return 1; }
  leave(id) { // đối thủ thoát lúc chọn tướng: ai còn lại đã sẵn sàng thì vào trận luôn, bot đánh thay
    super.leave(id); const g = this.g;
    if (this.state === 'playing' && g && g.phase === 'pick' && this.humans().some((p) => p.connected && !p.leftMidGame) && g.picks.every((x, i) => x.ok || this.botSeat(this.seats[i]))) this.go();
  }
  inGame(s) { return !!(this.g && this.g.picks); }
  begin() {
    this.match = null;
    this.g = { picks: this.seats.map((p, i) => ({ hero: (this.meta.last || ['heo', 'meo'])[i] || 'heo', ok: !!p.isBot })), phase: 'pick', until: Date.now() + PICK_S * 1000 };
    this.seats.forEach((p, i) => { if (p.isBot) this.g.picks[i].hero = Math.random() < 0.5 ? 'heo' : 'meo'; });
    this.setTimer('pick', PICK_S * 1000, () => this.go());
    this.hooks.emitState(this);
  }
  resume() { // chủ phòng tải lại trang: trận đang đánh không giữ được, quay về chọn tướng
    if (this.g && this.g.phase !== 'done') { this.begin(); }
  }
  destroy() { super.destroy(); clearInterval(this.iv); this.iv = null; }
  serialize() { return { ...super.serialize(), g: this.g ? { ...this.g } : null }; }
  go() {
    if (!this.g || this.g.phase !== 'pick') return;
    this.clearTimer('pick'); this.meta.last = this.g.picks.map((p) => p.hero);
    this.match = new Match(this.g.picks.map((p) => p.hero), this.seats.map((p) => this.botSeat(p)));
    this.g.phase = 'fight'; this.g.id = Date.now(); this.last = performance.now(); this.acc = 0; this.nf = 0;
    this.hooks.emitState(this);
    clearInterval(this.iv); this.iv = setInterval(() => this.loop(), 1000 / 30);
  }
  botSeat(p) { return !p || p.isBot || !p.connected || !!p.leftMidGame; }
  loop() {
    const M = this.match; if (!M || this.g.phase !== 'fight') return;
    const now = performance.now(); this.acc = Math.min(0.2, this.acc + (now - this.last) / 1000); this.last = now;
    let n = 0; while (this.acc >= DT) { this.acc -= DT; this.seats.forEach((p, i) => { const b = this.botSeat(p); if (M.heroes[i].bot !== b) { M.heroes[i].bot = b; M.heroes[i].inp = { mx: 0, mz: 0, atk: 0 }; } }); M.step(); n++; }
    if (n) this.hooks.fast?.(this, M.snap(), ++this.nf);
    if (M.over >= 0) this.done();
  }
  /** Thao tác đánh nhau đi đường nhanh, không qua action() */
  onFast(seat, p) {
    const M = this.match, h = M && M.heroes[seat]; if (!h || this.g.phase !== 'fight' || h.bot || !p) return;
    if (Array.isArray(p.m)) { const x = Number(p.m[0]) || 0, z = Number(p.m[1]) || 0, l = Math.max(1, hyp(x, z)); if (!(p.q < h.q)) { h.q = p.q; h.inp.mx = x / l; h.inp.mz = z / l; h.inp.atk = p.a ? 1 : 0; } }
    for (const c of Array.isArray(p.c) ? p.c.slice(0, 6) : []) { // chiêu gửi lặp tới khi được xác nhận
      if (!(c[0] > h.castN)) continue; h.castN = c[0];
      if (c[1] >= 60) M.sell(h, c[1] - 60); else if (c[1] >= 20) M.buy(h, c[1] - 20); else if (c[1] >= 10) M.upSkill(h, c[1] - 10); else if (c[1] === 3) { if (!h.dead && !h.recall && !h.dash && !h.air && !(h.stun > 0)) h.recall = 4; } else M.cast(h, c[1] | 0, { x: c[2], z: c[3] });
    }
  }
  done() {
    clearInterval(this.iv); this.iv = null; const M = this.match, w = M.over; this.g.phase = 'done'; this.g.win = w;
    this.setTimer('end', 3600, () => this.finish(M.heroes.map((h, i) => ({ seat: i, parts: i === w ? 1 : -1, rank: i === w ? 1 : 2, badge: i === w ? '🏆' : '', note: `${h.D.name} cấp ${h.lv}, hạ ${h.k}, bị hạ ${h.d}, ăn ${h.cs} lính, ${h.items.length} món đồ` })).sort((a, b) => a.rank - b.rank)));
  }
  action(seat, p = {}) {
    const g = this.g; if (!g) return null;
    if (g.phase === 'pick' && p.a === 'hero' && HEROES[p.h]) { g.picks[seat].hero = p.h; g.picks[seat].ok = false; this.hooks.emitState(this); return null; }
    if (g.phase === 'pick' && p.a === 'ready') { g.picks[seat].ok = true; if (g.picks.every((x, i) => x.ok || this.botSeat(this.seats[i]))) this.go(); else this.hooks.emitState(this); return null; }
    if (p.a === 'quit' && g.phase === 'fight') { this.match.over = 1 - seat; this.hooks.fast?.(this, this.match.snap(), ++this.nf); this.done(); return null; }
    return null;
  }
  viewFor(id) {
    const v = this.baseView(id), g = this.g;
    v.mb = g ? { phase: g.phase, picks: g.picks, until: g.until, id: g.id || 0, win: g.win ?? -1 } : null;
    return v;
  }
}
