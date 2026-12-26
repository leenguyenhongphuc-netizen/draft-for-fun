// 🐠 Bắn Cá Đại Dương: phần điều khiển và hình ảnh trên máy người chơi.
// Bắn là thấy đạn bay ngay, trúng con nào máy mình xét, chủ phòng quay kết quả và giữ sổ xu.
import { BETS, HH, HW, BV, GUN, GUNS, TRAILS, HATS, GEAR, FISH, SEAS, FULL, ICE_COST, BOSS_S, TIDE_S, pose, touch, maxBet, power } from '../game/banca.js';
import { stage, rgb } from './banca3d.js';

const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, fmt = (n) => Math.round(n).toLocaleString('vi-VN'), short = (n) => (n >= 1e6 ? `${(Math.floor(n / 1e4) / 100).toLocaleString('vi-VN')} tr` : fmt(n));
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const W = [1, 1, 1], GOLD = rgb('#ffd24a'), SEATC = ['#ff6f9f', '#4fa8ff', '#5fcf7a', '#ffa53d'].map(rgb), RAIN = ['#ff5f6e', '#ffa53d', '#ffe14d', '#5fe08a', '#4fc3ff', '#b98bff'].map(rgb), PARTY = ['#ff5f8a', '#ffd24a', '#5fe0ff', '#9be86a', '#c79bff'].map(rgb), DAO = ['#ff9cc4', '#ffc2dc', '#ff7fae'].map(rgb), FIRE = ['#ff5a2e', '#ff9a2e', '#ffd24a'].map(rgb), BUB = ['#d9f8ff', '#a8ecff'].map(rgb), STARS = ['#fff6c2', '#8fe3ff', '#ffffff'].map(rgb);
const SHOT = [ // đạn của từng súng: hình, màu lõi, màu quầng, cỡ, hình lưới, màu lưới
  ['bub', '#e6fbff', '#5fc8ff', 0.62, 'ring', '#8fe3ff'], ['bub', '#ffe0f0', '#ff8fc4', 0.74, 'net', '#ffc2e0'], ['disc', '#fff6e6', '#ffb59a', 0.5, 'net', '#ffe0c4'], ['flame', '#ffe2b0', '#ff6f7d', 0.8, 'net', '#ff9a8a'],
  ['bolt', '#f2e6ff', '#a86bff', 0.95, 'net', '#c79bff'], ['drop', '#dff1ff', '#4f8fff', 0.9, 'net', '#8fc4ff'], ['flame', '#fff3b0', '#ff7a1f', 1.05, 'net', '#ffd24a'],
].map(([k, a, b, s, n, c]) => ({ k: k === 'drop' ? 'heart' : k, a: rgb(a), b: rgb(b), s, n, c: rgb(c) }));
const FXIC = ['🫧', '🌸', '🎆', '🌠', '🌈', '🔥'], KEY = 'tlc:banca';
let U = null, C = null;
if (new URLSearchParams(location.search).has('local')) window.__bc = () => U; // chỉ để đo khi thử nghiệm

/** Đồ đã mua và đang dùng, nhớ trên máy này */
function bag() { let b = null; try { b = JSON.parse(localStorage.getItem(KEY)); } catch { /* máy chặn lưu */ } const o = { own: {}, use: {}, bet: b?.bet ?? 2, seen: !!b?.seen, auto: !!b?.auto }; for (const k in GEAR) { o.own[k] = [...new Set([0, ...(Array.isArray(b?.own?.[k]) ? b.own[k] : [])])].filter((i) => GEAR[k][i]); o.use[k] = o.own[k].includes(b?.use?.[k]) ? b.use[k] : 0; } return o; }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(U.bag)); } catch { /* không sao */ } };
const gear = () => cmd('g', U.bag.use.gun, U.bag.use.fx, U.bag.use.hat);

export function reset() {
  if (!U) return; const u = U; cancelAnimationFrame(u.raf); clearInterval(u.iv); removeEventListener('resize', u.fit); C?.fast?.onSnap(null); u.guns?.forEach((g) => g && g.o.remove()); u.root.remove(); document.body.classList.remove('moba-on'); U = null; C?.socket.emit('coins');
}
export function render(s, prev, ctx) {
  C = ctx; ctx.banner('', false); const board = ctx.$('#board'); board.className = 'hidden'; board.innerHTML = '';
  if (!s.bc || s.state !== 'playing') { reset(); return; }
  if (!U) build(); if (U.seat !== s.mySeat) { U.seqOk = false; U.pend = []; } U.s = s; U.seat = s.mySeat; if (!ctx.isHost()) ctx.fast.connect(s.hostId);
  if (U.id !== s.bc.id) begin(s.bc.id); U.root.classList.toggle('see', U.seat < 0); plates();
}
export function tick() { /* tự chạy bằng khung hình riêng */ }
export function onEvent() { /* đi đường nhanh riêng */ }

