// 💣 Chế độ C4 của Biệt Đội Pum, chơi trên mọi sân đấu. Các hàm ở đây được gắn vào lớp Match của fps.js.
// Đội công mang một trái C4 (gói bánh chưng) sang đặt ở điểm A hoặc B bên sân nhà đội thủ, rồi giữ cho tới lúc nổ.
// Đội thủ canh hai điểm; C4 đã đặt thì phải tới gỡ. Mỗi người một mạng mỗi hiệp. Đủ (số hiệp cần thắng − 1) hiệp thì hai đội đổi phe.
import { DT, turn } from './fps.js';
import { walk, nav, ray, sees, floorAt, still, SPAWN, MAP, SITE, WAIT, LECH } from './fps-map.js';

export const CWINS = [3, 4, 6], CTIMES = [75, 100, 130], C4 = { prep: 5, end: 5, plant: 3.2, fix: 6, fuse: 30, R: 2.6, reach: 1.9, blast: 9 };
/** Hai điểm đặt của sân đang chơi [x, y, z]: SITE là khi đội Đỏ thủ; đội Xanh thủ thì lấy đối xứng qua giữa sân. Sân lệch thì điểm đặt đứng yên, hai đội đổi nhà cho nhau */
export const sitesOf = (atk) => SITE.map(([x, y, z]) => (atk === 0 || LECH ? [x, y, z] : [-x, y, -z]));
/** Đứng ở đây có đặt được không: trả về 0 (A), 1 (B) hoặc -1 */
export const siteAt = (atk, x, y, z) => sitesOf(atk).findIndex((s) => Math.abs(y - s[1]) <= 1 && Math.hypot(s[0] - x, s[2] - z) < C4.R);
/** Chỗ đặt trái C4: ngay trước mặt, gặp tường thì lùi vào */
export const lay = (x, y, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw), l = Math.max(0.1, Math.min(0.85, ray(x, y + 0.3, z, c || 1e-9, 1e-9, s || 1e-9, 1.2) - 0.35)); return [x + c * l, z + s * l]; };
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), POSTS = {};
/** Chỗ đứng canh quanh một điểm: nhìn thấy điểm đặt, kèm hướng nên ngó [x, y, z, hướng, khoảng cách] */
function posts(atk, i) {
  return (POSTS[MAP + atk + i] ||= still(() => {
    const s = sitesOf(atk)[i], out = [], H = SPAWN[LECH ? 0 : atk][3]; for (const q of nav().open) {
      const l = hyp(q.x - s[0], q.z - s[2]); if (l < 2 || l > 11 || q.y - s[1] > 1 || q.y < s[1] - 1 || !sees(q.x, q.y + 1.4, q.z, s[0], s[1] + 0.7, s[2])) continue;
      let yaw = 0, m = -9; for (let k = 0; k < 20; k++) { const a = (k * Math.PI) / 10, d = Math.min(18, ray(q.x, q.y + 1.4, q.z, Math.cos(a), 0.0001, Math.sin(a), 18)) + 5 * Math.cos(a - Math.atan2(LECH ? H[2] - q.z : 0, LECH ? H[0] - q.x : H[0])); if (d > m) { m = d; yaw = a; } }
      let cover = 0; for (let k = 0; k < 8; k++) if (ray(q.x, q.y + 0.6, q.z, Math.cos(k * 0.785), 0.0001, Math.sin(k * 0.785), 1.6) < 1.6) cover++; out.push([q.x, q.y, q.z, yaw, l, cover]);
    } return out;
  }));
}
export const BOMB = {
  cInit() { for (const a of [0, 1]) for (const i of [0, 1]) posts(a, i); this.C = { n: 1, ph: 'prep', left: C4.prep, won: [0, 0], atk: 0, last: -1, why: '' }; this.t = -0.6; this.men.forEach((p) => Object.assign(p, { set: 0, fix: 0, had: 0 })); this.cRound(); },
  cSnap() { const C = this.C, b = C.b, r = (v) => Math.round(v * 100) / 100; return { n: C.n, p: ['prep', 'play', 'set', 'end'].indexOf(C.ph), l: r(C.left), w: C.won, a: C.atk, r: C.last, y: C.why, s: b.s, c: b.by, i: b.i, o: [r(b.x), r(b.y), r(b.z)], u: this.men.filter((p) => p.use).map((p) => [p.ix, r(p.useT / (p.team === C.atk ? C4.plant : C4.fix))]) }; },
  cRound() {
    const C = this.C; C.ph = 'prep'; C.left = C4.prep; C.why = ''; this.loot = []; this.nades = []; this.smokes = []; for (const t of [0, 1]) { const q = this.rnd() * 8; this.men.filter((p) => p.team === t).forEach((p, i) => { const s = SPAWN[LECH ? (t === C.atk ? 0 : 1) : t][Math.floor(q + i * 2 + (i > 3 ? 1 : 0)) % 8]; Object.assign(p, { hero: p.next, x: s[0], y: s[1], z: s[2], yaw: s[3], pit: 0, vx: 0, vy: 0, vz: 0, air: false, low: false, dead: 0, safe: 0, use: 0, useT: 0 }); this.arm(p); }); }
    const A = this.men.filter((p) => p.team === C.atk), who = A.map((p) => [p, p.had + this.rnd() * 0.9]).sort((a, b) => a[1] - b[1])[0][0]; who.had++; C.b = { s: 0, by: who.ix, x: who.x, y: 0, z: who.z, i: -1 }; C.plan = this.rnd() < 0.5 ? 0 : 1; C.go = this.time - 7 - this.rnd() * 12; C.heat = [0, 0];
    this.men.filter((p) => p.team !== C.atk).forEach((p, i) => { p.B.site = (i + C.n) % 2; });
  },
  /** Bấm nút C4: on 1 bắt đầu, 0 thôi. Bắt đầu được khi đứng đúng chỗ */
  cCan(p) { const C = this.C, b = C.b; if (p.dead || p.air || (C.ph !== 'play' && C.ph !== 'set')) return ''; if (p.team === C.atk) return b.s === 0 && b.by === p.ix && siteAt(C.atk, p.x, p.y, p.z) >= 0 ? 'set' : ''; return b.s === 2 && hyp(p.x - b.x, p.z - b.z) < C4.reach && Math.abs(p.y - b.y) < 1 && !this.men.some((o) => o !== p && o.use && o.team === p.team) ? 'fix' : ''; },
  cUse(p, on) { if (this.C.st) return; if (!on) { p.use = 0; p.useT = 0; return; } if (p.use || !this.cCan(p)) return; p.use = 1; p.useT = 0; p.ux = p.x; p.uz = p.z; this.emit('c4', { a: p.team === this.C.atk ? 'setting' : 'fixing', u: p.ix }); },
  cDrop(p) { const b = this.C.b; p.use = 0; p.useT = 0; if (b.s === 0 && b.by === p.ix) { Object.assign(b, { s: 1, by: -1, x: p.x, y: still(() => floorAt(p.x, p.z, p.y, 0.1)), z: p.z }); this.emit('c4', { a: 'drop', u: p.ix }); } },
  cEnd(w, why) { const C = this.C; if (C.ph === 'end') return; C.ph = 'end'; C.left = C4.end; C.last = w; C.why = why; C.won[w]++; this.kills[w]++; this.men.forEach((p) => { p.use = 0; p.useT = 0; }); this.emit('c4', { a: 'end', w, y: why }); },
  cStep() {
    const C = this.C, b = C.b, D = 1 - C.atk; C.left -= DT; C.heat = C.heat.map((h) => h * (1 - DT * 0.12));
    for (const p of this.men) {
      this.wear(p); if (p.act) p.act--; if (p.dead) continue; if (p.bot && (C.ph === 'play' || C.ph === 'set')) this.brain(p); else if (p.bot) walk(p, 0, 0, 1, false, false, DT);
      if (b.s === 1 && p.team === C.atk && C.ph === 'play' && hyp(p.x - b.x, p.z - b.z) < 1.2 && Math.abs(p.y - b.y) < 1.2) { b.s = 0; b.by = p.ix; this.emit('c4', { a: 'get', u: p.ix }); }
      if (p.use) {
        if (!this.cCan(p) || hyp(p.x - p.ux, p.z - p.uz) > 0.8 || p.stun > 0) this.cUse(p, 0); else if ((p.useT += DT) >= (p.team === C.atk ? C4.plant : C4.fix)) {
          if (p.team === C.atk) { const i = siteAt(C.atk, p.x, p.y, p.z), [x, z] = lay(p.x, p.y, p.z, p.yaw); Object.assign(b, { s: 2, by: p.ix, x, y: floorAt(p.x, p.z, p.y), z, i }); p.set++; C.ph = 'set'; C.left = C4.fuse; this.men.forEach((q) => { if (q.B) { q.B.way = []; q.B.post = null; } }); this.emit('c4', { a: 'set', u: p.ix, i }); } else { b.s = 3; p.fix++; this.emit('c4', { a: 'fix', u: p.ix }); this.cEnd(D, 'fix'); }
          p.use = 0; p.useT = 0;
        }
      }
    }
    if (b.s === 0) { const p = this.men[b.by]; b.x = p.x; b.y = p.y; b.z = p.z; } this.stepNades();
    const up = [0, 0]; for (const p of this.men) if (!p.dead) up[p.team]++;
    if (C.ph === 'prep') { if (C.left <= 0) { C.ph = 'play'; C.left = this.time; } }
    else if (C.ph === 'play') { if (!up[D]) this.cEnd(C.atk, 'kill'); else if (!up[C.atk]) this.cEnd(D, 'kill'); else if (C.left <= 0) this.cEnd(D, 'time'); }
    else if (C.ph === 'set') { if (!up[D]) this.cEnd(C.atk, 'kill'); else if (C.left <= 0) { this.cEnd(C.atk, 'boom'); b.s = 4; this.emit('boom', { x: b.x, y: b.y, z: b.z, big: 1 }); for (const p of this.men) if (!p.dead && hyp(p.x - b.x, p.z - b.z) < C4.blast && sees(b.x, b.y + 0.8, b.z, p.x, p.y + 1, p.z)) this.die(p, null, 0, 'c4'); } }
    else if (C.left <= 0) { if (C.won.some((w) => w >= this.goal)) this.over = C.won[0] > C.won[1] ? 0 : 1; else { if (C.n === this.goal - 1) { C.atk = D; this.emit('c4', { a: 'swap' }); } C.n++; this.cRound(); } }
  },
  /** Ai hay nhất: hạ người, hỗ trợ, đặt và gỡ được đều tính */
  cScore: (p) => p.k * 2 + (p.as || 0) + p.set * 3 + p.fix * 4,
  // ---------- Bot ----------
  /** Đang đặt hoặc gỡ thì đứng yên làm tiếp, trừ khi có người trước mặt mà vẫn còn kịp giờ */
  cBusy(p) { if (!p.use) return false; const C = this.C, B = p.B, rest = (p.team === C.atk ? C4.plant : C4.fix) - p.useT; if (B.vis && B.tgt && rest > 0.9 && (p.team === C.atk || C.left > rest + 5)) { this.cUse(p, 0); return false; } return true; },
  /** Chọn một chỗ canh quanh điểm i, tránh chỗ đồng đội đã đứng, ưu tiên có vật che */
  cPost(p, i, near, far) { let m = -99, g = null; const L = posts(this.C.atk, i), mates = this.men.filter((o) => o !== p && !o.dead && o.team === p.team && o.B?.post); for (let k = 0; k < 14; k++) { const q = L[Math.floor(this.rnd() * L.length)]; if (!q) break; let v = q[5] * 0.8 + this.rnd() * 2 - Math.max(0, near - q[4]) - Math.max(0, q[4] - far); for (const o of mates) v -= Math.max(0, 4 - hyp(o.B.post[0] - q[0], o.B.post[2] - q[2])); if (v > m) { m = v; g = q; } } return g; },
  /** Bot không thấy địch thì đi đâu, làm gì; trả về [hướng x, hướng z, nhảy, đi khẽ] */
  cMove(p) {
    const C = this.C, b = C.b, B = p.B, R = this.rnd, att = p.team === C.atk, S = sitesOf(C.atk); let g = null, stay = null;
    if (att) {
      if (b.s === 2) { if (!B.post) B.post = this.cPost(p, b.i, 4, 9); stay = B.post; }
      else {
        const boss = b.s === 0 ? this.men[b.by] : null; if (boss && !boss.bot) { const i = S.findIndex((s) => hyp(s[0] - boss.x, s[2] - boss.z) < 14); if (i >= 0 && i !== C.plan) { C.plan = i; for (const o of this.men) if (o.B) o.B.post = null; } } // người thật cầm C4 đi hướng nào thì bot theo hướng đó
        const goNow = C.left < C.go;
        if (b.s === 1) { const L = this.men.filter((o) => o.team === p.team && !o.dead && o.bot).sort((x, y) => hyp(x.x - b.x, x.z - b.z) - hyp(y.x - b.x, y.z - b.z)); if (L[0] === p) g = [b.x, b.y, b.z]; }
        if (!g && boss === p) { if (goNow) { if (hyp(p.x - S[C.plan][0], p.z - S[C.plan][2]) < 1.3) { if (!B.vis) this.cUse(p, 1); if (p.use) return [0, 0, false, true]; } g = S[C.plan]; } else { B.wait ||= this.cWait(p); stay = B.wait; } }
        else if (!g) { if (goNow) { if (!B.post) B.post = this.cPost(p, C.plan, 2, 7); stay = B.post; } else { B.wait ||= this.cWait(p); stay = B.wait; } }
      }
    } else if (b.s === 2) {
      const l = hyp(p.x - b.x, p.z - b.z), late = l / 5 + C4.fix - 0.4 > C.left && !p.use; if (late && C.left < 9) { const N = nav().open; if (!B.run) for (let k = 0; k < 12; k++) { const q = N[Math.floor(R() * N.length)]; if (hyp(q.x - b.x, q.z - b.z) > 15 && (!B.run || hyp(q.x - p.x, q.z - p.z) < hyp(B.run[0] - p.x, B.run[2] - p.z))) B.run = [q.x, q.y, q.z]; } g = B.run; }
      else { const L = this.men.filter((o) => o.team === p.team && !o.dead && o.bot).sort((x, y) => hyp(x.x - b.x, x.z - b.z) - hyp(y.x - b.x, y.z - b.z)), human = this.men.some((o) => o.team === p.team && !o.bot && o.use); if (L[0] === p && !human) { if (l < C4.reach - 0.5) { this.cUse(p, 1); if (p.use) return [0, 0, false, true]; } g = [b.x, b.y, b.z]; } else { if (!B.post || B.pi !== b.i) { B.post = this.cPost(p, b.i, 2, 6); B.pi = b.i; } stay = B.post; } }
    } else {
      const o = 1 - B.site; if (C.heat[o] > 1.6 + B.site * 0.01 && C.heat[o] > C.heat[B.site] * 2 && !B.moved) { B.moved = 1; B.site = o; B.post = null; } // bên kia nổ súng nhiều thì chạy sang giúp
      if (!B.post || B.pi !== B.site || (B.hold || 0) > 16 + p.ix * 2) { B.post = this.cPost(p, B.site, 3, 9); B.pi = B.site; B.hold = 0; } stay = B.post;
    }
    if (B.last && !att && b.s !== 2 && hyp(B.last.x - p.x, B.last.z - p.z) > 1) { B.look = Math.atan2(B.last.z - p.z, B.last.x - p.x); B.lookT = 2; } B.last = null;
    if (stay && !g) {
      if (hyp(stay[0] - p.x, stay[2] - p.z) < 0.7) { B.way = []; B.hold = (B.hold || 0) + DT; B.lookT = (B.lookT || 0) - DT; const a = B.lookT > 0 ? B.look : stay[3] + Math.sin(this.t * 0.7 + p.ix * 2) * 0.55; p.yaw += clamp(turn(p.yaw, a), -4 * DT, 4 * DT); p.pit *= 0.9; return [0, 0, false, B.hold > 1 && p.ix % 2 === 0]; } g = stay;
    }
    if (!g) return [0, 0, false, false]; const key = g[0].toFixed(1) + g[2].toFixed(1); if (B.gk !== key || !B.way.length) { B.gk = key; this.zGo(p, g); }
    const r = this.zFollow(p), a = B.way[Math.min(3, B.way.length - 1)]; if (a && hyp(a.x - p.x, a.z - p.z) > 0.6) p.yaw += clamp(turn(p.yaw, Math.atan2(a.z - p.z, a.x - p.x)), -4 * DT, 4 * DT); p.pit *= 0.9; return [r[0], r[1], r[2], false];
  },
  /** Đội công tản ra giữa sân đợi nhau trước khi ập vào */
  cWait(p) { const s = p.team || LECH ? 1 : -1, L = WAIT, q = L[(p.ix + this.C.n + this.C.plan * 2) % L.length], N = nav().open; let g = null, m = 9; for (const o of N) { const l = hyp(o.x - q[0] * s, o.z - q[1] * s) + Math.abs(o.y) * 3; if (l < m) { m = l; g = o; } } const S = SITE[this.C.plan]; return [g.x, g.y, g.z, LECH ? Math.atan2(S[2] - g.z, S[0] - g.x) : p.team ? Math.PI : 0]; },
};
