import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { Match, FpsRoom, MAIN, SIDE, PRICE, RULES, kitOf, falloff, GUNS, WKEYS, CHARS, HP, TIME, DT, SAFE, strike, dir, turn, KNIFE, MGS, NADES, CLAW, GEAR, ARMOR, BODYS, HEADS, ZARMS, armorOf, ZCH, ZPICK, packArmor, openArmor, BAG, inSmoke, VIP, noVip, NMAX, bare } from '../public/game/fps.js';
import { BAC, THU } from '../public/game/fps-thu.js';
import { KICK, LUNGE, ZFIRST, ZHP, ZT } from '../public/game/fps-zombie.js';
import { C4, sitesOf, siteAt } from '../public/game/fps-c4.js';
import { MAPS, mapsOf } from '../public/game/fps-san.js';
import { ST, stLoot } from '../public/game/fps-st.js';
import { BOXES, SPAWN, SCATTER, BODY, nav, path, walk, ray, blocked, floorAt, sees, HIT, TALL, XM, ZM, useMap, LAY, HOLDS, DROPS, ZSPAWN, warmNav, claws, bore, MOV, setMovers, movAt, dock, aboard, still, theo } from '../public/game/fps-map.js';

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const go = (M, s) => { for (let i = 0; i < s * 30; i++) M.step(); };
/** Trận mà bot đứng im, để đo từng luật */
const calm = (n = 2, o = {}) => { const M = new Match(Array.from({ length: n }, (_, i) => ({ hero: CHARS[i], team: i % 2 })), Array(n).fill(false), { rnd, ...o }); M.t = 0; M.men.forEach((p) => { p.safe = 0; }); return M; };
const place = (p, x, y, z) => Object.assign(p, { x, y, z, vx: 0, vy: 0, vz: 0, air: false });

for (const id of mapsOf('team')) test(`fps sân ${id}: chỗ hồi sinh thoáng, ${MAPS[id].one ? 'hai đầu sân khác nhau' : 'hai nửa sân đối xứng'}, chỗ nào cũng tới được`, () => {
  useMap(id); try {
  for (const [x, y, z] of [...SPAWN[0], ...SPAWN[1], ...SCATTER]) assert.equal(blocked(x, y, z, TALL), -1, `${x},${y},${z}`);
  const K = (b) => [...b.a, ...b.b, b.k].join(), all = new Set(BOXES.map(K)), off = BOXES.filter((b) => !['board'].includes(b.k) && !all.has(K({ a: [-b.b[0], b.a[1], -b.b[2]], b: [-b.a[0], b.b[1], -b.a[2]], k: b.k }).replace(/-0(?=,)/g, '0')) && !all.has([-b.b[0], b.a[1], -b.b[2], -b.a[0], b.b[1], -b.a[2], b.k].map((v) => (v === 0 ? 0 : v)).join())); if (MAPS[id].one) assert.ok(off.length > BOXES.length * 0.9, 'sân lệch thì gần như không khối nào có bản lật'); else assert.deepEqual(off, []);
  for (const [x, y, z] of SCATTER) assert.ok(path(...SPAWN[0][3], x, y, z).length > 2, 'không có đường tới ' + [x, y, z]); assert.ok(nav().open.some((v) => v.y > (id === 'bay' ? 1.7 : 3.4)), 'có chỗ cao đứng được'); if (id !== 'nga') for (const a of SPAWN[0]) for (const b of SPAWN[1]) assert.ok(!sees(a[0], a[1] + 1.5, a[2], b[0], b[1] + 1.5, b[2]), 'nhà này không nhìn thẳng sang nhà kia');
  } finally { useMap('nga'); }
});
test('fps đi lại: không xuyên tường, lên được cầu thang, nhảy lên được thùng, cúi chui thì không bật dậy vào trần', () => {
  const p = { x: -10, y: 0, z: -3, vx: 0, vy: 0, vz: 0, air: false, low: false }; for (let i = 0; i < 60; i++) walk(p, 0, -1, 5.2, false, false, DT); assert.ok(p.z > -4.7, 'chặn ở tường quán ' + p.z);
  Object.assign(p, { x: -7.5, y: 0, z: -16.9, vx: 0, vz: 0 }); for (let i = 0; i < 44; i++) walk(p, -1, 0, 5.2, false, false, DT); assert.ok(p.y > 3.5, 'cầu thang ' + p.y); for (let i = 0; i < 25; i++) walk(p, 0, 1, 5.2, false, false, DT); assert.ok(Math.abs(p.y - 3.6) < 0.01 && p.z > -14, 'ra sân thượng');
  const b = BOXES.find((q) => q.k === 'crate' && q.a[1] === 0 && q.a[0] === -27.2); Object.assign(p, { x: b.a[0] - 1.2, y: 0, z: (b.a[2] + b.b[2]) / 2, vx: 0, vz: 0, air: false }); for (let i = 0; i < 30; i++) walk(p, 1, 0, 5.2, i === 2, false, DT); assert.ok(p.y > 1.1 || p.x > b.b[0], 'nhảy lên thùng ' + p.y);
});
test('fps bắn: tường chặn đạn, trúng đầu đau hơn, đồng đội không trúng, hết máu thì hồi sinh được che chở', () => {
  assert.ok(ray(-12, 1.5, 0, 0, 0, -1, 50) < 5.1); assert.equal(HIT.ax, 2);
  const d = dir(0, 0), A = { x: 5, y: 0, z: 0 }; assert.equal(strike(0, 1.24, 0, d, A)[1], 1); assert.equal(strike(0, 0.6, 0, d, A)[1], 0); assert.equal(strike(0, 1.24, 1.2, d, A), null); assert.equal(strike(0, 1.55, 0, d, { ...A, low: true }), null, 'cúi thì né được đạn ngang đầu');
  const M = calm(4), [a, b, c] = M.men; M.shot(a, 'ar', [1, 0], 0, 1, 0); const H = HP; assert.equal(b.hp, H - GUNS.ar.dmg); M.shot(a, 'ar', [1, 1], 0, 1, 0); assert.equal(b.hp, H - GUNS.ar.dmg - GUNS.ar.head); M.shot(a, 'ar', [2, 1], 0, 1, 0); assert.equal(c.hp, c.max);
  M.shot(a, 'ar', [1, 1], 0, 1, 0); assert.ok(b.dead > 0); assert.equal(M.kills[0], 1); assert.equal(a.hs, 1); const sp = b.sp; go(M, 3.2); assert.equal(b.sp, sp + 1); assert.equal(b.hp, H); assert.ok(b.safe > 0 && b.safe <= SAFE); M.shot(a, 'ar', [1, 1], 0, 1, 0); assert.equal(b.hp, H, 'mới hồi sinh thì chưa bị thương');
});
test('fps liên hạ và chuỗi: đếm đúng, bị hạ thì về 0, người góp nhiều sát thương được hỗ trợ', () => {
  const M = calm(6, { goal: 99 }), [a, b, c, d] = M.men; for (const v of [b, d]) { v.hp = 1; M.shot(a, 'pt', [v.ix, 0], 0, 1, 0); } const e = M.fx.filter((q) => q.k === 'kill'); assert.deepEqual(e.map((q) => [q.m, q.s, q.one]), [[1, 1, 1], [2, 2, 0]]);
  const f = M.men[5]; M.shot(c, 'ar', [5, 1], 0, 1, 0); M.shot(a, 'ar', [5, 1], 0, 1, 0); const k = M.fx.at(-1); assert.deepEqual([k.m, k.s, k.as], [3, 3, [2]]); assert.equal(c.as, 1); assert.ok(f.dead > 0); go(M, 3.2); b.safe = 0; a.hp = 5; M.shot(b, 'ar', [0, 0], 0, 1, 0); assert.equal(M.fx.at(-1).cut, 3); assert.equal(a.streak, 0); assert.equal(a.best, 3);
});
test('fps lựu đạn: nảy rồi nổ, sau tường thì an toàn, mỗi mạng một quả; dao đâm lưng hạ luôn', () => {
  const M = calm(4), [a, b, , d] = M.men; place(a, 2.5, 0, 15); place(b, 2.5, 0, 7.5); place(d, 6, 0, 9.2); M.toss(a, 2.5, 1.5, 15, dir(-Math.PI / 2, 0.1), 0.5); assert.equal(M.nades.length, 1); M.toss(a, 2.5, 1.5, 15, dir(0, 0), 1); assert.equal(M.nades.length, 1, 'chỉ một quả mỗi loại'); go(M, 2.2); assert.equal(M.nades.length, 0); const q = M.fx.find((e) => e.k === 'boom'); assert.ok(q && q.y < 1.6, 'nổ gần đất'); assert.ok(b.hp < b.max); assert.equal(d.hp, d.max, 'trong quán, có tường che');
  const N = calm(2); place(N.men[0], 0, 0, 10); place(N.men[1], 1, 0, 10); N.stab(N.men[0], 1, true); assert.ok(N.men[1].dead > 0); const O = calm(2); place(O.men[0], 0, 0, 10); place(O.men[1], 9, 0, 10); O.stab(O.men[0], 1, true); assert.equal(O.men[1].hp, O.men[1].max, 'xa quá không đâm tới');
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
    M.t = 1; const foe = M.men.find((q) => q.team !== p.team); foe.safe = 0; const c = [[1, 1, 0, [foe.ix, 0], 1, 1, 1]]; r.onFast(0, { q: 5, sp: p.sp, p: [1, 0, 12, 0.5, 0, 0, 0], c }); r.onFast(0, { q: 6, sp: p.sp, p: [1, 0, 12, 0.5, 0, 0, 0], c }); assert.equal(foe.hp, foe.max - GUNS.ar.dmg); assert.equal(p.x, 1); r.onFast(0, { q: 4, sp: p.sp, p: [9, 0, 12, 0, 0, 0, 0] }); assert.equal(p.x, 1, 'gói tới muộn thì bỏ'); r.onFast(0, { q: 7, sp: p.sp - 1, p: [9, 0, 12, 0, 0, 0, 0] }); assert.equal(p.x, 1, 'vị trí của mạng trước thì bỏ'); r.onFast(0, { q: 8, p: ['a', null], c: [[2, 1, 0, [99, 1]], 'x', null].filter(Boolean) });
  } finally { r.destroy(); }
});
test('fps đủ hình: súng, nhân vật, ánh sáng sân, tổng dung lượng tải vừa phải', () => {
  const D = new URL('../public/img/fps/', import.meta.url), L = ['level.bin.gz', 'units.bin.gz', 'lm.webp', 'signs.webp', ...[...WKEYS, ...Object.keys(GEAR).filter((k) => k !== 'none'), ...Object.keys(ARMOR)].map((k) => `w_${k}.webp`), ...'brick plaster siding wood road pave cobble grass tile stone'.split(' ').map((k) => `t_${k}.webp`)]; let n = 0; for (const f of L) { assert.ok(existsSync(new URL(f, D)), f); n += statSync(new URL(f, D)).size; } assert.ok(n < 6.1e6, 'tổng ' + n); const z = ['level_trai.bin.gz', 'lm_trai.webp'].reduce((a, f) => a + statSync(new URL(f, D)).size, 0); assert.ok(z < 2.2e6, 'sân zombie chỉ tải khi chọn ' + z); for (const id of Object.keys(MAPS)) assert.ok(existsSync(new URL(`map_${id}.webp`, D)), 'ảnh chọn sân ' + id); for (const id of ['dai', 'hoc', 'vien', 'pho', 'ga', 'gau', 'mua', 'keo', 'ruong', 'bay']) { const k = [`level_${id}.bin.gz`, `lm_${id}.webp`, 'signs2.webp', 'signs3.webp'].reduce((a, f) => a + statSync(new URL(f, D)).size, 0); assert.ok(k < 3.8e6, `${id} ${k}`); } assert.ok(Math.abs(turn(3, -3)) < 0.3);
});
test('fps tủ súng: luật trận khoá đúng ô súng, bắn chùm không vượt số viên, bắn xa yếu dần', () => {
  const K = (r, k) => kitOf(r, k), rest = ['kn', ['nade'], 'zc', 'none', 'none', 'none', 'none', 'pum', 'sn']; assert.deepEqual(K('all', ['sg', 'rv']), ['sg', 'rv', ...rest]); assert.deepEqual(K('all', ['pt', 'zz', 'ar', ['zz', 'ic', 'ic', 'fl', 'sk', 'nade'], 'kn', 'zc']).slice(0, 3), ['ar', 'pt', 'kn']); const bag = K('all', ['ar', 'pt', 'pn', ['zz', 'ic', 'ic', 'fl', 'sk', 'nade'], 'zs', 'boot']); assert.equal(bag[3].length, BAG); assert.equal(new Set(bag[3]).size, BAG); assert.deepEqual([bag[2], bag[4], bag[5]], ['pn', 'zs', 'boot']);
  assert.deepEqual(K('pt', ['sg', 'rv']).slice(0, 2), [null, 'rv']); assert.deepEqual(K('sn', null).slice(0, 2), ['sn', null]); assert.deepEqual(K('kn', ['ar', 'pt']).slice(0, 2), [null, null]);
  for (const k of [...MAIN, ...SIDE]) { const G = GUNS[k]; assert.ok(WKEYS.includes(k) && G.mag && G.load && G.name); const near = G.dmg * (G.n || 1) * falloff(G, 3), t = (Math.ceil(HP / near) - 1) * G.gap; assert.ok(t >= 0 && t < 1.7, `${k} hạ ở gần mất ${t}s`); assert.ok(falloff(G, 70) <= falloff(G, 5)); }
  assert.ok(!PRICE.ar && !PRICE.pt, 'súng đầu tiên miễn phí');
  const M = calm(2), [a, b] = M.men; place(a, 0, 0, 0); place(b, 3, 0, 0); b.hp = 1e4; const h0 = b.hp; M.blast(a, 'sg', [[1, 50, 50]], 3, 1, 0); assert.equal(h0 - b.hp, GUNS.sg.n * GUNS.sg.dmg); M.blast(a, 'ar', [[1, 5, 0]], 3, 1, 0); assert.equal(h0 - b.hp, GUNS.sg.n * GUNS.sg.dmg, 'súng thường không bắn chùm được');
});
test('fps phòng: súng đã chọn theo vào trận, không bắn được súng ngoài túi, đổi súng có từ lần hồi sinh sau', () => {
  const r = room(1); r.action(0, { a: 'kit', k: ['sm', 'rv'] }); assert.deepEqual(r.picks()[0].kit.slice(0, 2), ['sm', 'rv']); r.action(0, { a: 'conf', rule: 'hack', goal: 7, time: 1 }); const v = r.viewFor('p0').fp; assert.equal(v.rule, 'all'); assert.equal(v.goal, 0); r.action(0, { a: 'conf', goal: 15, time: 180 }); assert.equal(r.viewFor('p0').fp.aim, 15);
  assert.equal(r.start(), null); const M = r.match, me = M.men.find((p) => !p.bot); assert.deepEqual(me.kit.slice(0, 2), ['sm', 'rv']); assert.equal(M.goal, 15); assert.equal(M.time, 180); M.t = 1; const w = (k) => WKEYS.indexOf(k); assert.ok(r.may(me, w('sm')) && r.may(me, w('rv')) && !r.may(me, w('sn')));
  r.onFast(0, { q: 1, sp: me.sp, p: [me.x, me.y, me.z, 0, 0, 0, w('sm')], c: [[1, 7, ['mg', 'pt', 'sp', ['fl', 'ic'], 'zc', 'none']]] }); assert.deepEqual(me.kit.slice(0, 2), ['sm', 'rv'], 'đang chơi thì giữ súng cũ'); me.safe = 0; M.hurt(me, 500, null, 0, 'ar', 0, 0); go(M, 4); assert.deepEqual(me.kit.slice(0, 4), ['mg', 'pt', 'sp', ['fl', 'ic']], 'hồi sinh cầm súng mới'); r.destroy();
});
test('fps luật riêng: chỉ súng lục, chỉ bắn tỉa, chỉ dao thì bot vẫn đánh ra kết quả', () => {
  for (const rule of Object.keys(RULES).slice(1)) { const M = new Match(Array.from({ length: 6 }, (_, i) => ({ hero: CHARS[i], team: i % 2 })), Array(6).fill(true), { rnd, rule, goal: 15 }); let n = 0; while (M.over < 0 && n++ < 30 * 400) M.step(); assert.ok(M.over >= 0 && Math.max(...M.kills) >= 10, `${rule} ${M.kills}`); const W = new Set(M.men.flatMap((p) => Object.keys(p.kw))); NADES.forEach((k) => W.delete(k)); assert.ok([...W].every((k) => (rule === 'kn' ? KNIFE.includes(k) : rule === 'sn' ? k === 'sn' : SIDE.includes(k))), `${rule}: ${[...W]}`); }
});

