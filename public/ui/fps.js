// Giao diện 🔫 Biệt Đội Pum: phòng chờ, điều khiển cảm ứng, súng trên tay, trận đấu góc nhìn thứ nhất.
// Máy mình tự đi, tự bắn ngay lúc bấm; máy chủ phòng chỉ giữ máu, điểm và bot (xem game/fps.js).
import { GUNS, WKEYS, CHARS, TEAMS, HP, TIME, dir, jitter, strike, turn } from '../game/fps.js';
import { walk, ray, sees, HIT, BOXES, XM, ZM, EYE, EYE_LOW, GRAV } from '../game/fps-map.js';
import { HEROES } from '../game/moba.js';
import { stage, rgb, COL } from './fps3d.js';

const IMG = './img/fps/', FACE = (h) => `./img/moba/hero_${h}.webp`;
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (x) => x * x * (3 - 2 * x), seg = (x, a, b) => ease(clamp((x - a) / (b - a), 0, 1)), R = (a, b) => a + Math.random() * (b - a);
const W1 = [1, 1, 1], GOLD = rgb('#ffd34d'), ORANGE = rgb('#ff9a3d'), CREAM = rgb('#fff1d6'), DARK = rgb('#3a2a3c'), GREEN = rgb('#6ccb70'), PINK = rgb('#ff7f9f'), MELON = rgb('#ff4f6d'), SMOKE = rgb('#cfc6d8'), SHADE = rgb('#1c1230'), FIRE = rgb('#ffb347');
const RIM = [[0.35, 0.65, 1.3], [1.4, 0.3, 0.35]];
const MULTI = ['', 'Hạ gục', 'Double Kill', 'Triple Kill', 'Quadra Kill', 'Penta Kill', 'Hexa Kill'];
const LV = ['Dễ', 'Vừa', 'Khó'], SIZE = { team: ['1v1', '2v2', '3v3', '4v4'], solo: ['', '4 người', '6 người', '8 người'] };
const DEF = { sens: 5, aa: 1, auto: 0, left: 0 };
const cfg = (() => { try { return { ...DEF, ...JSON.parse(localStorage.getItem('tlc:fps') || '{}') }; } catch { return { ...DEF }; } })();
const saveCfg = () => { try { localStorage.setItem('tlc:fps', JSON.stringify(cfg)); } catch { /* không sao */ } };
let U = null, C = null, away = '';
if (new URLSearchParams(location.search).has('local')) window.__fp = () => { if (U) U.VM = { BASE, HOLD }; return U; }; // chỉ để đo khi thử nghiệm

export function reset() {
  if (!U) return; const me = U; U = null; cancelAnimationFrame(me.raf); removeEventListener('resize', me.fit); C?.fast?.onSnap(null); clearUnits(me); if (document.pointerLockElement) document.exitPointerLock();
  me.root.remove(); document.body.classList.remove('moba-on', 'moba-rot');
}
export function render(s, prev, ctx) {
  C = ctx; ctx.banner('', false); const board = ctx.$('#board'); board.className = 'hidden'; board.innerHTML = '';
  const g = s.fp; if (!g || (s.state !== 'playing' && away === s.code)) { reset(); return; } if (s.state === 'playing') away = '';
  if (!U) build(); U.s = s; U.g = g; U.seat = s.mySeat; if (!ctx.isHost()) ctx.fast.connect(s.hostId);
  if (g.phase === 'wait') { if (U.mode !== 'pick') { stopFight(); U.mode = 'pick'; U.key = ''; } drawPick(); if (g.sum && U.sumKey !== JSON.stringify(g.sum)) { U.sumKey = JSON.stringify(g.sum); openSum(); } } else if (g.phase === 'fight' && U.id !== g.id) { closeSum(); startFight(); } else if (g.phase === 'done' && U.mode === 'fight') over();
}
export function hide() { if (U) { away = U.s.code; reset(); } }
export function show(s, ctx) { away = ''; render(s, null, ctx); }
export function review(s, ctx) { away = ''; render(s, null, ctx); if (U && s.fp?.sum) openSum(); }
export function tick() { /* tự chạy bằng khung hình riêng */ }
export function onEvent() { return false; }

// ---------- Khung chung: luôn nằm ngang, cầm dọc thì tự xoay ----------
function build() {
  const root = document.createElement('div'); root.id = 'fpsRoot'; document.body.append(root); document.body.classList.add('moba-on'); U = { root, mode: '', id: 0, rot: false, W: 0, H: 0, units: new Map(), parts: [], decals: [], beams: [], t0: performance.now() };
  const me = U; root.innerHTML = '<div class="fp-view"></div><div class="fp-load"><b>Đang dựng phố Ngã Tư…</b><i><u></u></i></div><div class="fp-ui"></div>';
  me.fit = () => { const w = innerWidth, h = innerHeight, rot = h > w; me.rot = rot; me.W = rot ? h : w; me.H = rot ? w : h; root.style.width = me.W + 'px'; root.style.height = me.H + 'px'; root.classList.toggle('rot', rot); root.classList.toggle('fp-sm', me.H < 380); document.body.classList.toggle('moba-rot', rot); root.style.transform = rot ? `translateX(${w}px) rotate(90deg)` : ''; root.style.setProperty('--k', clamp(me.H / 400, 0.84, 1.5)); if (me.st) me.st.size(me.W, me.H, me.dpr); me.rest?.(); };
  addEventListener('resize', me.fit); me.fit(); root.addEventListener('contextmenu', (e) => e.preventDefault()); root.addEventListener('touchmove', (e) => { if (U?.mode === 'fight' && !e.target.closest('.fp-box')) e.preventDefault(); }, { passive: false });
  stage((k) => { const u = root.querySelector('.fp-load u'); if (u) u.style.width = Math.round(k * 100) + '%'; }).then((st) => { if (U !== me) return; me.st = st; me.dpr = Math.min(2, devicePixelRatio || 1); me.fit(); root.querySelector('.fp-view').append(st.renderer.domElement); root.querySelector('.fp-load').remove(); me.last = performance.now(); me.raf = requestAnimationFrame(frame); }).catch((e) => { console.error(e); const l = root.querySelector('.fp-load'); if (l) { l.innerHTML = '<b>Chưa tải được sân đấu, kiểm tra mạng rồi thử lại nha</b><button class="btn big mint">Thử lại</button><button class="btn big soft">Thoát</button>'; const [a, b] = l.querySelectorAll('button'); a.onclick = () => { const s = me.s; reset(); render(s, null, C); }; b.onclick = leave; } });
}
const local = (e) => (U.rot ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY });
const $ = (q) => U.root.querySelector(q);
function leave() { C.socket.emit('leaveRoom'); reset(); }
function clearUnits(u) { u.units.forEach((q) => q.m.remove()); u.units.clear(); }
function box(cls, html, close) { const m = document.createElement('div'); m.className = `fp-box ${cls}`; m.innerHTML = `<div>${html}</div>`; m.onclick = (e) => { if (e.target === m) close(); }; U.root.append(m); return m; }
function openMenu() {
  if (!U || U.menu) return; C.sfx.pop(); if (document.pointerLockElement) document.exitPointerLock(); const f = U.mode === 'fight', friend = U.s.seats.some((p, i) => p && !p.isBot && i !== U.seat && p.connected);
  const m = box('fp-menu', `<b>${f ? 'Tạm dừng tay' : 'Thoát ra ngoài?'}</b><p>${U.seat < 0 ? 'Bạn sẽ ngừng xem và về sảnh.' : C.isHost() ? (friend ? 'Bạn là chủ phòng: bạn thoát thì phòng đóng, mọi người cũng phải ra.' : 'Phòng này sẽ đóng lại.') : f ? 'Bot sẽ bắn thay bạn.' : 'Bạn sẽ rời phòng và về sảnh.'}${f ? ' Trận vẫn đang chạy.' : ''}</p>${f && U.me >= 0 ? cfgRows() : ''}<button class="btn big mint" data-m="stay">${f ? 'Chơi tiếp' : 'Ở lại'}</button>${f ? '' : '<button class="btn big soft" data-m="room">📋 Bảng phòng: luật, sổ ghi, thêm bot</button>'}<button class="btn big pink" data-m="out">Thoát ra ngoài</button>`, shut);
  function shut() { m.remove(); if (U) U.menu = null; } U.menu = m; wireCfg(m); m.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { shut(); C.sfx.pop(); if (b.dataset.m === 'out') leave(); if (b.dataset.m === 'room') C.rerenderRoom(); }; });
}
const cfgRows = () => `<div class="fp-cfg"><label>Độ nhạy xoay<input type="range" min="1" max="10" step="0.5" value="${cfg.sens}" data-c="sens"><u>${cfg.sens}</u></label>${[['aa', 'Hỗ trợ ngắm'], ['auto', 'Tự bắn khi ngắm trúng'], ['left', 'Thêm nút bắn bên trái']].map(([k, n]) => `<button data-c="${k}" class="${cfg[k] ? 'on' : ''}">${n}<i></i></button>`).join('')}</div>`;
function wireCfg(m) { m.querySelectorAll('[data-c]').forEach((b) => { const k = b.dataset.c; if (k === 'sens') b.oninput = () => { cfg.sens = +b.value; b.nextElementSibling.textContent = b.value; saveCfg(); }; else b.onclick = () => { cfg[k] = cfg[k] ? 0 : 1; b.classList.toggle('on', !!cfg[k]); C.sfx.select(); saveCfg(); U.el?.left?.classList.toggle('hidden', !cfg.left); }; }); }