// ---------- Khung: luôn nằm dọc. Điện thoại lỡ xoay ngang thì hình tự xoay lại theo chiều cầm dọc, màn hình rộng thì đứng giữa ----------
function build() {
  const root = document.createElement('div'); root.id = 'bancaRoot'; document.body.append(root); document.body.classList.add('moba-on');
  U = { root, id: 0, rot: false, W: 0, H: 0, bag: bag(), start: null };
  root.innerHTML = `<div class="bc-pad"></div><div class="bc-view"></div><div class="bc-sg"></div><div class="bc-pls"></div>
    <button class="bc-exit">⬅ Thoát</button><div class="bc-top"><b class="bc-sea"></b><div class="bc-boss hidden"><span></span><i><em></em></i></div></div><div class="bc-net"></div>
    <button class="bc-shop"><i>🛍️</i>Nâng cấp</button>
    <div class="bc-btns"><button class="bc-b bc-auto" aria-label="Tự bắn"><i>🔁</i><small>Tự bắn</small></button><button class="bc-b bc-ice" aria-label="Đóng băng"><i>❄️</i><small></small></button><button class="bc-b bc-las" aria-label="Siêu Pháo"><i>⚡</i><small>Siêu Pháo</small></button></div>
    <button class="bc-b bc-lock" aria-label="Khoá mục tiêu"><i>🎯</i><small>Khoá cá</small></button>
    <div class="bc-big"></div><div class="bc-tip"></div><div class="bc-load"><b>Đang lặn xuống biển…</b><span>🐠</span></div>`;
  const $ = (q) => root.querySelector(q); U.$ = $; U.E = { net: $('.bc-net'), tip: $('.bc-tip'), sea: $('.bc-sea'), boss: $('.bc-boss'), hp: $('.bc-boss em'), bn: $('.bc-boss span'), las: $('.bc-las'), ice: $('.bc-ice'), auto: $('.bc-auto'), lock: $('.bc-lock'), big: $('.bc-big'), sg: $('.bc-sg'), pls: $('.bc-pls') };
  U.fit = () => {
    const w = innerWidth, h = innerHeight, side = w > h && h < 540 && matchMedia('(pointer: coarse)').matches, cw = (screen.orientation?.angle ?? window.orientation ?? 90) === 90; U.rot = side ? (cw ? 1 : -1) : 0;
    U.H = side ? w : h; U.W = Math.min(side ? h : w, Math.round(U.H * 0.66)); U.ox = Math.round(((side ? h : w) - U.W) / 2); root.style.width = U.W + 'px'; root.style.height = U.H + 'px'; root.classList.toggle('rot', U.rot === 1); root.classList.toggle('rotb', U.rot === -1);
    root.style.transform = U.rot === 1 ? `translateY(${h - U.ox}px) rotate(-90deg)` : U.rot ? `translate(${w}px, ${U.ox}px) rotate(90deg)` : `translateX(${U.ox}px)`;
    U.px = U.W / (HW * 2); U.hw = HW; U.hh = U.H / 2 / U.px; U.sy = U.hh / HH; const k = clamp(U.W / 400, 0.86, 1.5), cs = getComputedStyle(U.$('.bc-pad')), sb = parseFloat(cs.paddingBottom) || 0, stp = parseFloat(cs.paddingTop) || 0; root.style.setProperty('--k', k); root.style.setProperty('--u', U.px + 'px');
    U.slot = [{ x: 0, y: -U.hh + (sb + 92 * k) / U.px + 1.2, d: 0 }, { x: 0, y: U.hh - (stp + 8) / U.px - 0.7, d: 2 }, { x: -HW + 0.95, y: U.hh * 0.16, d: 1 }, { x: HW - 0.95, y: U.hh * 0.16, d: 3 }]; U.st?.size(U.W, U.H, U.dpr);
    if (U.rot && !U.rotTip) { U.rotTip = 1; tip('Bắn Cá chơi dọc cho đẹp, bạn cầm máy đứng nha', 4200); }
  };
  addEventListener('resize', U.fit); U.fit(); root.addEventListener('contextmenu', (e) => e.preventDefault()); root.addEventListener('touchmove', (e) => { if (!e.target.closest?.('.bc-panel')) e.preventDefault(); }, { passive: false }); wire($);
}
function begin(id) {
  U.fit();
  const old = U.guns; old?.forEach((g) => g && g.o.remove());
  Object.assign(U, { id, n: -1, T: 0, fish: new Map(), gone: new Set(), ev: null, shots: [], parts: [], nets: [], beams: [], pend: [], seq: 0, seqOk: false, coins: C.socket.emit('myCoins'), guns: [null, null, null, null], snap: null, ang: Math.PI / 2, lastShot: 0, ice: 0, dark: 0, shake: 0, stars: [], bossMe: 0, last: performance.now(), lat: 90, seen: performance.now(), fl: [] }); U.start ??= U.coins;
  C.socket.emit('syncWallet'); C.fast.onSnap(onSnap); clearInterval(U.iv); U.iv = setInterval(send, 60); cancelAnimationFrame(U.raf);
  U.dpr = Math.min(2, devicePixelRatio || 1);
  stage().then(async (st) => { if (!U || U.id !== id) return; U.st = st; st.look = [0, 0, 0]; st.sea = -1; st.nx = st.nxOk = -1; U.$('.bc-view').append(st.renderer.domElement); U.fit(); await st.show(U.snap?.sea || 0); if (!U || U.id !== id) return; U.$('.bc-load').classList.add('hidden'); U.last = performance.now(); U.raf = requestAnimationFrame(frame); if (!U.bag.seen && U.seat >= 0) { tip('Chạm hoặc giữ vào màn hình để bắn. Mỗi viên đạn trừ xu, hạ được cá thì nhận xu', 6500); U.bag.seen = true; keep(); } })
    .catch((e) => { console.error(e); if (U) U.$('.bc-load').innerHTML = '<b>Máy này chưa mở được hình 3D. Bấm ⬅ Thoát rồi thử lại nha</b>'; });
}
const local = (e) => (U.rot === 1 ? { x: innerHeight - U.ox - e.clientY, y: e.clientX } : U.rot ? { x: e.clientY - U.ox, y: innerWidth - e.clientX } : { x: e.clientX - U.ox, y: e.clientY });
/** Chỗ ngồi theo mắt mình: 0 mình ở dưới, 1 đối diện phía trên, 2 bên trái, 3 bên phải */
const slotOf = (seat) => (seat - Math.max(0, U.seat) + 4) % 4;
const scr = (x, y) => ({ x: U.W / 2 + x * U.px, y: U.H / 2 - y * U.px }); // toạ độ biển theo mắt mình -> điểm ảnh
const sfx = (k, gap = 60, ...a) => { const n = performance.now(); if (n - ((U.st1 ||= {})[k] || 0) < gap) return; U.st1[k] = n; C.sfx[k]?.(...a); };
function tip(t, ms = 2300) { if (!U) return; const e = U.E.tip; if (e.textContent !== t) e.textContent = t; e.classList.add('on'); clearTimeout(U.tipT); U.tipT = setTimeout(() => e.classList.remove('on'), ms); }
function big(h, c = '', ms = 2600) { const e = U.E.big; e.innerHTML = h; e.className = 'bc-big'; void e.offsetWidth; e.className = `bc-big on ${c}`; clearTimeout(U.bigT); U.bigT = setTimeout(() => { e.className = 'bc-big'; }, ms); }

// ---------- Đường truyền ----------
function cmd(...a) { U.pend.push([++U.seq, ...a]); return U.seq; }
function send(now) { if (!U || !U.id || U.seat < 0) return; C.fast.input({ a: +U.ang.toFixed(2), c: U.pend.slice(0, 40) }, now === true); }
function onSnap(d) {
  if (!U || !d || d.g !== U.id || !d.s || d.n <= U.n) return; const s = d.s, now = performance.now(), first = !U.snap; U.n = d.n; U.seen = now; U.snap = s;
  const ts = d.e && d.e[C.playerId()]; if (ts && ts !== U.ts) { U.ts = ts; const r = now - ts; if (r >= 0 && r < 4000) U.lat = lerp(U.lat, r, 0.12); }
  const err = s.T - U.T; if (first || Math.abs(err) > 0.9) U.T = s.T; else U.T += err * 0.12; U.ice = s.ice;
  if (s.f) { const L = new Map(U.fish); U.fish.clear(); for (const f of s.f) if (!U.gone.has(f[0])) U.fish.set(f[0], L.get(f[0]) || { f, ph: Math.random() * 6 }); }
  const me = U.seat >= 0 && s.p[U.seat]; if (me) { if (!U.seqOk) { U.seqOk = true; U.seq = Math.max(U.seq, me[8]); gear(); cmd('b', bestBet()); } U.pend = U.pend.filter((c) => c[0] > me[8]); C.socket.emit('wallet', { k: U.id, n: me[0] }); if (!U.pend.some((c) => c[1] === 'b')) U.bet = me[2]; }
  purse();
  for (const e of s.e) { if (e[1] === 'f' && !U.gone.has(e[2][0]) && !U.fish.has(e[2][0])) U.fish.set(e[2][0], { f: e[2], ph: Math.random() * 6 }); if (!first && e[0] > U.ev) effect(e); } if (s.e.length) U.ev = Math.max(U.ev || 0, s.e[s.e.length - 1][0]); else U.ev ??= 0;
  if (first) plates(); hud(s);
}
/** Xu của mình = ví thật trừ đạn vừa bắn mà chủ phòng chưa kịp ghi */
function purse() { U.coins = C.socket.emit('myCoins') - U.pend.reduce((a, c) => a + (c[1] === 's' ? BETS[c[4]] || 0 : 0), 0); }
function bestBet() { const m = maxBet(U.bag.use.gun); let b = clamp(U.bag.bet, 0, BETS.length - 1); while (b > 0 && (BETS[b] > m || BETS[b] * 20 > U.coins)) b--; U.bet = b; return b; }