test('fps nhân vật: chỉ khác hình dáng, ai cũng cùng máu và tốc độ; chưa mua thì là Heo Pum', () => {
  const M = calm(8); assert.ok(M.men.every((p) => p.max === HP && M.pace(p, 'ar') === GUNS.ar.speed)); assert.ok(!PRICE[CHARS[0]] && CHARS.slice(1).every((h) => PRICE[h] > 0)); const r = room(2); assert.deepEqual(r.picks().slice(0, 2).map((x) => x.hero), ['heo', 'heo']); r.destroy();
});
test('fps giáp: món nào cũng có được có mất, đỡ đúng số ghi, dao đánh xuyên, luật chỉ dao thì cất giáp', () => {
  const good = { body: -1, head: -1, sp: 1, load: -1, draw: -1, spare: 1, ward: 1, spike: 1 }; assert.deepEqual(Object.keys(ARMOR), [...BODYS, ...HEADS, ...ZARMS]);
  for (const [k, A] of Object.entries(ARMOR)) { assert.ok(PRICE[k] > 0 && A.name, k); const v = Object.keys(good).filter((f) => A[f]).map((f) => (f === 'ward' || f === 'spike' ? 1 : (A[f] - 1) * good[f])); assert.ok(v.some((x) => x > 0), k + ' phải có lợi'); if (k !== 'dan') assert.ok(v.some((x) => x < 0), k + ' phải có hại'); }
  const kit = (b, h, z) => ['ar', 'pt', 'kn', ['nade'], 'zc', 'none', b, h, z], M = new Match([{ hero: 'heo', team: 0 }, { hero: 'heo', team: 1, kit: kit('dong', 'lac', 'toi') }], [false, false], { rnd }), [a, b] = M.men; M.t = 1; a.safe = b.safe = 0; const hit = (w, h) => { b.hp = b.max = 1e4; a.safe = b.safe = 0; M.hurt(b, 100, a, h, w, 0, 0); return Math.round(1e4 - b.hp); };
  assert.equal(hit('ar', 0), Math.round(100 * ARMOR.dong.body)); assert.equal(hit('ar', 1), Math.round(100 * ARMOR.lac.head)); assert.equal(hit('kn', 0), 100); assert.ok(Math.abs(M.pace(b, 'ar') - GUNS.ar.speed * ARMOR.dong.sp * ARMOR.lac.sp) < 1e-9);
  assert.deepEqual(openArmor(M.snap().m[1][18]), ['dong', 'lac', '']); assert.equal(M.snap().m[0][18], 0); assert.deepEqual(kitOf('kn', kit('dong', 'lac', 'toi')).slice(6, 9), ['dong', 'lac', 'toi']); assert.deepEqual(kitOf('all', ['ar', 'pt', 'kn', [], 'zc', 'none', 'lac', 'dong', 'tre']).slice(6, 9), ['none', 'none', 'none'], 'món sai chỗ thì bỏ');
  assert.equal(armorOf(kit('dong', 'lac', 'dan'), true).body, 1); assert.deepEqual(openArmor(packArmor(kit('dong', 'lac', 'dan'), true)), ['', '', 'dan']);
});
test('fps giáp zombie: Áo Tỏi đỡ đúng một cú cào mỗi hiệp, Giáp Sầu Riêng làm zombie lại gần chậm chân, hoá zombie thì hết giáp', () => {
  try {
    const M = farm(4, { kit: ['ar', 'pt', 'kn', ['nade'], 'zc', 'none', 'none', 'none', 'toi'] }); M.zPick(); const z = M.men.find((p) => p.zom), a = M.men.find((p) => !p.zom && !p.vip); z.safe = z.wake = 0; place(z, 0, 0, 10); place(a, 1.2, 0, 10); a.safe = 0; M.stab(z, a.ix, false); assert.ok(!a.zom, 'cú đầu được đỡ'); assert.ok(M.fx.some((e) => e.k === 'ward')); assert.equal(M.pace(a, 'ar'), GUNS.ar.speed, 'tỏi rụng thì hết nặng'); M.zRound(); assert.equal(a.ward, 1, 'hiệp sau có lại'); M.zPick(); M.men.forEach((p) => { p.zom = p === z ? 2 : 0; p.vip = 0; p.team = p === z ? 1 : 0; }); a.ward = 0; z.safe = z.wake = 0; place(z, 0, 0, 10); place(a, 1.2, 0, 10); a.vip = 0; a.safe = 0; M.stab(z, a.ix, false); assert.ok(a.zom, 'cú sau thì lây'); M.step(); assert.equal(M.snap().m[a.ix][18], 0); assert.equal(M.pace(a, 'zc'), M.pace({ ...a, ar: armorOf(null) }, 'zc'));
    const N = farm(4, { kit: ['ar', 'pt', 'kn', ['nade'], 'zc', 'none', 'none', 'none', 'gai'] }); N.zPick(); const y = N.men.find((p) => p.zom), b = N.men.find((p) => !p.zom); N.men.forEach((p, i) => place(p, -20 + i * 6, 0, -12)); place(y, 0, 0, 10); place(b, 2, 0, 10); N.step(); assert.ok(y.slow > 0); assert.equal(b.slow, 0);
  } finally { useMap('nga'); }
});
test('fps choáng, khói, băng: nhìn vào mới loá, khói che mắt, băng làm chậm mà không đau', () => {
  const T = (k) => { const M = calm(4), [a, b, c, d] = M.men; place(a, 0, 0, 15); place(b, 2, 0, 15); b.yaw = Math.PI; place(c, -30, 0, -15); place(d, 30, 0, -15); a.kit[3] = NADES.filter((q) => q !== 'nade'); a.bag = 14; a.yaw = Math.PI; M.toss(a, 0.6, 1.2, 15, dir(-Math.PI / 2, -1.2), 0.35, k); assert.ok(!(a.bag & (1 << NADES.indexOf(k))), 'ném rồi thì hết'); go(M, 2.6); return { M, b, d, e: M.fx.find((q) => q.k === 'boom') }; };
  const F = T('fl'); assert.equal(F.b.hp, F.b.max); const S = T('sk'); assert.equal(S.M.smokes.length, 1); const q = S.M.smokes[0]; assert.ok(inSmoke(q, q.x - 8, 1.2, q.z, q.x + 8, 1.2, q.z)); assert.ok(!inSmoke(q, q.x - 8, 1.2, q.z + 9, q.x + 8, 1.2, q.z + 9)); go(S.M, GUNS.sk.life + 1); assert.equal(S.M.smokes.length, 0, 'khói tan');
  const M = calm(2), [a, b] = M.men; place(a, 0, 0, 15); place(b, 1.5, 0, 15); M.boom({ id: 1, k: 'ic', by: 0, x: 1, y: 0.2, z: 15 }); assert.equal(b.hp, b.max); assert.ok(b.slow > 0); assert.equal(M.snap().m[1][6] & 32, 32);
  const N = calm(2), [x, y] = N.men; place(x, 0, 0, 15); place(y, 4, 0, 15); y.yaw = Math.PI; N.boom({ id: 1, k: 'fl', by: 0, x: 0, y: 1.2, z: 15 }); const hit = N.fx.find((e) => e.k === 'boom').b.find((w) => w[0] === 1); assert.ok(hit && hit[1] > 1, 'nhìn vào thì loá'); y.yaw = 0; N.boom({ id: 2, k: 'fl', by: 0, x: 0, y: 1.2, z: 15 }); const h2 = N.fx.filter((e) => e.k === 'boom').at(-1).b.find((w) => w[0] === 1); assert.ok(!h2 || h2[1] < hit[1] * 0.6, 'quay lưng thì đỡ');
});
const farm = (n = 6, o = {}) => { useMap('trai'); const M = new Match(Array.from({ length: n }, (_, i) => ({ hero: CHARS[i % 10], team: 0, kit: o.kit })), Array(n).fill(!!o.bot), { rnd, mode: 'zombie', goal: 5, ...o }); M.t = 0; return M; };
for (const id of mapsOf('zombie')) test(`fps sân zombie ${id}: chỗ thủ, hộp tiếp tế và chỗ zombie xuất hiện đều đi tới được`, () => {
  useMap(id); try { for (const q of [...DROPS, ...ZSPAWN]) assert.equal(blocked(q[0], q[1], q[2], TALL), -1, String(q)); for (const q of [...DROPS, ...ZSPAWN, ...HOLDS.map((h) => h.p || h)]) assert.ok(path(0, 0, 8, q[0], q[1], q[2]).length > 1, 'không tới được ' + q); } finally { useMap('nga'); }
});
test('fps zombie: chọn zombie và Hero, cào là lây, Hero có máu, bắn thì lùi, bị hạ thì sống lại đầy máu như cũ', () => {
  try {
    const M = farm(6); assert.equal(M.snap().z.p, 0); assert.ok(M.men.every((p) => !p.zom)); M.hurt(M.men[1], 50, M.men[0], 0, 'ar', 0, 0); assert.equal(M.men[1].hp, M.men[1].max, 'lúc chuẩn bị không ai đau'); M.Z.left = 0; M.step(); const Z = M.men.filter((p) => p.zom), V = M.men.find((p) => p.vip), H = M.men.filter((p) => !p.zom && !p.vip); assert.equal(Z.length, ZFIRST(6)); assert.ok(V && V.kit[0] === 'hr' && V.max > 200); assert.ok(M.fx.some((e) => e.k === 'pick'));
    const [z] = Z, [a, b] = H, z2 = a; Z.forEach((p) => { p.safe = p.wake = 0; }); place(z, 0, 0, 10); place(a, 1.2, 0, 10); a.safe = 0; M.stab(z, a.ix, false); assert.ok(a.zom, 'một cú là lây'); assert.ok(a.max < z.max, 'người bị lây ít máu hơn zombie đầu'); assert.equal(z.inf, 1); assert.ok(M.snap().m[a.ix][6] & 128);
    place(V, 1.2, 0, 10); V.safe = 0; M.stab(z, V.ix, false); assert.ok(!V.zom && V.hp < V.max, 'Hero chỉ mất máu'); for (let i = 0; i < 12; i++) { V.safe = 0; M.stab(z, V.ix, false); } assert.ok(V.zom, 'Hero hết máu cũng thành zombie');
    z2.safe = 0; const h0 = z2.hp; M.shot(b, 'ar', [z2.ix, 0], 0, 1, 0); assert.equal(h0 - z2.hp, GUNS.ar.dmg); assert.ok(M.fx.at(-1).q > 0, 'có lực đẩy'); const m0 = z2.max; z2.hp = 1; M.shot(b, 'ar', [z2.ix, 0], 0, 1, 0); assert.ok(z2.dead > 0); assert.equal(b.k, 1); go(M, 9); assert.ok(!z2.dead && z2.zom && z2.max >= m0 && z2.hp === z2.max, 'sống lại đầy máu');
    M.Z.drops.fill(0); const d = DROPS[0]; place(b, d[0], d[1], d[2]); b.bag = 0; M.step(); assert.ok(b.bag > 0, 'nhặt hộp thì đầy balo'); assert.ok(M.Z.drops[0] > 0);
    M.Z.left = 0; M.step(); assert.deepEqual(M.Z.won, [1, 0]); assert.equal(b.live, 1); M.Z.left = 0; M.step(); assert.equal(M.Z.n, 2); assert.ok(M.men.every((p) => !p.zom && !p.dead));
  } finally { useMap('nga'); }
});
test('fps phóng tới: chỉ zombie có, có hồi chiêu, tin tới được máy khác; hiệp hết người thì zombie thắng', () => {
  try {
    const M = farm(4); M.men.forEach((q, i) => { q.was = i === 3 ? -5 : 5; }); M.Z.left = 0; M.step(); for (const q of M.men) { q.cd = 0; assert.equal(M.skill(q), !!q.zom); assert.equal(q.cd, q.zom ? LUNGE.cd : 0); assert.equal(M.skill(q), false, 'đang hồi'); }
    M.step(); M.step(); const L = JSON.parse(JSON.stringify(M.snap())).e.filter((e) => e.k === 'skill'); assert.equal(L.length, 1, 'tin còn trong hình trận gửi đi'); assert.equal(L[0].o.length, 3); M.men.filter((q) => !q.zom).forEach((q) => M.zTurn(q, M.men[3])); M.step(); assert.deepEqual(M.Z.won, [0, 1]);
  } finally { useMap('nga'); }
});
test('fps zombie: bot tự chơi hết các hiệp, không kẹt tường, hình trận gọn; phòng chia điểm nửa trên nửa dưới', () => {
  try {
    for (const [n, lv] of [[8, 1], [4, 0], [16, 1]]) { const M = farm(n, { bot: 1, lv, goal: 3, rt: 70 }); let big = 0, bad = 0; for (let i = 0; i < 30 * 400 && M.over < 0; i++) { M.step(); for (const p of M.men) if (!p.dead && (blocked(p.x, p.y, p.z, 1.1, 0.3) >= 0 || Math.abs(p.x) > XM || Math.abs(p.z) > ZM)) bad++; if (i % 40 === 0) big = Math.max(big, JSON.stringify(M.snap()).length); } assert.ok(M.over >= 0); assert.equal(M.Z.won[0] + M.Z.won[1], 3); assert.equal(bad, 0); assert.ok(big < (n > 10 ? 4600 : 3200), 'hình trận ' + big); }
    const r = room(2); assert.equal(r.action(0, { a: 'conf', mode: 'zombie', n: 2, zr: 3, zt: 70 }), null); assert.equal(r.conf().seats, 4); assert.equal(r.start(), null); assert.ok(r.match.Z); assert.equal(r.match.goal, 3); r.destroy();
  } finally { useMap('nga'); }
});

