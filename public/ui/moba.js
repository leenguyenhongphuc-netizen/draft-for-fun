// Giao diện ⚔️ Đấu Trường Pum: chọn tướng, cần điều khiển, nút chiêu kéo để ngắm, trận đấu 3D.
// Máy nào cũng tự đoán trước bước đi của tướng mình để bấm là đi ngay, rồi chỉnh dần theo máy chủ phòng.
import { HEROES, TOWERS, skRank, cdOf, needXp, stepMove, MAXLV } from '../game/moba.js';
import { stage, rgb, py, SP, CP, TEAM } from './moba3d.js';

const IMG = './img/moba/';
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const angLerp = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const COACH = [
  ['move', '👈 Đặt ngón trái lên màn hình rồi kéo để đi'],
  ['atk', 'Giữ nút ⚔️ để đánh lính và tướng địch ở gần 👉'],
  ['cast', 'Bấm nút chiêu là tự ngắm. Giữ rồi kéo để ngắm hướng, thả tay để tung 👉'],
  ['push', '🐥 Đi sau lính nhà mình. Có lính đỡ đạn thì mới phá được trụ'],
];
const W0 = [1, 1, 1], GREEN = rgb('#5fe08a'), RED = rgb('#ff5a6e'), BLUE = rgb('#4f9bff'), DARK = rgb('#2b1730'), GOLD = rgb('#ffd34d'), CREAM = rgb('#fff1d6'), MUD = rgb('#a5714a'), PURP = rgb('#b79bff'), CYAN = rgb('#8fe3ff');
let U = null, C = null;
if (new URLSearchParams(location.search).has('local')) window.__mb = () => U; // chỉ để đo khi thử nghiệm

export function reset() {
  if (!U) return;
  cancelAnimationFrame(U.raf); clearInterval(U.iv); removeEventListener('resize', U.fit); C?.fast?.onSnap(null);
  U.units?.forEach((u) => u.m.remove()); U.heroes?.forEach((h) => h && h.m.remove());
  U.root.remove(); document.body.classList.remove('moba-on', 'moba-rot'); U = null;
}

export function render(s, prev, ctx) {
  C = ctx; ctx.banner('', false); const board = ctx.$('#board'); board.className = 'hidden'; board.innerHTML = '';
  const g = s.mb;
  if (!g || s.state !== 'playing') { reset(); return; }
  if (!U) build();
  U.s = s; U.g = g; U.seat = s.mySeat;
  if (!ctx.isHost()) ctx.fast.connect(s.hostId);
  if (g.phase === 'pick') { if (U.mode !== 'pick') { stopFight(); U.mode = 'pick'; } drawPick(); } else if (U.id !== g.id) startFight();
}
export function tick() { /* tự chạy bằng khung hình riêng */ }
export function onEvent() { /* trận đấu đi đường nhanh riêng */ }

// ---------- Khung chung: luôn nằm ngang, cầm dọc thì tự xoay ----------
function build() {
  const root = document.createElement('div'); root.id = 'mobaRoot'; document.body.append(root); document.body.classList.add('moba-on');
  U = { root, mode: '', id: 0, rot: false, W: 0, H: 0, mine: new Set() };
  U.fit = () => {
    const vv = { w: innerWidth, h: innerHeight }, rot = vv.h > vv.w; U.rot = rot; U.W = rot ? vv.h : vv.w; U.H = rot ? vv.w : vv.h;
    root.style.width = U.W + 'px'; root.style.height = U.H + 'px'; root.classList.toggle('rot', rot); document.body.classList.toggle('moba-rot', rot); root.style.transform = rot ? `translateX(${vv.w}px) rotate(90deg)` : '';
    root.style.setProperty('--k', clamp(U.H / 400, 0.82, 1.45)); if (U.st) U.st.size(U.W, U.H, U.dpr); U.rest?.();
  };
  addEventListener('resize', U.fit); U.fit();
  root.addEventListener('contextmenu', (e) => e.preventDefault());
  root.addEventListener('touchmove', (e) => { if (U && U.mode === 'fight') e.preventDefault(); }, { passive: false });
}
const local = (e) => (U.rot ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY });

// ---------- Thoát ra ngoài ----------
function closeMenu() { U?.menu?.remove(); if (U) U.menu = null; }
function openMenu() {
  if (!U || U.menu) return; C.sfx.pop();
  const fight = U.mode === 'fight' && U.g.phase === 'fight' && U.seat >= 0, friend = U.s.seats.some((p, i) => p && !p.isBot && i !== U.seat && p.connected);
  const note = U.seat < 0 ? 'Bạn sẽ ngừng xem và về sảnh.' : C.isHost() ? (friend ? 'Bạn là chủ phòng: bạn thoát thì phòng đóng, người kia cũng phải ra.' : 'Phòng này sẽ đóng lại.') : fight ? 'Bot sẽ đánh thay bạn.' : 'Bạn sẽ rời phòng và về sảnh.';
  const m = document.createElement('div'); m.className = 'mb-menu';
  m.innerHTML = `<div class="mb-mbox"><b>Thoát ra ngoài?</b><p>${note}${fight ? ' Trận vẫn đang chạy trong lúc bạn chọn.' : ''}</p><button class="btn big mint" data-m="stay">${fight ? 'Chơi tiếp' : 'Ở lại'}</button>${fight ? '<button class="btn big soft" data-m="quit">Đầu hàng, xem kết quả</button>' : ''}<button class="btn big pink" data-m="out">Thoát ra ngoài</button></div>`;
  m.onclick = (e) => { const k = e.target.dataset.m; if (!k && e.target !== m) return; closeMenu(); C.sfx.pop(); if (k === 'quit') C.socket.emit('act', { a: 'quit' }); if (k === 'out') { C.socket.emit('leaveRoom'); reset(); } };
  U.menu = m; U.root.append(m);
}