// ---------- Sự kiện từ chủ phòng ----------
function effect(e) {
  const [, k, a, b, c, d] = e, me = U.seat;
  if (k === 's') { if (a !== me) shotOf(a, b, 0, e[5], c, d * U.sy); return; }
  if (k === 'h') { if (a === me) return; const i = U.shots.findIndex((q) => q.s === a && q.n === b); if (i < 0) return; const q = U.shots[i], f = c && U.fish.get(c); if (f && f.p) { q.x = lerp(q.x, f.p.x, 0.8); q.y = lerp(q.y, f.p.y, 0.8); f.hot = 1; } U.shots.splice(i, 1); netAt(q); return; }
  if (k === 'k') { kill(a, b, c, d); return; }
  if (k === 'l') { laser(a, b, c * U.sy); return; }
  if (k === 'i') { sfx('bcIce', 300); const n = U.s.seats[a]?.name || 'Bạn'; if (a !== me) tip(`❄️ ${n} vừa đóng băng cả biển`); for (let i = 0; i < 60; i++) part('snow', rnd(-U.hw, U.hw), rnd(-U.hh, U.hh), { vx: rnd(-0.6, 0.6), vy: rnd(-1.4, -0.3), s: rnd(0.4, 0.9), l: rnd(1, 2.4), c: BUB[i % 2], glow: 1, vr: 1 }); return; }
  if (k === 'c') { if (a === me) floatN(gunView(a), `+${fmt(b)}`, 'me'); coinsTo(gunView(a), a, 4); return; }
  if (k === 'b') { bossEnd(a, b, c, d); return; }
  if (k === 'p') phase(a);
}
function phase(p) {
  const s = U.snap; if (p === 'boss') { const B = FISH[SEAS[s.sea].boss]; big(`<small>⚠️ Trùm xuất hiện</small>${B.name}`, 'warn', 3200); sfx('bcBoss', 900); U.shake = 0.5; U.st?.next((s.sea + 1) % SEAS.length); U.bossMe = 0; }
  if (p === 'tide') { sfx('bcTide', 900); U.fish.forEach((f) => { f.flee = 1; }); big(`<small>🌊 Thuỷ triều đổi biển</small>${SEAS[(s.sea + 1) % SEAS.length].name}`, 'tide', 3400); }
  if (p === 'swim') { U.fish.clear(); U.gone.clear(); s.f?.forEach((f) => U.fish.set(f[0], { f, ph: 0 })); }
}
function kill(fid, seat, win, mul) {
  const f = U.fish.get(fid), g = gunView(seat), mine = seat === U.seat; U.fish.delete(fid); U.gone.add(fid); if (U.lock === fid) U.lock = 0; const k = f ? f.f[1] : 'com', F = FISH[k], p = f?.p || { x: g.x * 0.5, y: 0 };
  if (f && f.p) U.dead = [...(U.dead || []), { k, x: p.x, y: p.y, yaw: f.yaw || 0, t: 0, ph: f.ph, l: f.l }];
  if (!mine && performance.now() - (U.lasBy?.[seat] || 0) < 900) U.nets.push({ k: 'flash', x: p.x, y: p.y, r: 2.4, t: 0, l: 0.35, c: SEATC[seat] });
  coinsTo(p, seat, clamp(Math.round(2 + F.v * 0.4), 2, 18)); for (let i = 0; i < Math.min(16, 5 + F.v / 2); i++) { const a = rnd(0, 6.28), v = rnd(1.5, 4.5); part('bub', p.x, p.y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, g: -2, s: rnd(0.15, 0.45), l: rnd(0.5, 1.1), c: BUB[0] }); }
  if (F.bag) for (let i = 0; i < 9; i++) part('lixi', p.x, p.y, { vx: rnd(-4, 4), vy: rnd(2, 7), g: 9, s: rnd(0.6, 0.95), l: 1.3, vr: rnd(-4, 4), c: W });
  floatN(p, `+${short(win)}`, mine ? 'me' : '', F.v >= 15); if (mine) { sfx('bcCoin', 70); if (F.v >= 25) { big(`<small>${F.bag ? '🧧 Mở được ' + String(mul).replace('.', ',') + ' lần tiền đạn' : F.name + ' × ' + String(mul).replace('.', ',')}</small>+${fmt(win)}`, 'win'); sfx('win', 500); U.shake = 0.35; confetti(p); } }
}
function bossEnd(won, id, last, w) {
  const f = U.fish.get(id), p = f?.p || { x: 0, y: 0 }, mine = U.seat >= 0 ? w[U.seat] : 0; U.fish.delete(id); U.gone.add(id);
  if (won) { if (f?.p) U.dead = [...(U.dead || []), { k: f.f[1], x: p.x, y: p.y, yaw: f.yaw || 0, t: 0, ph: f.ph, l: f.l, boss: 1 }]; U.shake = 1; sfx('bcBlast', 500); for (let i = 0; i < 5; i++) U.nets.push({ k: 'ring', x: p.x + rnd(-2, 2), y: p.y + rnd(-2, 2), r: rnd(4, 8), t: -i * 0.12, l: 0.7, c: PARTY[i] }); w.forEach((q, i) => { if (q > 0) coinsTo(p, i, 22); }); confetti(p, 60); }
  if (mine > 0) { big(won ? `<small>🏆 Cả nhà hạ được trùm. Phần của bạn</small>+${fmt(mine)}` : `<small>Trùm chạy mất rồi. Hoàn một nửa xu đã bắn</small>+${fmt(mine)}`, won ? 'win' : 'tide', 4200); if (won) sfx('win', 500); } else if (won) big('<small>🏆 Cả nhà hạ được trùm</small>Tuyệt vời!', 'win');
}