test('Súng máy: đánh zombie đau hơn, đánh người thì như số ghi; đều phải mua và chạy chậm hơn Cà Rốt', () => {
  assert.equal(MGS.length, 5); assert.equal(GUNS.gt.wind > 0, true);
  const hit = (mode, k) => { const M = new Match([{ hero: 'heo', team: 0, kit: kitOf('all', [k]) }, { hero: 'heo', team: 1 }], [false, false], { mode }); const [a, b] = M.men; M.t = 1; a.safe = b.safe = 0; if (M.Z) { M.Z.ph = 'play'; a.zom = a.vip = 0; a.team = 0; b.zom = 1; b.team = 1; b.kit[5] = 'none'; } a.x = 0; a.z = 0; b.x = 3; b.z = 0; b.hp = b.max = 9999; M.shot(a, k, [1, 0], 3, 1, 0); return 9999 - b.hp; };
  for (const k of MGS) { const G = GUNS[k]; assert.ok(MAIN.includes(k) && PRICE[k] && G.zd > 1 && G.speed < GUNS.ar.speed, k); assert.ok(Math.abs(hit('team', k) - G.dmg) < 0.01, k); assert.ok(Math.abs(hit('zombie', k) - G.dmg * G.zd) < 0.01, k); }
  assert.equal(hit('zombie', 'ar'), GUNS.ar.dmg);
});

test('fps zombie: hoá zombie ngay tại chỗ, bị bắn dồn vẫn nhích tới được, lây được người thì khoẻ thêm', () => {
  const M = new Match(Array.from({ length: 6 }, (_, i) => ({ hero: CHARS[i], team: 0 })), Array(6).fill(false), { mode: 'zombie', rnd }); M.t = 0; M.men.forEach((p, i) => { p.x = i * 0.5 - 1; p.z = 8; p.y = 0; }); const at = M.men.map((p) => [p.x, p.y, p.z, p.sp]); M.zPick();
  M.men.forEach((p, i) => assert.deepEqual([p.x, p.y, p.z, p.sp], at[i], 'ai cũng đứng nguyên chỗ cũ')); const z = M.men.find((p) => p.zom), a = M.men.find((p) => !p.zom && !p.vip); assert.equal(M.men.filter((p) => p.zom).length, ZFIRST(M.men.length));
  M.stab(z, a.ix, false); assert.ok(!a.zom, 'đang biến hình thì chưa cào được'); z.wake = 0; a.safe = 0; const m = z.max, b = [a.x, a.z]; M.stab(z, a.ix, false); assert.ok(a.zom && z.max > m); assert.deepEqual([a.x, a.z], b, 'người bị lây cũng ở nguyên chỗ');
  const c = M.men.find((p) => !p.zom), q = []; z.safe = 0; z.grit = 0; for (let i = 0; i < 40; i++) { z.hp = 9999; M.shot(c, 'mg', [z.ix, 0], 0, 1, 0); q.push(M.fx.filter((e) => e.k === 'hurt').at(-1).q); } assert.ok(q.at(-1) < q[0] * 0.85, 'đẩy lùi giảm dần khi bị bắn dồn');
});

test('fps zombie: bot cũng hết đạn như người, hộp tiếp tế cho đầy lại', () => {
  const M = new Match(Array.from({ length: 4 }, (_, i) => ({ hero: CHARS[i], team: 0 })), Array(4).fill(true), { mode: 'zombie', rnd }), p = M.men[0]; let n = 0; p.B.mag = 0; while (p.B.w !== p.kit[1] && n++ < 50) { M.zMag(p); if (p.B.w !== p.kit[1]) p.B.mag = 0; } assert.ok(n > 1 && n < 12 && p.B.need, 'cạn đạn súng chính thì đổi súng lục'); M.zFill(p); assert.ok(!p.B.need && p.B.mag > 0 && p.B.w === p.kit[0]);
});

test('fps sân: màn hình đổi sang sân khác giữa trận thì trận vẫn tính theo sân của mình', () => {
  try {
    for (const [mode, map] of [['zombie', 'trai'], ['team', 'nga']]) { const M = new Match(Array.from({ length: 2 }, (_, i) => ({ hero: CHARS[i], team: i })), [false, false], { mode, rnd }), box = BOXES; useMap(map === 'trai' ? 'nga' : 'trai'); assert.notEqual(BOXES, box); M.step(); assert.equal(M.map, map); assert.equal(BOXES, box); }
  } finally { useMap('nga'); }
});

test('fps đường đi của bot: tính dần từng chút, đổi sân giữa chừng vẫn ra đúng', async () => {
  const src = new URL('../public/game/fps-map.js?rieng', import.meta.url), G = await import(src.href); G.useMap('vien'); assert.equal(G.warmNav(1), false); G.useMap('nga'); assert.equal(G.warmNav(1), false); G.useMap('vien'); let n = 0; while (!G.warmNav(20)) n++; assert.ok(n > 1);
  useMap('vien'); try { const a = G.nav(), b = nav(); assert.equal(a.open.length, b.open.length); assert.deepEqual(a.V.map((v) => v.to.length), b.V.map((v) => v.to.length)); } finally { useMap('nga'); }
});