// ---------- Chọn tướng ----------
function drawPick() {
  const { s, g, root } = U, me = g.picks[U.seat], foe = g.picks[1 - (U.seat < 0 ? 0 : U.seat)], foeP = s.seats[1 - (U.seat < 0 ? 0 : U.seat)];
  const card = (k) => { const h = HEROES[k]; return `<button class="mb-card ${me && me.hero === k ? 'on' : ''}" data-h="${k}"><img class="mb-por" src="${IMG}hero_${k}.webp" alt=""><div class="mb-info"><b>${h.name}</b><i>${h.role}</i>${h.sk.map((q) => `<span class="mb-sk"><img src="${IMG}ic_${q.icon}.webp" alt=""><span><b>${q.name}</b> ${q.tip}</span></span>`).join('')}</div></button>`; };
  root.innerHTML = `<div class="mb-pick"><div class="mb-ptop"><button class="mb-exit">⬅ Thoát</button><h2>Chọn tướng</h2><span class="mb-pt"></span></div><div class="mb-cards">${card('heo')}${card('meo')}</div>
    <div class="mb-pbot"><span class="mb-foe">${foeP ? `${esc(foeP.avatar)} ${esc(foeP.name)}: <b>${HEROES[foe.hero].name}</b>${foe.ok ? ' ✅' : ''}` : ''}</span>${me ? `<button class="btn big pink mb-ready" ${me.ok ? 'disabled' : ''}>${me.ok ? 'Chờ đối thủ…' : 'Vào trận'}</button>` : '<span>👀 Đang xem</span>'}</div></div>`;
  root.querySelectorAll('.mb-card').forEach((b) => { b.onclick = () => { if (U.seat < 0) return; C.sfx.select(); C.socket.emit('act', { a: 'hero', h: b.dataset.h }); }; });
  root.querySelector('.mb-exit').onclick = openMenu; if (U.menu) root.append(U.menu); // đối thủ đổi tướng thì bảng thoát vẫn còn
  const r = root.querySelector('.mb-ready'); if (r) r.onclick = () => { C.sfx.pop(); C.socket.emit('act', { a: 'ready' }); };
  const t = () => { const e = root.querySelector('.mb-pt'); if (e) e.textContent = `còn ${Math.max(0, Math.ceil((U.g.until - C.now()) / 1000))} giây`; };
  clearInterval(U.iv); U.iv = setInterval(() => U && U.mode === 'pick' && t(), 300); t();
  stage().catch(() => {}); // nạp sẵn sân trong lúc chọn
}

// ---------- Vào trận ----------
function stopFight() { cancelAnimationFrame(U.raf); clearInterval(U.iv); U.units?.forEach((u) => u.m.remove()); U.heroes?.forEach((h) => h && h.m.remove()); U.units = null; U.heroes = null; U.id = 0; }
async function startFight() {
  stopFight(); const me = U, id = U.g.id; U.mode = 'fight'; U.id = id;
  const v = Math.max(0, U.seat), hero = U.g.picks[v].hero, D = HEROES[hero]; // người xem đi theo tướng đội xanh
  Object.assign(U, { v, D, hero, play: U.seat >= 0, snaps: [], units: new Map(), heroes: [], parts: [], nums: [], decals: [], fxMax: -1, casts: [], castN: 0, q: Date.now(), joy: { x: 0, z: 0, id: null }, atk: 0, atkT: 0, aim: null, pred: null, hist: [], lat: 60, off: null, delay: 60, shakeT: 0, over: -1, coach: 0, sfxT: {}, last: 0, sent: 0, fps: 60, slowT: 0, seen: performance.now(), tipT: 0 });
  try { if (localStorage.getItem('tlc:mobaCoach')) U.coach = 99; } catch { /* không sao */ }
  const sk = (i) => `<button class="mb-btn mb-s${i}" data-i="${i}"><img src="${IMG}ic_${D.sk[i].icon}.webp" alt=""><i class="mb-cd"></i><b></b></button>`;
  U.root.innerHTML = `<div class="mb-view"></div><div class="mb-pad"></div>
    <div class="mb-hud"><div class="mb-score"><b class="b">0</b><span class="mb-time">0:00</span><b class="r">0</b></div><canvas class="mb-mini" width="520" height="44"></canvas></div>
    <button class="mb-exit mb-quit">⬅ Thoát</button><div class="mb-net"></div>
    <div class="mb-joy"><i></i></div>
    ${U.play ? `<div class="mb-ctl"><button class="mb-btn mb-atk"><img src="${IMG}ic_atk.webp" alt=""></button>${sk(0)}${sk(1)}${sk(2)}</div><button class="mb-home"><img src="${IMG}ic_home.webp" alt=""><span>Về nhà</span></button><div class="mb-cancel">✕ Thả vào đây để huỷ</div>` : '<div class="mb-watch">👀 Đang xem</div>'}
    <div class="mb-me"><img src="${IMG}hero_${hero}.webp" alt=""><span class="mb-lv">1</span><div class="mb-bars"><div class="mb-hp"><i></i><em></em></div><div class="mb-xp"><i></i></div></div></div>
    <div class="mb-coach hidden"></div><div class="mb-tip"></div><div class="mb-big"></div><div class="mb-dead hidden"></div><div class="mb-wait">Đang vào sân…</div>`;
  const $ = (q) => U.root.querySelector(q);
  U.el = { time: $('.mb-time'), kb: $('.mb-score .b'), kr: $('.mb-score .r'), net: $('.mb-net'), joy: $('.mb-joy'), knob: $('.mb-joy i'), sk: [0, 1, 2].map((i) => $('.mb-s' + i)), atk: $('.mb-atk'), home: $('.mb-home'), cancel: $('.mb-cancel'), lv: $('.mb-lv'), hp: $('.mb-hp i'), hpt: $('.mb-hp em'), xp: $('.mb-xp i'), coach: $('.mb-coach'), tip: $('.mb-tip'), big: $('.mb-big'), dead: $('.mb-dead'), wait: $('.mb-wait'), mini: $('.mb-mini') };
  C.fast.onSnap(onSnap); wireControls($);
  const st = await stage(); if (U !== me || U.id !== id) return;
  await Promise.race([st.ready, new Promise((r) => setTimeout(r, 6000))]); if (U !== me || U.id !== id) return;
  U.st = st; U.dpr = Math.min(2, devicePixelRatio || 1); $('.mb-view').append(st.renderer.domElement); U.fit();
  U.heroes = U.g.picks.map((p, t) => ({ m: st.unit(p.hero, t), D: HEROES[p.hero], x: 0, z: 0, a: 0, walk: 0, mv: 0, swing: 0, seen: false }));
  U.raf = requestAnimationFrame(frame); U.iv = setInterval(hudSlow, 125);
}

// ---------- Nhận hình trận ----------
function onSnap(d) {
  if (!U || U.mode !== 'fight' || !d || d.g !== U.id || !d.s) return;
  const now = performance.now(), L = U.snaps, s = d.s; if (L.length && d.n <= L[L.length - 1].n) return;
  U.seen = now;
  const o = now / 1000 - s.t, first = U.off == null;
  if (first || Math.abs(o - U.off) > 1) { U.off = o; U.jit = 0.02; } else { U.jit = lerp(U.jit, Math.abs(o - U.off), 0.06); U.off = o < U.off ? lerp(U.off, o, 0.3) : lerp(U.off, o, 0.02); }
  if (L.length) U.gap = lerp(U.gap || 0.05, clamp(s.t - L[L.length - 1].s.t, 0.02, 0.4), 0.08);
  L.push({ n: d.n, s, m: new Map(s.m.map((x) => [x[0], x])), sh: new Map(s.s.map((x) => [x[0], x])) }); while (L.length > 30) L.shift();
  const me = s.h[U.v], ts = d.e && d.e[C.playerId()];
  if (ts && ts !== U.lastTs) { U.lastTs = ts; const r = now - ts; if (r >= 0 && r < 3000) U.lat = lerp(U.lat, r, 0.12); }
  if (C.isHost()) U.lat = 34;
  if (first) U.fxMax = Math.max(0, ...s.e.map((e) => e.id)); U.castN = Math.max(U.castN, me[15]); U.casts = U.casts.filter((c) => c[0] > me[15]);
  for (const e of s.e) if (e.id > U.fxMax) { U.fxMax = e.id; effect(e, s); }
  // So vị trí mình đoán lúc đó với vị trí thật của máy chủ
  if (U.play) {
    const lock = me[8] > 0 || (me[10] & (1 | 4 | 8 | 128));
    if (!U.pred || lock) U.lock = lock ? now : U.lock;
    if (!U.pred) U.pred = { x: me[0], z: me[1] };
    const t0 = now - U.lat, H = U.hist; let h = null; for (let i = H.length - 1; i >= 0; i--) if (H[i].t <= t0) { h = H[i]; break; }
    if (h && !lock && now - (U.lock || 0) > U.lat + 60) { const ex = me[0] - h.x, ez = me[1] - h.z, e = hyp(ex, ez), k = e > 3 ? 1 : e > 0.9 ? 0.3 : 0.12; U.pred.x += ex * k; U.pred.z += ez * k; H.forEach((q) => { q.x += ex * k; q.z += ez * k; }); }
  }
  if (s.over >= 0 && U.over < 0) { U.over = s.over; endShow(s.over); }
}
const latest = () => U.snaps[U.snaps.length - 1];