// ---------- Bắn ----------
const gunView = (seat) => U.slot[slotOf(seat)];
/** Hướng nòng của một người theo mắt mình: người khác ngắm điểm nào trên biển thì súng của họ chĩa đúng về điểm đó */
function viewA(seat, a) { if (seat === U.seat) return a; const g = gunView(seat); return Math.atan2((GUN.y + Math.sin(a) * 15) * U.sy - g.y, GUN.x + Math.cos(a) * 15 - g.x); }
function shotOf(seat, n, ang, lock, tx, ty, gun) {
  const g = gunView(seat), me = seat === U.seat, p = U.snap.p[seat], G = gun ?? p?.[3] ?? 0, a = me ? ang : Math.atan2(ty - g.y, tx - g.x), v = me ? BV : clamp((BV * hyp(tx - g.x, ty - g.y)) / Math.max(4, hyp(tx - U.slot[0].x, ty - U.slot[0].y)), 9, 44); // máy khác: bay nhanh chậm vừa đủ để tới nơi cùng lúc
  U.shots.push({ s: seat, n, x: g.x + Math.cos(a) * 1.9, y: g.y + Math.sin(a) * 1.9, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, lock, g: G, fx: me ? U.bag.use.fx : p?.[4] ?? 0, tr: 0, q: 0 }); const o = U.guns[seat]; if (o) { o.rec = 1; o.a = a; o.at = performance.now(); } U.nets.push({ k: 'flash', x: g.x + Math.cos(a) * 2.1, y: g.y + Math.sin(a) * 2.1, r: 0.8 + G * 0.08, t: 0, l: 0.1, c: SHOT[G].b });
}
function why() { if (U.seat < 0) return 'Bạn đang xem, chưa có ghế để bắn'; if (!U.snap || !U.seqOk) return 'Đang nối tới biển, chờ chút nha'; if (U.snap.ph === 'tide') return 'Thuỷ triều đang đổi biển, chờ vài giây nha'; if (U.coins < BETS[U.bet]) return U.bet > 0 ? 'Không đủ xu cho mức đạn này. Bấm dấu − để hạ mức đạn' : 'Hết xu rồi. Ra sảnh nhận lì xì rồi quay lại nha'; if (performance.now() - U.seen > 3500) return 'Mạng đang chập chờn, tạm dừng bắn để khỏi mất xu'; return ''; }
function fire(x, y, quiet) {
  const w = why(); if (w) { if (quiet && U.snap?.ph === 'tide') return false; if (!quiet || performance.now() - (U.whyT || 0) > 2500) { tip(w); U.whyT = performance.now(); if (!quiet) C.sfx.error?.(); } if (U.coins < BETS[U.bet] && U.auto) toggle('auto', false); return false; }
  const now = performance.now(), G = GUNS[U.bag.use.gun]; if (now - U.lastShot < 1000 / G.rate) return false; if (U.shots.filter((q) => q.s === U.seat).length > 24) return false;
  U.lastShot = now; aim(x, y); const n = cmd('s', +U.ang.toFixed(3), U.lock || 0, U.bet, +x.toFixed(1), +(y / U.sy).toFixed(1)); shotOf(U.seat, n, U.ang, U.lock, x, y, U.bag.use.gun); purse(); sfx('bcShot', 50, U.bag.use.gun); drawCoins(); return true;
}
function aim(x, y) { const g = gunView(U.seat); let a = Math.atan2(y - g.y, x - g.x); const lim = 0.12; if (a < lim && a > -Math.PI / 2) a = lim; else if (a <= -Math.PI / 2 || a > Math.PI - lim) a = Math.PI - lim; U.ang = a; U.pt = { x, y }; }
function netAt(q) { const S = SHOT[q.g], r = GUNS[q.g].net; U.nets.push({ k: S.n, x: q.x, y: q.y, r: r * 1.25, t: 0, l: 0.36, c: S.c, rot: rnd(0, 6) }); U.nets.push({ k: 'soft', x: q.x, y: q.y, r: r * 1.5, t: 0, l: 0.2, c: S.b, a: 0.8 }); for (let i = 0; i < 3 + q.g; i++) { const a = rnd(0, 6.28); part(q.g === 4 ? 'bolt' : 'spark', q.x, q.y, { vx: Math.cos(a) * rnd(2, 6), vy: Math.sin(a) * rnd(2, 6), s: rnd(0.25, 0.5), l: rnd(0.2, 0.4), c: S.b, glow: 1 }); } if (q.s === U.seat) sfx('bcNet', 70); }
const visible = (f) => f.p && Math.abs(f.p.x) < U.hw - 0.2 && f.p.y < U.hh - 0.4 && f.p.y > U.slot[0].y + 0.8;
function shotsStep(dt) {
  const near = 1.05; U.shots = U.shots.filter((q) => {
    q.t += dt; const L = q.lock && U.fish.get(q.lock); if (L && L.p) { const dx = L.p.x - q.x, dy = L.p.y - q.y, l = hyp(dx, dy) || 1, k = Math.min(1, dt * 14), v = hyp(q.vx, q.vy); q.vx = lerp(q.vx, (dx / l) * v, k); q.vy = lerp(q.vy, (dy / l) * v, k); const m = hyp(q.vx, q.vy) || 1; q.vx *= v / m; q.vy *= v / m; } else q.lock = 0;
    const st = Math.max(1, Math.ceil((BV * dt) / 0.45)); let hit = null;
    for (let i = 0; i < st && !hit; i++) { q.x += (q.vx * dt) / st; q.y += (q.vy * dt) / st; if (Math.abs(q.x) > U.hw) { q.x = Math.sign(q.x) * U.hw; q.vx *= -1; } if (Math.abs(q.y) > U.hh) { q.y = Math.sign(q.y) * U.hh; q.vy *= -1; }
      if (q.s === U.seat) for (const f of U.fish.values()) if (f.p && (!q.lock || f.f[0] === q.lock) && Math.abs(f.p.x - q.x) < 7 && touch(f.p, f.f[1], q.x, q.y, 0.12)) { hit = f; break; } }
    trail(q, dt); if (q.s !== U.seat) return q.t < 14; if (!hit && q.t < 11) return true;
    if (hit) { const ids = [hit.f[0]], g = GUNS[q.g]; hit.hot = 1; if (g.n > 1 && !FISH[hit.f[1]].boss) for (const f of U.fish.values()) { if (ids.length >= g.n) break; if (f !== hit && f.p && !FISH[f.f[1]].boss && touch(f.p, f.f[1], q.x, q.y, g.net * near)) { ids.push(f.f[0]); f.hot = 1; } } if (FISH[hit.f[1]].boss) U.bossMe++; cmd('h', q.n, ids); netAt(q); } else cmd('h', q.n, []); return false;
  });
}
function trail(q, dt) {
  q.tr += dt; const a = Math.atan2(q.vy, q.vx), T = q.fx, gap = [0.05, 0.035, 0.03, 0.03, 0.02, 0.022][T]; if (q.tr < gap) return; q.tr = 0; const x = q.x - Math.cos(a) * 0.35, y = q.y - Math.sin(a) * 0.35, v = (o) => ({ vx: -q.vx * 0.06 + rnd(-0.7, 0.7), vy: -q.vy * 0.06 + rnd(-0.7, 0.7), ...o });
  if (T === 0) part('bub', x, y, v({ s: rnd(0.14, 0.34), l: 0.6, g: -2, c: BUB[0] })); else if (T === 1) part('petal', x, y, v({ s: rnd(0.3, 0.5), l: 0.8, g: 1.4, vr: rnd(-6, 6), c: pick(DAO) })); else if (T === 2) part(Math.random() < 0.5 ? 'star' : 'spark', x, y, v({ vx: rnd(-2.6, 2.6), vy: rnd(-2.6, 2.6), s: rnd(0.24, 0.5), l: 0.5, g: 3, vr: 4, c: pick(PARTY), glow: 1 }));
  else if (T === 3) { part('streak', x, y, { vx: 0, vy: 0, s: 1.5, h: 0.42, l: 0.24, rot: a, c: STARS[1], glow: 1 }); part('star', x, y, v({ s: rnd(0.16, 0.34), l: 0.55, vr: 5, c: pick(STARS), glow: 1 })); } else if (T === 4) { const n = (q.q = (q.q + 1) % 6); for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 0.13; part('streak', x - Math.sin(a) * o, y + Math.cos(a) * o, { vx: 0, vy: 0, s: 0.9, h: 0.2, l: 0.38, rot: a, c: RAIN[i] }); } if (!n) part('star', x, y, v({ s: 0.35, l: 0.5, c: W, glow: 1 })); } else { part('flame', x, y, v({ s: rnd(0.55, 0.95), l: 0.36, rot: a + Math.PI / 2, c: pick(FIRE), glow: 1, grow: -0.6 })); if (Math.random() < 0.3) part('scale', x, y, v({ s: 0.3, l: 0.6, vr: 4, c: GOLD, glow: 1 })); }
}
function useLaser() { if (U.seat < 0) return tip('Bạn đang xem, chưa có ghế để bắn'); const p = U.snap?.p[U.seat]; if (!p) return; if (p[7] < FULL) { tip(`Bắn thêm ${FULL - p[7]} viên nữa là Siêu Pháo đầy năng lượng`); C.sfx.pop(); return; } if (U.snap.ph === 'tide') return tip('Thuỷ triều đang đổi biển, chờ vài giây nha'); if (U.pend.some((c) => c[1] === 'l')) return; const L = U.lock && U.fish.get(U.lock); if (L?.p) aim(L.p.x, L.p.y); else bestAim(); const g = U.slot[0], ca = Math.cos(U.ang), sa = Math.sin(U.ang), ids = []; for (const [id, f] of U.fish) if (f.p && f.p.y < U.hh + 0.5) { const X = f.p.x - g.x, Y = f.p.y - g.y; if (X * ca + Y * sa > 0 && Math.abs(-X * sa + Y * ca) < 1.1 + FISH[f.f[1]].b * 0.8) ids.push(id); }
  cmd('l', +U.ang.toFixed(3), +(U.pt?.x ?? 0).toFixed(1), +((U.pt?.y ?? 0) / U.sy).toFixed(1), ids); send(true); U.lasT = performance.now(); }