// ---------- 💣 C4 ----------
const bomb = (n = 4, o = {}) => { const M = new Match(Array.from({ length: n }, (_, i) => ({ hero: CHARS[i], team: i % 2 })), Array(n).fill(false), { mode: 'c4', goal: 3, time: 100, rnd, ...o }); go(M, 6); return M; };
const plant = (M, i = 0) => { const p = M.men[M.C.b.by], s = sitesOf(M.C.atk)[i]; place(p, ...s); M.cUse(p, 1); go(M, C4.plant + 0.1); return p; };

test('fps chọn sân: chủ phòng đổi được, khách thì không; sân đấu và sân zombie nhớ riêng; ngẫu nhiên thì không trùng ván trước', () => {
  const r = room(2), seen = []; try {
    assert.equal(r.conf().map, 'nga'); assert.equal(typeof r.action(1, { a: 'conf', map: 'dai' }), 'string'); assert.equal(r.conf().map, 'nga'); r.action(0, { a: 'conf', map: 'dai' }); r.action(0, { a: 'conf', mode: 'c4' }); assert.equal(r.conf().map, 'dai', 'đổi chế độ đấu vẫn giữ sân');
    r.action(0, { a: 'conf', mode: 'zombie' }); assert.equal(r.conf().map, 'trai'); r.action(0, { a: 'conf', map: 'dai' }); assert.equal(r.conf().map, 'trai', 'sân đấu không dùng cho zombie'); r.action(0, { a: 'conf', map: 'vien' }); assert.equal(r.start(), null); assert.deepEqual([r.match.map, r.viewFor('p1').fp.map], ['vien', 'vien']); r.action(0, { a: 'conf', mode: 'solo' });
    r.meta.c = { mode: 'zombie', maps: { zom: 'any' } }; for (let i = 0; i < 6; i++) { r.begin(); seen.push(r.match.map); } seen.forEach((m, i) => { assert.ok(mapsOf('zombie').includes(m)); assert.notEqual(m, seen[i - 1]); });
  } finally { r.destroy(); useMap('nga'); }
});
test('C4: hai điểm đặt đi tới được, rộng chỗ, đội giữ ở gần hơn', () => {
  for (const id of mapsOf('c4')) { useMap(id); for (const a of [0, 1]) for (const [i, s] of sitesOf(a).entries()) { const one = MAPS[id].one, home = SPAWN[one ? 1 : 1 - a][3], from = SPAWN[one ? 0 : a][3]; for (const h of [home, from]) assert.ok(path(...h.slice(0, 3), ...s).length > 5); assert.ok(blocked(...s, TALL) < 0); assert.equal(siteAt(a, s[0] + 1, s[1], s[2]), i); one || assert.equal(siteAt(1 - a, ...s), -1); assert.ok(Math.hypot(home[0] - s[0], home[2] - s[2]) + 10 < Math.hypot(from[0] - s[0], from[2] - s[2]), 'đội giữ ở gần hơn'); } } useMap('nga');
});

test('C4: chỉ người mang, đứng đúng vòng mới đặt được; nhúc nhích là phải làm lại; đặt xong 30 giây thì nổ', () => {
  const M = bomb(), p = M.men[M.C.b.by], mate = M.men.find((q) => q.team === p.team && q !== p); assert.equal(M.C.ph, 'play'); assert.equal(p.team, M.C.atk);
  M.cUse(p, 1); assert.equal(p.use, 0, 'chưa tới điểm'); place(mate, ...sitesOf(M.C.atk)[0]); M.cUse(mate, 1); assert.equal(mate.use, 0, 'không mang C4'); place(mate, -30, 0, 5);
  place(p, ...sitesOf(M.C.atk)[1]); M.cUse(p, 1); go(M, 2); p.x += 1; go(M, 0.1); assert.equal(p.use, 0); assert.equal(M.C.b.s, 0);
  plant(M, 1); assert.equal(M.C.b.s, 2); assert.equal(M.C.b.i, 1); assert.equal(M.C.ph, 'set'); assert.equal(p.set, 1); place(p, -30, 0, 0); go(M, C4.fuse - 1); assert.equal(M.C.ph, 'set'); go(M, 1.2); assert.equal(M.C.why, 'boom'); assert.deepEqual(M.C.won, [1, 0]); assert.ok(!p.dead);
});

test('C4: gỡ mất 6 giây, phải lại sát; hạ hết đội đặt rồi vẫn phải gỡ', () => {
  const M = bomb(), p = plant(M), d = M.men.find((q) => q.team !== M.C.atk), b = M.C.b; place(d, b.x + 3, 0, b.z); M.cUse(d, 1); assert.equal(d.use, 0);
  M.men.filter((q) => q.team === M.C.atk).forEach((q) => M.die(q, d, 0, 'ar')); go(M, 0.2); assert.equal(M.C.ph, 'set', 'hết người đặt mà C4 còn đó'); assert.ok(p.dead > 0);
  place(d, b.x + 0.8, 0, b.z); M.cUse(d, 1); go(M, C4.fix - 0.3); assert.equal(M.C.ph, 'set'); go(M, 0.5); assert.equal(M.C.why, 'fix'); assert.equal(M.C.last, d.team); assert.equal(d.fix, 1);
});

test('C4: người mang bị hạ thì rơi C4, đồng đội nhặt được, đội kia thì không; một mạng mỗi hiệp', () => {
  const M = bomb(), p = M.men[M.C.b.by], mate = M.men.find((q) => q.team === p.team && q !== p), foe = M.men.find((q) => q.team !== p.team); place(p, 0, 0, -8); go(M, 0.1); M.hurt(p, 999, foe, 0, 'ar', 0, 0); assert.equal(M.C.b.s, 1); place(foe, 0, 0, -8); go(M, 5); assert.equal(M.C.b.s, 1); assert.ok(p.dead > 0, 'không hồi sinh giữa hiệp');
  place(mate, 0, 0, -8); go(M, 0.1); assert.equal(M.C.b.by, mate.ix); assert.equal(M.snap().m[mate.ix][6] & 2048, 2048); go(M, 95.5); assert.equal(M.C.why, 'time'); go(M, C4.end); assert.equal(M.C.n, 2); assert.ok(M.men.every((q) => !q.dead && q.hp === q.max));
});

test('C4: đổi phe trước hiệp thứ (số hiệp cần thắng), đủ hiệp thì hết trận; giờ chuẩn bị không ai đau', () => {
  const M = bomb(2, { goal: 3 }), atk = []; assert.equal(M.C.atk, 0); for (let k = 0; k < 5 && M.over < 0; k++) { atk.push(M.C.atk); const l = M.men[k % 2 ? 0 : 1], w = M.men[k % 2 ? 1 : 0]; assert.equal(M.C.ph, 'play'); M.die(l, w, 0, 'ar'); go(M, C4.end + 0.3); if (M.over < 0) { assert.equal(M.C.ph, 'prep'); assert.equal(M.hurt(M.men[0], 50, M.men[1], 0, 'ar', 0, 0), false); go(M, C4.prep); } }
  assert.deepEqual(atk, [0, 0, 1, 1, 1]); assert.deepEqual(M.C.won, [3, 2]); assert.equal(M.over, 0); assert.deepEqual(M.summary().won, [3, 2]);
});

test('C4: bot tự đặt, tự gỡ và chơi hết trận; hai phe không lệch quá', () => {
  const why = {}, w = [0, 0]; for (let g = 0; g < 14; g++) { const M = new Match(Array.from({ length: 6 }, (_, i) => ({ hero: CHARS[(i + g) % 10], team: i % 2 })), Array(6).fill(true), { mode: 'c4', goal: 4, time: 100, rnd }); let ph = '', i = 0; while (M.over < 0 && i++ < 45000) { M.step(); if (M.C.ph !== ph) { ph = M.C.ph; if (ph === 'end') { why[M.C.why] = (why[M.C.why] || 0) + 1; w[M.C.last === M.C.atk ? 0 : 1]++; } } } assert.ok(M.over >= 0, 'trận phải kết thúc'); }
  assert.ok(why.fix > 0 && why.kill > 0, JSON.stringify(why)); const r = w[0] / (w[0] + w[1]); assert.ok(r > 0.3 && r < 0.7, `phe đặt thắng ${r}`);
});

test('fps va chạm: người là vật cản, chạy thẳng thì khựng, lệch thì trượt vòng, đứng yên không bị xô, chồng nhau thì tách ra', () => {
  const at = (x, z) => ({ x, y: 0, z, vx: 0, vy: 0, vz: 0, air: false, low: false }), gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z); useMap('nga');
  const a = at(-29, 3), b = at(-26, 3); let m = 9; for (let i = 0; i < 90; i++) { walk(a, 1, 0, 5.2, false, false, DT, [a, b]); m = Math.min(m, gap(a, b)); } assert.ok(m > BODY - 0.02 && a.x < b.x, 'không xuyên qua'); assert.equal(b.x, -26);
  const c = at(-29, 3.3); m = 9; for (let i = 0; i < 60; i++) { walk(c, 1, 0, 5.2, false, false, DT, [c, b]); m = Math.min(m, gap(c, b)); } assert.ok(c.x > -24 && m > BODY - 0.02, 'lệch vai thì lách qua được');
  const d = at(-29, 3); for (let i = 0; i < 90; i++) walk(d, 1, 0, 5.2, false, false, DT, [{ ...b, dead: 2 }]); assert.ok(d.x > -24, 'người đã bị hạ thì không cản');
  const e = at(-26, 3.2); for (let i = 0; i < 30; i++) walk(e, 0, 0, 5.2, false, false, DT, [b]); assert.ok(gap(e, b) >= BODY - 0.31);
  const f = at(-27, 3); f.kx = 17; for (let i = 0; i < 20; i++) { walk(f, 0, 0, 5, false, false, DT, [b]); assert.ok(gap(f, b) > BODY - 0.05, 'lao nhanh cũng không xuyên'); }
});
test('fps va chạm: bot không xuyên nhau, không kẹt cửa ở mọi sân; cây thông và cột đèn cũng chặn', () => {
  for (const [mode, map] of [['team', 'dai'], ['c4', 'dai'], ['zombie', 'vien'], ['zombie', 'hoc']]) {
    const M = new Match(Array.from({ length: 8 }, (_, i) => ({ hero: CHARS[i], team: i % 2 })), Array(8).fill(true), { mode, map, goal: 3, time: 60, rnd: ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(5) }); let deep = 0, n = 0, far = 0; const was = M.men.map((p) => [p.x, p.z]);
    for (let i = 0; i < 30 * 60 && M.over < 0; i++) { M.step(); for (const p of M.men) { far += Math.min(1, Math.hypot(p.x - was[p.ix][0], p.z - was[p.ix][1])); was[p.ix] = [p.x, p.z]; for (const o of M.men) if (o.ix > p.ix && !p.dead && !o.dead && Math.abs(p.y - o.y) < 1.5) { n++; if (Math.hypot(p.x - o.x, p.z - o.z) < BODY - 0.2) deep++; } } }
    assert.ok(deep / n < 0.004, `${map}: chồng nhau ${deep}/${n}`); assert.ok(far > 250, `${map}: bot vẫn chạy ${far | 0} m`);
  }
  const hit = (map, x, z) => { useMap(map); const p = { x: x - 3, y: 0, z, vx: 0, vy: 0, vz: 0, air: false, low: false }; for (let i = 0; i < 60; i++) walk(p, 1, 0, 5, false, false, DT); return x - p.x; };
  try { assert.ok(hit('dai', -28, 14.4) > 1.3, 'thông'); for (const id of ['vien', 'hoc', 'cang']) { useMap(id); const b = BOXES.find((q) => q.k === 'P den'); if (b) assert.ok(hit(id, (b.a[0] + b.b[0]) / 2, (b.a[2] + b.b[2]) / 2) > 0.4, id + ' cột đèn'); } } finally { useMap('nga'); }
});
test('fps đông người: 5v5 và Zombie 16 người đủ chỗ đứng riêng, chọn được ở phòng chờ, đấu đơn giữ 8', () => {
  for (const [mode, map] of [['team', 'nga'], ['team', 'dai'], ['c4', 'nga'], ['c4', 'dai'], ...mapsOf('zombie').map((m) => ['zombie', m])]) for (let k = 0; k < 12; k++) {
    const N = mode === 'zombie' ? 16 : 10, M = new Match(Array.from({ length: N }, (_, i) => ({ hero: CHARS[i % 10], team: i % 2 })), Array(N).fill(true), { mode, map, goal: 3, time: 60, rnd });
    for (const p of M.men) { assert.equal(blocked(p.x, p.y, p.z, TALL), -1, `${map}: kẹt trong vật`); for (const o of M.men) if (o.ix > p.ix) assert.ok(Math.hypot(p.x - o.x, p.z - o.z) >= BODY || Math.abs(p.y - o.y) > 1.6, `${mode} ${map}: hai người chồng nhau`); }
  }
  useMap('nga'); assert.equal(FpsRoom.MAX, 16); assert.deepEqual(['team', 'c4', 'st', 'solo', 'zombie'].map(NMAX), [5, 5, 5, 4, 8]); const conf = (c, h) => FpsRoom.prototype.conf.call({ meta: { c }, humans: () => Array(h).fill({}), mapOf: () => 'nga' });
  assert.equal(conf({ mode: 'team', n: 5 }, 1).seats, 10); assert.equal(conf({ mode: 'c4', n: 5 }, 3).seats, 10); assert.equal(conf({ mode: 'zombie', n: 5 }, 1).seats, 10); assert.equal(conf({ mode: 'zombie', n: 8 }, 1).seats, 16); assert.equal(conf({ mode: 'team', n: 8 }, 1).seats, 10); assert.equal(conf({ mode: 'zombie', n: 2 }, 13).seats, 14); assert.equal(conf({ mode: 'solo', n: 5 }, 1).seats, 8); assert.equal(conf({ mode: 'team', n: 1 }, 9).seats, 10);
  const M = calm(10); M.emit('shot', { by: 0, w: 'ar', x: 1.23456789, y: 0.1 + 0.2, z: -4.999999, hit: 0 }); const e = M.fx.at(-1); assert.deepEqual([e.x, e.y, e.z], [1.23, 0.3, -5]);
});