// ---------- Điều khiển ----------
const R_AIM = 62;
function tip(t) { const e = U.el.tip; e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function coachDone(k) { if (U.coach < COACH.length && COACH[U.coach][0] === k) { U.coach++; U.coachT = performance.now(); if (U.coach >= COACH.length) try { localStorage.setItem('tlc:mobaCoach', '1'); } catch { /* không sao */ } } }
function whyNot(i) { // lý do chưa dùng được chiêu, nói thẳng ra
  const L = latest(); if (!L) return 'Đang vào sân…'; const h = L.s.h[U.v], S = U.D.sk[i];
  if (h[8] > 0) return `Đang hồi sinh, còn ${Math.ceil(h[8])} giây`;
  if (!skRank(i, h[6])) return `${S.name} mở khoá ở cấp ${i === 1 ? 2 : 4}`;
  if (h[9][i] > 0.15) return `${S.name} hồi lại sau ${Math.ceil(h[9][i])} giây`;
  if (h[10] & 1) return 'Đang bị choáng 💫'; if (h[10] & (4 | 8)) return 'Đang lao đi, chờ chút';
  return null;
}
function autoAim(i) { // bấm nhanh: tự ngắm tướng địch, không có thì lính gần nhất
  const L = latest(), S = U.D.sk[i], foe = L.s.h[1 - U.v], p = U.pred, rg = S.range + 1.2; let b = null;
  if (foe[8] <= 0 && !(foe[10] & 8)) { const dx = foe[0] - p.x, dz = foe[1] - p.z; if (hyp(dx, dz) < rg) b = { x: dx, z: dz }; }
  if (U.hero === 'meo' && i === 1) { const j = U.joy; return hyp(j.x, j.z) > 0.2 ? { x: j.x * 9, z: j.z * 9 } : { x: Math.cos(U.heroes[U.v].a), z: Math.sin(U.heroes[U.v].a) }; } // Lướt: theo hướng đang chạy
  if (!b) { let bd = rg; for (const m of L.s.m) if (m[2] !== U.v) { const dx = m[3] - p.x, dz = m[4] - p.z, d = hyp(dx, dz); if (d < bd) { bd = d; b = { x: dx, z: dz }; } } }
  return b || { x: Math.cos(U.heroes[U.v].a) * S.range * 0.7, z: Math.sin(U.heroes[U.v].a) * S.range * 0.7 };
}
function cast(i, aim) {
  const why = i < 3 && whyNot(i); if (why) { tip(why); C.sfx.error?.(); return; }
  const n = ++U.castN; U.casts.push([n, i, +aim.x.toFixed(2), +aim.z.toFixed(2)]); U.press = U.press || []; U.press[i] = performance.now(); send(true);
  if (i < 3) { coachDone('cast'); if (U.D.sk[i].kind !== 'self') U.faceT = [Math.atan2(aim.z, aim.x), performance.now() + 260]; }
}
function send(urgent) {
  if (!U.play || !U.snaps.length) return; U.sent = performance.now(); const j = U.joy;
  C.fast.input({ q: ++U.q, m: [+j.x.toFixed(2), +j.z.toFixed(2)], a: U.atk || performance.now() < U.atkT ? 1 : 0, c: U.casts.slice(-6) }, urgent);
}
function wireControls($) {
  const pad = $('.mb-pad'), E = U.el, J = U.joy;
  $('.mb-quit').onclick = openMenu; if (U.menu) { closeMenu(); openMenu(); }
  if (!U.play) { E.joy.remove(); return; }
  const rad = () => 52 * clamp(U.H / 400, 0.82, 1.45);
  const place = (p) => { J.cx = p.x; J.cy = p.y; E.joy.style.transform = `translate(${p.x}px,${p.y}px)`; E.joy.classList.add('on'); };
  const rest = () => { const r = rad(); E.joy.style.transform = `translate(calc(var(--sl) + ${r + 34}px), calc(${U.H - r - 26}px - var(--sb)))`; }; rest(); U.rest = () => J.id == null && rest();
  pad.addEventListener('pointerdown', (e) => {
    const p = local(e); if (J.id != null || p.x > U.W * 0.52) return; e.preventDefault(); J.id = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch { /* máy cũ */ }
    const r = rad() + 14; place({ x: Math.max(p.x, r), y: clamp(p.y, r, U.H - r) }); mv(e);
  });
  const mv = (e) => {
    if (e.pointerId !== J.id) return; const p = local(e), R = rad(); let dx = p.x - J.cx, dy = p.y - J.cy; const l = hyp(dx, dy);
    if (l > R) { if (l > R * 1.5) { const k = (l - R * 1.5) / l; place({ x: J.cx + dx * k, y: J.cy + dy * k }); } dx *= R / l; dy *= R / l; }
    E.knob.style.transform = `translate(${dx}px,${dy}px)`; const k = Math.min(1, l / R), ox = J.x, oz = J.z;
    if (k < 0.16) { J.x = J.z = 0; } else { const a = Math.atan2(dy, dx); J.x = Math.cos(a) * Math.max(0.6, k); J.z = Math.sin(a) * Math.max(0.6, k); if (k > 0.5) coachDone('move'); }
    if (hyp(J.x - ox, J.z - oz) > 0.35) send(true);
  };
  const up = (e) => { if (e.pointerId !== J.id) return; J.id = null; J.x = J.z = 0; E.joy.classList.remove('on'); E.knob.style.transform = ''; rest(); send(true); };
  pad.addEventListener('pointermove', mv); pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', up);
  // Đánh thường: giữ để đánh liên tục, chạm nhẹ thì đánh 1 phát
  const aD = (e) => { e.preventDefault(); try { E.atk.setPointerCapture(e.pointerId); } catch { /* máy cũ */ } U.atk = 1; U.atkT = performance.now() + 420; E.atk.classList.add('dn'); const h = latest()?.s.h[U.v]; if (h && h[8] > 0) tip(`Đang hồi sinh, còn ${Math.ceil(h[8])} giây`); send(true); };
  const aU = () => { if (!U || !U.atk) return; U.atk = 0; E.atk.classList.remove('dn'); send(true); };
  E.atk.addEventListener('pointerdown', aD); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => E.atk.addEventListener(k, aU));
  E.sk.forEach((b, i) => {
    const S = U.D.sk[i]; let id = null, sx = 0, sy = 0;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (id != null) return; const why = whyNot(i); if (why) { tip(why); C.sfx.error?.(); return; }
      id = e.pointerId; try { b.setPointerCapture(id); } catch { /* máy cũ */ } const p = local(e); sx = p.x; sy = p.y; b.classList.add('dn'); U.aim = { i, S, auto: true, ...(S.kind === 'self' ? { x: 0, z: 0 } : autoAim(i)), t: performance.now() };
    });
    b.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id || !U.aim) return; const p = local(e), dx = p.x - sx, dy = p.y - sy, l = hyp(dx, dy); const A = U.aim;
      const c = E.cancel.getBoundingClientRect(); A.cancel = l > 30 && e.clientX > c.left - 12 && e.clientX < c.right + 12 && e.clientY > c.top - 12 && e.clientY < c.bottom + 12; E.cancel.classList.toggle('hot', A.cancel);
      if (l > 14 || !A.auto) { A.auto = false; const k = Math.min(1, l / R_AIM) * S.range / Math.max(1, l); A.x = dx * k; A.z = dy * k; }
      E.cancel.classList.toggle('on', l > 14);
    });
    const end = (e, ok) => { if (e.pointerId !== id) return; id = null; b.classList.remove('dn'); E.cancel.classList.remove('on', 'hot'); const A = U.aim; U.aim = null; if (!A) return; if (!ok || A.cancel) { tip('Đã huỷ chiêu'); return; } cast(i, A.auto && S.kind !== 'self' ? autoAim(i) : A); };
    b.addEventListener('pointerup', (e) => end(e, true)); b.addEventListener('pointercancel', (e) => end(e, false));
  });
  E.home.addEventListener('pointerdown', (e) => { e.preventDefault(); const h = latest()?.s.h[U.v]; if (!h) return; if (h[8] > 0) return tip(`Đang hồi sinh, còn ${Math.ceil(h[8])} giây`); if (hyp(U.joy.x, U.joy.z) > 0.1) return tip('Đứng yên rồi mới về nhà được'); tip('Đứng yên 4 giây để về nhà hồi máu'); cast(3, { x: 0, z: 0 }); });
}
// Bàn phím cho máy tính: WASD đi, J hoặc phím cách đánh, K L I chiêu, B về nhà
const keys = new Set();
const kmap = { j: 'a', ' ': 'a', k: 0, l: 1, i: 2, b: 3 };
addEventListener('keydown', (e) => {
  if (!U || U.mode !== 'fight' || !U.play || e.repeat || e.target.tagName === 'INPUT') return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys.add(k); kmove();
  const m = kmap[k]; if (m === 'a') { U.atk = 1; send(true); e.preventDefault(); } else if (m != null && U.pred && latest()) cast(m, m === 3 || U.D.sk[m]?.kind === 'self' ? { x: 0, z: 0 } : autoAim(m));
});
addEventListener('keyup', (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys.delete(k); if (!U || U.mode !== 'fight' || !U.play) return; kmove(); if (kmap[k] === 'a') { U.atk = 0; send(true); } });
function kmove() {
  if (U.joy.id != null) return; const x = (keys.has('d') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('a') || keys.has('ArrowLeft') ? 1 : 0), z = (keys.has('s') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('w') || keys.has('ArrowUp') ? 1 : 0), l = hyp(x, z) || 1;
  if (x / l !== U.joy.x || z / l !== U.joy.z) { U.joy.x = x / l; U.joy.z = z / l; if (x || z) coachDone('move'); send(true); }
}