/** Ngắm Siêu Pháo vào hướng nhiều cá quý nhất */
function bestAim() { const g = gunView(U.seat); let b = 0, bx = null; for (const f of U.fish.values()) { if (!visible(f)) continue; const a = Math.atan2(f.p.y - g.y, f.p.x - g.x); let v = 0; for (const h of U.fish.values()) if (visible(h)) { const X = h.p.x - g.x, Y = h.p.y - g.y; if (Math.abs(-X * Math.sin(a) + Y * Math.cos(a)) < 1.1 + FISH[h.f[1]].b * 0.8) v += FISH[h.f[1]].boss ? 60 : 4 + FISH[h.f[1]].v; } if (v > b) { b = v; bx = f.p; } } if (bx) aim(bx.x, bx.y); }
function laser(seat, tx, ty) { const g = gunView(seat), me = seat === U.seat, a = me ? U.ang : Math.atan2(ty - g.y, tx - g.x); (U.lasBy ||= [])[seat] = performance.now(); U.beams.push({ x: g.x, y: g.y, a, t: 0, c: seat === U.seat ? GOLD : SEATC[seat], s: seat }); const o = U.guns[seat]; if (o) { o.a = a; o.at = performance.now(); o.rec = 2.4; } U.shake = seat === U.seat ? 0.9 : 0.4; U.dark = 1; sfx('bcLaser', 300); if (seat !== U.seat) tip(`⚡ ${U.s.seats[seat]?.name || 'Bạn'} bắn Siêu Pháo`); }
function useIce() { if (U.seat < 0) return tip('Bạn đang xem, chưa có ghế để bắn'); const p = U.snap?.p[U.seat]; if (!p) return; const c = BETS[U.bet] * ICE_COST; if (U.snap.ph === 'tide') return tip('Thuỷ triều đang đổi biển, chờ vài giây nha'); if (U.snap.ice > 0) return tip('Biển đang đóng băng sẵn rồi, bắn thôi'); if (p[9] > 0) return tip(`Băng đang hồi, còn ${Math.ceil(p[9])} giây`); if (U.coins < c) return tip(`Đóng băng cần ${fmt(c)} xu, bạn chưa đủ`); if (U.pend.some((q) => q[1] === 'i')) return; cmd('i'); send(true); C.sfx.pop(); }
function toggle(k, on = !U[k + 'On']) { U[k + 'On'] = on; if (k === 'auto') { U.auto = on; U.E.auto.classList.toggle('on', on); if (on) { U.aimAt ||= { x: 0, y: 4 }; } } else { U.E.lock.classList.toggle('on', on); if (!on) U.lock = 0; } }
function setBet(d) { if (U.seat < 0 || !U.snap) return; const b = U.bet + d, G = GUNS[U.bag.use.gun]; if (b < 0) return tip('Mức đạn thấp nhất rồi'); if (b >= BETS.length || BETS[b] > G.max) return tip(U.bag.use.gun < GUNS.length - 1 ? `${G.name} bắn tối đa ${fmt(G.max)} xu một viên. Nâng cấp súng để bắn mạnh hơn` : 'Đã là mức đạn cao nhất'); U.bet = b; U.bag.bet = b; keep(); cmd('b', b); C.sfx.select(); drawCoins(); }

// ---------- Mảnh bay ----------
function part(k, x, y, o) { if (U.parts.length < 620) U.parts.push({ k, x, y, vx: 0, vy: 0, g: 0, s: 0.4, l: 0.6, t: 0, rot: rnd(0, 6), vr: 0, c: W, ...o }); }
function coinsTo(p, seat, n) { const g = gunView(seat); for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(1, 4.4); part('coin', p.x, p.y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, s: rnd(0.55, 0.8), l: 0.95 + i * 0.035, to: g, c: GOLD, rot: 0, big: 1 }); } }
function confetti(p, n = 30) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(3, 11); part(pick(['star', 'petal', 'spark', 'disc']), p.x, p.y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, g: 5, s: rnd(0.25, 0.6), l: rnd(0.9, 1.8), vr: rnd(-8, 8), c: pick(PARTY) }); } }
function floatN(p, t, c, bigN) { const q = scr(p.x, p.y); let e = U.fl.find((x) => !x.on); if (!e) { if (U.fl.length > 13) return; e = document.createElement('div'); U.E.sg.append(e); U.fl.push(e); } e.on = true; e.textContent = t; e.className = `bc-fl ${c} ${bigN ? 'b' : ''}`; e.style.left = clamp(q.x, 50, U.W - 50) + 'px'; e.style.top = clamp(q.y, 70, U.H - 150) + 'px'; void e.offsetWidth; e.classList.add('go'); setTimeout(() => { e.on = false; e.className = 'bc-fl'; }, 1150); }