test('fps zombie: số zombie đầu hiệp theo số người chơi', () => {
  assert.deepEqual([4, 5, 6, 7, 8, 9, 10, 12, 14, 16].map(ZFIRST), [1, 1, 2, 2, 2, 3, 3, 4, 4, 5]);
  for (const n of [4, 8, 10, 16]) { const M = new Match(Array.from({ length: n }, (_, i) => ({ hero: CHARS[i % CHARS.length], team: 0 })), Array(n).fill(true), { mode: 'zombie', map: 'trai', lv: 1 }); for (let i = 0; i < 60; i++) M.step(); M.Z.left = 0; M.step(); assert.equal(M.men.filter((p) => p.zom).length, ZFIRST(n)); assert.equal(M.men.filter((p) => p.vip).length, 1); assert.equal(M.fx.find((e) => e.k === 'pick')?.z.length ?? ZFIRST(n), ZFIRST(n)); }
});

/** Các ô đi tới được từ chỗ zombie xuất hiện, bỏ những ô bị chặn */
const reach = (ban) => { const { V, near } = nav(), s = near(...ZSPAWN[0]), seen = new Set([s.i]), Q = [s]; while (Q.length) for (const [j] of Q.pop().to) if (!seen.has(j) && !ban?.(V[j])) { seen.add(j); Q.push(V[j]); } return seen; };
for (const id of mapsOf('zombie')) test(`fps chốt thủ ${id}: nhiều chốt cao, nhảy 4 bậc trở lên, chỉ một đường lên, đứng dưới đất không cào tới`, () => {
  useMap(id); try {
    const { V, near, open } = nav(), L = THU[id], all = reach(), H = HOLDS.filter((h) => /^c\d/.test(h[4] || '')); assert.ok(L.length >= 7); assert.ok(L.filter((c) => c.t[4] - (c.y || 0) > 5.2).length >= (id === 'gau' ? 0 : 4), 'có chốt phải nhảy 5, 6 bậc');
    L.forEach((c, i) => {
      const [x0, z0, x1, z1, h] = c.t, on = (v) => v.x > x0 - 0.36 && v.x < x1 + 0.36 && v.z > z0 - 0.36 && v.z < z1 + 0.36 && v.y > h - 0.1, top = V.filter((v) => !v.off && on(v)), P = H.filter((q) => q[4] === 'c' + i), y = c.y || 0; assert.ok(top.some((v) => all.has(v.i)), `chốt ${i} không lên được`);
      const e = c.b.at(-1), cut = reach((v) => Math.abs(v.x - e[0]) <= e[3] / 2 + 0.36 && Math.abs(v.z - e[1]) <= e[4] / 2 + 0.36 && Math.abs(v.y - e[2]) < 0.05); assert.ok(!top.some((v) => cut.has(v.i)), `chốt ${i}: chặn bậc cuối rồi mà vẫn còn đường khác`);
      assert.ok(!claws((6.6 * 1.08) ** 2 / 34 + y, h), `chốt ${i}: đứng dưới đất nhảy lên cào tới`); const way = path(...ZSPAWN[0].slice(0, 3), top[0].x, top[0].y, top[0].z); assert.ok(way.filter((q) => q.hop).length >= 4, `chốt ${i}: mới nhảy ${way.filter((q) => q.hop).length} lần`);
      assert.ok(P.length >= 1, `chốt ${i} không có chỗ đứng cho bot`); for (const q of P) { const v = near(...q); assert.ok(Math.hypot(v.x - q[0], v.y - q[1], v.z - q[2]) < 0.9 && all.has(v.i), `chốt ${i}: bot không tới chỗ đứng được`); }
    });
    const far = open.filter((v) => v.y < 0.1 && Math.min(...L.map((c) => Math.hypot(c.b[0][0] - v.x, c.b[0][1] - v.z))) > 28); assert.ok(far.length < open.length * 0.03, `${far.length} ô xa mọi chốt`);
  } finally { useMap('nga'); }
});
test('fps sân zombie mới: Bến Cảng rộng nhất, sân nào cũng lớn hơn sân đấu thường', () => { const S = (id) => (MAPS[id].size ? MAPS[id].size[0] * MAPS[id].size[1] : 32 * 22); assert.deepEqual([...mapsOf('zombie')].sort(), ['cang', 'deo', 'gau', 'hoc', 'trai', 'vien']); for (const id of ['trai', 'hoc', 'vien']) { assert.ok(S(id) > 32 * 22 * 1.3); assert.ok(S('cang') > S(id) * 1.3); } useMap('cang'); assert.deepEqual([XM, ZM], [48, 32]); useMap('nga'); assert.deepEqual([XM, ZM], [32, 22]); });

test('fps thủ trên cao: tường đủ cao nên đứng dưới đất không cào tới, đứng ở bậc thì cào được; bắn từ trên xuống thì zombie đang nhảy bị rơi, đạp thì văng ra', () => {
  useMap('trai'); try {
    const c = THU.trai[0], [x0, z0, x1, z1, h] = c.t, b = c.b.at(-1), X = (x0 + x1) / 2, Z = (z0 + z1) / 2, bx = b[0], bz = b[1], off = [0, 1, 2, 3].map((k) => [bx + Math.cos(k * 1.57) * 1.5, bz + Math.sin(k * 1.57) * 1.5]).find(([x, z]) => blocked(x, 0, z, TALL) < 0) || [bx, bz];
    assert.ok(!claws(0, h) && !claws((6.6 * 1.08) ** 2 / 34, h), 'đứng hay nhảy từ dưới đất đều chưa với tới mặt chốt'); assert.ok(claws(b[2], h), 'đứng bậc cuối thì cào được'); assert.ok(claws(0, 0) && claws(0, 1.2) && claws(1.2, 0), 'cùng mặt đất thì nhảy cũng không né được');
    const M = farm(6); M.Z.left = 0; M.step(); const z = M.men.find((p) => p.zom), a = M.men.find((p) => !p.zom && !p.vip); Object.assign(z, { bot: true, x: bx, y: 2.3, z: bz, vy: 5, air: true, safe: 0, wake: 0 }); Object.assign(a, { x: X, y: h, z: Z }); M.fx.length = 0;
    M.shot(a, 'ar', [z.ix, 0], 0, 1, 0); assert.ok(z.vy < 0, 'mất đà'); assert.equal(M.fx.find((e) => e.k === 'hurt').d, 1); const q = Math.hypot(z.kx, z.kz); Object.assign(z, { kx: 0, kz: 0, x: bx, y: 0, z: bz }); Object.assign(a, { x: bx + 1.5, y: 0, z: bz }); M.shot(a, 'ar', [z.ix, 0], 0, 1, 0); assert.ok(q > Math.hypot(z.kx, z.kz) * 2, 'bắn từ trên cao đẩy mạnh hơn');
    Object.assign(z, { kx: 0, kz: 0 }); assert.ok(M.kick(a)); assert.ok(Math.hypot(z.kx, z.kz) > KICK.q * 0.9); assert.ok(!M.kick(a), 'có hồi chiêu'); assert.ok(!M.kick(z), 'zombie không đạp');
  } finally { useMap('nga'); }
});

test('fps súng rơi: bị hạ thì rơi súng, vứt được, nhặt được, đổi thì khẩu cũ nằm lại đúng số đạn', () => {
  useMap('nga'); const M = new Match([0, 1].map((t) => ({ hero: 'heo', team: t, kit: ['ar', 'pt', 'kn', ['nade'], 'zc', 'none', 'none', 'none', 'none'] })), [false, false], { rnd, mode: 'team', goal: 20 }); M.t = 0; const [a, b] = M.men; place(a, 0, 0, 10); a.yaw = 0; b.safe = a.safe = 0;
  assert.ok(!M.chuck(a, 'kn', 1, 1), 'dao thì không vứt'); assert.ok(!M.chuck(a, 'sn', 1, 1), 'không có thì không vứt'); assert.ok(M.chuck(a, 'ar', 7, 9999)); assert.equal(a.kit[0], null); assert.equal(M.loot.length, 1); let q = M.loot[0]; assert.equal(q.mag, 7); assert.ok(q.res <= 135, 'không khai khống đạn được'); assert.ok(q.x > 0 && q.x < 2.1);
  place(b, q.x, 0, q.z); b.kit = ['sn', 'pt', ...b.kit.slice(2)]; assert.ok(M.grab(b, q.id, 2, 11)); assert.equal(b.kit[0], 'ar'); assert.equal(M.loot[0].w, 'sn'); assert.deepEqual([M.loot[0].mag, M.loot[0].res], [2, 11], 'khẩu cũ nằm lại với số đạn còn');
  assert.ok(M.grab(a, M.loot[0].id, 0, 0), 'ô trống thì nhặt luôn'); assert.equal(a.kit[0], 'sn'); assert.equal(M.loot.length, 0); assert.ok(!M.grab(a, q.id, 0, 0), 'nhặt rồi thì thôi');
  b.w = 0; M.hurt(b, 500, a, 0, 'sn', 0, 0); assert.ok(b.dead > 0); assert.equal(M.loot.length, 1); assert.equal(M.loot[0].w, 'ar'); place(a, 20, 0, 0); assert.ok(!M.grab(a, M.loot[0].id, 0, 0), 'xa thì không nhặt được'); assert.ok(M.snap().l.length === 1); M.spawn(b); assert.equal(b.kit[0], 'ar', 'sống lại thì đủ súng');
  const Z = farm(6, { kit: ['ak', 'pt', 'kn', ['nade'], 'zc', 'none', 'none', 'none', 'none'] }); Z.Z.left = 0; Z.step(); const n = Z.loot.length; assert.ok(n >= 1, 'hoá zombie thì rơi súng'); const h = Z.men.find((p) => !p.zom && !p.vip); Z.chuck(h, 'ak', 0, 0); assert.equal(h.kit[0], null); Z.zFill(h); assert.equal(h.kit[0], 'ak', 'hộp tiếp tế trả lại súng'); const z = Z.men.find((p) => p.zom); assert.ok(!Z.grab(z, Z.loot[0].id, 0, 0), 'zombie không nhặt'); z.safe = 0; Z.zDie(z, h, 0, 'pt'); assert.ok(z.dead <= 3, 'zombie sống lại nhanh');
});