// ---------- Phòng chờ ----------
async function invite() {
  C.sfx.pop(); const u = new URL(location.href); u.search = ''; u.searchParams.set('room', U.s.code); const d = { title: 'Biệt Đội Pum', text: `Vào bắn với mình nha, mã phòng ${U.s.code}`, url: u.href };
  try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(u.href); C.toast('Đã chép đường mời, dán gửi bạn bè nha'); } } catch (e) { if (e?.name !== 'AbortError') C.toast(`Mã phòng: ${U?.s.code}`); }
}
function drawPick() {
  const { s, g } = U, host = C.isHost(), me = g.picks[U.seat], key = JSON.stringify([g.picks, g.mode, g.n, g.lv, s.code, host, s.seats.map((p) => p && [p.name, p.connected]), U.seat, cfg, !!g.sum]); if (key === U.key) return; U.key = key;
  const chip = (a, v, t, on) => `<button data-${a}="${v}" class="${on ? 'on' : ''} ${host ? '' : 'no'}">${t}</button>`, who = (x, i) => { const p = s.seats[i]; return p ? `<li class="${i === U.seat ? 'me' : ''}"><img src="${FACE(x.hero)}" alt=""><span>${esc(p.name)}</span>${p.isBot ? '<em>bot</em>' : i === U.seat ? '<em>bạn</em>' : ''}</li>` : ''; }, L = g.picks.map((x, i) => [x, i]).filter(([x]) => x), empty = Math.max(0, g.seats - L.length);
  const old = U.pickEl?.querySelector('.fp-cards')?.scrollLeft || 0, side = (t) => `<ul class="t${t}"><b>${TEAMS[t]}</b>${L.filter(([x]) => x.team === t).map(([x, i]) => who(x, i)).join('')}</ul>`;
  $('.fp-ui').innerHTML = `<div class="fp-pick"><div class="fp-top"><button class="fp-exit">⬅ Thoát</button><button class="fp-code">Mã <b>${esc(s.code)}</b> 📨</button><span></span>${g.sum ? '<button class="fp-exit fp-sumb">📊 Ván vừa rồi</button>' : ''}<button class="fp-exit fp-gear">⚙️ Điều khiển</button></div>
    <div class="fp-left"><div class="fp-seg">${chip('mode', 'team', 'Sinh tử đội', g.mode === 'team')}${chip('mode', 'solo', 'Sinh tử đơn', g.mode === 'solo')}</div><div class="fp-seg">${SIZE[g.mode].map((n, i) => (n ? chip('n', i + 1, n, g.n === i + 1 || (g.mode === 'solo' && g.n === 1 && i === 1)) : '')).join('')}</div><div class="fp-seg"><small>Bot</small>${LV.map((n, i) => chip('lv', i, n, g.lv === i)).join('')}</div><p>${g.mode === 'team' ? `Đội nào hạ đủ ${[20, 30, 40, 50][g.n - 1]} mạng trước là thắng` : 'Ai cũng là đối thủ, hạ đủ 20 mạng trước là thắng'}, tối đa 5 phút.</p></div>
    <div class="fp-sides ${g.mode}">${g.mode === 'team' ? side(0) + side(1) : `<ul class="ts"><b>${L.length} người trên sân</b>${L.map(([x, i]) => who(x, i)).join('')}</ul>`}${empty ? `<small>Còn ${empty} chỗ, bot sẽ vào thay</small>` : ''}</div>
    <div class="fp-bot"><div class="fp-cards">${CHARS.map((h) => `<button data-h="${h}" class="${me?.hero === h ? 'on' : ''}"><img src="${FACE(h)}" alt=""><b>${HEROES[h].name}</b></button>`).join('')}</div><div class="fp-go">${me && g.mode === 'team' ? '<button class="btn soft fp-swap">🔁 Đổi đội</button>' : ''}${host ? '<button class="btn big pink fp-start">Vào trận 🔫</button>' : `<small>${me ? 'Chờ chủ phòng bấm vào trận' : '👀 Đang xem'}</small>`}</div></div></div>`;
  const el = (U.pickEl = $('.fp-pick')); el.querySelector('.fp-cards').scrollLeft = old; const act = (p) => { C.sfx.select(); C.socket.emit('act', p); }, all = (q, f) => el.querySelectorAll(q).forEach((b) => { b.onclick = () => f(b); });
  all('[data-mode]', (b) => act({ a: 'conf', mode: b.dataset.mode })); all('[data-n]', (b) => act({ a: 'conf', n: +b.dataset.n })); all('[data-lv]', (b) => act({ a: 'conf', lv: +b.dataset.lv })); all('[data-h]', (b) => (me ? act({ a: 'hero', h: b.dataset.h }) : C.toast('Bạn đang xem, chưa có chỗ ngồi'))); all('.fp-swap', () => act({ a: 'team' })); all('.fp-exit:not(.fp-sumb):not(.fp-gear)', openMenu); all('.fp-code', invite); all('.fp-sumb', openSum); all('.fp-start', () => { C.sfx.pop(); C.socket.emit('start'); }); all('.fp-gear', () => { C.sfx.pop(); const m = box('fp-menu', `<b>Điều khiển</b>${cfgRows()}<button class="btn big mint">Xong</button>`, () => m.remove()); wireCfg(m); m.querySelector('.btn').onclick = () => { m.remove(); C.sfx.pop(); }; });
}
/** Cảnh sau lưng phòng chờ: cả nhóm đứng giữa phố */
const SPOTS = [[0, 0], [-1.15, 0.55], [1.15, 0.55], [-2.2, 1.2], [2.2, 1.2], [-0.6, 1.5], [0.65, 1.5], [3.1, 1.9]];
function lobbyFrame(t) {
  const { st, g, s } = U, od = g.picks.map((x, i) => i).filter((i) => g.picks[i] && s.seats[i]).sort((a, b) => (b === U.seat) - (a === U.seat)), seen = new Set(), BX = -6.4, BZ = 1.4, face = -0.32;
  od.forEach((i, n) => { const p = g.picks[i], tm = g.mode === 'solo' ? (i === U.seat ? 0 : 1) : p.team, key = 'L' + i; seen.add(key); let u = U.units.get(key); if (!u || u.m.hero !== p.hero || u.m.t !== tm) { u?.m.remove(); u = { m: st.unit(p.hero, tm, [1, 0.95, 0.85]), born: t }; U.units.set(key, u); burst('star', BX, 1, BZ, 0, []); } const [a, b] = SPOTS[n % 8], c = Math.cos(face), q = Math.sin(face); u.x = BX - b * c - a * q * -1; u.z = BZ - b * q + a * c; u.y = 0; pose(u, { x: u.x, y: 0, z: u.z, yaw: face + (n ? a * -0.1 : 0.12), pit: Math.sin(t * 1.3 + n) * 0.04, v: 0, w: 0, low: 0, t: t + n * 0.7, k: clamp((t - u.born) * 4, 0, 1) }); u.m.mat.uniforms.lit.value = 1; u.m.mat.uniforms.rk.value = 0.3; });
  U.units.forEach((u, k) => { if (!seen.has(k)) { u.m.remove(); U.units.delete(k); } });
  const a = Math.sin(t * 0.16) * 0.09, d = 4.9; st.view(BX + Math.cos(face + a) * d, 1.5, BZ + Math.sin(face + a) * d, face + a + Math.PI, -0.17, 0); st.fov(44); shades(); fxFrame(); st.draw(t, false);
}

// ---------- Tổng kết ----------
function closeSum() { U.sumEl?.remove(); U.sumEl = null; }
function openSum() {
  const q = U.g.sum; if (!q) return; closeSum(); const my = q.rows.find((r) => r.seat === U.seat), win = my && (q.mode === 'team' ? my.team === q.win : my.rank === 1), dl = (U.s.results || []).find((r) => r.seat === U.seat)?.delta;
  U.sumEl = box('fp-sum', `<div class="fp-sh ${win ? 'win' : ''}"><b>${!my ? 'Kết quả' : win ? 'Chiến thắng!' : 'Thua rồi, làm ván nữa nha'}</b><span>${q.mode === 'team' ? `${TEAMS[0]} ${q.kills[0]} : ${q.kills[1]} ${TEAMS[1]}` : `Nhất: ${esc(q.rows[0].name)}`} · ${Math.floor(q.t / 60)}:${String(q.t % 60).padStart(2, '0')}</span>${dl ? `<em>${dl > 0 ? '+' : ''}${dl} xu</em>` : ''}</div><div class="fp-tb"><table><tr><th></th><th>Người chơi</th><th>Hạ</th><th>Bị hạ</th><th>Hỗ trợ</th><th>Trúng đầu</th><th>Chuỗi</th><th>Sát thương</th></tr>${q.rows.map((r) => `<tr class="t${q.mode === 'team' ? r.team : 's'} ${r.seat === U.seat ? 'me' : ''}"><td>${r.rank === 1 ? '⭐' : r.rank}</td><td><img src="${FACE(r.hero)}" alt="">${esc(r.name)}</td><td><b>${r.k}</b></td><td>${r.d}</td><td>${r.as}</td><td>${r.hs}</td><td>${r.best}</td><td>${r.dmg}</td></tr>`).join('')}</table></div><div class="fp-sb"><button class="btn big soft" data-x>Về phòng chờ</button>${C.isHost() ? '<button class="btn big pink" data-r>Ván nữa 🔫</button>' : ''}</div>`, closeSum);
  U.sumEl.querySelector('[data-x]').onclick = () => { C.sfx.pop(); closeSum(); }; const r = U.sumEl.querySelector('[data-r]'); if (r) r.onclick = () => { C.sfx.pop(); closeSum(); C.socket.emit('start'); };
}