// ---------- Khung hình ----------
const O = {};
function frame() {
  if (!U || !U.st) return; U.raf = requestAnimationFrame(frame); const now = performance.now(), dt = Math.min(0.1, (now - U.last) / 1000), st = U.st, s = U.snap, t = now / 1000; U.last = now; if (!s) return;
  U.avg = lerp(U.avg || 16, dt * 1000, 0.03); if (U.avg > 27 && U.dpr > 1.25 && now - (U.dprT || now - 1) > 4000) { U.dpr = Math.max(1.25, U.dpr - 0.35); U.dprT = now; U.avg = 16; st.size(U.W, U.H, U.dpr); } U.dprT ??= now; // máy yếu thì bớt nét để giữ mượt
  if (U.ice > 0) U.ice -= dt; else U.T += dt; const fr = U.ice > 0; U.icy = lerp(U.icy || 0, fr ? 1 : 0, Math.min(1, dt * 6)); if (!fr) U.swim = (U.swim || 0) + dt; const q = U.sy, clk = U.swim || 0;
  if (s.ph === 'tide') { const j = (s.sea + 1) % SEAS.length; U.el = Math.max(s.el, (U.el || 0) + dt); st.next(j); st.look = [s.sea, j, clamp(U.el / TIDE_S, 0, 1)]; } else { U.el = 0; if (st.sea !== s.sea) st.show(s.sea); }
  // cá
  U.mark = null; for (const [id, F] of U.fish) {
    const f = F.f, D = FISH[f[1]]; if (U.T < f[2] - 0.1) { F.p = null; continue; } pose(f, U.T, O); if (O.u > 1.02) { U.fish.delete(id); continue; }
    const x = O.x, y = O.y * q, dx = O.dx, dy = O.dy * q, p = (F.p ||= {}); p.x = x; p.y = y; p.dx = dx; p.dy = dy; if (F.flee) { F.fx = (F.fx || 0) + dt * 16; p.x += F.fx; }
    const up = f[1] === 'sua' || f[1] === 'ruong' || f[1] === 'Bbt', l = hyp(dx, dy) || 1, yw = up ? Math.sin(t * 0.7 + F.ph) * 0.35 : dx >= 0 ? -0.32 : Math.PI + 0.32; F.yaw = F.yaw == null ? yw : lerp(F.yaw, yw, Math.min(1, dt * 5)); const pt = up ? Math.sin(t + F.ph) * 0.1 : f[1] === 'ngua' ? 0 : clamp(Math.asin(clamp(dy / l, -1, 1)), -1.25, 1.25) * 0.92; F.pt = F.pt == null ? pt : lerp(F.pt, pt, Math.min(1, dt * 6));
    F.l ??= D.boss ? 1.5 : clamp(0.2 + D.a * 0.22, 0.2, 1.3) + (id % 23) * 0.009; F.hot = Math.max(0, (F.hot || 0) - dt * 6); const jit = F.hot ? Math.sin(t * 90) * 0.06 * F.hot : 0;
    if (Math.abs(p.x) < U.hw + D.a * 1.6 && Math.abs(p.y) < U.hh + D.a * 1.6) st.fish(f[1], p.x + jit, p.y, F.yaw, F.pt, 1, F.ph, F.hot * (D.boss ? 0.28 : 1), F.l, clk, 0, Math.sin(t * 0.8 + F.ph) * 0.08);
    if (f[1] === 'sua') st.low.add('soft', p.x, p.y, 4, 4, [0.85, 0.45, 1], -0.35); else if (f[1] === 'den') st.low.add('soft', p.x + 1.5 * Math.cos(F.yaw), p.y + 0.9, 3.6, 3.6, GOLD, -0.6); else if (D.bag) st.low.add('soft', p.x, p.y, 4.6, 4.6, GOLD, -0.42 - 0.12 * Math.sin(t * 4)); else if (D.boss) st.low.add('soft', p.x, p.y, 15, 11, f[1] === 'Brong' ? GOLD : [0.7, 0.4, 1], -0.4);
  }
  U.dead = (U.dead || []).filter((d) => { d.t += dt; const L = d.boss ? 1.5 : 0.62, k = d.t / L; if (k >= 1) return false; const sc = (k < 0.25 ? 1 + k * 1.1 : 1.28 * (1 - (k - 0.25) / 0.75)) + 0.02; st.fish(d.k, d.x + (d.boss ? Math.sin(t * 60) * 0.18 : 0), d.y + k * 0.7, d.yaw + (d.boss ? 0 : k * 7), Math.sin(t * 40) * 0.25, sc, d.ph, 0.5 + 0.5 * Math.sin(t * 45), d.l ?? 0.5, clk * 3); return true; });
  // xa xa: đàn cá nhỏ và chú cá voi lững lờ, cho thấy biển còn rộng lắm
  for (let i = 0; i < 9; i++) { const T = clk * 0.9 + i * 0.13, x = ((T * 0.9 + (i % 3) * 0.5) % 32) - 16; st.fish('com', x + (i % 4) * 0.9, U.hh * 0.36 + Math.sin(T * 0.4 + i) * 0.5 + (i % 3) * 0.6, -0.1, 0, 0.62, i, 0, 3.7 + i * 0.01, clk, -14); } { const x = 18 - ((clk * 0.5 + 12) % 38); st.fish('voi', x, U.hh * 0.56 + Math.sin(clk * 0.3) * 0.6, Math.PI + 0.1, 0, 0.85, 0, 0, 3.86, clk * 0.6, -18); }
  for (let i = 0; i < 34; i++) { const h = (i * 0.618) % 1, x = ((h * 20 + Math.sin(t * 0.3 + i) * 1.2 + t * 0.12) % 20) - 10, y = ((i * 2.77 + t * (0.25 + h * 0.5)) % (U.hh * 2 + 1)) - U.hh; st.low.add(i % 4 ? 'soft' : 'bub', x, y, i % 4 ? 0.13 : 0.3, i % 4 ? 0.13 : 0.3, st.look[0] === 1 ? [0.7, 0.95, 1] : W, i % 4 ? -0.6 : 0.5); }
  control(now); shotsStep(dt); guns(dt, t, s, st); drawFx(dt, t, st);
  U.shake = Math.max(0, U.shake - dt * 1.6); U.dark = Math.max(0, U.dark - dt * 1.3); st.shake = U.shake * U.shake * 0.22; st.draw(t, [Math.sin(t * 0.17) * 0.022, Math.cos(t * 0.13) * 0.012], U.icy, U.dark);
}
function control(now) {
  if (U.seat < 0 || !U.snap?.p[U.seat]) return; const hold = U.hold;
  if (U.lockOn) { let L = U.lock && U.fish.get(U.lock); if (L && !visible(L)) { U.lock = 0; L = null; } if (!L && (hold || U.auto)) { let b = -1; for (const [id, f] of U.fish) if (visible(f)) { const v = FISH[f.f[1]].boss ? 99 : FISH[f.f[1]].v - hyp(f.p.x, f.p.y) * 0.1; if (v > b) { b = v; U.lock = id; } } L = U.fish.get(U.lock); } if (L?.p) { U.mark = L; if (hold || U.auto) fire(L.p.x, L.p.y, true); else aim(L.p.x, L.p.y); return; } }
  if (hold) fire(hold.x, hold.y, true); else if (U.auto && U.aimAt) fire(U.aimAt.x, U.aimAt.y, true);
}
function guns(dt, t, s, st) {
  for (let i = 0; i < 4; i++) {
    const p = s.p[i]; let g = U.guns[i]; if (!p) { if (g) { g.o.remove(); U.guns[i] = null; } continue; } const v = gunView(i), sl = slotOf(i), me = i === U.seat, big = me ? 1.12 : 0.92;
    if (!g) { g = U.guns[i] = { o: st.gun(i), a: viewA(i, p[6]), rec: 0, ca: viewA(i, p[6]), roll: 0 }; } g.o.set(me ? U.bag.use.gun : p[3], me ? U.bag.use.hat : p[5]);
    if (me) g.a = U.ang; else if (performance.now() - (g.at || 0) > 700) g.a = turn(g.a, viewA(i, p[6]), 0.05); g.ca = turn(g.ca, g.a, Math.min(1, dt * 22)); const cs = Math.cos(g.ca); if (Math.abs(cs) > 0.12) g.to = cs < 0 ? Math.PI : 0; g.roll = lerp(g.roll, g.to || 0, Math.min(1, dt * 9)); g.rec = Math.max(0, g.rec - dt * 7);
    const o = g.o, rz = [0, Math.PI, -Math.PI / 2, Math.PI / 2][sl]; o.g.position.set(v.x, v.y, 0); o.g.scale.setScalar(big); o.base.rotation.z = rz; o.base.position.set(Math.sin(rz) * 0.25, -Math.cos(rz) * 0.25, 0); o.arm.rotation.z = g.ca; o.arm.scale.setScalar(1.06); if (o.bar) { o.bar.rotation.x = g.roll; o.bar.position.x = -g.rec * 0.32; } o.m.uniforms.hot.value = Math.min(0.35, g.rec * 0.12);
    const bob = Math.abs(Math.sin(t * 2.4 + i)) * 0.07 + g.rec * 0.06, side = [-1, -1, 1, -1][sl], hx = [-1.72, -1.72, 0.12, -0.12][sl], hy = [-0.85, -1.15, 1.35, 1.35][sl]; o.hd.position.set(hx, hy + bob, 0.9); o.hd.scale.setScalar(0.92); o.hd.rotation.set(0.05, -side * 0.3 + Math.sin(t * 0.9 + i) * 0.12, Math.sin(t * 1.7 + i) * 0.05);
    if (me && p[7] >= FULL) { const x = v.x + Math.cos(g.ca) * 2.3, y = v.y + Math.sin(g.ca) * 2.3; st.top.add('flash', x, y, 1.7 + Math.sin(t * 9) * 0.3, 1.7 + Math.sin(t * 9) * 0.3, GOLD, -0.9, t * 2); }
  }
}
function drawFx(dt, t, st) {
  const { fx, top } = st;
  for (const q of U.shots) { const S = SHOT[q.g], a = Math.atan2(q.vy, q.vx), z = S.s * (1 + 0.08 * Math.sin(t * 30 + q.n)); fx.add('streak', q.x - Math.cos(a) * 0.55, q.y - Math.sin(a) * 0.55, 1.7, z * 0.9, S.b, -0.8, a); fx.add('soft', q.x, q.y, z * 2.3, z * 2.3, S.b, -0.75); fx.add(S.k, q.x, q.y, z, z, S.a, 1, S.k === 'flame' ? a - Math.PI / 2 : S.k === 'heart' ? a - Math.PI / 2 : t * 6); }
  U.nets = U.nets.filter((n) => { n.t += dt; if (n.t < 0) return true; const k = n.t / n.l; if (k >= 1) return false; const e = 1 - (1 - k) ** 3, r = n.r * 2 * (0.35 + 0.65 * e); fx.add(n.k, n.x, n.y, r, r, n.c, (n.k === 'soft' || n.k === 'flash' ? -1 : 1) * (n.a || 1) * (1 - k * k), n.rot || 0); return true; });
  U.parts = U.parts.filter((p) => { p.t += dt; const k = p.t / p.l; if (k >= 1) return false; if (p.to && p.t > 0.32) { const u = ((p.t - 0.32) / (p.l - 0.32)) ** 2; p.sx ??= p.x; p.sy ??= p.y; p.x = lerp(p.sx, p.to.x, u); p.y = lerp(p.sy, p.to.y, u); } else { p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const f = Math.exp(-dt * 1.6); p.vx *= f; p.vy *= f; } p.rot += p.vr * dt; const s = p.s * (p.big ? 1 : 1 + (p.grow ?? -0.35) * k), w = p.k === 'coin' ? s * (0.35 + 0.65 * Math.abs(Math.cos(t * 7 + p.s * 40))) : s; (p.big ? top : fx).add(p.k, p.x, p.y, w, p.h ?? s, p.c, (p.glow ? -1 : 1) * (p.big ? 1 : 1 - k * k), p.rot); return true; });
  U.beams = U.beams.filter((b) => { b.t += dt; const k = b.t / 0.85; if (k >= 1) return false; const w = Math.sin(Math.min(1, k * 1.15) * Math.PI) ** 0.5, L = 62, cx = b.x + Math.cos(b.a) * (L / 2 + 1.8), cy = b.y + Math.sin(b.a) * (L / 2 + 1.8); fx.add('ray', cx, cy, L, 5.4 * w, b.c, -0.8, b.a); fx.add('ray', cx, cy, L, 2.6 * w * (1 + 0.1 * Math.sin(t * 60)), W, -1, b.a); top.add('flash', b.x + Math.cos(b.a) * 2.2, b.y + Math.sin(b.a) * 2.2, 5 * w, 5 * w, b.c, -1, t * 5); for (let i = 0; i < 3; i++) { const d = rnd(2, 36), o = rnd(-1.2, 1.2); part('spark', b.x + Math.cos(b.a) * d - Math.sin(b.a) * o, b.y + Math.sin(b.a) * d + Math.cos(b.a) * o, { vx: rnd(-3, 3), vy: rnd(-3, 3), s: rnd(0.3, 0.8), l: 0.4, c: b.c, glow: 1 }); } return true; });
  if (U.mark?.p) { const r = clamp(FISH[U.mark.f[1]].a * 1.7, 1.8, 6); fx.add('aim', U.mark.p.x, U.mark.p.y, r, r, rgb('#ff4f6e'), 1, t * 1.4); } else if (U.hold && U.seat >= 0) fx.add('aim', U.hold.x, U.hold.y, 1.5, 1.5, W, 0.9, t);
}