/** Trận Sinh Tử, bot đứng yên, đã qua giờ chuẩn bị */
const duel = (n = 2, o = {}) => { const M = calm(n, { mode: 'st', goal: 3, time: 60, ...o }); go(M, ST.prep + 0.1); return M; };
test('Sinh tử: sân riêng, hai nửa đối xứng, không leo được lên khối nhà, chỗ súng nào cũng chạy tới được', () => {
  assert.deepEqual(mapsOf('st'), ['mua']); for (const m of ['team', 'c4', 'solo', 'zombie']) assert.ok(!mapsOf(m).includes('mua')); useMap('mua');
  try {
    const K = (a, b, k) => [...a, ...b, k].map((v) => (typeof v === 'number' ? (Math.round(v * 100) / 100 || 0) : v)).join(), all = new Set(BOXES.map((b) => K(b.a, b.b, b.k))); for (const b of BOXES) assert.ok(all.has(K([-b.b[0], b.a[1], -b.b[2]], [-b.a[0], b.b[1], -b.a[2]], b.k)), 'lệch ' + b.k + b.a);
    for (const [x, y, z] of [...SPAWN[0], ...SPAWN[1], ...SCATTER]) assert.equal(blocked(x, y, z, TALL), -1); assert.ok(nav().open.every((v) => v.y < 3), 'không ai lên được mái');
    for (const [x, z] of [...LAY.home, ...LAY.side, ...LAY.far, LAY.mid]) for (const s of [1, -1]) { assert.equal(blocked(x * s, 0, z * s, TALL), -1, `${x},${z}`); assert.ok(path(-30, 0, 0, x * s, 0, z * s).length > 1); }
    for (let n = 1; n <= 5; n++) for (let i = 0; i < 20; i++) { const L = stLoot(n, rnd), main = (s) => L.filter(([w, x]) => MAIN.includes(w) && x * s < -20).length; assert.ok(main(1) >= n + 1 && main(1) === main(-1), 'đủ súng gần nhà cho cả đội'); const at = new Map(L.map(([w, x, , z]) => [`${x || 0},${z || 0}`, w])); for (const [w, x, , z] of L) assert.equal(at.get(`${-x || 0},${-z || 0}`), w, 'hai đội cùng loại súng'); }
  } finally { useMap('nga'); }
});
test('Sinh tử: vào hiệp chỉ có dao, giáp và lựu đạn cất hết; nhặt mới có súng, súng không tự biến mất', () => {
  const kit = ['gt', 'rv', 'pn', ['nade', 'fl'], 'zc', 'none', 'dong', 'lac', 'dan'], M = new Match([{ hero: 'heo', team: 0, kit }, { hero: 'meo', team: 1, kit }], [false, false], { mode: 'st', rnd }); const [a, b] = M.men;
  for (const p of M.men) { assert.deepEqual(p.kit.slice(0, 4), [null, null, 'pn', []]); assert.equal(p.bag, 0); assert.equal(packArmor(p.kit, false), 0); } M.t = 0; go(M, 1); const q = M.loot.find((e) => MAIN.includes(e.w)); place(a, q.x, 0, q.z); assert.equal(M.hurt(b, 50, a, 0, 'pn', 0, 0), false, 'giờ chuẩn bị không ai đau');
  go(M, ST.prep); assert.equal(M.C.ph, 'play'); const n = M.loot.length; assert.ok(M.grab(a, q.id, 0, 0)); assert.equal(a.kit[0], q.w); assert.equal(M.loot.length, n - 1); go(M, 50); assert.equal(M.loot.length, n - 1, 'nằm đó suốt hiệp');
});
test('Sinh tử: một mạng mỗi hiệp, hạ hết thì thắng hiệp, hiệp sau lại từ dao; hết giờ thì xem ai còn đông, còn máu, bằng thì hoà', () => {
  const M = duel(4), [a, b, , d] = M.men; M.die(b, a, 0, 'kn'); go(M, 5); assert.ok(b.dead > 0, 'không sống lại giữa hiệp'); assert.equal(M.C.ph, 'play'); M.die(d, a, 0, 'kn'); go(M, 0.1); assert.deepEqual([M.C.ph, ...M.C.won, ...M.kills], ['end', 1, 0, 1, 0]);
  go(M, ST.end + 0.2); assert.equal(M.C.n, 2); assert.ok(M.men.every((p) => !p.dead && !p.kit[0] && !p.kit[1])); const D = duel(4); go(D, 61); assert.equal(D.C.last, -1); assert.deepEqual(D.C.won, [0, 0]); assert.equal(D.C.why, 'draw');
  const E = duel(4); E.men[0].hp = 60; go(E, 61); assert.deepEqual([E.C.last, E.C.why], [1, 'hp']); const F = duel(4); F.die(F.men[1], F.men[0], 0, 'kn'); F.men[0].hp = 1; go(F, 61); assert.deepEqual([F.C.last, F.C.why], [0, 'more']);
});
test('Sinh tử: bot tự chạy nhặt súng rồi mới đi đánh, chơi hết trận, hai đội ngang nhau; gói tin gọn', () => {
  const w = [0, 0]; for (let g = 0; g < 16; g++) { const n = 1 + (g % 5), M = new Match(Array.from({ length: n * 2 }, (_, i) => ({ hero: CHARS[i], team: i % 2 })), Array(n * 2).fill(true), { mode: 'st', rnd, goal: 4, time: 75 }); go(M, ST.prep + 5.5); assert.ok(M.C.n > 1 || M.men.filter((p) => p.dead || p.kit[0] || p.kit[1]).length === n * 2, 'ai cũng có súng'); let i = 0, big = 0, sum = 0, m = 0; for (; M.over < 0 && i < 60000; i++) { M.step(); if (i % 15 === 0) { const l = JSON.stringify(M.snap()).length; big = Math.max(big, l); sum += l; m++; } for (const p of M.men) assert.ok(p.dead || blocked(p.x, p.y, p.z, 1) < 0); } assert.ok(M.over >= 0); w[0] += M.C.won[0]; w[1] += M.C.won[1]; assert.ok(big < 4200, 'gói ' + big); }
  assert.ok(Math.abs(w[0] - w[1]) < (w[0] + w[1]) * 0.35, w.join());
});
test('Sinh tử: phòng chờ chọn được, số hiệp và giờ riêng, sân nhớ riêng; đổi đồ giữa trận không cho súng', () => {
  const R = room(1); assert.equal(R.action(0, { a: 'conf', mode: 'st', n: 5, cw: 3, ct: 75 }), null); const v = R.viewFor('p0').fp; assert.deepEqual([v.mode, v.seats, v.map, v.aim], ['st', 10, 'mua', 3]);
  assert.ok(!R.start()); try { const M = R.match, p = M.men[R.g.order.indexOf(0)]; assert.equal(M.mode, 'st'); assert.equal(M.time, 75); R.onFast(0, { sp: p.sp, c: [[1, 7, ['gt', 'rv', 'sp', ['nade'], 'zc', 'none', 'dong', 'lac', 'dan']], [2, 9, 1]] }); assert.deepEqual(p.kit.slice(0, 4), [null, null, 'sp', []]); assert.equal(p.bag, 0); R.onFast(0, { sp: p.sp, c: [[3, 1, 0, [1, 1], 0, 1, 0]] }); assert.equal(M.men[1].hp, HP, 'chưa nhặt thì không bắn được'); M.over = 0; R.done(); assert.ok(R.meta.sum.won); } finally { R.destroy(); }
});
test('fps zombie: chạy nhanh hơn người cầm súng, người vừa bị lây không quá mỏng, bot phe người không kéo cả đội lên chốt cao', () => {
  for (const k of ['zc', 'zs', 'zh']) for (const w of MAIN) assert.ok(GUNS[k].speed > GUNS[w].speed || w === 'sm' || w === 'pd', k + w); for (const n of [4, 5, 6, 7, 8, 9, 10, 12, 14, 16]) assert.ok(ZHP.inf * ZHP.n[n] >= 580, 'phòng ' + n);
  assert.ok(ZT.bot.every(([hit, gap, run]) => hit < 1 && gap > 1 && run < 1), 'zombie bot vụng hơn người thật'); let up = 0, all = 0; for (let g = 0; g < 6; g++) { const M = farm(10, { bot: 1, map: 'trai' }); for (let i = 0; i < 30 * 70; i++) { M.step(); if (M.Z.ph === 'play' && i % 30 === 0) for (const p of M.men) if (!p.zom) { all++; up += p.y > 1.5; } } } assert.ok(up / all < 0.6, 'trên cao ' + up / all);
});
test('fps phòng: bạn bè vào chung đội được, bấm đổi đội không đẩy người khác đi, bot lấp chỗ trống', () => {
  const r = room(2), T = () => r.picks().filter((x) => x && !x.bot).map((x) => x.team); r.action(0, { a: 'conf', mode: 'team', n: 3 }); assert.deepEqual(T(), [0, 1]); assert.equal(r.action(0, { a: 'team' }), null); assert.deepEqual(T(), [1, 1]); r.action(1, { a: 'team', t: 0 }); assert.deepEqual(T(), [1, 0]); r.action(0, { a: 'team', t: 0 }); assert.deepEqual(T(), [0, 0]);
  assert.equal(r.start(), null); try { const M = r.match; assert.equal(M.men.length, 6); assert.deepEqual([0, 1].map((t) => M.men.filter((p) => p.team === t).length), [3, 3]); assert.deepEqual(M.men.filter((p) => !p.bot).map((p) => p.team), [0, 0]); } finally { r.destroy(); }
  const q = room(2); q.action(0, { a: 'conf', mode: 'team', n: 1 }); assert.match(q.action(0, { a: 'team' }), /đủ 1 người/); q.destroy();
});
test('fps hình: số mạng của nhân vật (u.sp) chỉ ghi một chỗ, kẻo người bị hạ cứ đứng như hình nộm', () => { assert.equal(readFileSync(new URL('../public/ui/fps.js', import.meta.url), 'utf8').match(/\bu\.sp = /g).length, 1); });