// ---------- Hiệu ứng ----------
function snd(k, gap = 90, fn) { const n = performance.now(); if (n - (U.sfxT[k] || 0) < gap) return; U.sfxT[k] = n; (fn || C.sfx[k])?.call(C.sfx); }
const near = (x) => U.pred == null || Math.abs(x - U.st?.cx) < (U.st?.vw || 24) / 2 + 2;
function burst(k, x, y, n, c, o = {}) { for (let i = 0; i < n; i++) { if (U.parts.length > 260) return; const a = Math.random() * 6.28, v = (o.v || 4) * (0.4 + Math.random() * 0.7); U.parts.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 + (o.up || 1.5), g: o.g ?? 9, s: (o.s || 0.35) * (0.6 + Math.random() * 0.6), c: Array.isArray(c[0]) ? c[i % c.length] : c, t: 0, l: (o.l || 0.55) * (0.7 + Math.random() * 0.5), r: Math.random() * 6 }); } }
const decal = (k, x, z, r0, r1, c, l, a = 1) => U.decals.push({ k, x, z, r0, r1, c, l, a, t: 0 });
function big(t, cls = '') { const e = U.el.big; e.className = 'mb-big'; e.textContent = t; void e.offsetWidth; e.className = 'mb-big on ' + cls; }
function effect(e, s) {
  if (!U.st) return; const y = e.z != null ? py(0.8, e.z) : 0, mineT = U.v;
  switch (e.k) {
    case 'n': if (near(e.x) && e.v > 0) { const mine = e.by === mineT; if (mine || hyp(e.x - U.pred?.x, e.z - U.pred?.z) < 1.5) U.nums.push({ v: e.v, x: e.x + (Math.random() - 0.5) * 0.6, y: y + 0.9, c: mine ? (e.s ? GOLD : W0) : RED, s: e.s ? 0.85 : 0.62, t: 0 }); } break;
    case 'heal': U.nums.push({ v: e.v, x: e.x, y: y + 1, c: GREEN, s: 0.75, t: 0, p: 1 }); burst('heart', e.x, y, 8, rgb('#ff8fb6'), { g: -2, v: 2 }); snd('coin'); break;
    case 'hit': if (near(e.x)) { burst('spark', e.x, y, 3, CREAM, { v: 3, g: 4, s: 0.4, l: 0.28 }); if (hyp(e.x - (U.pred?.x || 0), e.z - (U.pred?.z || 0)) < 7) snd('pop', 130); } break;
    case 'splash': burst('drop', e.x, y, 10, [CYAN, rgb('#5fb8ff'), W0], { v: 4.5 }); snd('bump', 120); break;
    case 'ram': burst('star', e.x, y, 9, GOLD, { v: 5, s: 0.5 }); shake(0.25); snd('knock', 100); break;
    case 'slam': decal('ring', e.x, e.z, 0.6, e.r * 1.35, CREAM, 0.5); decal('soft', e.x, e.z, e.r, e.r * 1.25, MUD, 0.9, 0.5); burst('soft', e.x, py(0, e.z), 16, [CREAM, rgb('#e2bd84')], { v: 6, s: 0.9, l: 0.6, up: 1 }); shake(0.4); snd('slam', 100); break;
    case 'drop': for (let i = 0; i < 4; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * e.r, x = e.x + Math.cos(a) * r, z = e.z + Math.sin(a) * r, yy = py(0, z); U.parts.push({ k: 'fish', x: x - 0.8, y: yy + 5, vx: 3.2, vy: -20, g: 0, s: 1.05, c: W0, t: -i * 0.07, l: 0.25, r: -1.1, fix: 1, land: [x, yy] }); } snd('bump', 200); break;
    case 'cast': {
      const h = s.h[e.h]; if (!near(h[0])) break; const x = e.x, z = e.z, y0 = py(0.6, z), H = U.g.picks[e.h].hero; U.heroes[e.h].act = [e.i, performance.now()];
      if (H === 'heo' && e.i === 1) { decal('ring', x, z, 0.8, 3.1, rgb('#d49b69'), 0.45); decal('soft', x, z, 2.4, 3, MUD, 1.2, 0.45); burst('drop', x, py(0.3, z), 16, [MUD, rgb('#c98f5c')], { v: 6, s: 0.42 }); snd('bump'); }
      if (H === 'heo' && e.i === 0) { burst('soft', x, py(0.2, z), 8, CREAM, { v: 2.5, s: 0.7, up: 0.6, g: 1 }); snd('whoosh'); if (e.h === mineT) C.sfx.pig?.(); }
      if (H === 'heo' && e.i === 2) { burst('soft', x, py(0, z), 8, CREAM, { v: 3, s: 0.8, up: 0.4, g: 1 }); snd('whoosh'); }
      if (H === 'meo' && e.i === 0) { burst('drop', x, y0, 5, CYAN, { v: 2.5, s: 0.25 }); snd('whoosh'); }
      if (H === 'meo' && e.i === 1) { burst('spark', x, y0, 8, PURP, { v: 3, g: 2 }); snd('whoosh'); }
      if (H === 'meo' && e.i === 2) snd('gong');
      break;
    }
    case 'kill': { burst('soft', e.x, y, 12, W0, { v: 4, s: 0.7, g: -1 }); burst('star', e.x, y, 8, GOLD, { v: 5 }); shake(0.3); if (e.team === mineT) { big('Bạn bị hạ rồi', 'bad'); snd('lose', 500); } else { big(e.solo ? 'Hạ gục đối thủ!' : 'Đối thủ gục ngã', 'good'); snd('bigCombo', 500); } break; }
    case 'tower': { const z = 0; burst('soft', e.x, py(1.5, z), 22, [CREAM, W0], { v: 6, s: 1.1, l: 0.9 }); burst('star', e.x, py(2, z), 12, TEAM[e.team].map(rgb), { v: 7, s: 0.5 }); shake(0.6); if (e.i >= 0) big(e.team === mineT ? 'Trụ nhà mình bị phá!' : 'Phá được trụ địch!', e.team === mineT ? 'bad' : 'good'); snd('thunder', 400); if (e.team !== mineT) coachDone('push'); break; }
    case 'lv': { const h = s.h[e.h]; if (!near(h[0])) break; decal('ring', h[0], h[1], 0.5, 2.2, GOLD, 0.6); burst('spark', h[0], py(1, h[1]), 10, GOLD, { v: 3, g: -2 }); if (e.h === mineT) { snd('win', 900); const L = h[6]; if (L === 2 || L === 4) tip(`Mở chiêu mới: ${U.D.sk[L === 2 ? 1 : 2].name}!`); } break; }
    case 'spawn': { const h = s.h[e.h]; decal('ring', h[0], h[1], 2.6, 0.6, GOLD, 0.6); if (e.h === mineT) { U.pred = { x: h[0], z: h[1] }; U.hist = []; } break; }
  }
}
const shake = (v) => { U.shakeT = Math.max(U.shakeT, v); };
function endShow(w) { U.el.coach.classList.add('hidden'); const me = U.v === w; big(U.play ? (me ? 'CHIẾN THẮNG!' : 'Thua mất rồi') : w ? 'Đội Đỏ thắng!' : 'Đội Xanh thắng!', (me ? 'good' : 'bad') + ' end'); snd(me ? 'fanfare' : 'lose', 500); }