// ---------- Nút bấm ----------
function wire($) {
  const v = $('.bc-view'), at = (e) => { const p = local(e); return { x: (p.x - U.W / 2) / U.px, y: (U.H / 2 - p.y) / U.px }; };
  v.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!U.snap) return; try { v.setPointerCapture(e.pointerId); } catch { /* máy cũ */ } const p = at(e); U.hid = e.pointerId; U.hold = p; U.aimAt = p; if (U.seat < 0) return tip('Bạn đang xem, chưa có ghế để bắn');
    if (U.lockOn) { let b = null, bd = 1.3; for (const f of U.fish.values()) if (f.p && visible(f)) { const d = touch(f.p, f.f[1], p.x, p.y, 0.45) ? hyp(f.p.x - p.x, f.p.y - p.y) * 0.3 : hyp(f.p.x - p.x, f.p.y - p.y); if (d < bd) { bd = d; b = f; } } if (b) { U.lock = b.f[0]; C.sfx.select(); return; } }
    if (performance.now() - U.lastShot > 230) fire(p.x, p.y); });
  v.addEventListener('pointermove', (e) => { if (e.pointerId === U.hid && U.hold) { U.hold = at(e); U.aimAt = U.hold; } else if (e.pointerType === 'mouse' && U.seat >= 0 && U.snap && !U.auto) { const p = at(e); aim(p.x, p.y); } });
  const end = (e) => { if (e.pointerId === U?.hid) { U.hold = null; U.hid = null; } }; v.addEventListener('pointerup', end); v.addEventListener('pointercancel', end); v.addEventListener('lostpointercapture', end);
  $('.bc-exit').onclick = menu; $('.bc-shop').onclick = () => shop(); $('.bc-las').onclick = useLaser; $('.bc-ice').onclick = useIce;
  $('.bc-auto').onclick = () => { if (U.seat < 0) return tip('Bạn đang xem, chưa có ghế để bắn'); toggle('auto'); C.sfx.pop(); tip(U.auto ? 'Súng tự bắn liên tục và trừ xu theo từng viên. Bấm lần nữa để dừng' : 'Đã dừng tự bắn'); };
  $('.bc-lock').onclick = () => { if (U.seat < 0) return tip('Bạn đang xem, chưa có ghế để bắn'); toggle('lock'); C.sfx.pop(); tip(U.lockOn ? 'Chạm vào con cá muốn bắt, đạn sẽ đuổi theo đúng con đó' : 'Đã bỏ khoá'); };
  U.E.pls.onclick = (e) => { const b = e.target.closest('[data-b]'), h = e.target.closest('[data-bot]'); if (b) setBet(+b.dataset.b); if (h) { C.sfx.pop(); C.socket.emit('act', { a: 'bot', on: h.dataset.bot === '1' }); } };
}
/** Bảng tên cạnh súng */
function plates() {
  if (!U || !U.s) return; const s = U.s, host = C.isHost(), key = JSON.stringify([U.seat, host, s.seats.map((p) => p && [p.id, p.name, p.isBot, p.connected])]); if (key === U.plKey) return; U.plKey = key; let bot = false;
  U.E.pls.innerHTML = s.seats.map((p, i) => { const c = `p${slotOf(i)}`; if (i === U.seat) return `<div class="bc-pl me ${c}" data-s="${i}"><div class="bc-c"><i class="bc-coin"></i><b></b></div><div class="bc-bet"><button data-b="-1" aria-label="Hạ mức đạn">−</button><span><small>mỗi viên</small><b></b></span><button data-b="1" aria-label="Tăng mức đạn">+</button></div></div>`;
    if (p) return `<div class="bc-pl ${c}" data-s="${i}"><em>${esc(p.name)}</em><div class="bc-c"><i class="bc-coin"></i><b></b></div>${host && p.isBot && !bot && (bot = true) ? '<button class="bc-kick" data-bot="0">Bớt bot</button>' : ''}</div>`; const q = host && !bot0(s, i); return `<div class="bc-pl no ${c}">${q ? '<button data-bot="1">🤖 Mời bot</button>' : '<em>Ghế trống</em>'}</div>`; }).join('');
  U.pl = [0, 1, 2, 3].map((i) => { const e = U.E.pls.querySelector(`[data-s="${i}"]`); return e && { c: e.querySelector('.bc-c b'), b: e.querySelector('.bc-bet b') }; }); drawCoins();
}
const bot0 = (s, i) => s.seats.findIndex((p) => !p) !== i;     // chỉ ghế trống đầu tiên hiện nút mời bot
const setT = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
function drawCoins() { const s = U.snap; if (!U.pl || !s) return; s.p.forEach((p, i) => { const e = U.pl[i]; if (!e || !p) return; if (i === U.seat) { setT(e.c, U.coins >= 1e8 ? short(U.coins) : fmt(U.coins)); setT(e.b, fmt(BETS[U.bet])); } else setT(e.c, short(p[1])); }); }
function hud(s) {
  drawCoins(); const E = U.E, me = U.seat >= 0 && s.p[U.seat], B = s.b; setT(E.sea, B ? '' : SEAS[s.ph === 'tide' ? (s.sea + 1) % SEAS.length : s.sea].name); E.boss.classList.toggle('hidden', !B); if (B) { const left = Math.max(0, Math.ceil(BOSS_S - s.el)); setT(E.bn, `${FISH[SEAS[s.sea].boss].name} · còn ${left} giây`); E.hp.style.width = `${(B[1] / B[2]) * 100}%`; }
  if (me) { const k = me[7] / FULL; E.las.style.setProperty('--p', k); E.las.classList.toggle('full', k >= 1); setT(E.las.querySelector('small'), k >= 1 ? 'Bắn thôi!' : `${me[7]}/${FULL}`); const cd = me[9]; E.ice.style.setProperty('--p', 1 - cd / 25); E.ice.classList.toggle('wait', cd > 0); setT(E.ice.querySelector('small'), cd > 0 ? `${Math.ceil(cd)}s` : short(BETS[U.bet] * ICE_COST)); }
  const md = C.fast.mode(); setT(E.net, md === 'host' ? '👑 Chủ phòng' : `${md === 'direct' ? '⚡ Nối thẳng' : '☁️ Đường vòng'} ${Math.round(U.lat)}ms`);
}