test('fps VIP: mạnh vừa phải, thay đạn nhanh, có giá, có hình; bot và Sinh tử không dùng; luật chỉ dao thì cất', () => {
  const pair = { va: 'ar', vl: 'ak', vs: 'sg', vm: 'mg', vg: 'gt', vp: 'pt' }; for (const [v, k] of Object.entries(pair)) { const A = GUNS[v], B = GUNS[k], dps = (G) => (G.dmg * (G.n || 1)) / G.gap; assert.ok(A.load < B.load * 0.72, v + ' thay đạn nhanh'); assert.ok(dps(A) >= dps(B) && dps(A) < dps(B) * 1.6, v); assert.ok((A.zd || 1) > (B.zd || 1)); }
  for (const k of VIP) { assert.ok(PRICE[k] >= 30000 && WKEYS.includes(k), k); assert.ok(existsSync(new URL(`../public/img/fps/w_${k}.webp`, import.meta.url))); } assert.deepEqual(WKEYS.slice(0, 27).join(), 'ar,pt,kn,nade,sm,sg,sn,mg,rv,ak,pd,dm,as,mp,pn,sp,fl,sk,ic,hr,zc,zs,zh,gt,cu,bd,tl', 'thứ tự cũ qua mạng giữ nguyên');
  const K = ['vg', 'vp', 'vk', ['vn', 'vi', 'sk'], 'zc', 'none', 'none', 'none', 'none'], any = (k) => k.flat().some((q) => VIP.includes(q)); assert.ok(!any(noVip(K))); assert.deepEqual(kitOf('all', K).slice(0, 3), ['vg', 'vp', 'vk']); assert.equal(kitOf('kn', K)[2], 'vk'); assert.equal(kitOf('pt', K)[1], 'vp'); assert.equal(kitOf('sn', K)[0], 'sn'); assert.equal(kitOf('sn', ['vb'])[0], 'vb'); const Q = [...K, 'pum', 'vd']; assert.equal(kitOf('sn', kitOf('all', Q))[0], 'vd', 'súng ngắm chọn riêng'); assert.equal(kitOf('sn', noVip(Q))[0], 'sn'); assert.ok(!any(bare(Q)), 'Sinh tử vẫn không có VIP');
  for (const mode of ['team', 'zombie', 'c4', 'st']) { const M = new Match([0, 1, 0, 1].map((t, i) => ({ hero: CHARS[i], team: t, kit: K })), [false, true, true, true], { mode, rnd, map: mode === 'zombie' ? 'cang' : undefined }); const see = () => { M.men.forEach((p) => { if (p.bot) assert.ok(!any(p.kit) && !VIP.includes(p.B.w), mode + ' bot'); }); if (mode === 'st') assert.ok(!any(M.men[0].kit) && M.loot.every((q) => !VIP.includes(q.w))); }; see(); if (mode !== 'st') assert.ok(M.men[0].kit[0] === 'vg'); for (let i = 0; i < 30 * 40; i++) { M.step(); if (i % 30 === 0) see(); } }
  const r = room(2); try { r.action(1, { a: 'kit', k: K }); r.action(0, { a: 'conf', mode: 'team', n: 2 }); r.start(); const ix = r.g.order.indexOf(1), p = r.match.men[ix]; assert.equal(p.kit[0], 'vg'); r.seats[1].connected = false; r.acc = DT * 2; r.last = performance.now(); r.loop(); assert.ok(p.bot && !any(p.kit), 'rớt mạng thì bot cầm đồ thường'); } finally { r.destroy(); useMap('nga'); }
});
test('fps VIP: Pháo Hoa nổ rộng hơn Lựu Đạn Dưa, Bão Tuyết lạnh lâu hơn Kem, Kiếm Kẹo Que đẩy zombie', () => {
  const at = (k, d) => { const M = calm(2), [a, b] = M.men; place(a, 0, 0, 20); place(b, 0, 0, 15 - d); M.boom({ id: 1, k, by: 0, x: 0, y: 0.3, z: 15 }); return b; }; assert.equal(at('nade', 5.7).hp, HP); assert.ok(at('vn', 5.7).hp < HP); assert.ok(at('vi', 2).slow > at('ic', 2).slow * 1.3);
  const M = calm(2); M.men[0].bag = 1 << NADES.indexOf('vn'); M.toss(M.men[0], 0, 1.5, 15, dir(0, 0), 1, 'nade'); assert.equal(M.nades.length, 0); M.toss(M.men[0], 0, 1.5, 15, dir(0, 0), 1, 'vn'); assert.equal(M.nades.length, 1); go(M, 2); assert.ok(M.fx.some((e) => e.k === 'boom' && e.w === 'vn') || M.nades.length === 0);
});

test('fps VIP: bị hạ hay bị lây thì súng VIP không rơi ra, súng thường vẫn rơi', () => {
  for (const mode of ['team', 'zombie']) for (const [k, n] of [['vm', 0], ['ar', 1]]) {
    const M = new Match([0, 1, 2, 3].map((i) => ({ hero: CHARS[i], team: i % 2, kit: [k, 'pt', 'kn', ['fr']] })), [false, false, false, false], { mode, goal: 5 }); M.t = 1; M.loot.length = 0; const p = M.men[0]; assert.equal(p.kit[0], k); p.w = WKEYS.indexOf(k); M.lose(p); assert.equal(M.loot.length, n, mode + ' ' + k);
  }
});

test('fps nhân vật zombie: có giá, có hình; máu, kỹ năng đúng số ghi; vuốt và đồ vẫn giữ; bot chỉ là Zombie Pum', () => {
  for (const k in ZCH) { assert.ok(k === 'pum' ? !PRICE[k] : PRICE[k] >= 30000, k); assert.ok(existsSync(new URL(`../public/img/fps/w_${k}.webp`, import.meta.url)), k); }
  const kit = (c) => ['ar', 'pt', 'kn', [], 'zh', 'boot', 'none', 'none', 'none', c], be = (c, bot = false) => { const M = farm(4); const p = M.men[0], h = M.men[1]; p.nkit = kitOf('all', kit(c)); p.bot = bot; M.Z.ph = 'play'; M.Z.left = 60; M.t = 20; M.zTurn(p, null); M.men.slice(2).forEach((q) => { q.x = 20; q.z = 15; }); p.safe = 0; p.cd = 0; place(p, 0, 0, 8); place(h, 3, 0, 8); return { M, p, h }; };
  try {
    const base = be('pum').p; assert.equal(base.kit[9], 'pum');
    for (const k in ZCH) { const { p } = be(k); assert.equal(p.kit[9], k); assert.deepEqual([p.kit[4], p.kit[5]], ['zh', 'boot'], 'vuốt và đồ giữ nguyên'); assert.ok(Math.abs(p.max / base.max - (ZCH[k].hp || 1)) < 0.02, k + ' máu'); }
    assert.equal(be('huy', true).p.kit[9], 'pum', 'bot không dùng nhân vật mua');
    { const { M, p } = be('yta'); M.skill(p); assert.ok(p.hid > 5 && p.cd === ZCH.yta.cd); assert.ok(M.snap().m[0][6] & 8192); assert.equal(M.snap().m[0][20], 1); M.zHurt(p, 10, M.men[1], 'ar', false, 1, 0); assert.ok(!(M.snap().m[0][6] & 8192), 'trúng đạn thì lộ một chút'); M.skill(p); assert.equal(p.cd, ZCH.yta.cd, 'chưa hồi thì không dùng được'); }
    { const { M, p } = be('huy'), A = p.hp; M.zHurt(p, 100, M.men[1], 'ar', false, 1, 0); const a = A - p.hp; M.skill(p); const B = p.hp; M.zHurt(p, 100, M.men[1], 'ar', false, 1, 0); assert.ok(B - p.hp < a * 0.5, 'gồng đỡ hơn nửa'); assert.ok(p.sz > 1.1); }
    { const { M, p } = be('khoi'); M.skill(p); assert.equal(M.smokes.length, 1); }
    { const { M, p, h } = be('hat'); M.skill(p); assert.ok(h.slow > 1.5); assert.equal(M.men[3].slow > 0, false, 'đứng xa thì không sao'); }
    { const { M, p } = be('pum'); const say = (c) => { const r = { n: kitOf('all', kit(c)) }; p.nkit = r.n; M.zDress(p, M.t - p.zT < ZPICK || p.dead > 0); }; say('hat'); assert.equal(p.kit[9], 'hat', 'vừa biến thì đổi được'); M.t += ZPICK + 1; say('huy'); assert.equal(p.kit[9], 'hat', 'hết giờ chọn thì giữ'); p.dead = 1; say('huy'); assert.equal(p.kit[9], 'huy'); }
    for (const q of [noVip(kit('yta')), noVip(['va', 'vp', 'vk', ['vn'], 'zc', 'none', 'none', 'none', 'none', 'huy'])]) assert.equal(q[9], 'pum');
  } finally { useMap('nga'); }
});

test('fps Súng Thiên Thạch: xuyên thùng, vách mỏng, góc tường; không xuyên khối dày; giáp không đỡ; trúng cả hàng người', () => {
  useMap('nga');
  const b = BOXES.find((q) => q.k === 'crate' && q.a[1] === 0 && q.a[0] === -27.2), z = (b.a[2] + b.b[2]) / 2, w = b.b[0] - b.a[0], q = bore(b.a[0] - 1, 0.6, z, 1, 1e-9, 1e-9, 3, GUNS.vb.pen); assert.equal(q.holes.length, 1); assert.ok(Math.abs(q.holes[0][1] - q.holes[0][0] - w) < 0.01 && q.l > 1 + w, 'qua được thùng'); const k = bore(b.a[0] - 1, 0.6, z, 1, 1e-9, 1e-9, 3, 0.3); assert.ok(k.wall && Math.abs(k.l - 1) < 0.01, 'đạn yếu thì dừng ở mặt thùng');
  const e = bore(0, 1, 0, -1, 1e-9, 1e-9, 90, GUNS.vb.pen); assert.ok(e.wall && e.l <= XM + 0.01, 'tường rào dày thì chặn');
  const M = calm(8, { mode: 'solo' }), [a, c, d, f] = M.men; for (const p of M.men) { p.hp = p.max = HP; p.safe = 0; } c.ar = armorOf(['non', 'x'].length ? BODYS.find((x) => x !== 'none') : 'none', HEADS.find((x) => x !== 'none')); M.rail(a, 'vb', [[1, 0, 0], [2, 0, 1.3], [3, 1, 1.3], [1, 1, 0]], 9, 1, 0); assert.ok(c.dead > 0, 'mặc giáp vẫn hạ một phát'); assert.ok(d.hp < HP - 70 && d.hp > 0, 'sau khối dày 1,3 m và sau một người thì còn sống ' + d.hp); assert.ok(f.dead > 0, 'trúng đầu qua tường vẫn hạ'); assert.equal(a.k, 2);
  const N = calm(4, { mode: 'solo' }), g = N.men; N.rail(g[0], 'ar', [[1, 1, 0]], 0, 0, 0); assert.equal(g[1].hp, g[1].max, 'súng thường không đi đường này'); N.rail(g[0], 'vd', [[1, 0, 0], [2, 0, 0]], 0, 0, 0); assert.equal(g[2].hp, g[2].max, 'Trăng Rằm chỉ trúng một người');
});
test('fps vật chạy: mọi máy tính ra cùng một chỗ, chở được người, ủi người đứng chắn, không kẹt trong tường', () => {
  for (const id of Object.keys(MAPS).filter((k) => MAPS[k].mov)) { useMap(id); try {
    const at = [10, 33.3, 61, 95]; setMovers(0, 77); const A = at.map((t) => MOV.map((m) => movAt(m, t).join())); setMovers(0, 5); const X = at.map((t) => MOV.map((m) => movAt(m, t).join())); setMovers(95, 77); assert.deepEqual([...at].reverse().map((t) => MOV.map((m) => movAt(m, t).join())).reverse(), A, 'tính lúc nào cũng như nhau'); assert.notDeepEqual(X, A, 'mỗi ván chạy một kiểu');
    let t = 0; setMovers(0, 9); const m = MOV[0], T = MAPS[id].mov[0]; while (!(Math.hypot(...[0, 2].map((i) => movAt(m, t)[i])) < 14 && !dock(m, t))) t += DT; setMovers(t, 9); const p = { x: m.c[0], y: m.c[1] + T.top, z: m.c[2] + (T.yaw ? -1.5 : 0), vx: 0, vy: 0, vz: 0, air: false, low: false }; assert.ok(aboard(m, p.x, p.y, p.z)); const x0 = [p.x, p.z]; for (let i = 0; i < 45; i++) { setMovers((t += DT), 9); walk(p, 0, 0, 5, false, false, DT); } assert.ok(aboard(m, p.x, p.y, p.z), id + ' chở theo'); assert.ok(Math.hypot(p.x - x0[0], p.z - x0[1]) > 2);
    for (let s = 1; s < 5; s++) { let u = 0; setMovers(0, s); const o = MOV[0], q = { x: id === 'mo' ? -6 : -5.5, y: 0, z: id === 'mo' ? 7 : 12, vx: 0, vy: 0, vz: 0, air: false, low: false }; if (id === 'deo') break; for (; u < 60; u += DT) { setMovers(u, s); walk(q, 0, 0, 5, false, false, DT); assert.ok(still(() => blocked(q.x, q.y, q.z, TALL)) < 0, id + ' bị ủi vào tường'); } assert.ok(o.c && blocked(q.x, q.y, q.z, TALL) < 0, id + ' ra khỏi đường chạy'); }
  } finally { useMap('nga'); } }
});
test('fps cáp treo: bến nào cũng có sàn sát cabin, đi cabin từ bến này sang bến kia được, bot hai phe biết dùng', () => {
  useMap('deo'); try {
    setMovers(0, 3); MOV.forEach((m) => m.d.stops.forEach(([x, y, z]) => assert.ok(THU.deo.some((c) => c.ben && Math.abs(c.t[4] - y) < 0.01 && Math.max(c.t[0] - x - 1.7, x - 1.7 - c.t[2], 0) + Math.max(c.t[1] - z - 1.2, z - 1.2 - c.t[3], 0) < 0.25), 'bến có sàn')));
    const M = new Match(Array.from({ length: 16 }, (_, i) => ({ hero: CHARS[i % 10], team: 0 })), Array(16).fill(true), { mode: 'zombie', map: 'deo', rnd, goal: 3, time: 100, seed: 262 }); let men = 0, far = 0; const from = {}; for (let i = 0; i < 30 * 330 && M.over < 0; i++) { M.step(); M.fx.length = 0; for (const p of M.men) { const k = p.dead ? -1 : MOV.findIndex((m) => aboard(m, p.x, p.y, p.z)); if (k >= 0 && !p.zom) { if (!from[p.ix]) { men++; from[p.ix] = p.x; } else if (Math.abs(p.x - from[p.ix]) > 15) { far++; from[p.ix] = p.x; } } else if (k < 0) from[p.ix] = 0; } } assert.ok(men >= 2 && far >= 1, `lên cabin ${men}, đi xa ${far}`);
  } finally { useMap('nga'); }
});
test('fps C4 sân lệch: điểm đặt đứng yên, đổi phe thì hai đội đổi nhà, bot đặt được C4', () => {
  for (const id of mapsOf('c4').filter((k) => MAPS[k].one)) { useMap(id); try { assert.deepEqual(sitesOf(0), sitesOf(1)); const M = new Match(Array.from({ length: 10 }, (_, i) => ({ hero: CHARS[i], team: i % 2 })), Array(10).fill(true), { mode: 'c4', map: id, rnd, goal: 4, time: 100 }); let sw = 0, set = 0, n = 0; const e0 = M.emit; M.emit = function (k, o) { if (k === 'c4' && o.a === 'set') { set++; assert.ok(siteAt(0, M.C.b.x, M.C.b.y, M.C.b.z) >= 0); } return e0.apply(this, arguments); }; for (let i = 0; i < 30 * 900 && M.over < 0; i++) { M.step(); M.fx.length = 0; if (M.C.n !== n) { n = M.C.n; sw |= 1 << M.C.atk; for (const p of M.men) { const H = SPAWN[p.team === M.C.atk ? 0 : 1]; assert.ok(H.some((s) => Math.hypot(s[0] - p.x, s[2] - p.z) < 1), 'đúng nhà'); } } } assert.ok(M.over >= 0); if (M.kills[0] + M.kills[1] > 4) assert.equal(sw, 3, 'có đổi phe'); } finally { useMap('nga'); } }
});