// ---------- Mỗi khung hình ----------
function frame(ts) {
  if (!U || U.mode !== 'fight') return; U.raf = requestAnimationFrame(frame);
  const now = performance.now(), dt = Math.min(0.05, U.last ? (now - U.last) / 1000 : 0.016); U.last = now;
  if (!U.snaps.length) return; const st = U.st, L = U.snaps, last = latest(); if (!U.go) { U.go = true; U.el.wait.classList.add('hidden'); C.sfx.gong?.(); big(U.v ? 'Đội Đỏ, tiến sang trái!' : 'Đội Xanh, tiến sang phải!'); }
  perf(dt);
  // Lùi lại một chút để luôn có đủ 2 mốc mà vẽ mượt
  U.delay = lerp(U.delay, clamp((U.gap || 0.05) * 1.25 + U.jit * 2 + 0.012, 0.045, 0.32), 0.03);
  const T = now / 1000 - U.off - U.delay; let i = L.length - 1; while (i > 0 && L[i].s.t > T) i--;
  const A = L[i], B = L[Math.min(i + 1, L.length - 1)], k = B === A ? 0 : clamp((T - A.s.t) / (B.s.t - A.s.t), 0, 1), S = last.s;
  if (now - U.sent > 33) send(false);
  // --- Tướng mình: đoán trước ---
  const me = S.h[U.v];
  if (U.play && U.pred) {
    const p = U.pred, f = me[10], lock = me[8] > 0 || (f & (1 | 4 | 8 | 128)) || now - (U.lock || 0) < 90;
    if (lock) { const q = hyp(me[0] - p.x, me[1] - p.z) > 6 ? 1 : 1 - Math.exp(-dt * 22); p.x = lerp(p.x, me[0], q); p.z = lerp(p.z, me[1], q); } else {
      const home = me[0] * (U.v ? 1 : -1) > 32, sp = U.D.speed * (f & 2 ? 0.65 : 1) * (home ? 1.3 : 1) * (f & 64 && U.atk ? 0.6 : 1);
      stepMove(p, U.joy.x, U.joy.z, sp, dt, st.builds.map((b, q) => ({ x: b.x, z: 0, r: q % 3 === 2 ? 1.9 : 1.25, hp: S.b[q] })).filter((b) => b.hp > 0));
    }
    U.hist.push({ t: now, x: p.x, z: p.z }); while (U.hist.length > 90) U.hist.shift();
  }
  const low = st.low, top = st.top; low.begin(); top.begin();
  // --- Vùng chiêu dưới đất ---
  const ell = (key, x, z, r, c, a, rot = 0) => low.add(key, x, py(0, z), r * 2 * 1.08, r * 2 * 1.08 * SP, c, a, rot);
  for (const z of S.z) { const mine = z[2] === U.v, c = mine ? CYAN : RED; ell('zone', z[3], z[4], z[5], c, 0.55 + 0.15 * Math.sin(now / 90)); if (z[1] === 0) ell('ring', z[3], z[4], z[5] * clamp(z[6] / 0.75, 0.05, 1), c, 0.9); }
  st.builds.forEach((b, q) => { const alive = S.b[q] > 0; if (b.m.visible !== alive) { b.m.visible = alive; b.r.visible = !alive; } if (alive && q % 3 < 2 && Math.floor(q / 3) !== U.v && U.pred && Math.abs(b.x - U.pred.x) < 11) { const hot = S.bt[q] === U.v + 1; ell('ring', b.x, 0, 6.4 + 0.65, hot ? RED : CREAM, hot ? 0.95 : 0.4); } });
  S.f.forEach((on, q) => { if (on) { const x = q ? -0.3 : 0.3, z = q ? 4.9 : -4.9; ell('soft', x, z, 0.6, DARK, 0.3); low.add('fruit', x, py(0.35, z) + Math.sin(now / 300) * 0.08, 1.5, 1.5, W0, 1); } });
  if (U.aim) drawAim(low);
  // --- Tướng ---
  U.heroes.forEach((h, t) => {
    const a = A.s.h[t], b = B.s.h[t], cur = S.h[t], mine = t === U.v && U.play && U.pred, far = hyp(b[0] - a[0], b[1] - a[1]) > 4;
    let x = mine ? U.pred.x : far ? b[0] : lerp(a[0], b[0], k), z = mine ? U.pred.z : far ? b[1] : lerp(a[1], b[1], k), an = angLerp(a[2], b[2], k); const fl = mine ? cur[10] : k > 0.5 ? b[10] : a[10], dead = (mine ? cur : b)[8] > 0;
    if (mine && !(cur[10] & 64)) { if (hyp(U.joy.x, U.joy.z) > 0.1 && !dead) an = Math.atan2(U.joy.z, U.joy.x); if (U.faceT && now < U.faceT[1]) an = U.faceT[0]; }
    if (!h.seen) { h.a = an; h.x = x; h.z = z; h.seen = true; }
    const mv = hyp(x - h.x, z - h.z); h.mv = lerp(h.mv, dt > 0 && mv < 2 ? mv / dt : 0, 0.3); h.x = x; h.z = z; h.a = angLerp(h.a, an, 1 - Math.exp(-dt * 20)); h.walk += Math.min(h.mv, 9) * dt * 2.3;
    const m = h.m, run = clamp(h.mv / 4, 0, 1), P = m.p, swg = Math.sin(h.walk) * run; h.deadT = dead ? (h.deadT || 0) + dt : 0;
    const air = fl & 8 ? Math.sin(clamp(1 - (mine ? cur : b)[14] / 0.75, 0, 1) * Math.PI) * 4.2 : 0; h.air = lerp(h.air || 0, air, 0.5);
    m.g.visible = h.deadT < 0.9; m.g.position.set(x, h.air, z); m.g.rotation.y = Math.PI / 2 - h.a;
    m.body.rotation.x = dead ? -Math.min(1.5, h.deadT * 6) : fl & 4 ? (h.D === HEROES.heo ? 0.55 : 0.35) : run * 0.08; m.body.position.y = Math.abs(Math.cos(h.walk)) * 0.09 * run + Math.sin(now / 420 + t) * 0.015; const sq = 1 + Math.sin(now / 420 + t) * 0.012; m.body.scale.set(1 / sq, sq, 1 / sq);
    P.legL.rotation.x = swg * 0.9; P.legR.rotation.x = -swg * 0.9; P.armL.rotation.x = -swg * 0.35; P.head.rotation.z = Math.sin(h.walk) * 0.05 * run; if (P.tail) P.tail.rotation.z = Math.sin(now / 260) * 0.35;
    const w = fl & 64; if (w && !h.w) { h.swing = 0.0001; if (h.D.range < 3 && near(x)) snd('whoosh' + t, 200, C.sfx.whoosh); } h.w = w; if (h.swing) { h.swing += dt; const q = h.swing / 0.32; P.armR.rotation.x = q < 0.4 ? -2.1 * (q / 0.4) : -2.1 + 2.7 * clamp((q - 0.4) / 0.35, 0, 1); if (q >= 1) h.swing = 0; } else P.armR.rotation.x = swg * 0.35;
    if (h.act && now - h.act[1] < 260) P.armR.rotation.x = -1.7; const hp = cur[3]; if (hp < (h.hp ?? hp) - 6) h.hot = now + 90; h.hp = hp; m.flash(now < (h.hot || 0));
    if (dead) return; const own = t === U.v;
    ell('soft', x, z, 0.95 - h.air * 0.08, DARK, 0.42); ell('ring', x, z, 0.92, own ? GREEN : TEAM[t] && rgb(TEAM[t][0]), 0.95);
    if (fl & 4 && Math.random() < 0.7) U.parts.push({ k: 'soft', x, y: py(0.3, z), vx: 0, vy: 0.5, g: 0, s: 0.9, c: h.D === HEROES.heo ? CREAM : PURP, t: 0, l: 0.3, r: 0 });
    if (fl & 32) ell('ring', x, z, 1.1 + 0.1 * Math.sin(now / 80), PURP, 0.9);
    if (fl & 16) { const q = 1 - (mine ? cur : b)[14] / 4; ell('zone', x, z, 1.4, GOLD, 0.6); ell('ring', x, z, 0.2 + 1.5 * q, GOLD, 1); }
    // thanh máu
    const Y = py(h.D === HEROES.heo ? 2.75 : 2.9, z) + h.air * CP, w2 = 2.1, hx = x + 0.17, max = Math.max(cur[4], cur[3] + cur[5]), f = cur[3] / max, sh = cur[5] / max; h.show = lerp(h.show ?? f, f, 0.12);
    top.add('white', hx, Y, w2 + 0.1, 0.36, DARK, 0.88); const bar = (from, to, c, al) => top.add('white', hx - w2 / 2 + ((from + to) / 2) * w2, Y, (to - from) * w2, 0.26, c, al);
    if (h.show > f) bar(f, h.show, W0, 0.85); bar(0, f, own ? GREEN : RED, 1); if (sh > 0) bar(f, f + sh, W0, 0.95); for (let q = 250; q < max; q += 250) top.add('white', hx - w2 / 2 + (q / max) * w2, Y + 0.04, 0.035, 0.18, DARK, 0.55);
    top.add('disc', x - w2 / 2 - 0.12, Y, 0.62, 0.62, DARK, 1); top.num(cur[6], x - w2 / 2 - 0.12, Y, cur[6] > 9 ? 0.4 : 0.5, GOLD, 1);
    if (fl & 1) for (let q = 0; q < 3; q++) { const an2 = now / 200 + q * 2.1; top.add('star', x + Math.cos(an2) * 0.6, Y - 0.35 + Math.sin(an2) * 0.2, 0.38, 0.38, GOLD, 1); } else if (fl & 2) top.add('drop', x, Y + 0.45, 0.4, 0.4, CYAN, 0.9);
    if (cur[5] > 0) { top.add('bub', x, py(1.1, z) + h.air * CP, 3 + 0.08 * Math.sin(now / 120), 3, CREAM, 0.65); top.add('soft', x, py(1.1, z) + h.air * CP, 3, 3, MUD, 0.2); }
  });
  drawMinions(A, B, k, st, now, dt, low, top);
  // --- Đạn ---
  for (const [id, b] of B.sh) { const a = A.sh.get(id) || b, x = lerp(a[3], b[3], k), z = lerp(a[4], b[4], k), y = py(b[1] === 3 ? 1.6 : 0.85, z), c = TEAM[b[2]].map(rgb)[0]; if (!near(x)) continue; low.add('soft', x, py(0, z), 0.7, 0.5, DARK, 0.3);
    if (b[1] === 1) { const an = b[5]; top.add('soft', x, y, 1.9, 1.5, CYAN, 0.55); top.add('fish', x, y, 1.5, 1.5, W0, 1, -Math.atan2(Math.sin(an) * SP, Math.cos(an)) + Math.PI + Math.sin(now / 50) * 0.15); if (Math.random() < 0.6) U.parts.push({ k: 'bub', x, y, vx: 0, vy: 0.6, g: 0, s: 0.3, c: CYAN, t: 0, l: 0.35, r: 0 }); } else { const r = b[1] === 3 ? 1.05 : b[1] === 0 ? 0.55 : 0.4; top.add('soft', x, y, r * 2.2, r * 2.2, b[1] === 0 ? GOLD : c, 0.6); top.add('disc', x, y, r * 0.8, r * 0.8, b[1] === 0 ? rgb('#ffe9a8') : W0, 1); } }
  // --- Thanh máu công trình ---
  st.builds.forEach((b, q) => { const hp = S.b[q]; if (hp <= 0 || !near(b.x)) return; const nx = q % 3 === 2, max = nx ? 1500 : 1200, w = nx ? 3.4 : 2.6, y = nx ? 3.75 : 3.3, own = Math.floor(q / 3) === U.v, f = hp / max; b.sh ??= f; b.sh = lerp(b.sh, f, 0.1); top.add('white', b.x, y, w + 0.12, 0.4, DARK, 0.85); if (b.sh > f) top.add('white', b.x - w / 2 + ((f + b.sh) / 2) * w, y, (b.sh - f) * w, 0.28, W0, 0.85); top.add('white', b.x - (w * (1 - f)) / 2, y, w * f, 0.28, own ? BLUE : RED, 1); });
  // --- Mảnh vụn, số sát thương ---
  U.decals = U.decals.filter((d) => { d.t += dt; const q = d.t / d.l; if (q >= 1) return false; ell(d.k, d.x, d.z, lerp(d.r0, d.r1, 1 - (1 - q) ** 3), d.c, (1 - q) * d.a); return true; });
  U.parts = U.parts.filter((p) => { p.t += dt; if (p.t < 0) return true; const q = p.t / p.l; if (q >= 1) { if (p.land) burst('drop', p.land[0], p.land[1], 4, [CYAN, W0], { v: 3, s: 0.28, l: 0.35 }); return false; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; top.add(p.k, p.x, p.y, p.s, p.s, p.c, p.fix ? 1 : 1 - q * q, p.fix ? p.r : p.r + p.t * 3); return true; });
  U.nums = U.nums.filter((n) => { n.t += dt; const q = n.t / 0.75; if (q >= 1) return false; const s = n.s * (q < 0.15 ? 0.7 + (q / 0.15) * 0.6 : 1.3 - Math.min(0.3, (q - 0.15) * 2)); const y = n.y + (1 - (1 - q) ** 2) * 1.1; if (n.p) top.add('plus', n.x - 0.9 * s, y, s * 0.7, s * 0.7, n.c, 1); top.num(n.v, n.x, y, s, n.c, q > 0.65 ? (1 - q) / 0.35 : 1); return true; });
  low.end(); top.end();
  // --- Máy quay ---
  const h = U.heroes[U.v]; let tx = h.x + (U.v ? -1 : 1) * 1.6, tz = h.z * 0.75; if (U.aim && !U.aim.auto) { tx += U.aim.x * 0.3; tz += U.aim.z * 0.2; } if (U.over >= 0) { tx = U.over ? -30.5 : 30.5; tz = 0; }
  U.cam ||= { x: tx, z: tz }; const ck = hyp(tx - U.cam.x, tz - U.cam.z) > 16 && U.over < 0 ? 1 : 1 - Math.exp(-dt * (U.over >= 0 ? 3 : 9)); U.cam.x = lerp(U.cam.x, tx, ck); U.cam.z = lerp(U.cam.z, tz, ck); U.shakeT = Math.max(0, U.shakeT - dt); const sk = U.shakeT * 0.55;
  st.look(U.cam.x + (Math.random() - 0.5) * sk, py(0.7, U.cam.z) + (Math.random() - 0.5) * sk); st.draw(); hudFast(me);
}
function drawMinions(A, B, k, st, now, dt, low, top) {
  for (const [id, b] of B.m) {
    let u = U.units.get(id); if (!u) { u = { m: st.unit(b[1] ? 'ran' : 'mel', b[2]), a: b[5], w: Math.random() * 6, x: b[3], z: b[4], hp: 1 }; U.units.set(id, u); }
    const a = A.m.get(id) || b, x = lerp(a[3], b[3], k), z = lerp(a[4], b[4], k), v = dt ? hyp(x - u.x, z - u.z) / dt : 0; u.x = x; u.z = z; u.a = angLerp(u.a, b[5], 0.2); u.w += dt * 11; const run = v > 0.6;
    if (b[7] && !u.hit) u.sw = now; u.hit = b[7]; const q = u.sw ? (now - u.sw) / 220 : 1; if (b[6] < u.hp - 0.01) u.hot = now + 80; u.hp = b[6];
    u.m.g.position.set(x, run ? Math.abs(Math.sin(u.w)) * 0.16 : 0, z); u.m.g.rotation.y = Math.PI / 2 - u.a; u.m.body.rotation.x = q < 1 ? Math.sin(q * Math.PI) * 0.55 : 0; u.m.body.rotation.z = run ? Math.sin(u.w) * 0.1 : 0; u.m.flash(now < (u.hot || 0)); u.seen = now;
    low.add('soft', x, py(0, z), 1.15, 1.15 * SP, DARK, 0.36); const y = py(1.55, z), own = b[2] === U.v; top.add('white', x, y, 0.98, 0.2, DARK, 0.8); top.add('white', x - 0.45 * (1 - b[6]), y, 0.9 * b[6], 0.13, own ? BLUE : RED, 1);
  }
  for (const [id, u] of U.units) if (u.seen !== now) { u.m.remove(); U.units.delete(id); if (near(u.x)) burst('soft', u.x, py(0.5, u.z), 5, W0, { v: 2, s: 0.55, g: -1, l: 0.4 }); }
}
function drawAim(low) {
  const A = U.aim, p = U.pred, S = A.S, c = A.cancel ? RED : CYAN; if (A.auto && S.kind !== 'self') Object.assign(A, autoAim(A.i));
  const E = (k, x, z, r, a) => low.add(k, x, py(0, z), r * 2.16, r * 2.16 * SP, c, a);
  if (S.kind === 'self') return E('zone', p.x, p.z, S.w, 0.8);
  let l = hyp(A.x, A.z) || 1; E('ring', p.x, p.z, S.range, 0.55);
  if (S.kind === 'spot') { const q = Math.min(1, S.range / l); return E('zone', p.x + A.x * q, p.z + A.z * q, S.w, 0.95); }
  const ux = A.x / l, uz = A.z / l, R = S.range, w = S.w, P = (d, s) => [p.x + ux * d - uz * s, py(0, p.z + uz * d + ux * s)];
  low.quad('line', [...P(0.5, -w), ...P(R - 0.5, -w), ...P(R - 0.5, w), ...P(0.5, w)], c, 0.75); low.quad('arrow', [...P(R - 0.9, -w * 1.5), ...P(R + 0.6, -w * 1.5), ...P(R + 0.6, w * 1.5), ...P(R - 0.9, w * 1.5)], c, 0.95);
}
function perf(dt) { // máy đuối thì giảm độ nét, không để giật
  U.fps = lerp(U.fps, 1 / Math.max(dt, 0.004), 0.04); if (U.fps < 45) U.slowT += dt; else U.slowT = Math.max(0, U.slowT - dt);
  if (U.slowT > 2.5 && U.dpr > 1) { U.dpr = Math.max(1, U.dpr - 0.35); U.slowT = 0; U.st.size(U.W, U.H, U.dpr); }
}

// ---------- Bảng thông số ----------
const setT = (e, t) => { if (e && e._t !== t) { e._t = t; e.textContent = t; } };
function hudFast(me) {
  if (!U.play) return; U.el.sk.forEach((b, i) => { const c = me[9][i], tot = cdOf(U.hero, i, me[6]), q = b.firstElementChild.nextElementSibling, f = Math.ceil((c / tot) * 60) / 60; if (b._f !== f) { b._f = f; q.style.setProperty('--f', f); } setT(b.lastElementChild, !skRank(i, me[6]) ? '🔒' : c > 0.05 ? (c < 1 ? c.toFixed(1) : String(Math.ceil(c))) : ''); const off = c > 0.05 || !skRank(i, me[6]); if (b._o !== off) { b._o = off; b.classList.toggle('off', off); if (!off && U.go) b.classList.add('rdy'); setTimeout(() => b.classList.remove('rdy'), 500); } });
}
function hudSlow() {
  if (!U || U.mode !== 'fight') return; const L = latest(), E = U.el, now = performance.now(); if (!L) { if (now - U.seen > 5000) E.wait.textContent = 'Đang nối tới máy chủ phòng, chờ chút nha…'; return; } const s = L.s, h = s.h[U.v];
  const stale = now - U.seen > 2200 && U.over < 0; E.wait.classList.toggle('hidden', !stale); if (stale) setT(E.wait, 'Mất tín hiệu với máy chủ phòng, đang nối lại…');
  setT(E.time, `${Math.floor(s.t / 60)}:${String(Math.floor(s.t % 60)).padStart(2, '0')}`); setT(E.kb, String(s.k[0])); setT(E.kr, String(s.k[1])); setT(E.lv, String(h[6]));
  E.hp.style.width = `${clamp((h[3] / h[4]) * 100, 0, 100)}%`; setT(E.hpt, `${Math.max(0, h[3])}/${h[4]}`); E.xp.style.width = `${h[6] >= MAXLV ? 100 : clamp((h[7] / needXp(h[6])) * 100, 0, 100)}%`;
  const md = C.fast.mode(); setT(E.net, md === 'host' ? '👑 Chủ phòng' : `${md === 'direct' ? '⚡ Nối thẳng' : '☁️ Đường vòng'} ${Math.round(U.lat)}ms`); E.net.classList.toggle('bad', md !== 'host' && U.lat > 180);
  const dead = h[8] > 0 && U.over < 0; E.dead.classList.toggle('hidden', !dead); if (dead) setT(E.dead, `Hồi sinh sau ${Math.ceil(h[8])} giây`); U.root.classList.toggle('mb-low', !dead && h[3] / h[4] < 0.3);
  if (U.play && U.over < 0) {
    if (U.atk && U.coach < 99) coachDone('atk'); const c = COACH[U.coach]; if (c && c[0] === 'push' && now - (U.coachT || now) > 12000) coachDone('push'); const show = c && !dead && U.over < 0; E.coach.classList.toggle('hidden', !show); if (show) setT(E.coach, c[1]);
    const q = s.bt.findIndex((t, i) => t === U.v + 1 && Math.floor(i / 3) !== U.v); if (q >= 0 && now - U.tipT > 4500) { U.tipT = now; tip('Trụ đang bắn bạn, lùi ra khỏi vòng đỏ!'); }
    const bi = s.b.findIndex((hp, i) => hp > 0 && Math.floor(i / 3) !== U.v && Math.abs((i < 3 ? -1 : 1) * [...TOWERS, 30.5][i % 3] - h[0]) < U.D.range + 1.8);
    if (U.atk && bi >= 0 && q < 0 && now - U.tipT > 4500 && !s.m.some((m) => m[2] === U.v && Math.abs(m[3] - h[0]) < 7)) { U.tipT = now; tip('Đợi lính nhà mình tới rồi hãy đánh trụ'); }
  }
  const cv = E.mini, g = cv.getContext('2d'), X = (x) => 22 + ((x + 38) / 76) * 476; g.clearRect(0, 0, 520, 44); g.fillStyle = 'rgba(43,23,48,.62)'; g.beginPath(); g.roundRect(0, 4, 520, 36, 18); g.fill(); g.fillStyle = 'rgba(255,236,200,.35)'; g.fillRect(24, 18, 472, 8);
  s.b.forEach((hp, i) => { const x = X((i < 3 ? -1 : 1) * [...TOWERS, 30.5][i % 3]); g.fillStyle = hp > 0 ? TEAM[i < 3 ? 0 : 1][0] : '#7d6f80'; const r = i % 3 === 2 ? 10 : 7; g.fillRect(x - r, 22 - r, r * 2, r * 2); });
  s.m.forEach((m) => { g.fillStyle = m[2] ? '#ffb3bd' : '#a9d2ff'; g.beginPath(); g.arc(X(m[3]), 22 + m[4], 4, 0, 7); g.fill(); });
  s.h.forEach((q, i) => { if (q[8] > 0) return; g.fillStyle = TEAM[i][0]; g.strokeStyle = i === U.v ? '#5fe08a' : '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(X(q[0]), 22 + q[1], 10, 0, 7); g.fill(); g.stroke(); });
}