// ---------- Cửa hàng ----------
function shop(tab = U.tab || 'gun') {
  if (U.seat < 0) return tip('Vào ghế chơi rồi mới sắm đồ được nha'); U.tab = tab; U.panel?.remove(); C.sfx.pop(); if (U.auto) toggle('auto', false); const o = document.createElement('div'); o.className = 'bc-panel'; U.panel = o; const L = GEAR[tab], own = U.bag.own[tab], use = U.bag.use[tab], coins = C.socket.emit('myCoins');
  o.innerHTML = `<div class="bc-box"><header><div class="bc-tabs">${[['gun', 'Súng'], ['fx', 'Vệt đạn'], ['hat', 'Phụ kiện']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><span class="bc-c"><i class="bc-coin"></i><b>${fmt(coins)}</b></span><button class="bc-x" aria-label="Đóng">✕</button></header>
    <div class="bc-list">${L.map((g, i) => { const has = own.includes(i), on = use === i, no = !has && coins < g.price; return `<div class="bc-it ${on ? 'on' : ''}"><div class="bc-pic">${tab === 'fx' ? `<span class="fx${i}">${FXIC[i]}</span>` : ''}</div><b>${g.name}</b>${tab === 'gun' ? `<small>${g.tip}</small><p>Đạn tới <u>${fmt(g.max)}</u> · ${String(g.rate).replace('.', ',')} viên/giây<br>Sức hạ gục <u>${power(i, BETS.indexOf(g.max)).toFixed(1).replace('.', ',')}</u></p>` : ''}<button data-i="${i}" class="${on ? 'cur' : has ? 'use' : no ? 'no' : 'buy'}">${on ? 'Đang dùng' : has ? 'Dùng' : `<i class="bc-coin"></i>${fmt(g.price)}`}</button></div>`; }).join('')}</div></div>`;
  o.onclick = (e) => { if (e.target === o || e.target.closest('.bc-x')) { o.remove(); U.panel = null; C.sfx.pop(); return; } const t = e.target.closest('[data-t]'), b = e.target.closest('[data-i]'); if (t) shop(t.dataset.t); else if (b) buy(tab, +b.dataset.i); }; U.root.append(o);
  if (tab !== 'fx') { const P = o.querySelectorAll('.bc-pic'); L.forEach((g, i) => { const c = pic(tab, i); if (c) P[i].append(c); }); } const cur = o.querySelector('.bc-it.on'), li = o.querySelector('.bc-list'); if (cur) li.scrollTop = U.keepX ?? Math.max(0, cur.offsetTop - li.offsetTop - 60); U.keepX = null;
}
function buy(k, i) {
  const g = GEAR[k][i], B = U.bag; if (B.use[k] === i) return tip('Bạn đang dùng món này rồi'); const wear = () => { B.use[k] = i; keep(); gear(); if (k === 'gun') { if (BETS[U.bet] > g.max) { U.bet = BETS.findLastIndex((b) => b <= g.max); cmd('b', U.bet); } } U.keepX = U.panel?.querySelector('.bc-list').scrollTop; if (U.panel) shop(k); };
  if (B.own[k].includes(i)) return wear(); const have = C.socket.emit('myCoins'); if (have < g.price) { tip(`${g.name} giá ${fmt(g.price)} xu, bạn còn thiếu ${fmt(g.price - have)} xu`); C.sfx.error?.(); return; }
  C.socket.emit('spend', { amount: g.price, cb: (ok) => { if (!ok) return; B.own[k].push(i); purse(); wear(); sfx('win', 300); tip(`Đã mua ${g.name}. Đang dùng luôn rồi đó`); } });
}
const pics = {};
/** Ảnh nhỏ của món đồ: vẽ một lần bằng chính sân khấu 3D */
function pic(tab, i) { const k = tab + i; if (!pics[k]) { if (!U.st) return null; pics[k] = U.st.snap(tab, i); } const c = document.createElement('canvas'), p = pics[k]; c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); return c; }
function menu() {
  if (U.panel) { U.panel.remove(); U.panel = null; } C.sfx.pop(); const d = U.coins - U.start, friend = U.s.seats.some((p, i) => p && !p.isBot && i !== U.seat && p.connected), o = document.createElement('div'); o.className = 'bc-panel'; U.panel = o; if (U.auto) toggle('auto', false);
  o.innerHTML = `<div class="bc-box ask"><b>Thoát ra ngoài?</b>${U.seat >= 0 ? `<p>Lượt này bạn ${d >= 0 ? 'lời' : 'tốn'} <u class="${d >= 0 ? 'up' : 'dn'}">${fmt(Math.abs(d))} xu</u> (tính cả tiền mua đồ).</p>` : ''}<p>${C.isHost() ? (friend ? 'Bạn là chủ phòng: bạn thoát thì phòng đóng, mọi người cũng phải ra.' : 'Phòng này sẽ đóng lại.') : 'Bạn sẽ rời phòng và về sảnh.'}</p><button class="btn big mint" data-m="stay">Chơi tiếp</button><button class="btn big pink" data-m="out">Thoát ra ngoài</button></div>`;
  o.onclick = (e) => { const k = e.target.dataset.m; if (!k && e.target !== o) return; o.remove(); if (U) U.panel = null; C.sfx.pop(); if (k === 'out') { C.socket.emit('leaveRoom'); reset(); } }; U.root.append(o);
}