test('fps vật chạy: máy khựng khung hình hay đồng hồ chỉnh lại thì người trên tàu, thuyền, cáp treo vẫn ở trên đó', () => {
  for (const id of Object.keys(MAPS).filter((k) => MAPS[k].mov)) { useMap(id); try {
    let t = 0; setMovers(0, 9); const m = MOV[0], T = MAPS[id].mov[0]; while (!(Math.hypot(...[0, 2].map((i) => movAt(m, t)[i])) < 20 && !dock(m, t))) t += DT; setMovers(t, 9);
    const p = { x: m.c[0], y: m.c[1] + T.top, z: m.c[2] + (T.yaw ? -1.5 : 0), vx: 0, vy: 0, vz: 0, air: false, low: false }, p0 = { ...p }, c0 = [...m.c]; let w = t;
    for (const real of [0.11, 0.4, 0.016, 0.9, 0.11, 0.3]) { t += real; const dt = Math.min(real, 0.05); theo(p, w, t - dt); w = t; for (let left = dt; left > 1e-4; ) { const h = Math.min(left, 0.02); setMovers(t - left + h, 9); walk(p, 0, 0, 5, false, false, h); left -= h; } assert.ok(aboard(m, p.x, p.y, p.z), `${id} rớt khi khựng ${real}s`); }
    assert.ok(Math.hypot(m.c[0] - c0[0], m.c[2] - c0[2]) > 3); assert.ok(Math.abs(p.x - p0.x - (m.c[0] - c0[0])) + Math.abs(p.z - p0.z - (m.c[2] - c0[2])) < 0.05, id + ' đứng yên trên sàn, không trượt');
  } finally { useMap('nga'); } }
});
test('fps va chạm: người chơi húc vào người khác thì khựng hẳn, lệch vai cũng không lọt qua; lái sang bên thì đi tiếp được; đồng đội chạm vai vẫn phải thấy', () => {
  useMap('nga'); const at = (x, z) => ({ x, y: 0, z, vx: 0, vy: 0, vz: 0, air: false, low: false }), b = at(-26, 3), M = Object.assign([b], { hard: true });
  for (const d of [0, 0.05, 0.1, 0.2, 0.3, 0.4, -0.05, -0.3]) for (const dt of [1 / 60, 1 / 30]) { const a = at(-29, 3 + d); let m = 9; for (let t = 0; t < 3; t += dt) { walk(a, 1, 0, 5.2, false, false, dt, M); m = Math.min(m, Math.hypot(a.x - b.x, a.z - b.z)); } assert.ok(a.x < b.x - 0.6 && m > BODY - 0.02, `lệch ${d} vẫn lọt: ${a.x.toFixed(2)}`); for (let t = 0; t < 0.5; t += dt) walk(a, 0.2, d < 0 ? -1 : 1, 5.2, false, false, dt, M); for (let t = 0; t < 0.6; t += dt) walk(a, 1, 0, 5.2, false, false, dt, M); assert.ok(a.x > b.x + 0.5, 'lái sang bên thì qua được'); }
  const c = at(-29, 3.8); for (let i = 0; i < 60; i++) walk(c, 1, 0, 5.2, false, false, DT, M); assert.ok(c.x > -24, 'sượt vai thì vẫn qua');
  const ui = readFileSync(new URL('../public/ui/fps.js', import.meta.url), 'utf8'), m = ui.match(/p\.z - U\.cam\.z\) - ([\d.]+)\) \/ ([\d.]+), 0, 1\) : 1/); assert.ok(m && +m[1] + +m[2] < BODY - 0.05, 'chạm người mà hình đã mờ thì như đi xuyên'); assert.ok(/L\.hard = true/.test(ui));
});
test('fps va chạm: bot đồng đội bị người chơi húc thì né sang bên cho qua, bot địch thì không', () => {
  for (const foe of [0, 1]) { useMap('nga'); const M = new Match(Array.from({ length: 4 }, (_, i) => ({ hero: CHARS[i], team: i % 2 })), [false, true, true, true], { rnd, mode: 'team' }); M.t = 1; const p = M.men[0], b = M.men[foe ? 1 : 2]; M.men.forEach((q, i) => place(q, 28, 0, -15 + i * 2)); place(p, -28, 0, 3.05); place(b, -26.5, 0, 3); p.yaw = 0; const men = Object.assign([b], { hard: true }); let t = 0;
    for (; t < 3 && p.x < -25; t += DT) { walk(p, 1, 0, 5, false, false, DT, men); M.stride(b, 0, 0, 5, false, false); } assert.equal(p.x >= -25, !foe, `${foe ? 'địch' : 'đồng đội'} ${p.x.toFixed(1)} sau ${t.toFixed(1)}s`); }
});
test('fps va chạm: hai người chơi trên hai máy lao vào nhau, mạng trễ tới 0,2 giây, vẫn không lọt qua nhau', () => {
  useMap('nga'); const at = (x, z) => ({ x, y: 0, z, vx: 0, vy: 0, vz: 0, air: false, low: false });
  for (const lag of [0.05, 0.1, 0.2, 0.26]) for (const off of [0, 0.1, 0.25, -0.2]) for (const dt of [1 / 60, 1 / 12]) {
    const a = at(-29, 3), b = at(-23, 3 + off), A = [], B = []; const see = (H, me, t) => { let i = H.length - 1; while (i > 0 && H[i][0] > t - lag) i--; const q = H[i], r = H[Math.max(0, i - 1)], d = q[0] - r[0], vx = d ? (q[1] - r[1]) / d : 0, vz = d ? (q[2] - r[2]) / d : 0, k = Math.min(lag, 0.7 / (Math.hypot(vx, vz) || 1)), ex = vx * k, ez = vz * k, s = Math.min(1, Math.max(0, ((me.x - q[1]) * ex + (me.z - q[2]) * ez) / (ex * ex + ez * ez || 1))); return Object.assign([{ id: 1, x: q[1] + ex * s, y: 0, z: q[2] + ez * s }], { hard: true }); };
    let sum = 0, n = 0, low = 9; for (let t = 0; t < 8; t += dt) { A.push([t, a.x, a.z]); B.push([t, b.x, b.z]); const sb = see(B, a, t), sa = see(A, b, t); for (let l = dt; l > 1e-4; l -= 0.02) { const h = Math.min(l, 0.02); walk(a, 1, 0, 5, false, false, h, sb); walk(b, -1, 0, 5, false, false, h, sa); } low = Math.min(low, b.x - a.x); if (t > 2) { sum += b.x - a.x; n++; } }
    assert.ok(low > (lag > 0.1 ? -0.3 : 0.25) && sum / n > BODY - 0.2, `trễ ${lag} lệch ${off} khung ${dt.toFixed(3)}: gần nhất ${low.toFixed(2)}, trung bình ${(sum / n).toFixed(2)}`);
  }
});

test('fps Lâu Đài Mê Cung: sân rộng mà kín, đứng đâu cũng khuất; không leo được lên nóc rào; hai sân mỏ và biển đã bớt thoáng', () => {
  const thay = (id) => { useMap(id); const O = nav().open.filter((v) => v.y < 2.2); let s = 7, a = 0; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, N = 400; for (let i = 0; i < N; i++) { const q = O[Math.floor(r() * O.length)]; for (let j = 0; j < 24; j++) { const t = (j / 24) * 6.2832 + 0.01, l = ray(q.x, q.y + 1.5, q.z, Math.cos(t), 1e-6, Math.sin(t), 120); a += (l * l * Math.PI) / 24 / N; } } return a; };
  try {
    const me = thay('me'); assert.ok(XM * ZM >= 44 * 30, 'rộng'); assert.ok(me < 260, `thấy ${me.toFixed(0)} m2`); const cao = nav().open.filter((v) => v.y > 1.5); assert.ok(cao.length > 60 && cao.every((v) => v.x > -5 && v.x < 7.6 && v.z > -8.7 && v.z < 3.6), 'chỗ cao duy nhất là nóc kho giáp');
    for (const q of [...SPAWN[0], ...SPAWN[1]]) assert.ok(blocked(q[0], q[1], q[2], TALL) < 0); for (const a of SPAWN[0]) for (const b of SPAWN[1]) assert.ok(!sees(a[0], 1.5, a[2], b[0], 1.5, b[2]));
    for (const id of ['mo', 'bien']) { const v = thay(id); assert.ok(v < 750, `${id} thấy ${v.toFixed(0)} m2`); }
  } finally { useMap('nga'); }
});