// ---------- Vào trận ----------
function newGuns() { return { k: 'ar', mag: { ar: GUNS.ar.mag, pt: GUNS.pt.mag }, spare: { ar: GUNS.ar.spare, pt: GUNS.pt.spare }, next: 0, load: 0, loadT: 0, drawAt: U.now, bloom: 0, burst: 0, lastShot: -9, swing: -9, toss: -9, back: 'ar', nade: 1 }; }
function startFight() {
  stopFight(); const { g, root } = U; Object.assign(U, { mode: 'fight', id: g.id, me: g.order.indexOf(U.seat), now: performance.now() / 1000, buf: [], off: null, lastEv: -1, seq: null, cq: [], sp: 0, P: null, rec: { p: 0, y: 0 }, kickZ: 0, sway: { x: 0, y: 0 }, bob: 0, dip: 0, eyeY: 0, hurtT: -9, shake: 0, hitT: -9, seenT: {}, feedN: 0, flying: [], ended: false, spec: 0, deadBy: null, tHit: 0, stepD: 0, foeOn: 0, los: {}, losT: 0, nadeHold: null, in: { x: 0, y: 0, fire: false, tap: false, jump: false, low: false, touch: matchMedia('(pointer: coarse)').matches || !matchMedia('(pointer: fine)').matches } });
  U.names = g.order.map((i) => U.s.seats[i]?.name || 'Bot'); U.G = newGuns(); const play = U.me >= 0, b = (c, t, i = '') => `<button class="fp-b ${c}" aria-label="${t}">${i}</button>`;
  $('.fp-ui').innerHTML = `<div class="fp-hurt"></div><div class="fp-pad"></div><div class="fp-names"></div><div class="fp-x"><i></i><i></i><i></i><i></i><u></u></div><div class="fp-hm"><i></i><i></i></div><div class="fp-dirs"></div><div class="fp-nums"></div>
    <canvas class="fp-map" width="208" height="208"></canvas><button class="fp-score"><b class="a">0</b><span>5:00</span><b class="b">0</b></button><div class="fp-tr"><button class="fp-gear" aria-label="Cài đặt điều khiển">⚙️</button><button class="fp-quit">⬅ Thoát</button></div><div class="fp-feed"></div><div class="fp-kill"></div><div class="fp-tip"></div>
    ${play ? `<div class="fp-joy"><i></i></div><div class="fp-hp"><span>✚</span><b>100</b><i><u></u></i></div><div class="fp-guns">${['ar', 'pt', 'kn'].map((k) => `<button data-w="${k}"><img src="${IMG}w_${k}.webp" alt="${GUNS[k].name}"><small></small></button>`).join('')}</div>
    ${b('fp-fire', 'Bắn', '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="9"/><path d="M20 3v9M20 28v9M3 20h9M28 20h9"/></svg>')}${b('fp-fire2', 'Bắn bên trái', '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="9"/><path d="M20 3v9M20 28v9M3 20h9M28 20h9"/></svg>')}${b('fp-jump', 'Nhảy', '<svg viewBox="0 0 40 40"><path d="M10 24 20 13l10 11M10 33l10-11 10 11"/></svg>')}${b('fp-low', 'Cúi', '<svg viewBox="0 0 40 40"><path d="M10 9l10 11L30 9M8 31h24"/></svg>')}${b('fp-load2', 'Thay đạn', '<svg viewBox="0 0 40 40"><path d="M31 14A13 13 0 1 0 33 23M32 6v9h-9"/></svg>')}${b('fp-nade', 'Ném lựu đạn', `<img src="${IMG}w_nade.webp" alt=""><small>1</small>`)}` : '<div class="fp-spec">👀 Chạm để đổi người xem</div>'}`;
  const E = (U.el = {}); for (const [k, q] of Object.entries({ hurt: '.fp-hurt', pad: '.fp-pad', names: '.fp-names', x: '.fp-x', hm: '.fp-hm', dirs: '.fp-dirs', nums: '.fp-nums', map: '.fp-map', score: '.fp-score', feed: '.fp-feed', kill: '.fp-kill', tip: '.fp-tip', joy: '.fp-joy', knob: '.fp-joy i', hp: '.fp-hp', guns: '.fp-guns', fire: '.fp-fire', left: '.fp-fire2', jump: '.fp-jump', low: '.fp-low', load: '.fp-load2', nade: '.fp-nade' })) E[k] = $(q);
  E.left?.classList.toggle('hidden', !cfg.left); $('.fp-quit').onclick = $('.fp-gear').onclick = openMenu; E.score.onclick = board; if (U.menu) { U.menu.remove(); U.menu = null; } E.mapBg = drawMap(); wire(); C.fast.onSnap(onSnap);
}
function stopFight() { if (U.mode !== 'fight') return; C.fast.onSnap(null); clearUnits(U); U.mode = ''; U.id = 0; U.parts = []; U.decals = []; U.beams = []; U.flying = []; U.rest = null; U.board = null; if (document.pointerLockElement) document.exitPointerLock(); U.st?.nades([]); }
function over() { if (U.ended) return; U.ended = true; const g = U.g, my = g.mode === 'team' ? g.picks[U.seat]?.team === g.win : U.me === g.win, e = document.createElement('div'); e.className = 'fp-over ' + (U.me < 0 ? '' : my ? 'win' : 'lose'); e.innerHTML = `<b>${U.me < 0 ? 'Hết trận' : my ? 'Chiến thắng!' : 'Hết trận rồi'}</b><span>${g.mode === 'team' ? `${TEAMS[g.win]} thắng` : `${esc(U.names[g.win])} về nhất`}</span>`; U.root.querySelector('.fp-ui').append(e); my && U.me >= 0 ? C.sfx.win() : C.sfx.pass(); }
function board() {
  if (U.board) { U.board.remove(); U.board = null; return; } C.sfx.pop(); const s = U.buf.at(-1)?.s; if (!s) return; const t = U.g.mode === 'team', L = s.m.map((m, i) => ({ i, k: m[8], d: m[9], tm: U.g.picks[U.g.order[i]].team, h: CHARS[m[13]] })).sort((a, b) => b.k - a.k || a.d - b.d), ul = (Q, c) => `<ul class="${c}">${Q.map((q) => `<li class="${q.i === U.me ? 'me' : ''}"><img src="${FACE(q.h)}" alt=""><span>${esc(U.names[q.i])}</span><b>${q.k}</b>/${q.d}</li>`).join('')}</ul>`;
  const e = (U.board = document.createElement('div')); e.className = 'fp-board'; e.innerHTML = t ? ul(L.filter((q) => !q.tm), 't0') + ul(L.filter((q) => q.tm), 't1') : ul(L, 'ts'); e.onclick = board; U.root.querySelector('.fp-ui').append(e);
}
const teamOf = (i) => (U.g.mode === 'team' ? U.g.picks[U.g.order[i]]?.team : i), isFoe = (i) => i !== U.me && (U.g.mode === 'solo' || teamOf(i) !== (U.me >= 0 ? teamOf(U.me) : 0)), side = (i) => (U.g.mode === 'team' ? teamOf(i) : isFoe(i) ? 1 : 0);

// ---------- Nhận hình trận ----------
function onSnap(d, direct) {
  if (!U || d.g !== U.id || U.mode !== 'fight') return; const s = d.s, now = performance.now() / 1000, L = U.buf.at(-1); if (L && s.t <= L.s.t && d.n <= L.n) return; const o = s.t - now; U.off = U.off == null ? o : lerp(U.off, o, o > U.off ? 0.3 : 0.03); U.buf.push({ s, n: d.n }); if (U.buf.length > 14) U.buf.shift(); U.rel = C.fast.mode() === 'relay' && !direct;
  if (U.me >= 0) {
    const m = s.m[U.me]; if (U.seq == null) U.seq = m[12]; U.cq = U.cq.filter((c) => c[0] > m[12]);
    if (m[10] !== U.sp) { U.sp = m[10]; U.P = { x: m[0], y: m[1], z: m[2], vx: 0, vy: 0, vz: 0, air: false, low: false, yaw: m[3], pit: 0 }; U.eyeY = m[1] + EYE; U.G = newGuns(); U.rec.p = U.rec.y = 0; U.deadBy = null; U.in.low = false; U.el.low?.classList.remove('on'); U.tHit = s.t; guns(); }
    U.hp = m[5]; U.dead = m[11]; if (U.G.toss < U.now - 1) U.G.nade = m[14];
  }
  if (U.lastEv < 0) { U.lastEv = s.e.reduce((a, e) => Math.max(a, e.id), 0); return; } for (const e of s.e) if (e.id > U.lastEv) { U.lastEv = e.id; try { event(e); } catch (x) { console.error(x); } }
}
/** Hình của người khác, trễ một nhịp nhỏ cho mượt */
function peek(i) {
  const B = U.buf, d = U.rel ? 0.21 : C.isHost() ? 0.045 : 0.08, t = U.now + U.off - d; let b = B.length - 1; while (b > 0 && B[b - 1].s.t > t) b--; const p = B[Math.max(0, b - 1)].s, q = B[b].s, m = p.m[i], n = q.m[i], span = q.t - p.t, k = span > 0 ? clamp((t - p.t) / span, 0, 1.6) : 1;
  if (m[10] !== n[10] || hyp(m[0] - n[0], m[2] - n[2]) > 4) return { x: n[0], y: n[1], z: n[2], yaw: n[3], pit: n[4], f: n[6], w: n[7], dead: n[11], v: 0, sp: n[10] }; const l = (j) => m[j] + (n[j] - m[j]) * k;
  return { x: l(0), y: l(1), z: l(2), yaw: m[3] + turn(m[3], n[3]) * Math.min(1, k), pit: l(4), f: n[6], w: n[7], dead: n[11], sp: n[10], v: span > 0 ? hyp(n[0] - m[0], n[2] - m[2]) / span : 0, vx: span ? (n[0] - m[0]) / span : 0, vz: span ? (n[2] - m[2]) / span : 0 };
}
/** Âm thanh có hướng và khoảng cách */
function snd(k, x, z, v = 1, far = 45) { const c = U.cam; if (!c) return; const dx = x - c.x, dz = z - c.z, l = hyp(dx, dz), a = turn(c.yaw, Math.atan2(dz, dx)); C.sfx.fps(k, v * clamp(1 - l / far, 0, 1) ** 1.6, l < 1 ? 0 : Math.sin(a) * 0.75); }
function event(e) {
  const me = U.me, O = (i) => U.units.get(i)?.p;
  if (e.k === 'shot') { U.seenT[e.by] = U.now; if (e.by === me) return; const p = O(e.by); if (!p) return; const u = U.units.get(e.by), y = p.y + (p.f & 2 ? 0.78 : 1.02), x = p.x + Math.cos(p.yaw) * 0.75 - Math.sin(p.yaw) * 0.12, z = p.z + Math.sin(p.yaw) * 0.75 + Math.cos(p.yaw) * 0.12; u.fl = U.now; tracer(x, y, z, e.x, e.y, e.z, isFoe(e.by) ? FIRE : CREAM); snd(e.w, p.x, p.z, 0.62); if (!e.hit) impact(e.x, e.y, e.z, p.x, p.y + 1.4, p.z); else burst('star', e.x, e.y, e.z, 4, [CREAM, GOLD], { v: 2.4, s: 0.14 }); }
  else if (e.k === 'stab') { if (e.by !== me) { const p = O(e.by); if (p) snd(e.hit ? 'stab' : 'swing', p.x, p.z, 0.7, 16); } }
  else if (e.k === 'load') { if (e.by !== me) { const p = O(e.by); if (p) snd('out', p.x, p.z, 0.5, 16); } }
  else if (e.k === 'boom') boom(e);
  else if (e.k === 'hurt') {
    const u = U.units.get(e.u); if (u) u.hot = U.now;
    if (e.u === me) { U.hurtT = U.now; U.tHit = U.now; U.shake = Math.min(1, U.shake + e.n * 0.012); C.sfx.fps('ouch', 0.8); if (e.x != null && U.P) hurtDir(e.x, e.z); } else if (e.by === me && !U.shotHit?.has(e.u)) hitMark(e.h, e.n, e.u); if (e.by === me && U.shotHit?.has(e.u)) { U.shotHit.delete(e.u); numPop(e.n, e.h, e.u); }
  } else if (e.k === 'kill') {
    const u = U.units.get(e.u); if (u) { u.dieAt = U.now; const b = O(e.by); u.dieA = b ? Math.atan2(e.z - b.z, e.x - b.x) : U.P && e.by === me ? Math.atan2(e.z - U.P.z, e.x - U.P.x) : 0; }
    feed(e); if (e.by === me && me >= 0) killBadge(e); if (e.u === me) { U.deadBy = e.by; U.P && (U.P.dieY = U.P.y); U.nadeHold = null; } if (e.u !== me) snd('poof', e.x, e.z, 0.7, 40);
  }
}
const seatName = (i) => esc(U.names[i]);
function feed(e) { const F = U.el.feed, d = document.createElement('div'); d.className = e.u === U.me || e.by === U.me ? 'me' : ''; d.innerHTML = `${e.by >= 0 ? `<b class="t${side(e.by)}">${seatName(e.by)}</b>` : ''}<img src="${IMG}w_${e.w in GUNS ? e.w : 'ar'}.webp" alt="">${e.h ? '<i>🎯</i>' : ''}<b class="t${side(e.u)}">${seatName(e.u)}</b>`; F.append(d); while (F.children.length > 4) F.firstChild.remove(); setTimeout(() => d.classList.add('out'), 4200); setTimeout(() => d.remove(), 4700); }
function killBadge(e) {
  const n = Math.min(6, e.m), big = n > 1 ? MULTI[n] : e.h ? 'Trúng đầu' : e.w === 'kn' ? 'Hạ bằng dao' : e.w === 'nade' ? 'Nổ trúng rồi' : MULTI[1], sub = e.s >= 3 ? `Chuỗi ${e.s} mạng` : e.one ? 'Mạng đầu tiên' : e.cut >= 3 ? `Chặn chuỗi ${e.cut}` : seatName(e.u); const K = U.el.kill; K.innerHTML = `<div class="m${n} ${e.h ? 'h' : ''}"><i><b>${e.s > 9 ? '9+' : e.s}</b></i><p><b>${big}</b><small>${sub}</small></p></div>`; clearTimeout(U.killT); U.killT = setTimeout(() => { K.innerHTML = ''; }, 1900); C.sfx.killUp(n, e.s < 2); }
