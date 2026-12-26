import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { Match, FpsRoom, MAIN, SIDE, PRICE, RULES, kitOf, falloff, GUNS, WKEYS, CHARS, HP, TIME, DT, SAFE, strike, dir, turn } from '../public/game/fps.js';
import { BOXES, SPAWN, SCATTER, nav, path, walk, ray, blocked, floorAt, sees, HIT, TALL, XM, ZM } from '../public/game/fps-map.js';

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const go = (M, s) => { for (let i = 0; i < s * 30; i++) M.step(); };
/** Trận mà bot đứng im, để đo từng luật */
const calm = (n = 2, o = {}) => { const M = new Match(Array.from({ length: n }, (_, i) => ({ hero: CHARS[i], team: i % 2 })), Array(n).fill(false), { rnd, ...o }); M.t = 0; M.men.forEach((p) => { p.safe = 0; }); return M; };
const place = (p, x, y, z) => Object.assign(p, { x, y, z, vx: 0, vy: 0, vz: 0, air: false });

test('fps sân: chỗ hồi sinh thoáng, hai nửa sân đối xứng, chỗ nào cũng tới được', () => {
  for (const [x, y, z] of [...SPAWN[0], ...SPAWN[1], ...SCATTER]) assert.equal(blocked(x, y, z, TALL), -1, `${x},${y},${z}`);
  const K = (b) => [...b.a, ...b.b, b.k].join(), all = new Set(BOXES.map(K)), off = BOXES.filter((b) => !['board'].includes(b.k) && !all.has(K({ a: [-b.b[0], b.a[1], -b.b[2]], b: [-b.a[0], b.b[1], -b.a[2]], k: b.k }).replace(/-0(?=,)/g, '0')) && !all.has([-b.b[0], b.a[1], -b.b[2], -b.a[0], b.b[1], -b.a[2], b.k].map((v) => (v === 0 ? 0 : v)).join())); assert.deepEqual(off, []);
  for (const [x, y, z] of SCATTER) assert.ok(path(-30, 0, 0, x, y, z).length > 2, 'không có đường tới ' + [x, y, z]); assert.ok(nav().open.some((v) => v.y > 3.5), 'lên được sân thượng');
});
test('fps đi lại: không xuyên tường, lên được cầu thang, nhảy lên được thùng, cúi chui thì không bật dậy vào trần', () => {
  const p = { x: -10, y: 0, z: -3, vx: 0, vy: 0, vz: 0, air: false, low: false }; for (let i = 0; i < 60; i++) walk(p, 0, -1, 5.2, false, false, DT); assert.ok(p.z > -4.7, 'chặn ở tường quán ' + p.z);
  Object.assign(p, { x: -7.5, y: 0, z: -16.9, vx: 0, vz: 0 }); for (let i = 0; i < 44; i++) walk(p, -1, 0, 5.2, false, false, DT); assert.ok(p.y > 3.5, 'cầu thang ' + p.y); for (let i = 0; i < 25; i++) walk(p, 0, 1, 5.2, false, false, DT); assert.ok(Math.abs(p.y - 3.6) < 0.01 && p.z > -14, 'ra sân thượng');
  const b = BOXES.find((q) => q.k === 'crate' && q.a[1] === 0 && q.a[0] === -27.2); Object.assign(p, { x: b.a[0] - 1.2, y: 0, z: (b.a[2] + b.b[2]) / 2, vx: 0, vz: 0, air: false }); for (let i = 0; i < 30; i++) walk(p, 1, 0, 5.2, i === 2, false, DT); assert.ok(p.y > 1.1 || p.x > b.b[0], 'nhảy lên thùng ' + p.y);
});
test('fps bắn: tường chặn đạn, trúng đầu đau hơn, đồng đội không trúng, hết máu thì hồi sinh được che chở', () => {
  assert.ok(ray(-12, 1.5, 0, 0, 0, -1, 50) < 5.1); assert.equal(HIT.ax, 2);
  const d = dir(0, 0), A = { x: 5, y: 0, z: 0 }; assert.equal(strike(0, 1.24, 0, d, A)[1], 1); assert.equal(strike(0, 0.6, 0, d, A)[1], 0); assert.equal(strike(0, 1.24, 1.2, d, A), null); assert.equal(strike(0, 1.55, 0, d, { ...A, low: true }), null, 'cúi thì né được đạn ngang đầu');
  const M = calm(4), [a, b, c] = M.men; M.shot(a, 'ar', [1, 0], 0, 1, 0); assert.equal(b.hp, HP - GUNS.ar.dmg); M.shot(a, 'ar', [1, 1], 0, 1, 0); assert.equal(b.hp, HP - GUNS.ar.dmg - GUNS.ar.head); M.shot(a, 'ar', [2, 1], 0, 1, 0); assert.equal(c.hp, HP);
  M.shot(a, 'ar', [1, 1], 0, 1, 0); assert.ok(b.dead > 0); assert.equal(M.kills[0], 1); assert.equal(a.hs, 1); const sp = b.sp; go(M, 3.2); assert.equal(b.sp, sp + 1); assert.equal(b.hp, HP); assert.ok(b.safe > 0 && b.safe <= SAFE); M.shot(a, 'ar', [1, 1], 0, 1, 0); assert.equal(b.hp, HP, 'mới hồi sinh thì chưa bị thương');
});
test('fps liên hạ và chuỗi: đếm đúng, bị hạ thì về 0, người góp nhiều sát thương được hỗ trợ', () => {
  const M = calm(6, { goal: 99 }), [a, b, c, d] = M.men; for (const v of [b, d]) { v.hp = 1; M.shot(a, 'pt', [v.ix, 0], 0, 1, 0); } const e = M.fx.filter((q) => q.k === 'kill'); assert.deepEqual(e.map((q) => [q.m, q.s, q.one]), [[1, 1, 1], [2, 2, 0]]);
  const f = M.men[5]; M.shot(c, 'ar', [5, 1], 0, 1, 0); M.shot(a, 'ar', [5, 1], 0, 1, 0); const k = M.fx.at(-1); assert.deepEqual([k.m, k.s, k.as], [3, 3, [2]]); assert.equal(c.as, 1); assert.ok(f.dead > 0); go(M, 3.2); b.safe = 0; a.hp = 5; M.shot(b, 'ar', [0, 0], 0, 1, 0); assert.equal(M.fx.at(-1).cut, 3); assert.equal(a.streak, 0); assert.equal(a.best, 3);
});
test('fps lựu đạn: nảy rồi nổ, sau tường thì an toàn, mỗi mạng một quả; dao đâm lưng hạ luôn', () => {
  const M = calm(4), [a, b, , d] = M.men; place(a, 2.5, 0, 15); place(b, 2.5, 0, 7.5); place(d, 6, 0, 9.2); M.toss(a, 2.5, 1.5, 15, dir(-Math.PI / 2, 0.1), 0.5); assert.equal(M.nades.length, 1); M.toss(a, 2.5, 1.5, 15, dir(0, 0), 1); assert.equal(M.nades.length, 1, 'chỉ một quả'); go(M, 2.2); assert.equal(M.nades.length, 0); const q = M.fx.find((e) => e.k === 'boom'); assert.ok(q && q.y < 1.6, 'nổ gần đất'); assert.ok(b.hp < HP); assert.equal(d.hp, HP, 'trong quán, có tường che');
  const N = calm(2); place(N.men[0], 0, 0, 10); place(N.men[1], 1, 0, 10); N.stab(N.men[0], 1, true); assert.ok(N.men[1].dead > 0); const O = calm(2); place(O.men[0], 0, 0, 10); place(O.men[1], 9, 0, 10); O.stab(O.men[0], 1, true); assert.equal(O.men[1].hp, HP, 'xa quá không đâm tới');
});
test('fps thắng thua: đủ mạng thì dừng; hết giờ thì hơn mạng thắng, bằng mạng thì chơi tiếp tới mạng sau', () => {
  const M = calm(2, { goal: 1 }); M.men[1].hp = 1; M.shot(M.men[0], 'ar', [1, 0], 0, 1, 0); assert.equal(M.over, 0); const N = calm(2); N.t = TIME; N.step(); assert.equal(N.over, -1); N.men[0].hp = 1; N.shot(N.men[1], 'ar', [0, 0], 0, 1, 0); N.step(); assert.equal(N.over, 1);
});
test('fps bot: mọi chế độ đều xong ván, không ai kẹt trong tường, hình trận gọn', () => {
  for (const [mode, n, lv] of [['team', 6, 1], ['solo', 6, 2], ['team', 8, 0]]) { const M = new Match(Array.from({ length: n }, (_, i) => ({ hero: CHARS[i], team: i % 2 })), Array(n).fill(true), { mode, lv, goal: 20, rnd }); let bad = 0, big = 0; while (M.over < 0 && M.t < 700) { M.step(); for (const p of M.men) if (!p.dead && (blocked(p.x, p.y, p.z, 1.1, 0.3) >= 0 || Math.abs(p.x) > XM || Math.abs(p.z) > ZM)) bad++; if (M.n % 50 === 0) big = Math.max(big, JSON.stringify(M.snap()).length); } assert.ok(M.over >= 0, mode); assert.equal(bad, 0); assert.ok(big < 3200, 'hình trận ' + big); const Q = M.summary(); assert.equal(Q.rows.length, n); assert.ok(Q.rows.reduce((a, r) => a + r.k, 0) <= Q.rows.reduce((a, r) => a + r.d, 0)); }
});
const room = (n = 1) => { const ev = []; const r = new FpsRoom({ code: 'ABCD', name: 'x', hooks: { emitState() {}, emitEvent(_, e) { ev.push(e); }, getCoins: () => 1000, addCoins() {} } }); for (let i = 0; i < n; i++) r.join({ id: 'p' + i, name: 'P' + i, avatar: 'x', coins: 1000 }); r.hostId = 'p0'; r.ev = ev; return r; };
test('fps phòng: thiếu người thì bot vào, đổi chế độ, đổi đội, chỉ chủ phòng đổi luật; lệnh gửi lặp chỉ tính một lần', () => {
  const r = room(3); assert.equal(typeof r.action(1, { a: 'conf', n: 4 }), 'string'); assert.equal(r.action(0, { a: 'conf', n: 2, lv: 0 }), null); assert.equal(r.conf().seats, 4); assert.equal(typeof r.action(0, { a: 'conf', n: 1 }), 'string', '3 người không vừa 1v1');
  r.action(1, { a: 'hero', h: 'cut' }); assert.equal(r.viewFor('p1').fp.picks[1].hero, 'cut'); assert.equal(r.start(), null); assert.equal(r.playerCount(), 4); const M = r.match, p = M.men[0]; try { assert.deepEqual([0, 1].map((t) => M.men.filter((q) => q.team === t).length), [2, 2]);
    M.t = 1; const foe = M.men.find((q) => q.team !== p.team); foe.safe = 0; const c = [[1, 1, 0, [foe.ix, 0], 1, 1, 1]]; r.onFast(0, { q: 5, sp: p.sp, p: [1, 0, 12, 0.5, 0, 0, 0], c }); r.onFast(0, { q: 6, sp: p.sp, p: [1, 0, 12, 0.5, 0, 0, 0], c }); assert.equal(foe.hp, HP - GUNS.ar.dmg); assert.equal(p.x, 1); r.onFast(0, { q: 4, sp: p.sp, p: [9, 0, 12, 0, 0, 0, 0] }); assert.equal(p.x, 1, 'gói tới muộn thì bỏ'); r.onFast(0, { q: 7, sp: p.sp - 1, p: [9, 0, 12, 0, 0, 0, 0] }); assert.equal(p.x, 1, 'vị trí của mạng trước thì bỏ'); r.onFast(0, { q: 8, p: ['a', null], c: [[2, 1, 0, [99, 1]], 'x', null].filter(Boolean) });
  } finally { r.destroy(); }
});
test('fps đủ hình: súng, nhân vật, ánh sáng sân, tổng dung lượng tải vừa phải', () => {
  const D = new URL('../public/img/fps/', import.meta.url), L = ['level.bin.gz', 'units.bin.gz', 'lm.webp', 'signs.webp', ...WKEYS.map((k) => `w_${k}.webp`), ...'brick plaster siding wood road pave cobble grass tile stone'.split(' ').map((k) => `t_${k}.webp`)]; let n = 0; for (const f of L) { assert.ok(existsSync(new URL(f, D)), f); n += statSync(new URL(f, D)).size; } assert.ok(n < 5.5e6, 'tổng ' + n); assert.ok(Math.abs(turn(3, -3)) < 0.3);
});
test('fps tủ súng: luật trận khoá đúng ô súng, bắn chùm không vượt số viên, bắn xa yếu dần', () => {
  assert.deepEqual(kitOf('all', ['sg', 'rv']), ['sg', 'rv']); assert.deepEqual(kitOf('all', ['pt', 'zz']), ['ar', 'pt']); assert.deepEqual(kitOf('pt', ['sg', 'rv']), [null, 'rv']); assert.deepEqual(kitOf('sn', null), ['sn', null]); assert.deepEqual(kitOf('kn', ['ar', 'pt']), [null, null]);
  for (const k of [...MAIN, ...SIDE]) { const G = GUNS[k]; assert.ok(WKEYS.includes(k) && G.mag && G.load && G.name); const near = G.dmg * (G.n || 1) * falloff(G, 3), t = (Math.ceil(HP / near) - 1) * G.gap; assert.ok(t >= 0 && t < 1.7, `${k} hạ ở gần mất ${t}s`); assert.ok(falloff(G, 70) <= falloff(G, 5)); }
  assert.ok(!PRICE.ar && !PRICE.pt, 'súng đầu tiên miễn phí');
  const M = calm(2), [a, b] = M.men; place(a, 0, 0, 0); place(b, 3, 0, 0); b.hp = 1e4; const h0 = b.hp; M.blast(a, 'sg', [[1, 50, 50]], 3, 1, 0); assert.equal(h0 - b.hp, GUNS.sg.n * GUNS.sg.dmg); M.blast(a, 'ar', [[1, 5, 0]], 3, 1, 0); assert.equal(h0 - b.hp, GUNS.sg.n * GUNS.sg.dmg, 'súng thường không bắn chùm được');
});
test('fps phòng: súng đã chọn theo vào trận, không bắn được súng ngoài túi, đổi súng có từ lần hồi sinh sau', () => {
  const r = room(1); r.action(0, { a: 'kit', k: ['sm', 'rv'] }); assert.deepEqual(r.picks()[0].kit, ['sm', 'rv']); r.action(0, { a: 'conf', rule: 'hack', goal: 7, time: 1 }); const v = r.viewFor('p0').fp; assert.equal(v.rule, 'all'); assert.equal(v.goal, 0); r.action(0, { a: 'conf', goal: 15, time: 180 }); assert.equal(r.viewFor('p0').fp.aim, 15);
  assert.equal(r.start(), null); const M = r.match, me = M.men.find((p) => !p.bot); assert.deepEqual(me.kit, ['sm', 'rv']); assert.equal(M.goal, 15); assert.equal(M.time, 180); M.t = 1; const w = (k) => WKEYS.indexOf(k); assert.ok(r.may(me, w('sm')) && r.may(me, w('rv')) && !r.may(me, w('sn')));
  r.onFast(0, { q: 1, sp: me.sp, p: [me.x, me.y, me.z, 0, 0, 0, w('sm')], c: [[1, 7, 'mg', 'pt']] }); assert.deepEqual(me.kit, ['sm', 'rv'], 'đang chơi thì giữ súng cũ'); me.safe = 0; M.hurt(me, 500, null, 0, 'ar', 0, 0); go(M, 4); assert.deepEqual(me.kit, ['mg', 'pt'], 'hồi sinh cầm súng mới'); r.destroy();
});
test('fps luật riêng: chỉ súng lục, chỉ bắn tỉa, chỉ dao thì bot vẫn đánh ra kết quả', () => {
  for (const rule of Object.keys(RULES).slice(1)) { const M = new Match(Array.from({ length: 6 }, (_, i) => ({ hero: CHARS[i], team: i % 2 })), Array(6).fill(true), { rnd, rule, goal: 15 }); let n = 0; while (M.over < 0 && n++ < 30 * 400) M.step(); assert.ok(M.over >= 0 && Math.max(...M.kills) >= 10, `${rule} ${M.kills}`); const W = new Set(M.men.flatMap((p) => Object.keys(p.kw))); W.delete('nade'); assert.ok([...W].every((k) => (rule === 'kn' ? k === 'kn' : rule === 'sn' ? k === 'sn' : SIDE.includes(k))), `${rule}: ${[...W]}`); }
});