function tip(t) { const e = U.el.tip; e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function hurtDir(x, z) { const d = document.createElement('i'); d._x = x; d._z = z; U.el.dirs.append(d); aimDir(d); setTimeout(() => d.remove(), 1100); while (U.el.dirs.children.length > 4) U.el.dirs.firstChild.remove(); }
const aimDir = (d) => { d.style.transform = `rotate(${turn(U.P.yaw, Math.atan2(d._z - U.P.z, d._x - U.P.x))}rad)`; };
function hitMark(head, n, ix) { U.hitT = U.now; U.el.hm.className = 'fp-hm' + (head ? ' h' : ''); void U.el.hm.offsetWidth; U.el.hm.classList.add('on'); C.sfx.fps(head ? 'head' : 'hit', 1, 0, U.G.burst % 6); if (n) numPop(n, head, ix); }
function numPop(n, head, ix) { const p = U.units.get(ix)?.p; if (!p) return; const q = U.st.at(p.x, p.y + 1.75, p.z); if (q.z > 1) return; const d = document.createElement('b'); d.className = head ? 'h' : ''; d.textContent = n; d.style.left = q.x + R(-14, 14) + 'px'; d.style.top = clamp(q.y, 50, U.H - 60) + 'px'; U.el.nums.append(d); setTimeout(() => d.remove(), 650); while (U.el.nums.children.length > 8) U.el.nums.firstChild.remove(); }

// ---------- Hiệu ứng ----------
function burst(k, x, y, z, n, cols, { v = 3, s = 0.16, up = 1.2, g = 7, life = 0.5, a = 1, fl = null } = {}) { for (let i = 0; i < n; i++) { const t = R(0, 6.28), q = R(-0.4, 1), w = v * R(0.4, 1); U.parts.push({ k, x, y, z, vx: Math.cos(t) * w, vy: q * w + up, vz: Math.sin(t) * w, s: s * R(0.6, 1.3), c: cols[i % cols.length], a, g, t: 0, life: life * R(0.7, 1.3), r: R(0, 6), vr: R(-8, 8), fl }); } if (U.parts.length > 420) U.parts.splice(0, U.parts.length - 420); }
const tracer = (x, y, z, a, b, c, col) => U.beams.push({ x, y, z, a, b, c, col, t: 0, l: hyp(a - x, b - y, c - z) });
/** Đạn chạm tường: bụi, mảnh vụn, vết đạn */
function impact(x, y, z, ox, oy, oz) { const dx = x - ox, dy = y - oy, dz = z - oz, l = hyp(dx, dy, dz) || 1; const q = ray(ox, oy, oz, dx / l, dy / l, dz / l, l + 0.4); if (q >= l + 0.4) return; const ax = HIT.ax, s = HIT.s, px = ox + (dx / l) * q, py = oy + (dy / l) * q, pz = oz + (dz / l) * q; U.decals.push({ x: px, y: py, z: pz, ax, s, t: U.now, r: R(0, 6) }); if (U.decals.length > 90) U.decals.shift(); const n = [0, 0, 0]; n[ax] = s; const P = (k, o) => U.parts.push({ k, x: px + n[0] * 0.06, y: py + n[1] * 0.06, z: pz + n[2] * 0.06, vx: n[0] * R(0.5, 2) + R(-1, 1), vy: n[1] * R(0.5, 2) + R(0, 1.6), vz: n[2] * R(0.5, 2) + R(-1, 1), r: R(0, 6), vr: R(-9, 9), t: 0, a: 1, ...o }); P('smoke', { s: 0.34, c: CREAM, g: -0.6, life: 0.5, a: 0.75, grow: 1.6 }); for (let i = 0; i < 3; i++) P('dot', { s: 0.045, c: i ? CREAM : ORANGE, g: 9, life: 0.4 }); if (Math.random() < 0.5) snd('wall', px, pz, 0.5, 18); }
function boom(e) { snd('boom', e.x, e.z, 1, 60); const { x, y, z } = e; U.parts.push({ k: 'flash', x, y: y + 0.6, z, vx: 0, vy: 0, vz: 0, s: 5.5, c: FIRE, a: -1, g: 0, t: 0, life: 0.16, r: R(0, 6), vr: 0 }, { k: 'ring', x, y: y + 0.5, z, vx: 0, vy: 0, vz: 0, s: 2, c: CREAM, a: -0.8, g: 0, t: 0, life: 0.32, r: 0, vr: 0, grow: 4 }); burst('puff', x, y + 0.5, z, 12, [MELON, PINK, CREAM], { v: 4.5, s: 1.3, up: 1.4, g: -0.5, life: 0.75, a: 0.9 }); burst('puff', x, y + 0.4, z, 6, [GREEN], { v: 5.5, s: 0.7, up: 2, g: 3, life: 0.6 }); burst('seed', x, y + 0.5, z, 16, [DARK, SHADE], { v: 9, s: 0.14, up: 3, g: 14, life: 0.8 }); if (U.P) U.shake = Math.min(1, U.shake + clamp(1.1 - hyp(x - U.P.x, z - U.P.z) / 14, 0, 1)); if (y < 0.4 || ray(x, y + 0.1, z, 0, -1, 0, 0.5) < 0.5) U.decals.push({ x, y: Math.max(0, y - 0.1), z, ax: 1, s: 1, t: U.now, r: R(0, 6), big: 1 }); }
function fxFrame() {
  const F = U.st.fx, dt = U.dt; for (const d of U.decals) { const a = clamp((14 - (U.now - d.t)) / 3, 0, 1); d.big ? F.decal('blob', d.x, d.y, d.z, 1, 1, 2.6, DARK, 0.5 * a) : F.decal('hole', d.x, d.y, d.z, d.ax, d.s, 0.15, DARK, 0.85 * a, d.r); } U.decals = U.decals.filter((d) => U.now - d.t < 14);
  U.beams = U.beams.filter((b) => { b.t += dt; const v = 190, h = Math.min(b.l, b.t * v + 2), q = Math.max(0, h - 7); if (q >= b.l - 0.05 || b.l < 1.5) return false; const X = (m) => [b.x + ((b.a - b.x) * m) / b.l, b.y + ((b.b - b.y) * m) / b.l, b.z + ((b.c - b.z) * m) / b.l]; F.beam('streak', ...X(q), ...X(h), 0.075, b.col, -0.85); return h < b.l || b.t < 0.05; });
  U.parts = U.parts.filter((p) => { p.t += dt; if (p.t >= p.life) return false; p.vy -= p.g * dt; const f = Math.exp(-dt * 2.2); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.y = Math.max(0.03, p.y + p.vy * dt); p.z += p.vz * dt; p.r += p.vr * dt; const k = p.t / p.life, s = p.s * (p.grow ? 1 + p.grow * k : k < 0.15 ? 0.5 + k * 3.3 : 1); F.add(p.k, p.x, p.y, p.z, s, s, p.c, p.a * (1 - k) ** 0.8, p.r); return true; });
}
/** Bóng tròn mềm dưới chân */
function shades() { U.units.forEach((u) => { const p = u.p; if (!p || u.gone) return; const y = U.st.floorAt(p.x, p.z, p.y, 0.1); U.st.fx.decal('blob', p.x, y, p.z, 1, 1, 1.15 - Math.min(0.5, (p.y - y) * 0.3), SHADE, 0.5 * clamp(1 - (p.y - y) / 3, 0, 1) * (u.k ?? 1)); }); }

// ---------- Dáng nhân vật ----------
function pose(u, p) {
  const m = u.m, dt = U.dt, g = m.g; u.p = p; u.k = p.k ?? 1; u.ph = (u.ph || 0) + p.v * dt * 2.1; const sw = Math.min(1, p.v / 4), s = Math.sin(u.ph * 1.9), low = (u.low = lerp(u.low || 0, p.low ? 1 : 0, 1 - Math.exp(-dt * 14))), air = p.air ? 1 : 0; const face = Math.PI / 2 - p.yaw;
  let dir = 1, st = 0; if (p.v > 0.6) { const d = turn(p.yaw, Math.atan2(p.vz, p.vx)); dir = Math.cos(d); st = Math.sin(d); }
  g.position.set(p.x, p.y, p.z); g.rotation.set(0, face, 0); g.scale.setScalar(m.SC || U.st.SC * (p.k ?? 1)); const bob = Math.abs(Math.cos(u.ph * 1.9)) * 0.06 * sw;
  m.top.position.y = m.PY + bob - low * 0.3; m.top.rotation.set(-p.pit * 0.75 + sw * 0.07 * dir + low * 0.12, 0, -st * 0.07 * sw + s * 0.03 * sw); m.head.position.y = m.hy; m.head.rotation.x = -p.pit * 0.22; m.up.scale.set(1, 1 - low * 0.1 + Math.sin(p.t * 2.2) * 0.008, 1);
  const L = (q, a) => { q.position.y = 0.36 - low * 0.12 + Math.max(0, Math.cos(u.ph * 1.9 + a)) * 0.1 * sw + air * 0.12; q.rotation.set(Math.sin(u.ph * 1.9 + a) * 0.75 * sw * dir + air * (a ? 0.5 : -0.35), 0, Math.sin(u.ph * 1.9 + a) * 0.4 * sw * st); }; L(m.legL, 0); L(m.legR, Math.PI);
  const w = WKEYS[p.w] || 'ar'; for (const k of WKEYS) m.guns[k].visible = k === w; const q = m.guns[w], fl = u.fl != null ? U.now - u.fl : 9; q.rotation.set((p.load ? 0.5 + Math.sin(p.t * 9) * 0.08 : 0) - (fl < 0.12 ? (0.12 - fl) * 0.9 : 0), 0, 0); m.top.rotation.x -= fl < 0.1 ? (0.1 - fl) * 0.35 : 0;
  if (fl < 0.05 && !p.k) { const c = Math.cos(p.yaw), z = Math.sin(p.yaw), l = w === 'pt' ? 0.72 : 1.02, y = p.y + (p.low ? 0.62 : 0.86) + Math.sin(p.pit) * l; U.st.fx.add('flash', p.x + c * l - z * 0.12, y, p.z + z * l + c * 0.12, 0.62, 0.62, FIRE, -1, u.fl * 90); }
}
function drawUnits() {
  const { st, g } = U, n = g.order.length, now = U.now; if (now - U.losT > 0.1) { U.losT = now; U.losN = true; }
  for (let i = 0; i < n; i++) {
    if (i === U.me) continue; const p = peek(i), hero = CHARS[U.buf.at(-1).s.m[i][13]], t = side(i); let u = U.units.get(i); if (!u || u.m.hero !== hero || u.m.t !== t) { u?.m.remove(); u = { m: st.unit(hero, t, RIM[t]) }; U.units.set(i, u); }
    Object.assign(p, { low: !!(p.f & 2), air: !!(p.f & 1), load: !!(p.f & 16), t: now + i }); if (u.sp !== p.sp) { u.sp = p.sp; u.dieAt = null; u.gone = false; u.lit = null; }
    const spec = U.me < 0 && U.spec === i; pose(u, p); const M = u.m; M.g.visible = !spec && !(U.cam && !isFoe(i) && U.me >= 0 && Math.abs(p.y - U.P.y) < 1 && hyp(p.x - U.cam.x, p.z - U.cam.z) < 1.9); // đồng đội đứng sát thì ẩn, khỏi che tầm nhìn
    if (p.dead > 0 || u.dieAt) { // ngã ra rồi tan thành sao, không máu me
      const k = now - (u.dieAt ??= now), f = ease(clamp(k / 0.32, 0, 1)); M.g.rotation.set(0, 0, 0); const a = u.dieA || 0; M.g.rotateY(-a + Math.PI / 2); M.g.rotateX(f * 1.45); M.g.rotateY(Math.PI / 2 - p.yaw - (-a + Math.PI / 2)); M.g.position.y = p.y + 0.12 * f + Math.sin(clamp(k / 0.3, 0, 1) * 3.14) * 0.35; const z = 1 - seg(k, 0.75, 0.95); M.g.scale.setScalar(st.SC * Math.max(0.001, z)); if (k > 0.75 && !u.gone) { u.gone = true; burst('star', p.x, p.y + 0.4, p.z, 12, [GOLD, CREAM, PINK], { v: 3.4, s: 0.26, up: 2, g: 5, life: 0.7 }); burst('puff', p.x, p.y + 0.4, p.z, 7, [CREAM], { v: 1.8, s: 0.8, up: 0.7, g: -0.6, life: 0.55, a: 0.85 }); } if (z <= 0) M.g.visible = false;
    } else if (U.losN || u.lit == null) { u.lt = st.lit(p.x, p.y + 1, p.z); if (u.lit == null) u.lit = u.lt; if (isFoe(i) && U.P) U.los[i] = sees(U.P.x, U.eyeY, U.P.z, p.x, p.y + 1.25, p.z) || sees(U.P.x, U.eyeY, U.P.z, p.x, p.y + 0.6, p.z); }
    u.lit = lerp(u.lit ?? 1, u.lt ?? 1, 1 - Math.exp(-U.dt * 9)); const q = M.mat.uniforms; q.lit.value = u.lit; q.hot.value = u.hot && now - u.hot < 0.09 ? 0.5 : p.f & 4 ? 0.25 + Math.sin(now * 14) * 0.18 : 0;
    if (!p.dead && p.v > 3 && !p.air) { const ph = Math.floor((u.ph * 1.9) / Math.PI); if (ph !== u.stp) { u.stp = ph; snd('step', p.x, p.z, isFoe(i) ? 0.9 : 0.35, 17); } }
  } U.losN = false;
}

// ---------- Điều khiển ----------
const FING = new Map(); // mã ngón → { mv, end }: nghe ở cả cửa sổ để nút không bao giờ kẹt "đang giữ"
function letGo(id, ok) { const f = FING.get(id); if (!f) return; FING.delete(id); if (U) f.end?.(ok); }
const letAll = (ok) => [...FING.keys()].forEach((id) => letGo(id, ok));
addEventListener('pointermove', (e) => FING.get(e.pointerId)?.mv?.(e), true); addEventListener('pointerup', (e) => letGo(e.pointerId, true), true); addEventListener('pointercancel', (e) => letGo(e.pointerId, false), true);
addEventListener('touchend', (e) => { if (!e.touches.length) letAll(true); }, true); addEventListener('touchcancel', (e) => { if (!e.touches.length) letAll(false); }, true); addEventListener('blur', () => letAll(false)); document.addEventListener('visibilitychange', () => document.hidden && letAll(false));
/** Ngón tay xoay góc nhìn: kéo nhanh thì xoay nhiều hơn một chút */
function look(dx, dy, dt = 0.016) { const P = U.P; if (!P || U.dead > 0) return; const sp = hyp(dx, dy) / Math.max(0.004, dt), acc = 0.85 + Math.min(0.75, sp / 2600), slow = cfg.aa && U.near ? 0.55 : 1, k = 0.0011 * (1.5 + cfg.sens) * acc * slow * (400 / clamp(U.H, 340, 520)); P.yaw = turn(0, P.yaw + dx * k); P.pit = clamp(P.pit - dy * k * 0.85, -1.4, 1.4); U.lookT = U.now; U.sway.x = clamp(U.sway.x - dx * 0.0012, -0.05, 0.05); U.sway.y = clamp(U.sway.y + dy * 0.0012, -0.04, 0.04); }
function dragLook(e, end) { let q = local(e), t = performance.now(); FING.set(e.pointerId, { mv: (v) => { const p = local(v), n = performance.now(); look(p.x - q.x, p.y - q.y, (n - t) / 1000); q = p; t = n; }, end }); }
function wire() {
  FING.clear(); const E = U.el, I = U.in, K = () => clamp(U.H / 400, 0.84, 1.5); if (U.me < 0) { E.pad.onpointerdown = () => { U.spec = (U.spec + 1) % U.g.order.length; C.sfx.select(); }; return; }
  const J = { id: null, cx: 0, cy: 0 }, place = (x, y) => { J.cx = x; J.cy = y; E.joy.style.transform = `translate3d(${x}px,${y}px,0)`; }; U.rest = () => { if (J.id == null) { const r = 58 * K(); E.joy.style.transform = `translate(calc(var(--sl) + ${r + 36}px), calc(${U.H - r - 30}px - var(--sb)))`; } }; U.rest();
  const joy = (e) => { const p = local(e), RR = 48 * K(); let dx = p.x - J.cx, dy = p.y - J.cy; const l = hyp(dx, dy); if (l > RR) { const k = (l - RR) / l; place(J.cx + dx * k, J.cy + dy * k); dx *= RR / l; dy *= RR / l; } E.knob.style.transform = `translate3d(${dx}px,${dy}px,0)`; const v = Math.min(1, l / RR), d = v < 0.16 ? 0 : v < 0.6 ? v / 0.6 : 1; I.x = l ? (dx / Math.min(l, RR)) * d : 0; I.y = l ? (-dy / Math.min(l, RR)) * d : 0; };
  E.pad.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') { I.touch = false; if (document.pointerLockElement !== E.pad) E.pad.requestPointerLock?.(); else if (e.button === 0) { I.fire = I.tap = true; } return; } I.touch = true; e.preventDefault(); const p = local(e);
    if (p.x < U.W * 0.42) { if (J.id != null) letGo(J.id, true); J.id = e.pointerId; const r = 40 * K(); place(Math.max(p.x, r), clamp(p.y, r, U.H - r)); E.joy.classList.add('on'); FING.set(J.id, { mv: joy, end: () => { J.id = null; I.x = I.y = 0; E.knob.style.transform = ''; E.joy.classList.remove('on'); U.rest(); } }); joy(e); } else dragLook(e);
  });
  E.pad.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') I.fire = false; }); addEventListener('mousemove', mouse); addEventListener('mouseup', mup); addEventListener('keydown', key); addEventListener('keyup', key);
  const btn = (el, down, up) => el?.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.pointerType !== 'mouse') I.touch = true; el.classList.add('dn'); down(e); dragLook(e, (ok) => { el.classList.remove('dn'); up?.(ok); }); }); // giữ nút nào cũng kéo để xoay được
  let fires = 0; const fire = [() => { fires++; I.fire = I.tap = true; }, () => { fires = Math.max(0, fires - 1); if (!fires) I.fire = false; }]; btn(E.fire, ...fire); btn(E.left, ...fire); btn(E.jump, () => { I.jump = true; if (I.low) crouch(); }); btn(E.low, crouch); btn(E.load, () => { if (!reload()) nope(E.load); });
  btn(E.nade, () => { if (U.G.nade < 1) { nope(E.nade); C.sfx.fps('dry'); tip('Hết lựu đạn, hồi sinh sẽ có lại'); return; } if (U.dead > 0) return; U.nadeHold = U.now; pick('nade'); }, (ok) => { if (U.nadeHold == null) return; const h = U.now - U.nadeHold; U.nadeHold = null; if (ok && U.dead <= 0) toss(h); else pick(U.G.back); });
  E.guns.querySelectorAll('button').forEach((b) => btn(b, () => { if (U.G.k !== b.dataset.w) pick(b.dataset.w); })); guns();
}
const nope = (el) => { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); };
function crouch() { const I = U.in; I.low = !I.low; U.el.low.classList.toggle('on', I.low); }
function mouse(e) { if (U?.mode !== 'fight' || document.pointerLockElement !== U.el.pad || !U.P || U.dead > 0) return; const k = 0.0006 * (1 + cfg.sens * 0.55), P = U.P; P.yaw = turn(0, P.yaw + e.movementX * k); P.pit = clamp(P.pit - e.movementY * k, -1.4, 1.4); U.sway.x = clamp(U.sway.x - e.movementX * 0.0005, -0.05, 0.05); }
function mup() { if (U?.mode === 'fight' && !U.in.touch) U.in.fire = false; }
const KEYS = {}; function key(e) {
  if (U?.mode !== 'fight' || U.me < 0 || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const d = e.type === 'keydown', c = e.code, I = U.in; if (d && e.repeat) return; KEYS[c] = d; const a = (x) => (KEYS[x] ? 1 : 0); if (/^(Key[WASD]|Arrow)/.test(c)) { let x = a('KeyD') + a('ArrowRight') - a('KeyA') - a('ArrowLeft'), y = a('KeyW') + a('ArrowUp') - a('KeyS') - a('ArrowDown'); const l = hyp(x, y) || 1; I.x = x / l; I.y = y / l; e.preventDefault(); }
  if (c === 'KeyC' || c === 'ShiftLeft') { I.low = d; U.el.low.classList.toggle('on', d); } if (c === 'Tab') { e.preventDefault(); if (d !== !!U.board) board(); } if (!d) { if (c === 'KeyG' && U.nadeHold != null) { const h = U.now - U.nadeHold; U.nadeHold = null; toss(h); } return; }
  if (c === 'Space') { e.preventDefault(); I.jump = true; } if (c === 'KeyR') reload(); if (c === 'Digit1') pick('ar'); if (c === 'Digit2') pick('pt'); if (c === 'Digit3') pick('kn'); if (c === 'KeyQ') pick(U.G.k === 'ar' ? 'pt' : 'ar'); if (c === 'KeyG' && U.G.nade > 0 && !(U.dead > 0)) { U.nadeHold = U.now; pick('nade'); }
}

// ---------- Súng ----------
const cmd = (...a) => { U.cq.push([++U.seq, ...a]); U.push = true; };
const live = () => U.P && !(U.dead > 0) && U.time >= 0 && !U.ended;
function guns() { const G = U.G; U.el.guns?.querySelectorAll('button').forEach((b) => { const k = b.dataset.w, on = G.k === k || (G.k === 'nade' && G.back === k); b.classList.toggle('on', on); const t = GUNS[k].mag ? `${G.mag[k]}<u>/${G.spare[k]}</u>` : ''; if (b._t !== t) { b._t = t; b.lastElementChild.innerHTML = t; b.lastElementChild.classList.toggle('few', GUNS[k].mag && G.mag[k] <= GUNS[k].mag * 0.25); } }); if (U.el.nade) { U.el.nade.classList.toggle('no', G.nade < 1); U.el.nade.lastElementChild.textContent = G.nade; } }
function pick(k) { const G = U.G; if (G.k === k || (G.k === 'nade' && G.toss > U.now - 0.4 && k !== G.back)) return; if (k === 'nade') G.back = G.k; G.k = k; G.load = 0; G.drawAt = U.now; G.burst = 0; G.next = U.now + GUNS[k].draw; C.sfx.fps(k === 'kn' ? 'swing' : 'in', 0.5); guns(); }
function reload(auto) { const G = U.G, W = GUNS[G.k]; if (!W.mag || G.load > U.now || G.mag[G.k] >= W.mag || !live()) return false; if (!G.spare[G.k]) { if (!auto) tip('Hết đạn dự trữ, đổi sang súng khác nha'); else if (G.k === 'ar' && G.mag.pt + G.spare.pt > 0) pick('pt'); else if (!G.mag[G.k]) pick('kn'); return !auto; } G.loadT = U.now; G.load = U.now + W.load; G.ls = 0; G.burst = 0; cmd(5); return true; }
function foesNow() { const L = []; U.units.forEach((u, i) => { if (typeof i === 'number' && isFoe(i) && u.p && !(u.p.dead > 0) && !u.dieAt) L.push([i, u.p]); }); return L; }
/** Tia bắn gặp ai trước; fat: nới người ra một chút cho ngón tay */
function trace(x, y, z, d, fat = 0) { const wall = ray(x, y, z, d.x, d.y, d.z, 90), hit = HIT.i !== -1 ? { ax: HIT.ax, s: HIT.s } : null; let best = null, l = wall; for (const [i, p] of foesNow()) { const h = strike(x, y, z, d, p, fat); if (h && h[0] < l) { l = h[0]; best = [i, h[1]]; } } return { l, best, hit, x: x + d.x * l, y: y + d.y * l, z: z + d.z * l }; }
const spread = () => { const G = U.G, W = GUNS[G.k], P = U.P; if (!W.mag) return 0.004; const v = Math.min(1, hyp(P.vx, P.vz) / 5); return (W.spread + W.run * v * v * (P.low ? 0.4 : 1) + G.bloom + (P.air ? 0.05 : 0)) * (P.low && !P.air ? 0.6 : 1); };
function shoot() {
  const G = U.G, k = G.k, W = GUNS[k], P = U.P, now = U.now; if (now < G.next || G.load > now || now < G.drawAt + W.draw) return;
  if (k === 'nade') return; if (k === 'kn') { G.next = now + W.gap; G.swing = now; C.sfx.fps('swing', 0.8); const d = dir(P.yaw, P.pit); let best = null, m = W.reach; for (const [i, p] of foesNow()) { const l = hyp(p.x - P.x, p.z - P.z); if (l > m || Math.abs(p.y - P.y) > 1.6 || (l > 0.7 && Math.abs(turn(P.yaw, Math.atan2(p.z - P.z, p.x - P.x))) > 0.75) || !sees(P.x, U.eyeY, P.z, p.x, p.y + 0.8, p.z)) continue; m = l; best = [i, Math.cos(turn(p.yaw, P.yaw)) > 0.4]; } if (best) { hitMark(0, 0, best[0]); C.sfx.fps('stab', 0.9); const p = U.units.get(best[0]).p; burst('star', p.x, p.y + 1, p.z, 6, [CREAM, GOLD], { s: 0.2 }); U.units.get(best[0]).hot = now; (U.shotHit ||= new Set()).add(best[0]); } else { const l = ray(P.x, U.eyeY, P.z, d.x, d.y, d.z, 1.6); if (l < 1.6) impact(P.x + d.x * l, U.eyeY + d.y * l, P.z + d.z * l, P.x, U.eyeY, P.z); } cmd(2, best ? best[0] : -1, best ? best[1] : false); return; }
  if (!W.auto && !U.in.tap) return; U.in.tap = false; if (G.mag[k] <= 0) { C.sfx.fps('dry'); G.next = now + 0.25; reload(true); return; }
  G.next = Math.max(G.next, now - U.dt) + W.gap; G.mag[k]--; G.lastShot = now; G.burst++; U.kickZ = 1; const y = U.eyeY, d = jitter(P.yaw + U.rec.y, P.pit + U.rec.p, spread()), T = trace(P.x, y, P.z, d, U.in.touch && cfg.aa ? 0.1 : 0);
  G.bloom = Math.min(W.max, G.bloom + W.bloom); const n = G.burst; U.rec.p += W.kick[0] * (n < 3 ? 0.75 : n < 12 ? 1 : 0.45) * (P.low ? 0.75 : 1); U.rec.y += W.kick[1] * (Math.sin(n * 0.55) * 0.9 + R(-0.5, 0.5));
  const c = Math.cos(P.yaw), s = Math.sin(P.yaw); tracer(P.x + c * 0.8 - s * 0.16, y - 0.13 + Math.sin(P.pit) * 0.8, P.z + s * 0.8 + c * 0.16, T.x, T.y, T.z, GOLD); C.sfx.fps(k, 0.8);
  if (T.best) { const [i, h] = T.best; hitMark(h, 0, i); (U.shotHit ||= new Set()).add(i); U.units.get(i).hot = now; burst(h ? 'star' : 'heart', T.x, T.y, T.z, h ? 7 : 4, h ? [GOLD, CREAM] : [PINK, CREAM], { v: 2.6, s: h ? 0.2 : 0.13, life: 0.4 }); } else if (T.hit) impact(T.x, T.y, T.z, P.x, y, P.z);
  cmd(1, k === 'pt' ? 1 : 0, T.best, +T.x.toFixed(2), +T.y.toFixed(2), +T.z.toFixed(2)); guns(); if (G.mag[k] <= 0) setTimeout(() => { if (U?.G === G && G.k === k && !G.mag[k]) reload(true); }, 160);
}
const power = (h) => 0.45 + 0.55 * clamp(h / 0.5, 0, 1);
function nadeStart() { const P = U.P, c = Math.cos(P.yaw), s = Math.sin(P.yaw); return [P.x + c * 0.35 - s * 0.12, U.eyeY - 0.05, P.z + s * 0.35 + c * 0.12]; }
function toss(h) { const G = U.G, P = U.P; if (!live()) { pick(G.back); return; } G.toss = U.now; G.nade = 0; const q = nadeStart(); cmd(3, [...q, P.yaw, P.pit, power(h)].map((v) => +v.toFixed(3))); C.sfx.fps('swing', 0.9); guns(); setTimeout(() => { if (U?.G === G && G.k === 'nade') pick(G.back); }, 330); }
/** Đường bay lựu đạn khi đang giữ nút */
function arc() { const P = U.P, d = dir(P.yaw, P.pit), v = 15 * power(U.now - U.nadeHold), [x, y, z] = nadeStart(), p = [x, y, z], w = [d.x * v, d.y * v + 2.6, d.z * v]; for (let i = 0; i < 44; i++) { const h = 1 / 30; w[1] -= 15 * h; const l = hyp(...w), m = l * h; if (ray(p[0], p[1], p[2], w[0] / l || 1e-9, w[1] / l || 1e-9, w[2] / l || 1e-9, m) < m) { U.st.fx.decal('ring', p[0], Math.max(0, p[1] - 0.1), p[2], 1, 1, 1.4, MELON, 0.9); break; } for (let j = 0; j < 3; j++) p[j] += w[j] * h; if (i % 2 && i > 2) U.st.fx.add('dot', ...p, 0.09, 0.09, W1, 0.8); } }
/** Hỗ trợ ngắm cho ngón tay: tới gần đối thủ thì tâm chậm lại và bám nhẹ */
function assist(dt) {
  U.near = false; if (!U.in.touch || !live()) return; const P = U.P; let b = null, m = 1; for (const [i, p] of foesNow()) { if (!U.los[i]) continue; const dx = p.x - P.x, dz = p.z - P.z, l = hyp(dx, dz); if (l > 48) continue; const oy = turn(P.yaw + U.rec.y, Math.atan2(dz, dx)), op = Math.atan2(p.y + (p.low ? 0.6 : 0.95) - U.eyeY, l) - P.pit - U.rec.p, r = 0.42 / l, a = hyp(oy, op * 0.6); if (a < m) { m = a; b = { oy, op, r, l }; } }
  if (!b) return; U.near = m < b.r * 1.7 + 0.025; if (!cfg.aa) return; const busy = U.in.fire || U.now - (U.lookT || 0) < 0.25 || hyp(U.in.x, U.in.y) > 0.2; if (m < 0.09 + b.r && busy) { const k = (U.in.fire ? 5.5 : 2.8) * dt, mx = (U.in.fire ? 0.9 : 0.45) * dt, out = Math.abs(b.oy) - b.r * 0.45, ov = Math.abs(b.op) - b.r * 0.6; if (out > 0) P.yaw = turn(0, P.yaw + clamp(Math.sign(b.oy) * out * k * 2, -mx, mx)); if (ov > 0) P.pit = clamp(P.pit + clamp(Math.sign(b.op) * ov * k, -mx * 0.7, mx * 0.7), -1.4, 1.4); }
}

// ---------- Mỗi khung hình ----------
function frame(ts) {
  if (!U) return; U.raf = requestAnimationFrame(frame); const st = U.st, dt = (U.dt = Math.min(0.05, (ts - U.last) / 1000 || 0.016)); perf(ts - U.last); U.last = ts; U.now = performance.now() / 1000; st.fx.n = st.hx.n = 0; if (U.mode === 'pick') { lobbyFrame(U.now); return; } if (U.mode !== 'fight') return; C.fast.pump(); if (!U || U.mode !== 'fight' || !U.buf.length) return;
  const s = U.buf.at(-1).s, G = U.G, I = U.in; U.time = s.t; let P = U.P, cam;
  if (U.me >= 0 && P) {
    if (!(U.dead > 0)) {
      if (U.time < 0 || U.ended) { P.vx = P.vz = 0; I.jump = false; } else { const sp = GUNS[G.k].speed * (I.y < -0.3 ? 0.86 : 1), c = Math.cos(P.yaw), q = Math.sin(P.yaw), wx = c * I.y - q * I.x, wz = q * I.y + c * I.x, was = P.air; let left = dt; while (left > 0.0001) { const h = Math.min(left, 0.02); walk(P, wx, wz, sp, I.jump && !P.air, I.low, h); if (P.land > 3) { U.dip = Math.min(1, P.land / 9); C.sfx.fps('land', 0.5); } left -= h; } if (!was && P.air && I.jump) C.sfx.fps('step', 0.6); I.jump = false; }
      const e = P.y + (P.low ? EYE_LOW : EYE); U.eyeY = P.air ? lerp(U.eyeY, e, 1 - Math.exp(-dt * 30)) : lerp(U.eyeY, e, 1 - Math.exp(-dt * 16)); const v = hyp(P.vx, P.vz); if (!P.air) { U.bob += v * dt; U.stepD += v * dt; if (U.stepD > 2.1) { U.stepD = 0; C.sfx.fps('step', P.low ? 0.15 : 0.4); } } U.mv = lerp(U.mv || 0, P.air ? 0 : Math.min(1, v / 5), 1 - Math.exp(-dt * 10));
      assist(dt); let auto = false; if (cfg.auto && I.touch && GUNS[G.k].mag && live()) { const T = trace(P.x, U.eyeY, P.z, dir(P.yaw + U.rec.y, P.pit + U.rec.p), 0.06); auto = !!T.best && T.l < 45; U.autoT = auto ? (U.autoT || U.now) : 0; auto = auto && U.now - U.autoT > 0.1; if (auto && U.now - G.lastShot > 0.24) I.tap = true; } if ((I.fire || I.tap || auto) && live()) for (let i = 0; i < 3 && (I.fire || I.tap || auto) && U.now >= G.next; i++) { const b = G.next; shoot(); if (G.next === b) break; } if (!I.fire) I.tap = false; if (!I.fire && !auto) G.burst = U.now - G.lastShot > 0.2 ? 0 : G.burst;
      if (G.load && U.now >= G.load) { const W = GUNS[G.k], n = Math.min(W.mag - G.mag[G.k], G.spare[G.k]); G.mag[G.k] += n; G.spare[G.k] -= n; G.load = 0; guns(); }
      const hold = U.now - G.lastShot < 0.13; const r = Math.exp(-dt * (hold ? 1.2 : 9)); U.rec.p *= r; U.rec.y *= r; G.bloom *= Math.exp(-dt * (hold ? 1 : 7));
      cam = { x: P.x, y: U.eyeY + Math.sin(U.bob * 3) * 0.022 * (U.mv || 0) - U.dip * 0.1, z: P.z, yaw: P.yaw + U.rec.y, pit: P.pit + U.rec.p, roll: Math.sin(U.bob * 1.5) * 0.004 * (U.mv || 0) - I.x * 0.008 };
    } else { I.tap = false; const b = U.deadBy >= 0 ? U.units.get(U.deadBy)?.p : null, k = seg(BACK_T() - U.dead, 0, 0.5); if (b && !(b.dead > 0)) { P.yaw = P.yaw + turn(P.yaw, Math.atan2(b.z - P.z, b.x - P.x)) * (1 - Math.exp(-dt * 5)); P.pit = lerp(P.pit, clamp(Math.atan2(b.y + 1 - U.eyeY, hyp(b.x - P.x, b.z - P.z)), -1, 1), 1 - Math.exp(-dt * 5)); } U.eyeY = lerp(U.eyeY, (P.dieY ?? P.y) + 0.5, 1 - Math.exp(-dt * 7)); cam = { x: P.x, y: U.eyeY, z: P.z, yaw: P.yaw, pit: P.pit, roll: k * 0.28 }; }
    send(ts);
  } else { const q = peek(U.spec % s.m.length); cam = { x: q.x, y: q.y + (q.f & 2 ? EYE_LOW : EYE), z: q.z, yaw: q.yaw, pit: q.pit, roll: 0 }; U.P0 = q; }
  U.dip *= Math.exp(-dt * 8); U.shake *= Math.exp(-dt * 6); if (U.shake > 0.01) { cam.yaw += R(-1, 1) * U.shake * 0.02; cam.pit += R(-1, 1) * U.shake * 0.02; } U.cam = cam; st.view(cam.x, cam.y, cam.z, cam.yaw, cam.pit, cam.roll); st.fov(U.W / U.H > 1.9 ? 54 : 60);
  drawUnits(); shades(); fly(s, dt); if (U.nadeHold != null && live()) arc(); fxFrame(); const h = U.me >= 0 && !(U.dead > 0) && P; if (h) hand(); hud(s); st.draw(U.now, !!h);
}
const BACK_T = () => 3;
/** Máy yếu thì tự giảm độ nét để giữ mượt */
function perf(ms) { if (ms > 200) return; U.fm = lerp(U.fm || 16, ms, 0.04); U.fc = (U.fc || 0) + 1; if (U.fc > 150 && U.fm > 21 && U.dpr > 1.05 && U.mode === 'fight') { U.dpr = Math.max(1, U.dpr - 0.35); U.fc = 0; U.fm = 16; U.st.size(U.W, U.H, U.dpr); } }
function send(ts) {
  if (U.me < 0 || (!U.push && ts - (U.sentT || 0) < 32)) return; U.sentT = ts; const P = U.P, G = U.G, r = (v) => Math.round(v * 100) / 100, d = { q: Date.now(), sp: U.sp, p: [r(P.x), r(P.y), r(P.z), Math.round((P.yaw + U.rec.y) * 1000) / 1000, Math.round((P.pit + U.rec.p) * 1000) / 1000, (P.air ? 1 : 0) | (P.low ? 2 : 0) | (G.load ? 16 : 0), WKEYS.indexOf(G.k)] }; if (U.cq.length) d.c = U.cq.slice(0, 24); C.fast.input(d, U.push); U.push = false;
}
function fly(s, dt) { const L = []; for (const [id, x, y, z] of s.g) { const q = (U.fl ||= new Map()).get(id) || U.fl.set(id, { x, y, z, r: 0 }).get(id), k = 1 - Math.exp(-dt * 22), ox = q.x, oy = q.y; q.x = lerp(q.x, x, k); q.y = lerp(q.y, y, k); q.z = lerp(q.z, z, k); q.r += dt * 9 * Math.min(1, hyp(q.x - ox, q.y - oy) * 20); q.at = U.now; L.push(q); if (Math.random() < 0.5) U.parts.push({ k: 'smoke', x: q.x, y: q.y, z: q.z, vx: 0, vy: 0.2, vz: 0, s: 0.2, c: CREAM, a: 0.5, g: 0, t: 0, life: 0.35, r: 0, vr: 0, grow: 1 }); const w = hyp(q.x - U.cam.x, q.z - U.cam.z) < 7; if (w) U.st.fx.add('ring', q.x, q.y + 0.35, q.z, 0.5, 0.5, MELON, 0.5 + Math.sin(U.now * 20) * 0.4); } U.fl?.forEach((q, id) => { if (q.at !== U.now) U.fl.delete(id); }); U.st.nades(L); }

// ---------- Súng trên tay ----------
const BASE = { ar: { p: [0.15, -0.165, -0.5], r: [0.02, 0.05, 0], s: 0.74 }, pt: { p: [0.115, -0.135, -0.42], r: [0.02, 0.05, 0], s: 1.02 }, kn: { p: [0.18, -0.155, -0.52], r: [-0.8, 0.35, 0.16], s: 0.64 }, nade: { p: [0.17, -0.13, -0.6], r: [0.2, 0, 0.2], s: 0.6 } };
const HOLD = { kn: [0.05, -0.2, -0.16, 0.8], nade: [0.02, -0.2, -0.2, 0.7] }; // khuỷu tay và cỡ tay khi cầm dao, cầm lựu đạn
function aimPaw(m, hx, hy, hz, ex, ey, ez, s) { const dx = hx - ex, dy = hy - ey, dz = hz - ez, l = hyp(dx, dy, dz); m.position.set(hx, hy, hz); m.rotation.order = 'YXZ'; m.rotation.set(-Math.asin(dy / l), Math.atan2(dx, dz), 0); m.scale.setScalar(s); }
function hand() {
  const { st, G, now, dt, P } = U, k = G.k, B = BASE[k], W = GUNS[k], H = st.HG, me = U.g.picks[U.seat], hero = CHARS[U.buf.at(-1).s.m[U.me][13]], pw = st.paws(st.fur(hero), U.g.mode === 'team' ? me.team : 0), M = st.meta('g_' + k); for (const w of WKEYS) st.HM[w].visible = w === k; const gun = st.HM[k];
  U.sway.x *= Math.exp(-dt * 9); U.sway.y *= Math.exp(-dt * 9); U.kickZ *= Math.exp(-dt * 17); const mv = U.mv || 0, b = U.bob * 1.5, br = Math.sin(now * 1.7) * 0.0025, dr = 1 - seg(now - G.drawAt, 0, W.draw), kz = U.kickZ, wd = U.W / U.H < 1.9 ? 0.92 : 1;
  let x = B.p[0] * wd + U.sway.x * 0.5 + Math.sin(b) * 0.011 * mv, y = B.p[1] + br + U.sway.y * 0.4 - Math.abs(Math.cos(b)) * 0.011 * mv - dr * 0.24 - U.dip * 0.05 + (P.air ? 0.012 : 0), z = B.p[2] + kz * 0.05, rx = B.r[0] + kz * (k === 'pt' ? 0.16 : 0.045) + dr * -0.7, ry = B.r[1] + U.sway.x * 1.5, rz = B.r[2] - U.sway.x * 1.2 + U.in.x * -0.03; const p = gun.p; if (P.low) { y += 0.012; rz += 0.05; }
  let L = M.fore ? [M.fore[0], M.fore[1] - 0.035, M.fore[2]] : M.grip ? [0.03, M.grip[1] - 0.03, M.grip[2] + 0.02] : [0, 0, 0], left = true; const rg = M.grip || [0, 0, 0]; for (const q of Object.values(p)) q.position.set(0, 0, 0);
  if (G.load) { // thay đạn: nghiêng súng, rút băng cũ, lắp băng mới, kéo chốt
    const q = clamp((now - G.loadT) / W.load, 0, 1), ti = seg(q, 0, 0.14) * (1 - seg(q, 0.84, 1)), out = seg(q, 0.16, 0.3), inn = seg(q, 0.46, 0.62), pull = seg(q, 0.7, 0.77) * (1 - seg(q, 0.79, 0.85)); rz += ti * 0.5; rx += ti * 0.2; ry += ti * 0.22; y += ti * 0.035; const mg = k === 'ar' ? [0, -0.17, 0.09] : [0, -0.17, -0.09], dn = q < 0.38 ? out : 1 - inn; p.mag.position.set(dn * 0.06, -dn * 0.34, -dn * 0.05); p.mag.visible = !(q > 0.31 && q < 0.4); if (q > 0.08 && q < 0.68) { const w = seg(q, 0.08, 0.16) * (1 - seg(q, 0.62, 0.7)); L = L.map((v, i) => lerp(v, mg[i] + [dn * 0.06, -dn * 0.34 - 0.03, -dn * 0.05][i], w)); } p.bolt.position.z = -pull * (k === 'ar' ? 0.09 : 0.05); if (q > 0.66 && q < 0.88) { const w = seg(q, 0.66, 0.71) * (1 - seg(q, 0.82, 0.88)); L = L.map((v, i) => lerp(v, [-0.05, 0.05, 0.04 - pull * 0.09][i], w)); }
    const c = q > 0.18 ? (q > 0.55 ? (q > 0.72 ? 3 : 2) : 1) : 0; if (c > (G.ls || 0)) { G.ls = c; C.sfx.fps(['', 'out', 'in', 'bolt'][c], 0.8); }
  } else if (p.bolt) { if (p.mag) p.mag.visible = true; const s = now - G.lastShot; p.bolt.position.z = -(s < 0.07 ? 1 - Math.abs(s - 0.02) / 0.05 : 0) * (k === 'ar' ? 0.07 : 0.055); if (p.bolt.position.z > 0) p.bolt.position.z = 0; if (G.mag[k] === 0) p.bolt.position.z = k === 'pt' ? -0.05 : -0.07; }
  if (k === 'kn') { const q = clamp((now - G.swing) / 0.34, 0, 1); if (q < 1) { const a = seg(q, 0, 0.35), f = 1 - seg(q, 0.45, 1); x += (0.08 - a * 0.36) * f; y += (0.07 - a * 0.05) * f; z -= Math.sin(a * 3.14) * 0.09 + a * f * 0.1; ry += (-0.7 + a * 1.9) * f; rx += (0.5 - a * 1.3) * f; rz += a * f * 0.9; } left = false; }
  if (k === 'nade') { const q = now - G.toss; if (q < 0.5) { const a = seg(q, 0, 0.14); z -= a * 0.22; y += Math.sin(a * 3.1) * 0.1 - seg(q, 0.12, 0.3) * 0.3; gun.visible = q < 0.09; rx -= a * 0.8; } else if (U.nadeHold != null) { const a = seg(now - U.nadeHold, 0.05, 0.25); y += a * 0.015; z += a * 0.03; rx += a * 0.2; } left = false; if (G.nade < 1 && q > 0.09) gun.visible = false; }
  H.position.set(x, y, z); H.rotation.order = 'YXZ'; H.rotation.set(rx, Math.PI + ry, rz); H.scale.setScalar(B.s); const hd = HOLD[k]; if (hd) aimPaw(pw.R, rg[0], rg[1] - 0.01, rg[2], rg[0] - hd[0], rg[1] + hd[1], rg[2] + hd[2], hd[3]); else aimPaw(pw.R, rg[0] - 0.004, rg[1] - 0.012, rg[2] - 0.02, rg[0] - 0.12, rg[1] - 0.17, rg[2] - 0.3, 0.92); pw.L.visible = left; if (left) aimPaw(pw.L, ...L, L[0] + 0.17, L[1] - 0.2, L[2] - (k === 'ar' ? 0.3 : 0.24), 0.95);
  U.lit = lerp(U.lit ?? 1, (U.litV = U.losN || U.litV == null || U.fc % 6 === 0 ? st.lit(P.x, P.y + 1.2, P.z) : U.litV), 1 - Math.exp(-dt * 8)); st.handMat.uniforms.lit.value = U.lit; st.handSun();
  const f = now - G.lastShot; if (f < 0.045 && M.muz) { H.updateMatrixWorld(); const e = H.matrixWorld.elements, m = M.muz, X = (i) => e[i] * m[0] + e[4 + i] * m[1] + e[8 + i] * (m[2] + 0.05) + e[12 + i], s = R(0.2, 0.3) * (k === 'pt' ? 0.8 : 1); st.hx.add('flash', X(0), X(1), X(2), s, s, FIRE, -1, G.burst * 1.3); st.hx.add('soft', X(0), X(1), X(2), s * 1.6, s * 1.6, ORANGE, -0.5); st.handMat.uniforms.hot.value = 0.07; } else st.handMat.uniforms.hot.value = 0;
  if (G.shell !== G.lastShot && f < 0.05 && M.eject) { G.shell = G.lastShot; const c = Math.cos(P.yaw), s = Math.sin(P.yaw); U.parts.push({ k: k === 'ar' ? 'leaf' : 'dot', x: P.x + c * 0.45 - s * 0.2, y: U.eyeY - 0.1, z: P.z + s * 0.45 + c * 0.2, vx: -s * R(1.2, 2) + P.vx, vy: R(1.4, 2.2), vz: c * R(1.2, 2) + P.vz, s: 0.035, c: k === 'ar' ? ORANGE : GOLD, a: 1, g: 9, t: 0, life: 0.5, r: R(0, 6), vr: R(-20, 20) }); }
}

// ---------- Bảng thông số ----------
const put = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; k === 't' ? (e.textContent = v) : (e.style[k] = v); } };
function hud(s) {
  const E = U.el, t = Math.max(0, Math.ceil(TIME - Math.max(0, s.t))), tm = U.g.mode === 'team', me = s.m[U.me]; const [a, m, b] = E.score.children; let l, r; if (tm) { l = s.k[0]; r = s.k[1]; } else { const o = s.m.map((q) => q[8]), top = Math.max(...o); l = me ? me[8] : top; r = me ? Math.max(0, ...o.filter((_, i) => i !== U.me)) : top; } put(a, 't', String(l)); put(b, 't', String(r)); put(m, 't', s.t < 0 ? String(Math.ceil(-s.t)) : s.t > TIME ? 'Bù giờ' : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`); if (s.t < 0) { const n = Math.ceil(-s.t); if (n !== U.cd) { U.cd = n; C.sfx.tick(); } if (!U.cdT) { U.cdT = true; tip(tm ? `Hạ đủ ${U.g.goal} mạng trước là thắng` : `Ai hạ đủ ${U.g.goal} mạng trước là thắng`); } } else if (U.cd) { U.cd = 0; C.sfx.turn(); }
  if (me) {
    const hp = U.dead > 0 ? 0 : me[5]; put(E.hp.children[1], 't', String(hp)); put(E.hp.querySelector('u'), 'width', hp + '%'); if (U.lowHp !== hp <= 30) { U.lowHp = hp <= 30; E.hp.classList.toggle('low', U.lowHp); } put(E.hurt, 'opacity', String(Math.round(clamp(0.85 - (U.now - U.hurtT) * 1.7, hp > 0 && hp <= 30 ? 0.42 : 0, 0.85) * 50) / 50));
    const dead = U.dead > 0; if (U.wasDead !== dead) { U.wasDead = dead; U.root.classList.toggle('fp-dead', dead); } if (dead) { const k = Math.ceil(U.dead), n = `${U.deadBy >= 0 ? `${U.names[U.deadBy]} hạ bạn` : 'Bạn tự làm mình ngã'}, đứng dậy sau ${k}`; if (U.dTxt !== n) { U.dTxt = n; E.tip.textContent = n; E.tip.className = 'fp-tip stay'; } } else if (U.dTxt) { U.dTxt = ''; E.tip.className = 'fp-tip'; }
    const P = U.P; if (P && !dead) { const sp = U.G.k === 'kn' || U.G.k === 'nade' ? 0.012 : spread(), gap = Math.round((sp / Math.tan((U.st.cam.fov * Math.PI) / 360)) * (U.H / 2) + 3); put(E.x, 'transform', `translate(-50%,-50%)`); if (E.x._g !== gap) { E.x._g = gap; E.x.style.setProperty('--g', gap + 'px'); } const T = U.fc % 3 === 0 ? trace(P.x, U.eyeY, P.z, dir(U.cam.yaw, U.cam.pit), 0.03) : null; if (T) { const on = T.best ? T.best[0] : -1; if (on !== U.foeOn) { U.foeOn = on; E.x.classList.toggle('foe', on >= 0); } } } for (const d of E.dirs.children) aimDir(d);
  }
  if ((U.nmT = (U.nmT || 0) + 1) % 2 === 0) names(s); if (U.nmT % 5 === 0) mini(s);
}
function names(s) { const N = U.el.names; let j = 0; U.units.forEach((u, i) => { if (typeof i !== 'number' || !u.p || u.p.dead > 0) return; const foe = isFoe(i); if (foe && (U.me >= 0 ? U.foeOn !== i : false)) return; const q = U.st.at(u.p.x, u.p.y + (u.p.low ? 1.6 : 2), u.p.z); if (q.z > 1 || q.x < -40 || q.x > U.W + 40) return; let e = N.children[j]; if (!e) { e = document.createElement('div'); e.innerHTML = '<b></b><i><u></u></i>'; N.append(e); } j++; put(e.firstChild, 't', U.names[i]); const c = foe ? 'foe' : ''; if (e.className !== c) e.className = c; e.style.display = ''; e.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-100%)`; put(e.querySelector('u'), 'width', s.m[i][5] + '%'); }); for (; j < N.children.length; j++) N.children[j].style.display = 'none'; }
const MK = 7; // điểm ảnh mỗi mét trên tranh nền bản đồ nhỏ
function drawMap() { const c = document.createElement('canvas'); c.width = XM * 2 * MK; c.height = ZM * 2 * MK; const g = c.getContext('2d'), R4 = (x0, z0, x1, z1, col) => { g.fillStyle = col; g.fillRect((x0 + XM) * MK, (z0 + ZM) * MK, (x1 - x0) * MK, (z1 - z0) * MK); }; R4(-XM, -ZM, XM, ZM, '#8fcf74'); R4(-22, -5, 22, 5, '#e6d2bd'); R4(-5, -22, 5, 22, '#e6d2bd'); R4(-22, 16, 22, 22, '#c9b9d2'); R4(-22, -22, 22, -16, '#c9b9d2'); R4(-22, -3.4, 22, 3.4, '#8f8aa0'); R4(-3.4, -16, 3.4, 16, '#8f8aa0'); R4(-19, -16, -5, -5, '#e9bd8c'); R4(5, 5, 19, 16, '#e9bd8c'); const Z = { cafe: '#8a5236', shop: '#e58c94', truck: '#ff9fbc', car: '#ffd34d', fount: '#7fd4f2', crate: '#a8683a', board: '#7a5a7a', stair: '#fff1dd', bags: '#c9a56c', bin: '#4a9477', tree: '#4fae5b', planter: '#4fae5b', post: '#8a5236', bar: '#b9764a' }; for (const b of BOXES) if (Z[b.k] && b.a[1] < 3) R4(b.a[0], b.a[2], b.b[0], b.b[2], Z[b.k]); return c; }
function mini(s) {
  const c = U.el.map, g = c.getContext('2d'), P = U.me >= 0 ? U.P : U.P0; if (!P) return; const N = 208, z = 1.05, a = -P.yaw - Math.PI / 2; g.clearRect(0, 0, N, N); g.save(); g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 3, 0, 7); g.clip(); g.fillStyle = '#5a7f58'; g.fillRect(0, 0, N, N); g.translate(N / 2, N / 2 + 26); g.rotate(a); g.scale(z, z); g.translate(-(P.x + XM) * MK, -(P.z + ZM) * MK); g.drawImage(U.el.mapBg, 0, 0); s.m.forEach((m, i) => { if (i === U.me || m[11] > 0) return; const f = isFoe(i); if (f && U.me >= 0 && !(U.now - (U.seenT[i] || -9) < 1.5)) return; g.fillStyle = f ? '#ff3f56' : '#2f7dff'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc((m[0] + XM) * MK, (m[2] + ZM) * MK, 9, 0, 7); g.fill(); g.stroke(); }); g.restore(); g.fillStyle = '#ffe14d'; g.strokeStyle = '#5a2f10'; g.lineWidth = 3; g.beginPath(); g.moveTo(N / 2, N / 2 + 10); g.lineTo(N / 2 + 11, N / 2 + 39); g.lineTo(N / 2, N / 2 + 32); g.lineTo(N / 2 - 11, N / 2 + 39); g.closePath(); g.fill(); g.stroke();
}
