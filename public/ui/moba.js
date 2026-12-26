// Giao diện ⚔️ Đấu Trường Pum: chọn tướng, cần điều khiển, nút chiêu kéo để ngắm, trận đấu 3D.
// Máy nào cũng tự đoán trước bước đi của tướng mình để bấm là đi ngay, rồi chỉnh dần theo máy chủ phòng.
import { HEROES, TEAMS, MOB, SIZES, CHASE, aimScore, atkGap, SKMAX, whyNoUp, needLv, skDmg, cdOf, needXp, stepMove, MAXLV, HKEYS, buildHp, ZT, windK, FT, twOf, RAPID, MIN } from '../game/moba.js';
import { skInfo } from '../game/moba-info.js';
import { ITEMS, SLOTS, FX, AURA_R, fxLine, statLines, sumItems, lvOf, whyNoBuy, sellOf, suggest } from '../game/moba-items.js';
import { SPELLS, RUNES, GEMS, KIT, okKit, spellCd } from '../game/moba-bonus.js';
import { sumPage } from './moba-sum.js';
import { mapOf } from '../game/moba-map.js';
import { stage, rgb, toWorld, toMini, TEAM } from './moba3d.js';

const IMG = './img/moba/';
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const angLerp = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const COACH = [
  ['up', 'Bấm dấu ＋ để học chiêu đầu tiên 👉'],
  ['move', '👈 Đặt ngón trái lên màn hình rồi kéo để đi'],
  ['atk', 'Bấm hoặc giữ ⚔️ để đánh 👉'],
  ['cast', 'Bấm chiêu là tự ngắm, giữ rồi kéo để chọn hướng 👉'],
  ['shop', '👈 Hạ lính là có vàng. Bấm vào món gợi ý để mua nhanh'],
  ['push', '🐥 Đi sau lính nhà mình thì mới phá được trụ'],
];
const W0 = [1, 1, 1], GREEN = rgb('#5fe08a'), RED = rgb('#ff5a6e'), BLUE = rgb('#4f9bff'), DARK = rgb('#2b1730'), GOLD = rgb('#ffd34d'), CREAM = rgb('#fff1d6'), MUD = rgb('#a5714a'), PURP = rgb('#b79bff'), CYAN = rgb('#8fe3ff'), ORANGE = rgb('#ffa53d'), HOT = rgb('#ff7a3d'), SEA = rgb('#3fb4ff'), CARROT = rgb('#ff8a3d'), LEAF = rgb('#6ccb70'), FIRE = rgb('#ff4a24'), HONEY = rgb('#ffc12e'), SMOKE = rgb('#8f7bd6'), NUT = rgb('#c07a3c');
const ICE = rgb('#9fe6ff'), SNOW = rgb('#eefaff'), FROG = rgb('#7bdc62'), TONG = rgb('#ff7f9a'), QUILL = rgb('#e2b98a'), PEP = rgb('#5b4a56');
const SW = { heo: ORANGE, gau: HONEY, soc: CYAN, coc: FROG, nhim: QUILL }, SHOT = { meo: GOLD, tho: CARROT, cao: HOT, vit: GOLD, cut: ICE }, DASH = { heo: ORANGE, meo: PURP, soc: NUT };
/** Chiêu lướt thẳng: tốc độ lao (trùng máy chủ), để tướng mình lao đi ngay lúc bấm */
const RUSH = { heo0: 17, meo1: 16, soc0: 17 };
const TALL = { heo: 3.35, meo: 3.5, tho: 4.3, gau: 3.6, cao: 4.1, soc: 3.4, vit: 3.6, coc: 3.6, nhim: 3.4, cut: 3.8 };
let U = null, C = null;
if (new URLSearchParams(location.search).has('local')) window.__mb = () => U; // chỉ để đo khi thử nghiệm

export function reset() {
  if (!U) return;
  if (U.lob) U.st?.lobby(false); U.lob?.units.forEach((u) => u.m.remove()); U.lob?.dummy?.remove();
  cancelAnimationFrame(U.raf); clearInterval(U.iv); removeEventListener('resize', U.fit); C?.fast?.onSnap(null);
  U.units?.forEach((u) => u.m.remove()); U.heroes?.forEach((h) => h && h.m.remove());
  U.root.remove(); document.body.classList.remove('moba-on', 'moba-rot'); U = null;
}

export function render(s, prev, ctx) {
  C = ctx; ctx.banner('', false); const board = ctx.$('#board'); board.className = 'hidden'; board.innerHTML = '';
  const g = s.mb;
  if (!g || (s.state !== 'playing' && away === s.code)) { reset(); return; } // đang mở bảng phòng thường
  if (s.state === 'playing') away = '';
  if (!U) build();
  U.s = s; U.g = g; U.seat = s.mySeat;
  if (!ctx.isHost()) ctx.fast.connect(s.hostId);
  if (g.phase === 'pick' || g.phase === 'wait') {
    if (U.mode !== 'pick') { stopFight(); U.mode = 'pick'; } if (g.sum && g.sum !== U.sumOf && JSON.stringify(g.sum) !== U.sumKey) { U.sumKey = JSON.stringify(g.sum); U.sumOf = g.sum; openSum(); } if (g.phase === 'pick' && U.sumEl) closeSum(); drawPick();
  } else if (U.id !== g.id && g.phase === 'fight') { closeSum(); startFight(); }
}
/** Tạm cất phòng chờ 3D để dùng bảng phòng thường (sổ ghi, luật, trò chuyện); mở lại bằng show() */
let away = '';
export function hide() { if (U) { away = U.s.code; reset(); } }
export function show(s, ctx) { away = ''; render(s, null, ctx); }
export function review(s, ctx) { away = ''; render(s, null, ctx); if (U && s.mb?.sum) openSum(); }
export function tick() { /* tự chạy bằng khung hình riêng */ }
export function onEvent(ev) { if (!U || U.mode !== 'pick') return false; if (ev.kind === 'emote') { lobEmote(ev); return true; } if (ev.kind === 'chat') { say(ev.seat, ev.text); return true; } return false; }

// ---------- Khung chung: luôn nằm ngang, cầm dọc thì tự xoay ----------
function build() {
  const root = document.createElement('div'); root.id = 'mobaRoot'; document.body.append(root); document.body.classList.add('moba-on');
  U = { root, mode: '', id: 0, rot: false, W: 0, H: 0, mine: new Set() };
  U.fit = () => {
    const vv = { w: innerWidth, h: innerHeight }, rot = vv.h > vv.w; U.rot = rot; U.W = rot ? vv.h : vv.w; U.H = rot ? vv.w : vv.h;
    root.style.width = U.W + 'px'; root.style.height = U.H + 'px'; root.classList.toggle('rot', rot); root.classList.toggle('mb-sm', U.H < 395); root.classList.toggle('mb-lg', U.H > 600); document.body.classList.toggle('moba-rot', rot); root.style.transform = rot ? `translateX(${vv.w}px) rotate(90deg)` : '';
    root.style.setProperty('--k', clamp(U.H / 400, 0.82, 1.45)); if (U.lob) fitLobby(); else if (U.st) U.st.size(U.W, U.H, U.dpr); U.rest?.();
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
  const note = U.seat < 0 ? 'Bạn sẽ ngừng xem và về sảnh.' : C.isHost() ? (friend ? 'Bạn là chủ phòng: bạn thoát thì phòng đóng, mọi người cũng phải ra.' : 'Phòng này sẽ đóng lại.') : fight ? 'Bot sẽ đánh thay bạn.' : 'Bạn sẽ rời phòng và về sảnh.';
  const m = document.createElement('div'); m.className = 'mb-menu';
  m.innerHTML = `<div class="mb-mbox"><b>Thoát ra ngoài?</b><p>${note}${fight ? ' Trận vẫn đang chạy trong lúc bạn chọn.' : ''}</p><button class="btn big mint" data-m="stay">${fight ? 'Chơi tiếp' : 'Ở lại'}</button>${fight ? '<button class="btn big soft" data-m="quit">Đầu hàng, xem kết quả</button>' : ''}${U.g.phase === 'wait' ? '<button class="btn big soft" data-m="room">📋 Bảng phòng: luật, sổ ghi, thêm bot</button>' : ''}<button class="btn big pink" data-m="out">Thoát ra ngoài</button></div>`;
  m.onclick = (e) => { const k = e.target.dataset.m; if (!k && e.target !== m) return; closeMenu(); C.sfx.pop(); if (k === 'quit') C.socket.emit('act', { a: 'quit' }); if (k === 'room') return C.rerenderRoom(); if (k === 'out') { C.socket.emit('leaveRoom'); reset(); } };
  U.menu = m; U.root.append(m);
}

// ---------- Phép bổ trợ và bảng ngọc: nhớ theo từng tướng trên máy này ----------
const kitKey = (h) => 'tlc:mobaKit:' + h;
function savedKit(h) { try { const k = JSON.parse(localStorage.getItem(kitKey(h))); return okKit(k) ? k : null; } catch { return null; } }
function setKit(k, sp, ru) { try { localStorage.setItem(kitKey(k), JSON.stringify({ sp, ru })); } catch { /* không sao */ } C.socket.emit('act', { a: 'kit', sp, ru }); }
const pic = (id) => `${IMG}${id}.webp`;
function kitPanel(me, k) {
  const { sp, ru } = me, tab = U.tab || 'sk', see = U.see;
  const head = `<div class="mb-tabs">${[['sk', 'Chiêu'], ['sp', 'Phép'], ['ru', 'Ngọc'], ['it', 'Trang bị']].map(([t, n]) => `<button data-tab="${t}" class="${t === tab ? 'on' : ''}">${n}${t === 'sp' ? `<span>${sp.map((i) => `<img src="${pic('sp_' + SPELLS[i].id)}" alt="">`).join('')}</span>` : t === 'ru' ? `<span><img src="${pic('ru_' + RUNES[ru[0]].id)}" alt=""></span>` : ''}</button>`).join('')}</div>`;
  if (tab === 'sk') return head;
  if (tab === 'it') { const L = [...new Set(PLAN(k))], i = see?.[0] === 'it' ? see[1] : L[0], I = ITEMS[i], more = ITEMS.map((_, n) => n).filter((n) => !L.includes(n)); return `${head}<small>Bấm từng món để ${HEROES[k].name} mặc thử và đánh cọc gỗ</small><div class="mb-tryl">${[...L, ...more].map((n, q) => `<button data-try="${n}" class="${n === i ? 'on' : ''}"><img src="${pic('it_' + ITEMS[n].id)}" alt="${ITEMS[n].name}">${q < L.length ? '<u>Hợp</u>' : ''}</button>`).join('')}</div><div class="mb-tryd"><b>${I.name}</b><p>${I.look}.</p>${[1, 2, 3].map((l) => `<p><em>Bậc ${l}</em> ${fxLine(i, l)}</p>`).join('')}</div>`; }
  const def = KIT[k], same = JSON.stringify([sp, ru]) === JSON.stringify([def.sp, def.ru]), foot = (n, t) => `<div class="mb-kd"><p><b>${n}</b> ${t}</p><button data-reco ${same ? 'disabled' : ''}>${same ? 'Đang dùng gợi ý' : '↺ Về gợi ý'}</button></div>`;
  if (tab === 'sp') { const i = see?.[0] === 'sp' ? see[1] : sp[0], S = SPELLS[i]; return `${head}<small>Chọn 2 phép mang vào trận</small><div class="mb-sps">${SPELLS.map((q, n) => `<button data-sp="${n}" class="${sp.includes(n) ? 'on' : ''}"><img src="${pic('sp_' + q.id)}" alt=""><b>${q.name}</b></button>`).join('')}</div>${foot(S.name, `${S.tip}. Hồi ${S.cd} giây${S.fit.includes(k) ? '. <u>Hợp với ' + HEROES[k].name + '</u>' : ''}`)}`; }
  const v = see?.[0] === 'ru' ? see : ['ru', 0, ru[0]], X = v[1] ? GEMS[v[1] - 1][1][v[2]] : RUNES[v[2]];
  return `${head}<div class="mb-rus"><div class="mb-rk"><small>Ngọc chính, chọn 1</small><div>${RUNES.map((q, n) => `<button data-ru="0,${n}" class="${ru[0] === n ? 'on' : ''}"><img src="${pic('ru_' + q.id)}" alt="${q.name}"></button>`).join('')}</div></div><div class="mb-rg"><small>Ngọc phụ, mỗi hàng chọn 1</small>${GEMS.map(([g, L], a) => `<div><em>${g}</em>${L.map((q, n) => `<button data-ru="${a + 1},${n}" class="${ru[a + 1] === n ? 'on' : ''}"><img src="${pic(q.ic)}" alt="${q.name}"></button>`).join('')}</div>`).join('')}</div></div>${foot(v[1] ? 'Ngọc phụ:' : X.name, X.tip + (!v[1] && X.fit.includes(k) ? `. <u>Hợp với ${HEROES[k].name}</u>` : ''))}`;
}
function wireKit(me, k) {
  const root = U.root, all = (q, fn) => root.querySelectorAll(q).forEach((b) => { b.onclick = () => fn(b); });
  all('[data-tab]', (b) => { U.tab = b.dataset.tab; U.see = null; C.sfx.pop(); drawPick(); if (U.tab === 'it') tryItem(PLAN(k)[0]); else if (U.lob) U.lob.wear = null; });
  all('[data-sp]', (b) => { const i = +b.dataset.sp; U.see = ['sp', i]; C.sfx.select(); demoSpell(i); if (me.sp.includes(i)) return drawPick(); me.sp = [me.sp[1], i]; setKit(k, me.sp, me.ru); drawPick(); }); // bấm phép mới thì phép chọn trước nhất nhường chỗ
  all('[data-ru]', (b) => { const [a, n] = b.dataset.ru.split(',').map(Number); U.see = ['ru', a, n]; C.sfx.select(); if (me.ru[a] !== n) { me.ru = me.ru.map((x, i) => (i === a ? n : x)); setKit(k, me.sp, me.ru); } drawPick(); });
  all('[data-try]', (b) => { U.see = ['it', +b.dataset.try]; C.sfx.select(); drawPick(); tryItem(+b.dataset.try); });
  all('[data-reco]', () => { me.sp = KIT[k].sp.slice(); me.ru = KIT[k].ru.slice(); U.see = null; C.sfx.pop(); setKit(k, me.sp, me.ru); drawPick(); });
}

// ---------- Chọn tướng ----------
/** Dòng nhỏ dưới mỗi chiêu ở phòng chờ: con số qua từng bậc (tính ở cấp 1, chưa có đồ) */
const ranks = (k, i) => skInfo(k, i, { A: HEROES[k].atk, max: HEROES[k].hp }).rows.map((r) => `${r.n} ${r.v.join(' → ')}${r.u}`).join('<br>');
function drawPick() {
  const { s, g, root } = U, me = g.picks[U.seat], host = C.isHost(), k = me ? me.hero : HKEYS[0], D = HEROES[k];
  if (me && U.kitOf !== k) { U.kitOf = k; U.see = null; const q = savedKit(k); if (q && JSON.stringify([q.sp, q.ru]) !== JSON.stringify([me.sp, me.ru])) { me.sp = q.sp; me.ru = q.ru; C.socket.emit('act', { a: 'kit', sp: q.sp, ru: q.ru }); } } // bộ mình đã chỉnh lần trước
  const took = (h) => me && g.picks.findIndex((x, i) => x && i !== U.seat && x.team === me.team && x.hero === h && !s.seats[i]?.isBot), wait = g.phase === 'wait';
  const card = (h) => { const t = took(h); return `<button class="mb-card ${me && h === k ? 'on' : ''} ${t >= 0 ? 'took' : ''}" data-h="${h}"><img src="${IMG}hero_${h}.webp" alt=""><b>${HEROES[h].name}</b>${t >= 0 ? `<i>${esc(s.seats[t]?.name)}</i>` : ''}</button>`; };
  const real = s.seats.filter((p) => p && !p.isBot), idle = s.seats.map((p, i) => (p && !p.isBot && p.connected && i !== U.seat && !g.picks[i]?.ok ? p.name : '')).filter(Boolean), free = g.size * (g.ffa ? 3 : 2) - s.seats.filter(Boolean).length;
  const line = wait ? (idle.length ? `Chờ ${esc(idle.join(', '))} sẵn sàng` : free > 0 ? `Còn ${free} chỗ, bot sẽ vào thay` : 'Đủ người rồi, vào thôi!') : idle.length ? `Chờ ${esc(idle.join(', '))}` : 'Sẵn sàng hết rồi!';
  const go = !me ? '<span class="mb-watchp">👀 Đang xem</span>' : wait && host ? '<button class="btn big pink mb-ready" data-go>Bắt đầu ⚔️</button>' : `<button class="btn big ${me.ok ? 'soft' : 'pink'} mb-ready" ${me.ok && !wait ? 'disabled' : ''}>${me.ok ? (wait ? '✅ Đã sẵn sàng' : 'Chờ bạn chơi…') : wait ? 'Sẵn sàng' : 'Vào trận'}</button>`;
  const old = U.pickEl, el = U.pickEl = document.createElement('div'); el.className = 'mb-pick';
  el.innerHTML = `<div class="mb-ptop"><button class="mb-exit">⬅ Thoát</button><button class="mb-code">Mã <b>${esc(s.code)}</b> 📨</button><div class="mb-size">${SIZES.map((n, i) => `<button data-n="${i}" class="${(g.ffa ? 'ffa' : g.size) === n ? 'on' : ''}">${n === 'ffa' ? '1v1v1' : `${n}v${n}`}</button>`).join('')}</div>${g.sum ? '<button class="mb-exit mb-sumb"><span>📊</span> Ván vừa rồi</button>' : ''}<span class="mb-pt"></span></div>
    <div class="mb-info t-${me ? U.tab || 'sk' : 'sk'}">${me ? kitPanel(me, k) : ''}${me && U.tab && U.tab !== 'sk' ? '' : `<b>${D.name} <i>${D.role}</i></b>${bars(k)}${D.sk.map((q, i) => `<button class="mb-sk" data-demo="${i}"><img src="${IMG}ic_${q.icon}.webp" alt=""><span><b>${q.name}</b> ${q.tip}<em>${ranks(k, i)}</em></span><u>▶</u></button>`).join('')}`}</div>
    <div class="mb-toss">${TOSS.map((e) => `<button data-toss="${e}" class="${e === (U.toss || TOSS[0]) ? 'on' : ''}">${e}</button>`).join('')}</div>
    <div class="mb-pbot"><div class="mb-cards">${HKEYS.map(card).join('')}</div>${me ? `<button class="btn soft mb-swap" aria-label="${g.ffa ? 'Đổi nhà' : 'Đổi đội'}"><span>🔁</span> ${g.ffa ? 'Đổi nhà' : 'Đổi đội'}</button>` : ''}<div class="mb-goc"><small>${line}</small>${go}</div></div>`;
  if (old) old.replaceWith(el); else { root.innerHTML = '<div class="mb-lview"></div><div class="mb-tags"></div><div class="mb-tipl"></div>'; root.append(el); } if (U.menu) root.append(U.menu); if (U.sumEl) root.append(U.sumEl);
  el.querySelectorAll('.mb-card').forEach((b) => { b.onclick = () => { if (U.seat < 0) return; C.sfx.select(); C.socket.emit('act', { a: 'hero', h: b.dataset.h }); }; });
  el.querySelectorAll('.mb-size button').forEach((b) => { b.classList.toggle('no', !host); b.onclick = () => { C.sfx.pop(); C.socket.emit('act', { a: 'size', n: SIZES[+b.dataset.n] }); }; });
  el.querySelectorAll('[data-demo]').forEach((b) => { b.onclick = () => demoSkill(+b.dataset.demo); });
  el.querySelectorAll('[data-toss]').forEach((b) => { b.onclick = () => { U.toss = b.dataset.toss; C.sfx.pop(); el.querySelectorAll('[data-toss]').forEach((q) => q.classList.toggle('on', q === b)); lobTip(`Chạm vào ai trên sân để ném ${U.toss}`); }; });
  if (me) wireKit(me, k);
  const on = (q, fn) => { const b = el.querySelector(q); if (b) b.onclick = fn; };
  on('.mb-swap', () => { C.sfx.pop(); C.socket.emit('act', { a: 'team' }); }); on('.mb-exit', openMenu); on('.mb-sumb', openSum); on('.mb-code', invite);
  on('.mb-ready', () => { C.sfx.pop(); C.socket.emit('act', { a: 'ready', off: wait && !host && me.ok ? 1 : 0 }); if (wait && host) C.socket.emit('start'); });
  const t = () => { const e = el.querySelector('.mb-pt'); if (!e || U.g.phase !== 'pick') return; const n = Math.max(0, Math.ceil((U.g.until - C.now()) / 1000)); if (e._n === n) return; e._n = n; e.textContent = n; e.classList.toggle('hot', n <= 10); if (n <= 5 && n > 0) C.sfx.pop(); };
  clearInterval(U.iv); U.iv = setInterval(() => U && U.mode === 'pick' && (t(), lobTips()), 300); t();
  syncLobby();
}
const TOSS = ['🍰', '❄️', '🌹', '🩴'];
/** Vài thanh cho biết tướng mạnh về gì, tính từ chỉ số thật */
const BAR = { heo: [3, 5, 2, 3], meo: [5, 1, 4, 1], tho: [2, 2, 3, 5], gau: [2, 5, 1, 4], cao: [5, 1, 3, 2], soc: [5, 3, 5, 1], vit: [5, 1, 2, 2], coc: [3, 4, 2, 4], nhim: [4, 4, 3, 1], cut: [4, 1, 2, 5] };
const bars = (k) => `<div class="mb-bars4">${['Sát thương', 'Chịu đòn', 'Cơ động', 'Hỗ trợ'].map((n, i) => `<span>${n}<i>${[1, 2, 3, 4, 5].map((q) => `<em class="${q <= BAR[k][i] ? 'on' : ''}"></em>`).join('')}</i></span>`).join('')}</div>`;
/** Các món gợi ý cho tướng, theo thứ tự nên mua */
function PLAN(k) { const it = [], out = []; for (let q; (q = suggest(k, it)) >= 0 && out.length < 40;) { const o = it.find((x) => x[0] === q); if (o) o[1]++; else it.push([q, 1]); out.push(q); } return out; }
async function invite() {
  C.sfx.pop(); const u = new URL(location.href); u.search = ''; u.searchParams.set('room', U.s.code); const d = { title: 'Đấu Trường Pum', text: `Vào đấu với mình nha, mã phòng ${U.s.code}`, url: u.href };
  try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(u.href); C.toast('Đã chép đường mời, dán gửi bạn bè nha'); } } catch (e) { if (e?.name !== 'AbortError') C.toast(`Mã phòng: ${U?.s.code}`); }
}
// ---------- Bảng tổng kết ----------
function closeSum() { U.sumEl?.remove(); U.sumEl = null; }
function openSum() { const g = U.g.sum; if (!g) return; closeSum(); U.sumEl = sumPage(g, { seat: U.seat, host: C.isHost(), delta: (U.s.results || []).find((r) => r.seat === U.seat)?.delta, sfx: C.sfx, close: closeSum, again: () => { closeSum(); C.socket.emit('act', { a: 'ready' }); C.socket.emit('start'); } }); U.root.append(U.sumEl); }

// ---------- Phòng chờ 3D: tướng đứng trên bục, tập chiêu, mặc thử đồ, ném bánh nhau ----------
const TIPS = ['Chạm vào tướng của bạn để đánh cọc gỗ', '1v1v1: ba nhà ba góc, nhà chính ai sập trước thì loại trước, nhà cuối cùng còn đứng là thắng', '1v1v1: cứ hai đợt lính lại có một nhà bị hai nhà kia cùng dồn lính, nhìn vòng đỏ trên bản đồ nhỏ', 'Giữ ngón tay trên bản đồ nhỏ để ngó xem chỗ khác', 'Bấm ▶ ở từng chiêu để xem thử', 'Chọn món rồi chạm vào bạn bè để ném', 'Dao Sấm: đòn thứ 4 giật sét lan sang địch đứng gần', 'Giáp Lửa đốt mọi địch đứng sát, hợp Heo và Gấu', 'Nấp trong bụi cỏ thì địch không thấy bạn', 'Nấm tím trong rừng cho nhiều kinh nghiệm, Cua vàng cho nhiều vàng', 'Trong trận bấm 📊 để đọc chiêu, xem điểm và chỉ số', 'Đánh tướng địch dưới trụ của họ là trụ bắn bạn trước lính', 'Sau 10 phút, trụ mềm dần và mọi đòn đánh đều đau hơn', 'Có lính nhà mình đi cùng thì phá trụ nhanh gấp 5', 'Trái cây giữa sông hồi máu, 28 giây mọc lại', 'Bắn trụ: vòng đỏ dưới chân nghĩa là trụ đang ngắm bạn', 'Hạ được lính bằng đòn cuối thì nhận đủ vàng', 'Gặp tướng trâu thì mua Búa Hạt Dẻ để đập vỡ giáp', 'Địch hồi máu nhiều thì mua Lọ Tiêu Cay', 'Nhà chính cũng bắn như trụ, nhớ đi cùng lính', 'Đừng đuổi địch vào bệ hồi máu, đài pha lê phóng sét rất đau'];
function lobTips() { const n = performance.now(); if (n - (U.tipAt || 0) < 6000) return; U.tipAt = n; U.tipN = ((U.tipN ?? -1) + 1) % TIPS.length; lobTip(TIPS[U.tipN], 1); }
function lobTip(t, auto) { const e = U.root.querySelector('.mb-tipl'); if (!e) return; e.textContent = '💡 ' + t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); if (!auto) U.tipAt = performance.now(); }
const fxInit = () => ({ lobs: [], comets: [], parts: [], nums: [], decals: [], trails: [], slashes: [], falls: [], flashes: [], shot: new Map(), jobs: [], bolts: [], wisps: [], pops: [], rays: [], popT: {}, sfxT: {}, shakeT: 0, preC: [], preS: [] });
// Chỗ đứng: tướng của mình ở bục giữa, đồng đội bên trái, đối thủ bên phải
const SPOT = { me: [0, 1.9], mate: [[-1.75, 0.2], [-2.95, 1]], foe: [[1.2, -1.7], [2.3, -1.2], [3.35, -0.5]] };
async function syncLobby() {
  const me = U; let L = U.lob;
  if (!L) {
    if (U.lobWait) return; U.lobWait = true; let st; try { st = await stage(); } catch { return; } finally { me.lobWait = false; } if (U !== me || U.mode !== 'pick') return;
    U.st = st; U.dpr = Math.min(2, devicePixelRatio || 1); Object.assign(U, fxInit(), { heroes: [] }); L = U.lob = { units: new Map(), dummy: null, wear: null, hurt: 0 }; st.lobby(true, U.W, U.H, U.dpr); fitLobby(); U.root.querySelector('.mb-lview').append(st.renderer.domElement);
    L.dummy = st.unit('mel', 1, true); L.dz = { x: 1.85, z: 2.6, hit: 0 }; U.raf = requestAnimationFrame(lobFrame); U.last = 0;
    U.root.querySelector('.mb-lview').addEventListener('pointerdown', lobTap);
  }
  const g = U.g, s = U.s, my = g.picks[U.seat], v = my ? my.team : 0, seen = new Set(), n = [0, 0], used = [new Set(), new Set(), new Set()]; U.v = v;
  const put = (key, hero, team, o) => {
    seen.add(key); used[team].add(hero); let u = L.units.get(key); const spot = o.me ? SPOT.me : team === v ? SPOT.mate[n[0]++] : SPOT.foe[n[1]++]; if (!spot) { seen.delete(key); return; }
    if (!u || u.k !== hero || u.team !== team) { u?.m.remove(); u = { m: U.st.unit(hero, team, true), k: hero, team, D: HEROES[hero], x: spot[0], z: spot[1], a: Math.PI / 2, walk: 0, mv: 0, swing: 0, air: 0, born: performance.now(), ix: L.units.size }; L.units.set(key, u); burst('star', spot[0], 1, spot[1] + 0.4, 10, [GOLD, CREAM], { v: 3.5, up: 4, s: 0.4 }); decal('ring', spot[0], spot[1], 0.3, 1.8, TEAM[team].map(rgb)[0], 0.5, -1); }
    Object.assign(u, o, { x: spot[0], z: spot[1], hx: spot[0], hz: spot[1], hy: o.me ? 0.3 : 0.06 });
  };
  const od = g.picks.map((x, i) => i).filter((i) => g.picks[i] && s.seats[i]).sort((a, b) => (b === U.seat) - (a === U.seat));
  if (!my && od.length) od.sort((a, b) => g.picks[a].team - g.picks[b].team);
  od.forEach((i, q) => { const x = g.picks[i], p = s.seats[i]; put('s' + i, x.hero, x.team, { seat: i, me: i === U.seat || (!my && !q), who: i === U.seat ? 'Bạn' : p.name, ok: x.ok && !p.isBot, bot: p.isBot, ghost: false, off: !p.connected }); });
  for (const t of g.ffa ? [0, 1, 2] : [0, 1]) for (let c = od.filter((i) => g.picks[i].team === t).length; c < g.size; c++) { const hero = HKEYS.filter((h) => !used[t].has(h))[[1, 0, 4][t]] || HKEYS.find((h) => !used[t].has(h)); put('g' + t + c, hero, t, { seat: -1, who: 'Trống', ghost: true, ok: false, me: false }); } // chỗ trống: bóng mờ
  for (const [key, u] of L.units) if (!seen.has(key)) { u.m.remove(); L.units.delete(key); }
  U.heroes = [...L.units.values()]; U.heroes.forEach((u, i) => { u.ix = i; }); L.me = U.heroes.find((u) => u.me); U.me = L.me ? L.me.ix : 0; U.play = false;
  const tg = U.root.querySelector('.mb-tags'); tg.innerHTML = U.heroes.map((u) => `<div class="t${u.team} ${u.me ? 'me' : ''} ${u.ghost ? 'gh' : ''}"><b>${esc(u.who)}</b><i>${u.ghost ? '' : u.ok ? '✅ Sẵn sàng' : u.bot ? '🤖 Bot' : u.off ? 'Mất mạng' : u.D.name}</i><p></p></div>`).join('') + '<div class="dm"><b></b><i></i></div>'; U.heroes.forEach((u, i) => { u.tag = tg.children[i]; if (u.said && performance.now() < u.said[1]) { u.tag.lastElementChild.textContent = u.said[0]; u.tag.classList.add('say'); } }); L.dtag = tg.lastElementChild;
}
function fitLobby() { const st = U.st; if (!st) return; const side = U.W * 0.395; st.mid = (U.W - side) / 2 / U.W + 0.005; st.lobby(true, U.W, U.H, U.dpr); }
/** Lời nói nổi trên đầu tướng */
function say(seat, t) { const u = U.heroes?.find((q) => q.seat === seat); if (!u || !u.tag) return; u.said = [String(t).slice(0, 60), performance.now() + 3200]; u.tag.lastElementChild.textContent = u.said[0]; u.tag.classList.add('say'); setTimeout(() => { if (u.said && performance.now() >= u.said[1] - 60) u.tag?.classList.remove('say'); }, 3250); }
function lobTap(e) {
  const p = local(e), L = U.lob; if (!L) return; const hit = (x, y, z, r) => { const q = U.st.lobbyAt(x, y, z); return hyp(q.x - p.x, (q.y - p.y) * 0.72) < r; }, R = U.H * 0.15;
  if (hit(L.dz.x, 0.9, L.dz.z, R * 0.8)) return lobHit(); const u = [...U.heroes].sort((a, b) => b.z - a.z).find((q) => hit(q.x, 1.4, q.z, R)); if (!u) return;
  if (u.me) return lobHit(); if (u.ghost) return lobTip('Chỗ này còn trống. Bấm mã phòng để mời thêm bạn');
  if (performance.now() - (U.tossT || 0) < 650) return; U.tossT = performance.now(); C.socket.emit('emote', { emoji: U.toss || TOSS[0], target: u.seat, throw: true });
}
function lobEmote(ev) {
  const from = U.heroes?.find((u) => u.seat === ev.seat); if (!from) return; if (!ev.throw) return say(ev.seat, ev.emoji);
  (ev.targets?.length ? ev.targets : [ev.target]).forEach((t) => { const to = U.heroes.find((u) => u.seat === t); if (to) toss(from, to, ev.emoji); });
}
function toss(a, b, emo, back = false) {
  const st = U.st, p = st.lobbyAt(a.x, 1.6, a.z), q = st.lobbyAt(b.x, 1.7, b.z), d = document.createElement('span'); d.className = 'mb-fly'; d.textContent = emo; U.root.querySelector('.mb-tags').append(d); a.act = [0, performance.now()]; a.swing = 0.0001; C.sfx.whoosh?.();
  const an = d.animate([{ transform: `translate(${p.x}px,${p.y}px) scale(.6)` }, { transform: `translate(${(p.x + q.x) / 2}px,${Math.min(p.y, q.y) - U.H * 0.2}px) scale(1.3) rotate(260deg)`, easing: 'ease-in' }, { transform: `translate(${q.x}px,${q.y}px) scale(1) rotate(520deg)` }], { duration: 620, easing: 'ease-out' });
  an.onfinish = () => { d.remove(); if (!U || !U.lob) return; const c = emo === '❄️' ? [CYAN, W0] : emo === '🌹' ? [RED, rgb('#ff9cc0')] : emo === '🩴' ? [HONEY, SEA] : [CREAM, rgb('#ff9cc0')]; burst('puff', b.x, 1.8, b.z + 0.6, 10, c, { v: 3, up: 2, g: 3, s: 0.8, l: 0.6, grow: 0.8 }); burst(emo === '🌹' ? 'heart' : 'drop', b.x, 1.8, b.z + 0.6, 12, c, { v: 4.5, up: 4, s: 0.4 }); b.ouch = performance.now(); b.got = (b.got || 0) + 1; C.sfx.knock?.(); say(b.seat, emo === '🌹' ? 'Cảm ơn nha 🥰' : ['Ui da 😵', 'Ê ê!', 'Dám ném hả 😤', 'Trúng rồi 😂'][b.got % 4]); if (b.bot && !back && Math.random() < 0.75) setTimeout(() => U?.lob && U.heroes.includes(b) && toss(b, a, TOSS[Math.floor(Math.random() * 3)], true), 700); };
}
/** Tướng của mình đánh cọc gỗ, mặc thử đồ thì thấy luôn công dụng của món đó */
function lobHit() {
  const L = U.lob, h = L?.me, now = performance.now(); if (!h || now - (L.hitT || 0) < 380 || h.demo) return; L.hitT = now; const w = L.wear, id = w && ITEMS[w].id, n = (L.n = (L.n || 0) + 1), big = id === 'kiem' && n % 4 === 0, zap = id === 'dien' && n % 4 === 0, D = L.dz; swing(h.ix, D.x, D.z);
  later(h.D.range < 3 ? 130 : 260, () => { const v = Math.round((h.D.atk + (w ? ITEMS[w].lv[2].atk || 0 : 0)) * (big ? 1.6 : 1) * rnd(0.95, 1.05)); effect({ k: 'hit', x: D.x, z: D.z, w: h.D.range < 3 ? 1 : 2, fx: h.x, fz: h.z, h: h.ix, f: big ? 1 : 0 }, null); lobDmg(v); if (zap) { zapFx([h.x, h.z, D.x, D.z, 3.1, 1.6, 1.4, 3.6], h.ix); lobDmg(FX.zap[2] + 3, 2); } });
  if (h.D.range >= 3) { const x0 = h.x, z0 = h.z; for (let i = 0; i < 8; i++) later(130 + i * 16, () => burst('spark', lerp(x0, D.x, i / 8), 1.2, lerp(z0, D.z, i / 8), 1, SHOT[h.k] || GOLD, { v: 0.4, up: 0.3, g: 0, s: 0.8, l: 0.2, add: 1 })); }
}
function lobDmg(v, s = 0) { const L = U.lob, D = L.dz; D.hit = performance.now(); L.sum = performance.now() - (L.sumT || 0) < 2600 ? L.sum + v : v; L.sumT = performance.now(); U.nums.push({ v, x: D.x + rnd(-0.3, 0.3), y: 1.7, z: D.z, c: [W0, GOLD, CYAN, ORANGE][s], s: s ? 0.36 : 0.32, t: 0 }); if (L.dtag) L.dtag.children[1].textContent = `${L.sum} sát thương`; }
function tryItem(i) {
  const L = U.lob, h = L?.me; if (!h) return; L.wear = i; L.n = 2; gotFx({ h: h.ix, i, lv: 3 }); const id = ITEMS[i].id, D = L.dz;
  if (id === 'gay' || id === 'sach' || id === 'kem') later(500, () => { demoSkill(0); if (id !== 'sach') later(620, () => (id === 'gay' ? starFx : frostFx)(D.x, D.z)); }); else if (id === 'bua') { later(400, lobHit); later(850, lobHit); later(1300, () => { crackFx(D.x, D.z); lobDmg(60, 3); }); } else if (id === 'tieu') { later(500, lobHit); later(650, () => pepperFx(D.x, D.z)); } else if (id === 'rua') later(500, () => { h.shellT = performance.now() + 3000; }); else if (id === 'giap') later(500, () => { thornFx(h.x, h.z, D.x, D.z); lobDmg(12, 3); }); else if (id === 'giay') later(400, () => { h.demo = ['run', performance.now(), 1500]; }); else if (id !== 'tim' && id !== 'lua') { later(500, lobHit); later(1000, lobHit); }
}
function demoSpell(i) {
  const h = U.lob?.me; if (!h) return; const D = U.lob.dz, x = h.x, z = h.z; if (i === 0) { h.demo = ['hop', performance.now(), 900]; }
  spellFx({ h: h.ix, s: i, x, z, tx: i > 3 ? D.x : x + (i ? 0 : -1.5), tz: i > 3 ? D.z : z }); if (i === 3) h.bubT = performance.now() + 2500; if (i === 4) for (let q = 0; q < 6; q++) later(300 + q * 380, () => { lobDmg(10, 3); burst('flame', D.x, 1, D.z, 3, W0, { v: 1, up: 3, g: 0, s: 0.6, l: 0.5 }); }); h.x = x; h.z = z;
}
function demoSkill(i) {
  const L = U.lob, h = L?.me, now = performance.now(); if (!h || h.demo) return; C.sfx.pop(); const D = L.dz, dx = D.x - h.x, dz = D.z - h.z, l = hyp(dx, dz), H = h.k, S = h.D.sk[i], sp = S.kind === 'spot', v = skDmg(H, i, S.kind === 'spot' && i === 2 ? 2 : 4), go = (k, o = {}) => effect({ k, x: D.x, z: D.z, r: Math.min(2, S.w || 2), ...o }, null), hit = (ms, k, o, n = v) => later(ms, () => { go(k, o); if (n) lobDmg(n, 1); });
  h.face = [Math.atan2(dz, dx), now + 700]; castFx({ h: h.ix, i, x: h.x, z: h.z, ax: sp ? dx : dx / l, az: sp ? dz : dz / l });
  const dash = () => { h.demo = ['dash', now, 700, dx, dz]; }, leap = () => { h.demo = ['leap', now, 900, dx, dz]; }, fly = (k, t = 300) => { const N = 10; for (let q = 0; q < N; q++) later(60 + (q / N) * t, () => { const a = q / N; flash(h.x + dx * a, 1.2, h.z + dz * a, 1.5, k === 'fish' ? SEA : k === 'carrot' ? CARROT : HOT, 0.12); burst(k, h.x + dx * a, 1.2, h.z + dz * a, 1, W0, { v: 0.3, up: 0.4, g: 0, s: 1.1, l: 0.16 }); }); };
  const X = `${H}${i}`; ({ heo0: () => { dash(); hit(230, 'ram', { ax: dx / l, az: dz / l }); }, heo1: () => { h.bubT = now + 1200; h.auraT = [134217728, now + 1200]; later(1200, () => { effect({ k: 'slam', x: h.x, z: h.z, r: 2.4, k2: 11 }, null); lobDmg(v, 1); }); }, heo2: () => { leap(); hit(600, 'slam', { k2: 0 }); }, meo0: () => { fly('fish'); hit(380, 'splash', { k2: 0 }); }, meo1: () => { h.demo = ['hop', now, 800]; later(700, lobHit); }, meo2: () => { for (let q = 0; q < 5; q++) hit(200 + q * 320, 'drop', {}, v); }, tho0: () => { fly('carrot'); hit(380, 'splash', { k2: 1 }); }, tho1: () => { U.nums.push({ v, x: h.x, y: 2.6, z: h.z, c: GREEN, s: 0.4, t: 0, p: 1 }); }, tho2: () => { for (let q = 0; q < 4; q++) later(200 + q * 400, () => { decal('zone', h.x, h.z, 1.2, 2, GREEN, 0.6, 0.8); burst('carrot', h.x + rnd(-1, 1), 0.4, h.z + rnd(-0.6, 0.6), 3, W0, { v: 1, up: 4, g: 6, s: 0.9 }); U.nums.push({ v, x: h.x, y: 2.6, z: h.z, c: GREEN, s: 0.36, t: 0, p: 1 }); }); }, gau0: () => hit(420, 'slam', { k2: 4 }), gau1: () => { h.bubT = now + 2800; }, gau2: () => hit(420, 'splash', { k2: 2 }), cao0: () => { fly('flame'); hit(380, 'boom'); }, cao1: () => { h.auraT = [16777216, now + 1200]; for (let q = 0; q < 3; q++) later(1200 + q * 260, () => { fly('flame', 260); hit(330, 'splash', { k2: 7 }); }); }, cao2: () => hit(700, 'slam', { k2: 3 }), soc0: () => { dash(); hit(230, 'hit', { w: 1, fx: h.x, fz: h.z }); }, soc1: () => { h.hideT = now + 1500; later(1600, lobHit); }, soc2: () => { leap(); hit(600, 'slam', { k2: 1 }); },
    vit0: () => { ray(h, D, GOLD, 0.25, 0.5); hit(120, 'splash', { k2: 3, big: 1 }); }, vit1: () => { hit(420, 'slam', { k2: 9 }); for (let q = 0; q < 4; q++) later(700 + q * 170, () => { swing(h.ix, D.x, D.z); later(150, () => { effect({ k: 'hit', x: D.x, z: D.z, w: 6, h: h.ix, fx: h.x, fz: h.z }, null); lobDmg(h.D.atk); }); }); }, vit2: () => { fly('egg', 380); hit(460, 'boom', { k2: 1 }); },
    coc0: () => { U.rays.push({ h, x: D.x, z: D.z, t: 0, l: 0.45, tong: 1 }); hit(180, 'splash', { k2: 6 }); }, coc1: () => { h.auraT = [67108864, now + 1300]; later(1300, () => { effect({ k: 'slam', x: h.x, z: h.z, r: 2.6, k2: 12 }, null); lobDmg(v, 1); }); }, coc2: () => { h.bubT = now + 2500; later(200, () => effect({ k: 'slam', x: h.x, z: h.z, r: 2.6, k2: 6 }, null)); later(220, () => lobDmg(v, 1)); },
    nhim0: () => { for (let q = -2; q <= 2; q++) { const a = Math.atan2(dz, dx) + q * 0.22; ray(h, { x: h.x + Math.cos(a) * 3, z: h.z + Math.sin(a) * 3 }, QUILL, 0.22, 0.2); } hit(160, 'splash', { k2: 4 }); }, nhim1: () => { h.spinT = now + 1900; h.demo = ['dash', now, 1900, dx, dz]; for (let q = 0; q < 4; q++) hit(350 + q * 330, 'hit', { w: 1, fx: h.x, fz: h.z }); }, nhim2: () => hit(520, 'slam', { k2: 7 }),
    cut0: () => { fly('puff', 380); hit(420, 'splash', { k2: 5 }); }, cut1: () => { hit(260, 'slam', { k2: 10 }); L.ice = now + 260; }, cut2: () => { for (let q = 0; q < 5; q++) later(q * 260, () => { burst('flake', D.x, 2.2, D.z, 8, [ICE, W0], { v: 3, up: 0.6, g: 4, s: 0.5, l: 0.6, r0: 0.8 }); lobDmg(v, 1); }); later(1400, () => effect({ k: 'slam', x: D.x, z: D.z, r: 2, k2: 8 }, null)); } })[X]?.();
}
function lobFrame() {
  if (!U || U.mode !== 'pick' || !U.lob) return; U.raf = requestAnimationFrame(lobFrame); const now = performance.now(), dt = Math.min(0.05, U.last ? (now - U.last) / 1000 : 0.016); U.last = now; if (U.sumEl && now - (U.drawn || 0) < 60) return; U.drawn = now; // đang xem bảng tổng kết thì vẽ thưa cho nhẹ
  const st = U.st, L = U.lob, low = st.low, fx = st.fx, top = st.top; st.lobbyLook(); low.begin(); fx.begin(); top.begin(); U.jobs = U.jobs.filter(([t, fn]) => { if (now < t) return true; fn(); return false; });
  const won = U.sumEl && U.g.sum ? U.g.sum.win : -1;
  U.heroes.forEach((h, t) => {
    let run = 0, fl = 0, jump = 0, a = h.face && now < h.face[1] ? h.face[0] : Math.PI / 2 - (h.me ? 0 : clamp(h.hx * 0.08, -0.35, 0.35)); h.x = h.hx; h.z = h.hz; let y = h.hy;
    if (h.demo) { const [k, t0, len, dx, dz] = h.demo, q = (now - t0) / len; if (q >= 1) h.demo = null; else if (k === 'dash') { const w = Math.sin(Math.min(1, q * 1.05) * Math.PI) ** 0.8 * 0.72; h.x += dx * w; h.z += dz * w; if (q < 0.45) { fl = 4; if (Math.random() < 0.6) burst('puff', h.x, 0.5, h.z, 1, CREAM, { v: 1, up: 1, g: 0, s: 0.8, l: 0.35, a: 0.8 }); } else run = 0.6; } else if (k === 'leap') { const w = q < 0.7 ? q / 0.7 : 1 - (q - 0.7) / 0.3; h.x += dx * w * 0.9; h.z += dz * w * 0.9; if (q < 0.66) { fl = 8; jump = q / 0.66; y += Math.sin(jump * Math.PI) * 1.4; } } else if (k === 'hop') { h.x += -1.5 * Math.sin(q * Math.PI); run = 0.8; a = q < 0.5 ? Math.PI : 0; } else if (k === 'run') { h.x += Math.sin(q * 12.566) * 1.3; run = 1; a = Math.cos(q * 12.566) > 0 ? 0 : Math.PI; } }
    const cheer = (h.ok && !h.demo && !h.swing) || won === h.team; if (cheer) y += Math.abs(Math.sin(now / 190 + t)) * (won === h.team ? 0.35 : 0.14); if (won >= 0 && won !== h.team) h.sad = 1; else h.sad = 0;
    h.a = angLerp(h.a, a, 0.35); h.walk += run * 9 * dt * 2.3; if (now < (h.spinT || 0)) fl |= 2097152; if (h.auraT && now < h.auraT[1]) fl |= h.auraT[0]; const lx = pose(h, now, dt, run, fl, jump, 0, 0), m = h.m, q = (now - (h.born || 0)) / 260, k = q < 1 ? 0.4 + 0.6 * ease(q) : 1, hit = h.ouch && now - h.ouch < 260 ? Math.sin(((now - h.ouch) / 260) * Math.PI) : 0;
    m.g.position.set(h.x + Math.cos(h.a) * lx, y, h.z + Math.sin(h.a) * lx); m.g.rotation.y = Math.PI / 2 - h.a; const sc = (h.me ? 0.84 : 0.68) * k; m.g.scale.set(sc * (1 + hit * 0.18), sc * (1 - hit * 0.22), sc * (1 + hit * 0.18)); if (cheer) { m.p.armL.rotation.x = m.p.armR.rotation.x = -2.6 + Math.sin(now / 150 + t) * 0.3; } if (h.sad) { m.p.head.rotation.x = 0.45; }
    m.flash(hit > 0.5, h.ghost || now < (h.hideT || 0)); const c = TEAM[h.team].map(rgb)[0];
    if (!h.me) low.flat('ring', h.x, h.z, 2.5, 2.5, c, h.ghost ? 0.35 : 0.9, 0, 0.12); if (h.ok) low.flat('ring', h.hx, h.hz, 3 + 0.15 * Math.sin(now / 200), 3 + 0.15 * Math.sin(now / 200), GREEN, -0.8, 0, 0.12);
    if (now < (h.bubT || 0)) { fx.add('bub', h.x, 1.35 + y, h.z, 3.4, 3.4, rgb('#ffd9a0'), 0.8); }
    if (h.me) { const ic = [], g = (now - (L.ice || -9e9)) / 1000; if (g > 0 && g < 1.7) for (let q = -1; q <= 1; q++) ic.push([L.dz.x - 0.5 - q * 0.45, L.dz.z + 0.35 + q * 0.75, 0.62, Math.max(0.03, clamp(g / 0.16, 0, 1) * clamp((1.7 - g) / 0.25, 0, 1)), q * 1.7]); U.st.prop('icew', ic, 1); }
    if (h.me && now < (h.auraT?.[1] || 0)) { if (h.auraT[0] === 67108864) fx.add('bub', h.x, 1.6 + y, h.z, 3.9, 3.8, FROG, 0.5); else if (h.auraT[0] === 16777216) for (let q = 0; q < 3; q++) { const b = now / 420 + q * 2.094, wx = h.x + Math.cos(b) * 1.5, wz = h.z + Math.sin(b) * 1.5; fx.add('soft', wx, 1.6 + y, wz, 1.5, 1.5, HOT, -0.7); fx.add('flame', wx, 1.7 + y, wz, 0.95, 1.15, W0, 1); } else for (let q = 0; q < 6; q++) { const b = now / 500 + q * 1.047; fx.add('drop', h.x + Math.cos(b) * 1.2, 1 + y + 0.4 * Math.sin(now / 200 + q), h.z + Math.sin(b) * 1.2, 0.5, 0.5, MUD, 1); } }
    if (h.me && L.wear != null) { const w = [[L.wear, 3]]; worn(h, h.x, h.z, w, (L.n % 4 === 3 ? 16384 | 32768 : 0) | 65536, fx, low, now, run, true, y); if (ITEMS[L.wear].id === 'lua') { const D = L.dz; fx.add('flame', D.x + 0.2, 0.8, D.z + 0.35, 0.8, 0.9 + 0.1 * Math.sin(now / 60), W0, 1); if (now - (L.burnT || 0) > 700) { L.burnT = now; lobDmg(18, 3); } } }
    if (h.tag) { const P = st.lobbyAt(h.hx, ({ tho: 3.55, cao: 3.4, soc: 2.85, coc: 3.05, cut: 3.15 }[h.k] || 2.9) * (h.me ? 0.86 : 0.72) + h.hy, h.hz); h.tag.style.transform = `translate(${P.x.toFixed(1)}px,${P.y.toFixed(1)}px) translate(-50%,-100%)`; }
  });
  const D = L.dz, u = L.dummy, hq = now - D.hit < 220 ? Math.sin(((now - D.hit) / 220) * Math.PI) : 0; u.g.position.set(D.x + hq * 0.12, 0.06, D.z); u.g.rotation.y = -0.55; u.g.scale.setScalar(0.86); u.body.rotation.set(-hq * 0.5, 0, 0); u.body.scale.set(1 + hq * 0.12, 1 - hq * 0.14, 1 + hq * 0.12); u.flash(hq > 0.4); low.flat('soft', D.x, D.z, 1.3, 1.3, DARK, 0.35, 0, 0.1); if (L.dtag) { const P = st.lobbyAt(D.x, 1.42, D.z); L.dtag.style.transform = `translate(${P.x.toFixed(1)}px,${P.y.toFixed(1)}px) translate(-50%,-100%)`; }
  if (Math.random() < 0.12) burst('spark', rnd(-5, 5), rnd(0, 1), rnd(-3, 1), 1, [GOLD, CYAN, rgb('#ff9cc0')], { v: 0.3, up: 1.2, g: -0.3, s: 0.28, l: 2.6, add: 1 }); // đom đóm
  drawFx(dt, now, low, fx, top); low.end(); fx.end(); top.end(); st.lobbyDraw(now / 1000);
}

// ---------- Vào trận ----------
function stopFight() { U.shop = null; U.info = null; if (U.lob) { U.lob.units.forEach((u) => u.m.remove()); U.lob.dummy?.remove(); U.lob = null; U.st.lobby(false); U.heroes = null; } U.pickEl = null; cancelAnimationFrame(U.raf); clearInterval(U.iv); U.units?.forEach((u) => u.m.remove()); U.heroes?.forEach((h) => h && h.m.remove()); U.units = null; U.heroes = null; U.id = 0; }
/** Tên hiện khi hạ gục: người thật thì gọi tên, bot thì gọi tên tướng */
function who(ix) { const i = U.g.order[ix], p = U.s.seats[i]; return p && !p.isBot ? p.name : HEROES[U.g.picks[i].hero].name; }
/** Địch nấp bụi hoặc tàng hình: máy mình coi như không thấy */
const unseen = (q, t) => U.play && U.heroes[t].team !== U.v && (q[10] & 256) > 0;
const foesOf = (s) => s.h.map((q, t) => [q, t]).filter(([q, t]) => U.heroes[t] && U.heroes[t].team !== U.v && q[8] <= 0 && !(q[10] & 8) && !unseen(q, t));
async function startFight() {
  stopFight(); const me = U, id = U.g.id; U.mode = 'fight'; U.id = id;
  const od = U.g.order, play = od.includes(U.seat), mi = play ? od.indexOf(U.seat) : Math.max(0, od.findIndex((i) => U.g.picks[i].team === 0)), { hero, team: v, sp = [], ru = null } = U.g.picks[od[mi]], D = HEROES[hero]; // người xem đi theo một tướng đội xanh
  const ffa = !!U.g.ffa, map = mapOf(ffa); U.root.classList.remove('mb-out'); Object.assign(U, fxInit(), { v, ffa, map, rot0: map.rot(v), cam: null, peek: null, outAt: 0, annQ: [], annBy: null, strk: [], gone: [], mark: -1, mbg: null, me: mi, sp, ru, kitOf: null, D, hero, play, N: od.length, size: U.g.size, snaps: [], units: new Map(), heroes: [], fxMax: -1, casts: [], castN: 0, q: Date.now(), joy: { x: 0, z: 0, id: null }, atk: 0, atkT: 0, aim: null, pred: null, hist: [], lat: 60, off: null, delay: 0.08, nextAtk: 0, tgt: 0, tgtT: 0, preA: 0, over: -1, coach: 0, last: 0, mot: null, qd: null, err: { x: 0, z: 0 }, lvl: 0, sent: 0, fps: 60, slowT: 0, seen: performance.now() });
  try { if (localStorage.getItem('tlc:mobaCoach2')) U.coach = 99; } catch { /* không sao */ }
  const sk = (i) => `<span class="mb-pip mb-p${i}"></span><button class="mb-btn mb-s${i}" data-i="${i}"><img src="${IMG}ic_${D.sk[i].icon}.webp" alt=""><i class="mb-cd"></i><b></b></button><button class="mb-up mb-u${i} hidden" data-i="${i}" aria-label="Nâng ${D.sk[i].name}">＋</button>`;
  const spb = (j) => (SPELLS[sp[j]] ? `<button class="mb-btn mb-sp mb-e${j}" data-j="${j}" aria-label="${SPELLS[sp[j]].name}"><img src="${pic('sp_' + SPELLS[sp[j]].id)}" alt=""><i class="mb-cd"></i><b></b></button>` : '');
  U.root.innerHTML = `<div class="mb-view"></div><div class="mb-pad"></div>
    <canvas class="mb-mini"></canvas><div class="mb-ppl"></div><div class="mb-feed"></div>
    <div class="mb-hud"><span class="mb-score">${map.fruits.length === 3 ? '<b class="t0">0</b><b class="t1">0</b><b class="t2">0</b>' : `<b class="t${v}">0</b><u>vs</u><b class="t${1 - v}">0</b>`}</span><span class="mb-time">0:00</span><span class="mb-kda">0/0/0</span><span class="mb-net"></span></div>
    <button class="mb-zoom" aria-label="Đổi tầm nhìn gần xa">🔍</button><button class="mb-tab" aria-label="Bảng điểm, chỉ số và chiêu">📊</button><button class="mb-exit mb-quit">⬅ Thoát</button>
    <div class="mb-joy"><i></i></div>
    ${U.play ? `<div class="mb-ctl"><button class="mb-btn mb-atk"><img src="${IMG}ic_atk.webp" alt=""></button>${sk(0)}${sk(1)}${sk(2)}${spb(0)}${spb(1)}</div><button class="mb-home" aria-label="Về nhà"><img src="${IMG}ic_home.webp" alt=""><span></span></button><div class="mb-cancel">✕ Thả vào đây để huỷ</div><div class="mb-buy"><span class="mb-lv">1</span><button class="mb-shop"><img src="${IMG}it_xu.webp" alt="Vàng, chạm để mở cửa hàng"><b>0</b></button><button class="mb-sug hidden"><img alt=""><span></span></button>${ru ? `<img class="mb-gem" src="${pic('ru_' + RUNES[ru[0]].id)}" alt="${RUNES[ru[0]].name}">` : ''}</div>` : '<div class="mb-watch">👀 Đang xem</div>'}
    <div class="mb-ann"></div><div class="mb-coach hidden"></div><div class="mb-tip"></div><div class="mb-big"></div><div class="mb-dead hidden"></div><div class="mb-wait hidden">Đang vào sân…</div>${versus(od)}`; const t0 = performance.now(); C.sfx.gong?.();
  const vsOff = () => { const e = U?.root.querySelector('.mb-vs'); if (!e || U.id !== id) return; if (!U.go && performance.now() - t0 < 9000) return setTimeout(vsOff, 150); e.classList.add('off'); setTimeout(() => e.remove(), 450); }; setTimeout(vsOff, 2900);
  const $ = (q) => U.root.querySelector(q);
  U.el = { time: $('.mb-time'), kills: [...U.root.querySelectorAll('.mb-score b')], ppl: $('.mb-ppl'), net: $('.mb-net'), joy: $('.mb-joy'), knob: $('.mb-joy i'), sk: [0, 1, 2].map((i) => $('.mb-s' + i)), sp: [0, 1].map((i) => $('.mb-e' + i)), atk: $('.mb-atk'), home: $('.mb-home'), cancel: $('.mb-cancel'), lv: $('.mb-lv') || document.createElement('i'), ann: $('.mb-ann'), coach: $('.mb-coach'), tip: $('.mb-tip'), big: $('.mb-big'), dead: $('.mb-dead'), wait: $('.mb-wait'), mini: $('.mb-mini'), up: [0, 1, 2].map((i) => $('.mb-u' + i)), pip: [0, 1, 2].map((i) => $('.mb-p' + i)), gold: $('.mb-shop b'), shop: $('.mb-shop'), sug: $('.mb-sug'), feed: $('.mb-feed'), kda: $('.mb-kda'), gem: $('.mb-gem') || document.createElement('i') };
  C.fast.onSnap(onSnap); wireControls($);
  const st = await stage(); if (U !== me || U.id !== id) return;
  const bed = st.arena(ffa); await Promise.race([bed, new Promise((r) => setTimeout(r, 6000))]); if (U !== me || U.id !== id) return;
  U.st = st; st.side(v); st.lite = 0; try { st.zoom = [0, 1, 2].includes(+localStorage.getItem('tlc:mobaZoom') - 1) ? +localStorage.getItem('tlc:mobaZoom') - 1 : 1; } catch { /* không sao */ } U.dpr = Math.min(2, devicePixelRatio || 1); $('.mb-view').append(st.renderer.domElement); U.fit();
  U.heroes = od.map((i) => U.g.picks[i]).map((p, ix) => ({ ix, m: st.unit(p.hero, p.team), k: p.hero, team: p.team, D: HEROES[p.hero], ru: p.ru, who: who(ix), x: 0, z: 0, a: 0, walk: 0, mv: 0, swing: 0, seen: false }));
  U.el.ppl.innerHTML = U.heroes.map((h, i) => [h, i]).filter(([, i]) => i !== mi).sort(([a], [b]) => (b.team === v) - (a.team === v)).map(([h, i]) => `<span class="t${h.team} ${h.team === v ? 'al' : ''}" data-i="${i}"><img src="${IMG}hero_${h.k}.webp" alt="${esc(h.who)}"><i><u></u></i><b></b></span>`).join(''); U.faces = U.heroes.map((h) => { const im = new Image(); im.src = `${IMG}hero_${h.k}.webp`; return im; });
  U.raf = requestAnimationFrame(frame); U.iv = setInterval(hudSlow, 125);
}

/** Màn giới thiệu hai đội trước khi mở sân */
function versus(od) {
  const row = (t) => od.map((i, ix) => [U.g.picks[i], i, ix]).filter(([p]) => p.team === t).map(([p, i, ix], n) => { const q = U.s.seats[i]; return `<div class="${i === U.seat ? 'me' : ''}" style="animation-delay:${0.15 + n * 0.12}s"><img src="${IMG}hero_${p.hero}.webp" alt=""><b>${i === U.seat ? 'Bạn' : q && !q.isBot ? esc(q.name) : 'Bot'}</b><i>${HEROES[p.hero].name}</i><span>${(p.sp || []).map((x) => `<img src="${pic('sp_' + SPELLS[x].id)}" alt="${SPELLS[x].name}">`).join('')}${p.ru ? `<img src="${pic('ru_' + RUNES[p.ru[0]].id)}" alt="${RUNES[p.ru[0]].name}">` : ''}</span></div>`; }).join('');
  return U.g.ffa ? `<div class="mb-vs three">${[0, 1, 2].map((t) => `<div class="s${t}">${row(t)}</div>`).join('')}</div>` : `<div class="mb-vs"><div class="s0">${row(0)}</div><strong>VS</strong><div class="s1">${row(1)}</div></div>`;
}

// ---------- Nhận hình trận ----------
function onSnap(d) {
  if (!U || U.mode !== 'fight' || !d || d.g !== U.id || !d.s) return;
  const now = performance.now(), L = U.snaps, pv = L[L.length - 1]; if (pv && d.n <= pv.n) return;
  if (d.s.h[0].length < 21 && !pv) return; // khung gọn thiếu vàng, chiêu, đồ: ghép từ khung trước
  const s = d.s.h[0].length < 21 ? { ...d.s, h: d.s.h.map((q, t) => [...q.slice(0, 16), ...pv.s.h[t].slice(16, 20), q[16]]) } : d.s;
  U.seen = now;
  const o = now / 1000 - s.t, first = U.off == null;
  if (first || Math.abs(o - U.off) > 1) { U.off = o; U.jit = 0.02; } else { U.jit = lerp(U.jit, Math.abs(o - U.off), 0.06); U.off = o < U.off ? lerp(U.off, o, 0.3) : lerp(U.off, o, 0.02); }
  if (L.length) U.gap = lerp(U.gap || 0.05, clamp(s.t - L[L.length - 1].s.t, 0.02, 0.4), 0.08);
  L.push({ n: d.n, s, m: new Map(s.m.map((x) => [x[0], x])), sh: new Map(s.s.map((x) => [x[0], x])) }); while (L.length > 30) L.shift();
  const me = s.h[U.me], ts = d.e && d.e[C.playerId()];
  if (ts && ts !== U.lastTs) { U.lastTs = ts; const r = now - ts; if (r >= 0 && r < 3000) U.lat = lerp(U.lat, r, 0.12); }
  if (C.isHost()) U.lat = 17;
  if (first) U.fxMax = Math.max(0, ...s.e.map((e) => e.id)); U.castN = Math.max(U.castN, me[15]); U.casts = U.casts.filter((c) => c[0] > me[15]);
  for (const e of s.e) if (e.id > U.fxMax) { U.fxMax = e.id; effect(e, s); }
  // So vị trí mình đoán lúc đó với vị trí thật của máy chủ
  if (U.play) {
    const mot = motOn(now), lock = me[8] > 0 || (me[10] & (1 | 128)) || ((me[10] & 12) && !mot); if (me[8] > 0 || (me[10] & 129)) U.mot = null;
    if (!U.pred || lock) U.lock = lock ? now : U.lock;
    if (!U.pred) U.pred = { x: me[0], z: me[1] };
    const t0 = now - U.lat, H = U.hist; let h = null; for (let i = H.length - 1; i >= 0; i--) if (H[i].t <= t0) { h = H[i]; break; }
    if (h && !lock && !mot && now - (U.lock || 0) > U.lat + 60 && now - (U.hopT || -9e9) > U.lat + 160) { // sai lệch nhỏ khi đang chạy là do lệch nhịp mạng: bỏ qua cho khỏi rung; lệch thật thì kéo về từ từ trong frame()
        const ex = me[0] - h.x, ez = me[1] - h.z, e = hyp(ex, ez), go = hyp(U.joy.x, U.joy.z) > 0.12; if (e > 3) { U.pred.x += ex; U.pred.z += ez; H.forEach((q) => { q.x += ex; q.z += ez; }); U.err.x = U.err.z = 0; } else { const free = go ? 0.3 : 0.06; U.err = e > free ? { x: ex * (1 - free / e), z: ez * (1 - free / e) } : { x: 0, z: 0 }; }
      } else if (lock || mot) U.err.x = U.err.z = 0;
  }
  if (s.over >= 0 && U.over < 0) { U.over = s.over; endShow(s.over); }
}
const latest = () => U.snaps[U.snaps.length - 1];
/** Mình đang tự lướt / nhảy theo đoán trước (tính cả lúc chờ máy chủ báo đã xong) */
const motOn = (now) => !!U.mot && now < U.mot.end + U.lat + 110;
const solids = () => { const s = latest()?.s; return U.st.builds.map((b, q) => ({ x: b.x, z: b.z, r: b.r, hp: s ? s.b[q] : 1 })).filter((b) => b.hp > 0).concat(s ? s.z.filter((z) => z[1] === 10 && z[2] !== U.v).map((z) => ({ x: z[3], z: z[4], r: z[5] })) : []); };

// ---------- Điều khiển ----------
const R_AIM = 62;
/** Bấm chưa được: chính nút đó lắc; lý do nào chưa thấy trên nút thì hiện chữ nhỏ sát nút. Không bao giờ hiện giữa màn hình */
const SHAKE = '-';
function nope(b, why) {
  C.sfx.error?.(); if (!b) return; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); if (!why || why === SHAKE) return;
  let x = b.offsetWidth / 2, y = 0; for (let e = b; e && e !== U.root; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
  const e = U.el.tip, up = y > 60; e.textContent = why; const w = e.offsetWidth / 2 + 8; e.style.left = clamp(x, w, U.W - w) + 'px'; e.style.top = (up ? y - 6 : y + b.offsetHeight + 6) + 'px'; e.style.setProperty('--ty', up ? '-100%' : '0%'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
}
function coachDone(k) { if (U.coach < COACH.length && COACH[U.coach][0] === k) { U.coach++; U.coachT = performance.now(); if (U.coach >= COACH.length) try { localStorage.setItem('tlc:mobaCoach2', '1'); } catch { /* không sao */ } } }
/** Phép bổ trợ: vì sao chưa dùng được */
function whySpell(j) {
  const L = latest(); if (!L) return 'Đang vào sân…'; const h = L.s.h[U.me], S = SPELLS[U.sp[j]]; if (h[8] > 0) return SHAKE;
  if (h[9][3 + j] > 0.15) return SHAKE; if (h[10] & 1) return 'Đang choáng'; if (h[10] & (4 | 8)) return SHAKE;
  if (S.need && !foesOf(L.s).some(([q]) => hyp(q[0] - U.pred.x, q[1] - U.pred.z) < S.r + 0.3)) return 'Chưa có tướng địch gần'; return null;
}
function castSpell(j, aim) {
  const why = whySpell(j); if (why) return nope(U.el.sp[j], why); const S = SPELLS[U.sp[j]], h = U.heroes[U.me], p = U.pred; let x = 0, z = 0;
  if (S.dir) { const J = U.joy, l = hyp(J.x, J.z); [x, z] = aim ? [aim.x, aim.z] : l > 0.2 ? [(J.x / l) * S.r, (J.z / l) * S.r] : [Math.cos(h.a) * S.r, Math.sin(h.a) * S.r]; }
  if (U.casts.some((c) => c[1] === 4 + j)) return; U.casts.push([++U.castN, 4 + j, +x.toFixed(2), +z.toFixed(2)]); send(true); U.preS ||= []; U.preS[U.sp[j]] = performance.now();
  if (S.dir) { const ox = p.x, oz = p.z, sol = U.st.builds.map((b, q) => ({ x: b.x, z: b.z, r: b.r, hp: latest().s.b[q] })).filter((b) => b.hp > 0); p.x += x; p.z += z; stepMove(p, 0, 0, 0, 0.03, sol, U.map); U.hist = []; U.hopT = performance.now(); if (hyp(x, z) > 0.1) U.faceT = [Math.atan2(z, x), performance.now() + 260]; spellFx({ h: U.me, s: U.sp[j], x: ox, z: oz, tx: p.x, tz: p.z }); } else if (!S.need) spellFx({ h: U.me, s: U.sp[j], x: p.x, z: p.z, tx: p.x, tz: p.z });
  else U.preS[U.sp[j]] = 0; // chờ máy chủ báo trúng ai
}
function whyNot(i) { // lý do chưa dùng được chiêu, nói thẳng ra
  const L = latest(); if (!L) return 'Đang vào sân…'; const h = L.s.h[U.me], S = U.D.sk[i];
  if (h[8] > 0) return SHAKE;
  if (!h[18][i]) return h[6] < needLv(i, 1) ? `Cấp ${needLv(i, 1)} mới mở` : 'Lên cấp để học';
  if (h[9][i] > 0.06) return SHAKE;
  if (h[10] & 1) return 'Đang choáng'; if (h[10] & (4 | 8) || (U.mot && performance.now() < U.mot.end)) return SHAKE;
  return null;
}
/** Bấm hơi sớm (sắp hồi xong, đang lướt, sắp hết choáng): nhớ lại, được là ra chiêu ngay */
function soon(i) { const h = latest()?.s.h[U.me]; return !!h && h[8] <= 0 && h[18][i] > 0 && h[9][i] < 0.6; }
function autoAim(i) { // bấm nhanh: tự ngắm tướng địch, không có thì lính gần nhất
  const L = latest(), S = U.D.sk[i], p = U.pred, rg = S.range + 1.2; let b = null, bs = 1e9;
  if (S.run && S.icon !== 'meo2' && hyp(U.joy.x, U.joy.z) <= 0.2) { const f = foesOf(L.s).map(([q]) => [q[0] - p.x, q[1] - p.z]).sort((a, c) => hyp(...a) - hyp(...c))[0]; if (f && hyp(...f) < 7) return { x: -f[0], z: -f[1] }; } // chiêu né: đứng yên thì nhảy ra xa địch gần nhất
  if (S.run) { const j = U.joy; return hyp(j.x, j.z) > 0.2 ? { x: j.x * 9, z: j.z * 9 } : { x: Math.cos(U.heroes[U.me].a), z: Math.sin(U.heroes[U.me].a) }; } // Lướt: theo hướng đang chạy
  if (S.ally) L.s.h.forEach((q, t) => { const d = hyp(q[0] - p.x, q[1] - p.z), f = q[3] / q[4]; if (U.heroes[t].team === U.v && q[8] <= 0 && d < rg && f < 0.75 && f < bs) { bs = f; b = t === U.me ? { x: 0, z: 0 } : { x: q[0] - p.x, z: q[1] - p.z }; } }); // đồng đội yếu máu nhất
  if (!b) for (const [q] of foesOf(L.s)) { const dx = q[0] - p.x, dz = q[1] - p.z, d = hyp(dx, dz), sc = d + (q[3] / q[4]) * 3; if (d < rg && sc < bs) { bs = sc; b = { x: dx, z: dz }; } }
  if (!b && S.ally) return { x: 0, z: 0 };
  if (!b) { let bd = rg; for (const m of L.s.m) if (m[2] !== U.v && (m[2] < MOB || m[7] & 8 || !L.s.m.some((q) => q[2] !== U.v && q[2] < MOB && hyp(q[3] - p.x, q[4] - p.z) < rg))) { const dx = m[3] - p.x, dz = m[4] - p.z, d = hyp(dx, dz); if (d < bd) { bd = d; b = { x: dx, z: dz }; } } }
  return b || { x: Math.cos(U.heroes[U.me].a) * S.range * 0.7, z: Math.sin(U.heroes[U.me].a) * S.range * 0.7 };
}
function cast(i, aim) {
  const why = i < 3 && whyNot(i); if (why) { if (soon(i)) { U.qd = { i, aim, t: performance.now() + 700 }; return; } nope(U.el.sk[i], why); return; } if (i < 3) U.qd = null;
  const n = ++U.castN; U.casts.push([n, i, +aim.x.toFixed(2), +aim.z.toFixed(2)]); U.press = U.press || []; U.press[i] = performance.now(); send(true);
  if (i < 3) { const l = hyp(aim.x, aim.z), h = U.heroes[U.me], q = l > 0.05 ? [aim.x / l, aim.z / l] : [Math.cos(h.a), Math.sin(h.a)], sp = U.D.sk[i].kind === 'spot'; U.preC[i] = performance.now(); castFx({ h: U.me, i, x: U.pred.x, z: U.pred.z, ax: sp ? aim.x : q[0], az: sp ? aim.z : q[1] }); }
  if (i < 3) { // lao đi ngay trên máy mình, không đợi máy chủ
    const l = hyp(aim.x, aim.z), h = U.heroes[U.me], S = U.D.sk[i], ux = l > 0.05 ? aim.x / l : Math.cos(h.a), uz = l > 0.05 ? aim.z / l : Math.sin(h.a), sp = RUSH[U.hero + i], now = performance.now(), p = U.pred;
    if (sp) U.mot = { vx: ux * sp, vz: uz * sp, t0: now, end: now + (S.range / sp) * 1000, ram: U.hero === 'heo' }; else if (S.air) { const d = Math.min(l, S.range); U.mot = { x0: p.x, z0: p.z, ...(({ x, z }) => ({ x1: x, z1: z }))(U.map.clamp({ x: p.x + ux * d, z: p.z + uz * d })), t0: now, end: now + S.air * 1000, air: 1 }; }
    const b = U.el.sk[i]; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
  }
  if (i < 3) { coachDone('cast'); if (U.D.sk[i].kind !== 'self') U.faceT = [Math.atan2(aim.z, aim.x), performance.now() + 260]; }
}
/** Lệnh gửi lặp tới khi máy chủ nhận: 10+ nâng chiêu, 20+ mua, 60+ bán. Đang chờ lệnh y hệt thì bỏ qua cú bấm đúp */
function order(code) { if (U.casts.some((c) => c[1] === code)) return false; U.casts.push([++U.castN, code, 0, 0]); send(true); return true; }
function levelUp(i) {
  const h = latest()?.s.h[U.me]; if (!h) return; const why = whyNoUp(h[18], h[17], h[6], i); if (why) return nope(U.el.sk[i], why);
  if (!order(10 + i)) return; C.sfx.coin?.(); coachDone('up');
}
function buy(i) { const h = latest()?.s.h[U.me]; if (!h) return; const why = whyNoBuy(h[19], i, h[16]); if (why) return nope(U.shop ? U.shop.querySelector('[data-buy]') : U.el.sug, U.shop ? SHAKE : why); // trong cửa hàng lý do đã ghi sẵn dưới nút mua
  if (!order(20 + i)) return; const lv = lvOf(h[19], i); C.sfx.coin?.(); coachDone('shop'); }
function send(urgent) {
  if (!U.play || !U.snaps.length) return; U.sent = performance.now(); const j = U.joy;
  C.fast.input({ q: ++U.q, m: [+j.x.toFixed(2), +j.z.toFixed(2)], a: U.atk || performance.now() < U.atkT ? 1 : 0, c: U.casts.slice(0, 6) }, urgent);
}
const MK = [MIN.mel, MIN.ran, MIN.nam, MIN.cua];
/** Mục tiêu mà nút đánh sẽ nhắm (giống cách máy chủ chọn) để tướng ra đòn ngay, không đợi mạng */
function findTarget() {
  const s = latest()?.s, p = U.pred; if (!s || !p) return null; const me = s.h[U.me], R = U.D.range, atk = U.D.atk + U.D.atkL * (me[6] - 1) + U.I.atk, L = [];
  const add = (id, x, z, r, hp, hero, b, mob) => { const d = hyp(x - p.x, z - p.z) - r; if (d < R + CHASE) L.push({ id, x, z, r, hp, hero, b, mob, d }); };
  for (const [q, t] of foesOf(s)) add(t + 1, q[0], q[1], U.heroes[t].D.r, q[3], true);
  for (const m of s.m) if (m[2] !== U.v) { const q = U.units.get(m[0]); add(m[0], q ? q.x : m[3], q ? q.z : m[4], MK[m[1]].r, m[6] * MK[m[1]].hp, false, 0, m[1] > 1); }
  for (let t = 0; t < U.map.n; t++) { if (t === U.v) continue; const i = U.st.builds.findIndex((b, q) => b.team === t && s.b[q] > 0); if (i >= 0) { const b = U.st.builds[i]; add(U.N + 1 + i, b.x, b.z, b.r, s.b[i], false, 1); } } // chỉ công trình ngoài cùng còn đứng mới đánh được
  return L.sort((a, b) => aimScore(a, R, atk, U.tgt) - aimScore(b, R, atk, U.tgt))[0] || null;
}
function pressAtk() {
  const now = performance.now(), h = latest()?.s.h[U.me]; U.atkT = now + Math.max(420, U.nextAtk - now + 160); U.ringT = now; if (!h) return; // chạm lúc tay đang hồi: nhớ lại, hồi xong là đánh
  if (h[8] > 0) nope(U.el.atk); // chưa có ai trong tầm thì vòng tầm đánh hiện dưới chân là đủ
}
/** Ngón tay đang giữ: mã ngón → { mv, end }. Nghe ở cả cửa sổ chứ không ở từng nút, vì Safari có lúc không báo nhấc tay về đúng nút, làm nút kẹt "đang giữ" và không bấm được nữa */
const FING = new Map();
function letGo(id, ok) { const f = FING.get(id); if (!f) return; FING.delete(id); f.end(ok); }
const letAll = (ok) => [...FING.keys()].forEach((id) => letGo(id, ok));
addEventListener('pointermove', (e) => FING.get(e.pointerId)?.mv?.(e), true);
addEventListener('pointerup', (e) => { FING.get(e.pointerId)?.mv?.(e); letGo(e.pointerId, true); }, true); addEventListener('pointercancel', (e) => letGo(e.pointerId, false), true);
// Chốt chặn: không còn ngón nào trên màn hình thì chắc chắn mọi nút đều đã nhả
addEventListener('touchend', (e) => { if (!e.touches.length) letAll(true); }, true); addEventListener('touchcancel', (e) => { if (!e.touches.length) letAll(false); }, true);
addEventListener('blur', () => letAll(false)); document.addEventListener('visibilitychange', () => document.hidden && letAll(false));
function wireControls($) {
  FING.clear();
  const pad = $('.mb-pad'), E = U.el, J = U.joy, hold = (el, id) => { try { el.setPointerCapture(id); } catch { /* máy cũ */ } };
  $('.mb-zoom').onclick = () => { const st = U.st; if (!st) return; st.zoom = (st.zoom + 1) % 3; try { localStorage.setItem('tlc:mobaZoom', st.zoom + 1); } catch { /* không sao */ } U.fit(); C.sfx.pop(); };
  $('.mb-tab').onclick = () => openInfo(); if (U.play) E.lv.onclick = () => openInfo('st'); $('.mb-ppl').onclick = () => openInfo('kda');
  let pk = null; const look = (e) => { // giữ ngón tay trên bản đồ nhỏ: máy quay tới đó, nhấc tay thì về tướng mình
    if (e.pointerId !== pk || !U.mc) return; const r = E.mini.getBoundingClientRect(), p = local(e), a = U.rot ? { x: r.top, y: innerWidth - r.right, w: r.height, h: r.width } : { x: r.left, y: r.top, w: r.width, h: r.height }, k = U.ffa ? 3.6 : 4, w = toWorld((((p.x - a.x) / a.w) * MW - MW / 2) / k + U.mc.x, (((p.y - a.y) / a.h) * MH - MH / 2) / k + U.mc.y, U.rot0); U.peek = U.map.clamp(w); };
  E.mini.addEventListener('pointerdown', (e) => { e.preventDefault(); if (pk != null) letGo(pk, false); pk = e.pointerId; hold(E.mini, pk); FING.set(pk, { mv: look, end: () => { pk = null; if (U) U.peek = null; } }); look(e); });
  $('.mb-quit').onclick = openMenu; if (U.menu) { closeMenu(); openMenu(); }
  if (!U.play) { E.joy.remove(); return; }
  const K = () => clamp(U.H / 400, 0.82, 1.45), rad = () => 46 * K();
  const place = (p) => { J.cx = p.x; J.cy = p.y; E.joy.style.transform = `translate3d(${p.x}px,${p.y}px,0)`; E.joy.classList.add('on'); };
  const rest = () => { const r = 56 * K(); E.joy.style.transform = `translate(calc(var(--sl) + ${r + 34}px), calc(${U.H - r - 26}px - var(--sb)))`; }; rest(); U.rest = () => { box = null; if (J.id == null) rest(); };
  // Vị trí các nút: đo một lần, chỉ đo lại khi xoay máy, để mỗi lần chạm không bắt trình duyệt dàn trang lại
  let box = null; const btns = [[E.atk, 'atk'], ...E.sk.map((b) => [b]), ...E.sp.filter(Boolean).map((b) => [b])];
  const boxes = () => (box ||= btns.map(([b]) => { const r = b.getBoundingClientRect(); return { b, x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.max(r.width, r.height) / 2 }; }));
  let cbox = null; const cancelBox = () => { cbox = E.cancel.getBoundingClientRect(); };
  const inCancel = (e) => cbox && e.clientX > cbox.left - 14 && e.clientX < cbox.right + 14 && e.clientY > cbox.top - 14 && e.clientY < cbox.bottom + 14;
  pad.addEventListener('pointerdown', (e) => {
    const p = local(e);
    if (p.x > U.W * 0.52) { // chạm hụt sát mép nút vẫn tính là bấm nút gần nhất
      const n = boxes().filter((q) => !q.b.classList.contains('hidden')).map((q) => [hyp(e.clientX - q.x, e.clientY - q.y) - q.r, q.b]).sort((a, b) => a[0] - b[0])[0]; if (n && n[0] < 24 * K()) n[1]._down?.(e); return;
    }
    if (J.id != null) letGo(J.id, true); e.preventDefault(); J.id = e.pointerId; hold(pad, e.pointerId); FING.set(J.id, { mv, end: up });
    const r = rad() + 14; place({ x: Math.max(p.x, r), y: clamp(p.y, r, U.H - r) }); mv(e);
  });
  // Cần luôn bám theo ngón: kéo quá vòng thì cả cần trôi theo, nên quay đầu là tướng quay ngay
  const mv = (e) => {
    if (e.pointerId !== J.id) return; const p = local(e), R = rad(); let dx = p.x - J.cx, dy = p.y - J.cy; const l = hyp(dx, dy);
    if (l > R) { const k = (l - R) / l; place({ x: J.cx + dx * k, y: J.cy + dy * k }); dx *= R / l; dy *= R / l; }
    E.knob.style.transform = `translate3d(${dx}px,${dy}px,0)`; const k = Math.min(1, l / R), ox = J.x, oz = J.z;
    if (k < 0.14) { J.x = J.z = 0; } else { const w = toWorld(dx, dy, U.rot0), q = hyp(w.x, w.z) || 1; J.x = w.x / q; J.z = w.z / q; if (k > 0.5) coachDone('move'); }
    if (hyp(J.x - ox, J.z - oz) > (C.isHost() ? 0.02 : 0.2)) send(true);
  };
  const up = () => { J.id = null; J.x = J.z = 0; E.joy.classList.remove('on'); E.knob.style.transform = ''; rest(); send(true); };
  // Đánh thường: giữ để đánh liên tục, chạm nhẹ thì đánh 1 phát
  let aId = null; const aD = E.atk._down = (e) => { e.preventDefault(); if (aId != null) letGo(aId, true); aId = e.pointerId; hold(E.atk, aId); FING.set(aId, { end: aU }); U.atk = 1; pressAtk(); E.atk.classList.add('dn'); send(true); };
  const aU = () => { aId = null; U.atk = 0; E.atk.classList.remove('dn'); send(true); };
  E.atk.addEventListener('pointerdown', aD);
  /** Nút chiêu, phép: chạm là dùng, giữ rồi kéo thì chọn hướng, kéo vào ô ✕ thì huỷ */
  const aimBtn = (b, S, o) => {
    let id = null, sx = 0, sy = 0, A = null; const R = () => R_AIM * K();
    b._down = (e) => {
      e.preventDefault(); if (id != null) letGo(id, false); const q = o.start(); if (!q) return; id = e.pointerId; hold(b, id); FING.set(id, { mv: aim, end }); cancelBox(); const p = local(e); sx = p.x; sy = p.y; b.classList.add('dn'); U.aim = A = { S, auto: true, ...q };
    };
    b.addEventListener('pointerdown', b._down);
    const aim = (e) => {
      const p = local(e), dx = p.x - sx, dy = p.y - sy, l = hyp(dx, dy), c = l > 30 && inCancel(e); if (c !== !!A.cancel) { A.cancel = c; E.cancel.classList.toggle('hot', c); }
      if (S.kind !== 'self' && (l > 12 || !A.auto)) { A.auto = false; const k = Math.min(1, l / R()) * S.range / Math.max(1, l), w = toWorld(dx * k, dy * k, U.rot0); A.x = w.x; A.z = w.z; }
      if (l > 14 && !A.show) { A.show = 1; E.cancel.classList.add('on'); }
    };
    const end = (ok) => { const q = A; id = A = null; b.classList.remove('dn'); if (U.aim === q) { U.aim = null; E.cancel.classList.remove('on', 'hot'); } if (ok && !q.cancel) o.fire(q); };
  };
  E.sk.forEach((b, i) => { const S = U.D.sk[i]; aimBtn(b, S, {
    start() {
      const h = latest()?.s.h[U.me]; if (h && !h[18][i] && !whyNoUp(h[18], h[17], h[6], i)) { levelUp(i); return null; } // chưa học mà đang có điểm: bấm là học luôn
      const why = whyNot(i); if (why && !soon(i)) { nope(b, why); return null; } if (S.kind === 'self') { cast(i, { x: 0, z: 0 }); return null; } // chiêu quanh mình: chạm xuống là ra ngay
      return { i, ...autoAim(i) };
    }, fire(A) { cast(i, A.auto ? { ...autoAim(i), auto: 1 } : A); },
  }); });
  E.sp.forEach((b, j) => { // phép bổ trợ: chạm là dùng; Nhảy Vèo thì giữ rồi kéo để chọn hướng
    if (!b) return; const S = { ...SPELLS[U.sp[j]] }; S.range = S.r; S.kind = S.dir ? 'spot' : 'self'; S.w = S.dir ? 0.9 : Math.max(1.6, S.r);
    aimBtn(b, S, { start() { const why = whySpell(j); if (why) { nope(b, why); return null; } if (!S.dir) { castSpell(j); return null; } const h = U.heroes[U.me]; return { hop: 1, x: Math.cos(h.a) * S.r, z: Math.sin(h.a) * S.r }; }, fire(A) { castSpell(j, A.auto ? null : A); } });
  });
  E.up.forEach((b, i) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); levelUp(i); }));
  E.shop.onclick = () => openShop(); E.sug.onclick = () => { if (E.sug._i >= 0) buy(E.sug._i); };
  E.home.addEventListener('pointerdown', (e) => { e.preventDefault(); const h = latest()?.s.h[U.me]; if (!h) return; if (h[8] > 0) return nope(E.home); if (hyp(U.joy.x, U.joy.z) > 0.1) return nope(E.home, 'Đứng yên đã'); cast(3, { x: 0, z: 0 }); });
}
// Bàn phím cho máy tính: WASD đi, J hoặc phím cách đánh, K L I chiêu, U O phép bổ trợ, B về nhà
const keys = new Set();
addEventListener('keydown', (e) => { if (!U || U.mode !== 'fight' || !U.play || e.repeat || e.target.tagName === 'INPUT') return; if ('123'.includes(e.key)) levelUp(+e.key - 1); if (e.key === 'p') U.shop ? closeShop() : openShop(); });
addEventListener('keydown', (e) => { if (!U || U.mode !== 'fight' || e.repeat || e.target.tagName === 'INPUT') return; if (e.key === 'Tab' || e.key === 'c') { e.preventDefault(); U.info ? closeInfo() : openInfo(); } if (e.key === 'Escape' && U.info) closeInfo(); });
const kmap = { j: 'a', ' ': 'a', k: 0, l: 1, i: 2, b: 3, u: 4, o: 5 };
addEventListener('keydown', (e) => {
  if (!U || U.mode !== 'fight' || !U.play || e.repeat || e.target.tagName === 'INPUT') return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys.add(k); kmove();
  const m = kmap[k]; if (m === 'a') { U.atk = 1; pressAtk(); send(true); e.preventDefault(); } else if (m > 3) { if (U.sp[m - 4] != null && U.pred && latest()) castSpell(m - 4); } else if (m != null && U.pred && latest()) cast(m, m === 3 || U.D.sk[m]?.kind === 'self' ? { x: 0, z: 0 } : autoAim(m));
});
addEventListener('keyup', (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys.delete(k); if (!U || U.mode !== 'fight' || !U.play) return; kmove(); if (kmap[k] === 'a') { U.atk = 0; send(true); } });
function kmove() {
  if (U.joy.id != null) return; const x = (keys.has('d') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('a') || keys.has('ArrowLeft') ? 1 : 0), z = (keys.has('s') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('w') || keys.has('ArrowUp') ? 1 : 0), l = hyp(x, z) || 1, w = toWorld(x / l, z / l, U.rot0);
  if (w.x !== U.joy.x || w.z !== U.joy.z) { U.joy.x = w.x; U.joy.z = w.z; if (x || z) coachDone('move'); send(true); }
}

// ---------- Cửa hàng: trận vẫn chạy trong lúc mở ----------
const icon = (i) => `${IMG}it_${ITEMS[i].id}.webp`, pips = (n) => `<span class="mb-dots">${[1, 2, 3].map((q) => `<i class="${q <= n ? 'on' : ''}"></i>`).join('')}</span>`;
function hudShop(h) {
  const E = U.el, g = String(h[16]); setT(E.gold, g); const i = suggest(U.hero, h[19]), k = i + '|' + h[19].join(), lv = i < 0 ? 0 : lvOf(h[19], i), ok = i >= 0 && h[16] >= ITEMS[i].cost[lv];
  if (E.sug._k !== k) { E.sug._k = k; E.sug._i = i; if (i >= 0) { E.sug.firstElementChild.src = icon(i); E.sug.lastElementChild.textContent = ITEMS[i].cost[lv]; E.sug.ariaLabel = `${lv ? 'Nâng' : 'Mua'} ${ITEMS[i].name} giá ${ITEMS[i].cost[lv]} vàng`; } }
  E.sug.classList.toggle('hidden', i < 0); E.sug.classList.toggle('can', ok); if (U.shop) drawShop();
}
// ---------- Bảng trong trận: điểm cả hai đội, chỉ số của mình, chiêu làm gì và mỗi bậc khác gì. Trận vẫn chạy trong lúc mở ----------
/** Ghép khung gọn: số lính, sát thương, chịu đòn, hồi chắn của từng tướng chỉ có ở khung đầy đủ */
const extra = () => { for (let i = U.snaps.length - 1; i >= 0; i--) if (U.snaps[i].s.x) return U.snaps[i].s.x; return null; };
const shortN = (v) => (v >= 10000 ? `${(v / 1000).toFixed(1).replace('.', ',')}k` : String(v)), dec = (v, n = 1) => v.toFixed(n).replace('.', ',');
/** Chỉ số thật của tướng t lúc này, tính cùng công thức với luật chơi */
function statOf(t) {
  const h = latest().s.h[t], x = U.heroes[t], D = x.D, I = sumItems(h[19], x.ru), lv = h[6]; return { h, D, I, lv, A: D.atk + D.atkL * (lv - 1) + I.atk, ar: D.armor + D.armorL * (lv - 1) + I.ar, max: h[4], hz: 1 / atkGap(D, lv, I.as + (h[10] & 8388608 ? RAPID : 0)), aid: x.ru && x.ru[0] === 4 ? 1.25 : 1 };
}
function closeInfo() { U.info?.remove(); U.info = null; C.sfx.pop(); }
function openInfo(tab) {
  if (U.info || !latest() || !U.heroes?.length) return; if (U.shop) closeShop(); C.sfx.pop(); U.itab = tab || U.itab || 'kda'; const m = document.createElement('div'); m.className = 'mb-menu mb-ov';
  m.innerHTML = `<div class="mb-store"><div class="mb-sh"><div class="mb-tabs">${[['kda', 'Bảng điểm'], ['st', 'Chỉ số'], ['sk', 'Chiêu']].map(([k, n]) => `<button data-itab="${k}">${n}</button>`).join('')}</div><button class="mb-x" aria-label="Đóng">✕</button></div><div class="mb-ib"></div></div>`;
  m.onclick = (e) => { if (e.target === m || e.target.closest('.mb-x')) return closeInfo(); const b = e.target.closest('[data-itab]'), up = e.target.closest('[data-lvup]'); if (b) { U.itab = b.dataset.itab; C.sfx.select?.(); drawInfo(); } if (up) { levelUp(+up.dataset.lvup); drawInfo(); } };
  U.info = m; U.root.append(m); drawInfo();
}
function drawInfo() {
  const s = latest().s, x = extra(), tab = U.itab, el = U.info.querySelector('.mb-ib'); let html = '';
  if (tab === 'kda') {
    const row = (q, t) => { const u = U.heroes[t], e = x?.[t] || [0, 0, 0, 0]; return `<div class="r ${t === U.me && U.play ? 'me' : ''} ${q[8] > 0 ? 'dead' : ''}"><img class="mb-fp" src="${IMG}hero_${u.k}.webp" alt=""><span class="n"><b>${esc(t === U.me && U.play ? 'Bạn' : u.who)}</b><i>${u.D.name}</i></span><span>${q[6]}</span><span class="k">${q[11]}/${q[12]}/${q[13]}</span><span>${e[0]}</span><span>${shortN(e[1])}</span><span class="it">${q[19].map(([n, l]) => `<u><img src="${icon(n)}" alt="${ITEMS[n].name}"><em>${l}</em></u>`).join('')}</span>${q[8] > 0 ? `<s>${q[8] > 900 ? '✕' : Math.ceil(q[8])}</s>` : ''}</div>`; };
    html = Array.from({ length: U.map.n }, (_, t) => (U.v + t) % U.map.n).map((v) => `<div class="mb-kt t${v}"><div class="r hd"><b>${U.ffa ? TEAMS[v].replace('Đội', 'Nhà') + (U.gone.includes(v) ? ' 💔' : '') : v === U.v ? 'Đội mình' : 'Đội địch'} <em>${s.k[v]}</em></b><span>Cấp</span><span>Hạ/Chết/Giúp</span><span>Lính</span><span>Sát thương</span><span class="it">Trang bị</span></div>${s.h.map((q, t) => (U.heroes[t].team === v ? row(q, t) : '')).join('')}</div>`).join('');
  } else {
    const P = statOf(U.me), { h, D, I } = P;
    if (tab === 'st') {
      const cell = (n, v, d) => `<div><i>${n}</i><b>${v}</b><small>${d}</small></div>`, e = x?.[U.me] || [0, 0, 0, 0], pc = (v) => Math.round(v * 100) + '%';
      html = `<div class="mb-st">${cell('Sức đánh', Math.round(P.A), I.atk ? `trang bị +${Math.round(I.atk)}` : 'tăng theo cấp')}${cell('Tốc đánh', dec(P.hz, 2), 'đòn mỗi giây')}${cell('Máu tối đa', h[4], `đang còn ${Math.max(0, h[3])}`)}${cell('Giáp', Math.round(P.ar), `đỡ ${pc(P.ar / (100 + P.ar))} sát thương`)}${cell('Tốc chạy', dec(h[20]), 'ô mỗi giây')}${cell('Tầm đánh', dec(D.range), D.range < 3 ? 'cận chiến' : 'bắn xa')}${cell('Chiêu mạnh thêm', pc(I.sk), 'cộng vào sát thương chiêu')}${cell('Hồi chiêu nhanh', pc(I.cdr), 'bớt thời gian chờ')}${cell('Xuyên giáp', pc(I.pen), 'bỏ qua giáp địch')}${cell('Hút máu', pc(I.ls), 'mỗi đòn đánh thường')}${cell('Đã đỡ đòn', shortN(e[2]), 'sát thương phải chịu')}${cell('Hồi và chắn', shortN(e[3]), 'cho mình và đồng đội')}</div>
        <div class="mb-ex">${U.sp.map((i) => `<p><img src="${pic('sp_' + SPELLS[i].id)}" alt=""><span><b>${SPELLS[i].name}</b> ${SPELLS[i].tip}</span></p>`).join('')}${U.ru ? `<p><img src="${pic('ru_' + RUNES[U.ru[0]].id)}" alt=""><span><b>${RUNES[U.ru[0]].name}</b> ${RUNES[U.ru[0]].tip}</span></p>` : ''}</div>`;
    } else html = `<div class="mb-sks">${D.sk.map((S, i) => skCard(U.hero, i, h[18][i], { A: P.A, max: P.max, sk: I.sk, cdr: I.cdr, aid: P.aid }, U.play ? whyNoUp(h[18], h[17], h[6], i) : 'x', h[6])).join('')}</div>`;
  }
  if (el._h !== html) { const y = el.scrollTop; el._h = html; el.innerHTML = html; el.scrollTop = y; } U.info.querySelectorAll('[data-itab]').forEach((b) => b.classList.toggle('on', b.dataset.itab === tab));
}
/** Thẻ đọc chiêu: làm gì, và bảng số từng bậc (bậc đang có tô vàng, bậc kế viền tím) */
function skCard(hero, i, rk, P, why, lv) {
  const S = HEROES[hero].sk[i], q = skInfo(hero, i, P), n = q.need.length, cls = (r) => (r === rk ? 'got' : r === rk + 1 ? 'nx' : '');
  return `<div class="mb-sc"><div class="mb-dt"><img src="${IMG}ic_${S.icon}.webp" alt=""><div><b>${S.name}</b><i>${i === 2 ? 'Chiêu cuối' : 'Chiêu ' + (i + 1)}, ${rk ? `bậc ${rk}/${n}` : 'chưa học'}</i></div></div><p>${S.tip}.${q.note ? ` ${q.note}.` : ""}</p><table><tr><th>Bậc</th>${q.need.map((_, r) => `<th class="${cls(r + 1)}">${r + 1}</th>`).join('')}</tr>${q.rows.map((w) => `<tr><td>${w.n}${w.u ? ' (giây)' : ''}</td>${w.v.map((v, r) => `<td class="${cls(r + 1)}">${v}</td>`).join('')}</tr>`).join('')}<tr class="lv"><td>Mở ở cấp</td>${q.need.map((v, r) => `<td class="${cls(r + 1)}">${v}</td>`).join('')}</tr></table>${q.grow ? `<small>${q.grow}</small>` : ''}${why === 'x' ? '' : why ? `<small class="w">${rk >= n ? 'Đã lên bậc cao nhất' : lv < q.need[rk] ? rk ? `Cấp ${q.need[rk]} mới lên bậc ${rk + 1}` : `Cấp ${q.need[0]} mới học được` : 'Lên cấp để có thêm điểm'}</small>` : `<button class="btn mint" data-lvup="${i}">${rk ? `Lên bậc ${rk + 1}` : 'Học chiêu này'}</button>`}</div>`;
}
function closeShop() { U.shop?.remove(); U.shop = null; C.sfx.pop(); }
function openShop() {
  if (U.shop || !latest()) return; if (U.info) closeInfo(); C.sfx.pop(); coachDone('shop'); const h = latest().s.h[U.me], m = document.createElement('div'); m.className = 'mb-menu'; U.pick = Math.max(0, suggest(U.hero, h[19]));
  m.innerHTML = `<div class="mb-store"><div class="mb-sh"><b>Cửa hàng</b><span class="mb-g"><img src="${IMG}it_xu.webp" alt="vàng"><em></em></span><span class="mb-foeit"></span><button class="mb-x" aria-label="Đóng">✕</button></div><div class="mb-sb"><div class="mb-grid"></div><div class="mb-det"></div></div></div>`;
  m.onclick = (e) => { if (e.target === m || e.target.closest('.mb-x')) return closeShop(); const c = e.target.closest('[data-it]'), b = e.target.closest('[data-buy]'), v = e.target.closest('[data-sell]'); if (c) { U.pick = +c.dataset.it; C.sfx.select?.(); drawShop(); } if (b) buy(+b.dataset.buy); if (v) { const i = +v.dataset.sell, q = latest().s.h[U.me][19]; if (lvOf(q, i) && order(60 + i)) C.sfx.coin?.(); } };
  U.shop = m; U.root.append(m); drawShop();
}
function drawShop() {
  const L = latest().s, h = L.h[U.me], fs = L.h.map((q, t) => [U.heroes[t], q[19]]).filter(([x, y]) => x && x.team !== U.v && y.length), it = h[19], i = U.pick, I = ITEMS[i], lv = lvOf(it, i), why = whyNoBuy(it, i, h[16]), sg = suggest(U.hero, it), q = (x) => U.shop.querySelector(x); setT(q('.mb-g em'), String(h[16]));
  const k = [i, why && !/thiếu/.test(why) ? why : !!why, it.join(), JSON.stringify(fs.map((x) => x[1])), ITEMS.map((_, n) => +!whyNoBuy(it, n, h[16])).join('')].join('|'); if (why) setT(q('.mb-why'), why); if (U.shop._k === k) return; U.shop._k = k;
  q('.mb-foeit').innerHTML = (fs.length ? 'Địch: ' : '') + fs.map(([x, y]) => `<img class="mb-fp" src="${IMG}hero_${x.k}.webp" alt="${x.D.name}">` + y.map(([n, l]) => `<span><img src="${icon(n)}" alt="${ITEMS[n].name}"><em>${l}</em></span>`).join('')).join('');
  q('.mb-grid').innerHTML = ITEMS.map((x, n) => { const l = lvOf(it, n); return `<button data-it="${n}" class="${n === i ? 'on' : ''} ${whyNoBuy(it, n, h[16]) ? '' : 'can'} ${l ? 'own' : ''}">${n === sg ? '<u>Gợi ý</u>' : ''}<img src="${icon(n)}" alt=""><b>${x.name}</b>${pips(l)}<small>${l >= 3 ? 'Tối đa' : x.cost[l] + ' vàng'}</small></button>`; }).join('');
  q('.mb-det').innerHTML = `<div class="mb-dt"><img src="${icon(i)}" alt=""><div><b>${I.name}</b><i>${I.g}</i></div></div><small class="mb-look">👀 ${I.look}</small>${I.lv.map((s, n) => `<p class="${n < lv ? 'got' : n === lv ? 'nx' : ''}"><em>Bậc ${n + 1}</em><span>${statLines(s).join(', ')}<br>✨ ${fxLine(i, n + 1)}</span></p>`).join('')}<div class="mb-act">${lv < 3 ? `<button class="btn ${why ? 'soft' : 'mint'}" data-buy="${i}">${lv ? 'Nâng' : 'Mua'} ${I.cost[lv]}</button>` : ''}${lv ? `<button class="btn soft" data-sell="${i}">Bán ${sellOf(it, i)}</button>` : ''}</div><small class="mb-why">${why || `Đang có ${it.length}/${SLOTS} món`}</small>`;
}

// ---------- Hiệu ứng ----------
function snd(k, gap = 90, fn) { const n = performance.now(); if (n - (U.sfxT[k] || 0) < gap) return; U.sfxT[k] = n; (fn || C.sfx[k])?.call(C.sfx); }
const buildOf = (t) => U.map.pos(t, U.map.fount, 0);
/** Màu máu của địch: hai đội thì địch luôn đỏ, ba nhà thì theo màu từng nhà */
const foeC = (t) => (U.ffa && t < 3 ? TC[t] : RED), TC = TEAM.map((c) => rgb(c[0])), SOFT = ['#a9d2ff', '#ffb3bd', '#ffd98a'];
const near = (x) => !U.st || U.lob || Math.abs(x - U.st.cx) < U.st.vw / 2 + 6;
const rnd = (a, b) => a + Math.random() * (b - a);
/** Mảnh bay: k hình, vị trí, n số mảnh, c màu; o: v tốc độ, up nảy lên, g rơi, s cỡ, l giây, add phát sáng, dir hướng ưu tiên */
function burst(k, x, y, z, n, c, o = {}) { const lite = U.lvl > 1 && U.lvl < 9; if (lite && n > 3) n = Math.ceil(n * 0.5); for (let i = 0; i < n && U.parts.length < (lite ? 130 : 300); i++) { const a = o.dir != null ? o.dir + rnd(-1, 1) * (o.sp ?? 0.7) : Math.random() * 6.28, v = (o.v ?? 4) * rnd(0.35, 1.1), r0 = o.r0 || 0; U.parts.push({ k, x: x + Math.cos(a) * r0, y, z: z + Math.sin(a) * r0, vx: Math.cos(a) * v, vy: (o.up ?? 2.5) * rnd(0.5, 1.2), vz: Math.sin(a) * v, g: o.g ?? 11, s: (o.s ?? 0.35) * rnd(0.65, 1.2), c: Array.isArray(c[0]) ? c[i % c.length] : c, t: 0, l: (o.l ?? 0.55) * rnd(0.7, 1.2), r: rnd(0, 6), a: o.a ?? 1, add: o.add, grow: o.grow || 0 }); } }
/** Hình dán trên đất, phóng từ r0 tới r1 */
const decal = (k, x, z, r0, r1, c, l, a = 1, o = {}) => U.decals.push({ k, x, z, r0, r1, c, l, a, t: 0, rot: rnd(0, 6), ...o });
/** Chớp sáng tại chỗ trúng đòn */
const flash = (x, y, z, s, c, l = 0.16) => U.flashes.push({ x, y, z, s, c, l, t: 0, r: rnd(0, 6) });
const later = (ms, fn) => U.jobs.push([performance.now() + ms, fn]);
function big(t, cls = '') { const e = U.el.big; e.className = 'mb-big'; e.textContent = t; void e.offsetWidth; e.className = 'mb-big on ' + cls; }
const shake = (v) => { U.shakeT = Math.max(U.shakeT, v); };
/** Tướng vung đòn thường: hoạt ảnh thân người + vệt chém (Heo) hoặc chớp ná (Mèo) */
function swing(t, x, z) {
  const h = U.heroes[t]; h.swing = 0.0001; h.side = -(h.side || -1); h.face = [Math.atan2(z - h.z, x - h.x), performance.now() + 330]; if (!near(h.x)) return;
  if (h.D.range < 3) { later(h.k === 'soc' ? 70 : 95, () => U.slashes.push({ h, s: h.k === 'soc' ? 2.3 : 2.75, c: SW[h.k], l: h.k === 'soc' ? 0.18 : 0.24, t: 0, side: h.side })); snd('sw' + t, 160, C.sfx.whoosh); }
  else later(130, () => { const a = h.a, px = h.x + Math.cos(a) * 0.95, pz = h.z + Math.sin(a) * 0.95; const c = SHOT[h.k]; flash(px, 1.45, pz, 1.5, c, 0.13); burst('spark', px, 1.4, pz, 4, c, { v: 5, dir: a, sp: 0.5, up: 1, s: 0.3, l: 0.2, add: 1 }); snd('sh' + t, 160, C.sfx.pop); });
}
/** Hình ảnh lúc ra chiêu. Tướng mình thì chạy ngay lúc bấm, không đợi mạng */
function castFx(e) {
  const h = U.heroes[e.h], now = performance.now(), H = h.k, x = e.x, z = e.z, a = Math.atan2(e.az, e.ax); h.act = [e.i, now, a]; if (!near(x)) return;
  if (H === 'heo' && e.i === 0) { decal('ring', x, z, 0.5, 2.4, CREAM, 0.35, -0.9); burst('puff', x, 0.35, z, 10, [CREAM, rgb('#e6c89c')], { v: 4, dir: a + Math.PI, sp: 0.9, up: 1.6, g: 2, s: 1, l: 0.5, grow: 1.2, a: 0.85 }); snd('whoosh', 100); if (e.h === U.me) C.sfx.pig?.(); }
  if (H === 'heo' && e.i === 1) {
    decal('ring', x, z, 0.8, 3, MUD, 0.4, 0.9); decal('soft', x, z, 1.6, 2.2, MUD, 0.9, 0.6);
    burst('drop', x, 0.4, z, 18, [MUD, rgb('#c98f5c'), rgb('#7d5233')], { v: 2.5, up: 7, s: 0.5, l: 0.7, r0: 1 }); snd('bump');
  }
  if (H === 'heo' && e.i === 2) { decal('ring', x, z, 0.4, 2.6, CREAM, 0.35, -0.9); burst('puff', x, 0.2, z, 12, CREAM, { v: 5, up: 0.8, g: 1, s: 1.1, l: 0.5, grow: 1.2, a: 0.85 }); snd('whoosh'); }
  if (H === 'meo' && e.i === 0) later(60, () => { const px = x + e.ax, pz = z + e.az; flash(px, 1.2, pz, 2.4, CYAN, 0.18); burst('drop', px, 1.2, pz, 9, [CYAN, SEA, W0], { v: 6, dir: a, sp: 0.8, up: 2.5, s: 0.4 }); decal('ring', px, pz, 0.3, 1.6, CYAN, 0.3, -1); snd('whoosh'); });
  if (H === 'meo' && e.i === 1) { decal('ring', x, z, 0.4, 2, PURP, 0.35, -1); burst('spark', x, 0.9, z, 12, [PURP, W0], { v: 5, dir: a + Math.PI, sp: 0.9, up: 2, g: 3, s: 0.45, add: 1 }); snd('whoosh'); }
  if (H === 'meo' && e.i === 2) { burst('spark', x, 1.6, z, 14, [CYAN, GOLD], { v: 3, up: 7, g: 3, s: 0.45, l: 0.7, add: 1 }); decal('ring', x, z, 0.5, 2.4, CYAN, 0.5, -1); snd('gong'); }
  const S = h.D.sk[e.i], front = (c, s = 2.2) => later(60, () => { const px = x + Math.cos(a), pz = z + Math.sin(a); flash(px, 1.3, pz, s, c[0], 0.18); burst('spark', px, 1.3, pz, 9, c, { v: 6, dir: a, sp: 0.8, up: 2.5, s: 0.42, add: 1 }); decal('ring', px, pz, 0.3, 1.6, c[0], 0.3, -1); });
  if (H === 'tho') {
    if (e.i === 0) { front([CARROT, LEAF]); snd('whoosh'); }
    if (e.i === 1) { decal('zone', x, z, 0.6, S.w, GREEN, 0.7, 0.9); decal('ring', x, z, 0.5, S.w * 1.05, GREEN, 0.55, -1); burst('heart', x, 0.8, z, 16, [rgb('#ff8fb6'), rgb('#ffc2d6')], { v: 5, up: 5, g: 3, s: 0.5, l: 0.8 }); snd('coin'); }
    if (e.i === 2) { burst('spark', x, 1.8, z, 14, [LEAF, CARROT], { v: 3, up: 7, g: 3, s: 0.45, l: 0.7, add: 1 }); decal('ring', x, z, 0.5, 2.4, LEAF, 0.5, -1); snd('gong'); }
  } else if (H === 'gau') {
    if (e.i === 0) { const l = hyp(e.ax, e.az), q = Math.min(1, S.range / (l || 1)); U.lobs.push({ x0: x, z0: z, x1: x + e.ax * q, z1: z + e.az * q, t: 0, l: 0.4 }); snd('whoosh'); }
    if (e.i === 1) { decal('zone', x, z, 0.6, S.w, HONEY, 0.7, 0.9); decal('ring', x, z, 0.5, S.w * 1.05, HONEY, 0.55, -1); burst('heart', x, 1, z, 12, [HONEY, CREAM], { v: 5, up: 5, g: 3, s: 0.5, l: 0.8 }); snd('gong'); }
    if (e.i === 2) later(90, () => { decal('crack', x, z, 1.8, 2.2, rgb('#4a3024'), 1.4, 0.9); decal('ring', x, z, 0.5, 3, CREAM, 0.4, -1); burst('puff', x, 0.3, z, 14, [CREAM, rgb('#e2bd84')], { v: 6, dir: a, sp: 1.2, up: 1.6, g: 2, s: 1.2, l: 0.6, grow: 1.4, a: 0.85 }); shake(0.3); snd('slam'); });
  } else if (H === 'cao') {
    if (e.i === 0) { front([HOT, GOLD], 2.8); snd('whoosh'); } else if (e.i === 1) { for (let q = 0; q < 3; q++) { const b = q * 2.094; flash(x + Math.cos(b) * 1.3, 1.4, z + Math.sin(b) * 1.3, 2, HOT, 0.2); burst('flame', x + Math.cos(b) * 1.3, 1, z + Math.sin(b) * 1.3, 4, W0, { v: 1.5, up: 4, g: 2, s: 0.6, l: 0.5 }); } decal('ring', x, z, 0.5, 2.6, HOT, 0.45, -1); snd('whoosh'); } else { burst('spark', x, 1.8, z, 14, [HOT, GOLD], { v: 3, up: 7, g: 3, s: 0.5, l: 0.7, add: 1 }); decal('ring', x, z, 0.5, 2.2, HOT, 0.45, -1); snd(e.i === 2 ? 'gong' : 'whoosh'); }
  } else if (H === 'vit') {
    if (e.i === 0) { const px = x + Math.cos(a) * 1.2, pz = z + Math.sin(a) * 1.2; flash(px, 1.2, pz, 3.6, GOLD, 0.16); burst('spark', px, 1.2, pz, 12, [GOLD, W0], { v: 11, dir: a, sp: 0.3, up: 1, s: 0.5, l: 0.25, add: 1 }); burst('puff', px, 1.1, pz, 5, CREAM, { v: 2, up: 1.6, g: -1, s: 0.8, l: 0.5, grow: 1, a: 0.7 }); if (e.h === U.me) shake(0.12); snd('knock', 80); snd('whoosh', 200); }
    if (e.i === 1) { const l = hyp(e.ax, e.az), q = Math.min(1, S.range / (l || 1)); U.lobs.push({ x0: x, z0: z, x1: x + e.ax * q, z1: z + e.az * q, t: 0, l: 0.3, k: 'egg' }); snd('whoosh'); }
    if (e.i === 2) { const px = x + Math.cos(a) * 1.4, pz = z + Math.sin(a) * 1.4; flash(px, 1.3, pz, 6, HOT, 0.26); burst('flame', px, 1.2, pz, 10, W0, { v: 8, dir: a, sp: 0.5, up: 2, s: 0.8, l: 0.4 }); burst('puff', px, 1.1, pz, 12, [CREAM, rgb('#bfae9f')], { v: 4, up: 2, g: -1, s: 1.4, l: 0.8, grow: 1.4, a: 0.8 }); decal('ring', px, pz, 0.4, 3, HOT, 0.4, -1); shake(0.35); snd('slam', 100); }
  } else if (H === 'coc') {
    if (e.i === 0) { flash(x + Math.cos(a), 1.2, z + Math.sin(a), 2, TONG, 0.16); burst('drop', x + Math.cos(a), 1.2, z + Math.sin(a), 7, [TONG, W0], { v: 5, dir: a, sp: 0.6, up: 2, s: 0.36, l: 0.35 }); snd('whoosh'); }
    if (e.i === 1) { decal('ring', x, z, 3, 0.8, W0, 0.4, -0.9); burst('puff', x, 1, z, 10, W0, { v: 1.4, up: 1.5, g: 0, s: 0.7, l: 0.4, r0: 1.8, a: 0.7 }); snd('whoosh'); }
    if (e.i === 2) { for (let q = 0; q < 3; q++) later(q * 90, () => decal('ring', h.x, h.z, 0.5, S.w * (0.7 + q * 0.2), q % 2 ? W0 : FROG, 0.45, -1)); snd('gong'); }
  } else if (H === 'nhim') {
    if (e.i === 0) { for (let q = -2; q <= 2; q++) burst('spark', x + Math.cos(a + q * 0.22), 1.1, z + Math.sin(a + q * 0.22), 2, [QUILL, W0], { v: 8, dir: a + q * 0.22, sp: 0.1, up: 1, s: 0.45, l: 0.22, add: 1 }); flash(x + Math.cos(a), 1.1, z + Math.sin(a), 2.4, QUILL, 0.14); snd('whoosh'); }
    if (e.i === 1) { decal('ring', x, z, 0.5, 2.8, QUILL, 0.4, -1); snd('whoosh'); }
    if (e.i === 2) { decal('ring', x, z, 0.4, 2.2, NUT, 0.4, -1); burst('disc', x, 0.3, z, 10, [MUD, NUT], { v: 3, up: 7, g: 18, s: 0.3, l: 0.6 }); snd('gong'); }
  } else if (H === 'cut') {
    if (e.i === 0) { front([ICE, W0], 2.6); snd('whoosh'); }
    if (e.i === 1) { burst('flake', x, 1.2, z, 10, [ICE, W0], { v: 5, dir: a, sp: 0.5, up: 3, g: 5, s: 0.55, l: 0.5 }); snd('whoosh'); }
    if (e.i === 2) { burst('flake', x, 1.8, z, 14, [ICE, W0], { v: 3, up: 7, g: 3, s: 0.55, l: 0.8 }); decal('ring', x, z, 0.5, 2.6, ICE, 0.5, -1); snd('gong'); }
  } else if (H === 'soc') {
    if (e.i === 0) { decal('ring', x, z, 0.4, 2, NUT, 0.35, -1); burst('puff', x, 0.35, z, 9, CREAM, { v: 4, dir: a + Math.PI, sp: 0.9, up: 1.6, g: 2, s: 0.9, l: 0.5, grow: 1.2, a: 0.85 }); snd('whoosh'); }
    if (e.i === 1) { burst('puff', x, 0.8, z, 18, [SMOKE, rgb('#c4b6f5')], { v: 3.4, up: 2.4, g: -0.5, s: 1.4, l: 0.75, grow: 1.3, a: 0.9 }); decal('ring', x, z, 0.4, 2.2, SMOKE, 0.5, -1); snd('whoosh'); }
    if (e.i === 2) { decal('ring', x, z, 0.4, 2.2, CREAM, 0.35, -0.9); burst('puff', x, 0.2, z, 10, CREAM, { v: 5, up: 0.8, g: 1, s: 1, l: 0.45, grow: 1.2, a: 0.85 }); snd('whoosh'); }
  }
}
/** Phép bổ trợ: x,z chỗ người dùng; tx,tz chỗ tới hoặc người trúng */
function spellFx({ h: t, s: id, x, z, tx, tz }) {
  const h = U.heroes[t]; if (!near(x) && !near(tx)) return; const ring = (c, r, X = x, Z = z) => { decal('ring', X, Z, 0.4, r, c, 0.5, -1); decal('zone', X, Z, 0.5, r * 0.8, c, 0.45, 0.8); };
  if (id === 0) { const n = 7; for (let i = 0; i <= n; i++) { const q = i / n; burst('star', lerp(x, tx, q), 1 + Math.sin(q * 3.14), lerp(z, tz, q), 2, [GOLD, PURP], { v: 1.4, up: 2, g: 4, s: 0.5, l: 0.5 }); } burst('puff', x, 0.8, z, 12, [PURP, W0], { v: 3, up: 2, g: -0.5, s: 1.1, l: 0.55, grow: 1.1, a: 0.85 }); flash(tx, 1, tz, 4, GOLD, 0.24); ring(PURP, 2, x, z); ring(GOLD, 2.4, tx, tz); if (t !== U.me || !U.play) { h.x = tx; h.z = tz; } snd('whoosh'); snd('win', 300); }
  if (id === 1) { ring(GREEN, 2.6); burst('heart', x, 1, z, 14, [rgb('#ff8fb6'), rgb('#ffc2d6')], { v: 3, up: 5, g: 1, s: 0.55, l: 0.9 }); snd('coin'); }
  if (id === 2) { ring(CYAN, 2.6); burst('puff', x, 0.3, z, 12, [CYAN, W0], { v: 5, up: 1, g: 0, s: 1, l: 0.5, grow: 1.2, a: 0.8 }); burst('spark', x, 1, z, 12, CYAN, { v: 5, up: 4, s: 0.5, add: 1 }); snd('whoosh'); }
  if (id === 3) { ring(SEA, 2.8); burst('bub', x, 1, z, 18, [CYAN, W0], { v: 3.4, up: 4, g: -1, s: 0.7, l: 0.9 }); snd('pop'); }
  if (id === 4) { flash(tx, 1.1, tz, 3.4, HOT, 0.24); ring(HOT, 2, tx, tz); burst('flame', tx, 0.8, tz, 14, W0, { v: 3, up: 6, g: 5, s: 0.75, l: 0.7 }); snd('bump'); }
  if (id === 5) { ring(PURP, 2.6, tx, tz); burst('puff', tx, 1, tz, 14, [PURP, rgb('#d9ccff')], { v: 2.6, up: 1.5, g: -0.5, s: 1.3, l: 0.9, grow: 1.2, a: 0.85 }); snd('pop'); }
}
/** Ngọc chính nổ: nhìn là biết vừa có tác dụng */
function runeFx(e) {
  if (!near(e.x)) return; const own = e.h === U.me && U.play; if (own) { const b = U.el.gem; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
  if (e.r === 0) { flash(e.x, 1.2, e.z, 4.2, GOLD, 0.26); burst('star', e.x, 1.2, e.z, 12, [GOLD, RED, ORANGE], { v: 7, up: 5, s: 0.6 }); decal('ring', e.x, e.z, 0.4, 2.2, GOLD, 0.4, -1); snd('knock', 80); }
  if (e.r === 1) { U.comets.push({ x: e.x, z: e.z, t: 0 }); }
  if (e.r === 2) { decal('ring', e.x, e.z, 0.5, 2.4, GOLD, 0.6, -1); burst('spark', e.x, 0.5, e.z, 16, GOLD, { v: 2, up: 7, g: 2, s: 0.5, l: 0.8, r0: 0.8, add: 1 }); snd('win', 600); }
  if (e.r === 3) { decal('ring', e.x, e.z, 0.4, 1.9, LEAF, 0.45, -1); burst('spark', e.x, 0.6, e.z, 9, LEAF, { v: 2, up: 5, g: 2, s: 0.45, l: 0.6, add: 1 }); }
  if (e.r === 4) { decal('ring', e.x, e.z, 0.4, 2.2, rgb('#ff8fb6'), 0.5, -1); burst('heart', e.x, 0.8, e.z, 7, [rgb('#ff8fb6'), W0], { v: 1.6, up: 4.5, g: 1, s: 0.42, l: 0.8 }); }
  if (e.r === 5) { decal('ring', e.x, e.z, 0.4, 2, CYAN, 0.45, -1); burst('puff', e.x, 0.3, e.z, 8, W0, { v: 3, up: 1, g: 0, s: 0.9, l: 0.5, grow: 1, a: 0.8 }); }
}
// ---------- Trang bị nhìn thấy được trên sân ----------
/** Hiện hình món đồ trên đầu tướng khi món đó vừa phát huy tác dụng */
function pop(t, id, gap = 1500) { const n = performance.now(), k = t + id; if (n - (U.popT[k] || -9e9) < gap) return; U.popT[k] = n; U.pops.push({ h: U.heroes[t], k: 'it_' + id, t: 0, l: 0.75, s: 0.95 }); }
/** Vừa mua hoặc lên bậc: cột sáng, món đồ phóng to bay lên, bảng nhỏ nói món này giúp gì */
const TINT = { bua: NUT, kem: ICE, tieu: rgb('#ff8f7a'), kiem: rgb('#ff7ab0'), dien: CYAN, gang: HONEY, nanh: rgb('#ff5a6e'), ot: HOT, gay: PURP, sach: rgb('#c9a6ff'), giap: rgb('#e0a45c'), lua: HOT, tim: rgb('#ff8fb6'), rua: GREEN, giay: CYAN };
function gotFx(e) {
  const h = U.heroes[e.h], id = ITEMS[e.i].id, c = TINT[id], x = h.x, z = h.z; if (!near(x)) { if (e.h !== U.me) return; }
  U.pops.push({ h, k: 'it_' + id, t: 0, l: 1.5, s: U.lob ? 1.15 : 1.5 + e.lv * 0.35, big: 1, c }); decal('ring', x, z, 0.4, 2.6, c, 0.7, -1); decal('zone', x, z, 0.4, 1.8, c, 0.8, 0.9); burst('spark', x, 0.4, z, 8 + e.lv * 6, [c, GOLD], { v: 1.6, up: 7, g: 2, s: 0.5, l: 0.9, r0: 0.9, add: 1 }); if (e.lv === 3) { later(180, () => { decal('ring', x, z, 0.4, 3.6, GOLD, 0.6, -1); burst('star', h.x, 1.4, h.z, 12, [GOLD, c], { v: 5, up: 6, s: 0.5 }); }); snd('win', 400); } else snd('coin', 200);
}
/** Tia sét gấp khúc nhảy qua từng địch */
function zapFx(p, t) { U.bolts.push({ p, t: 0 }); for (let i = 2; i < p.length; i += 2) { flash(p[i], 1, p[i + 1], i === 2 ? 2.8 : 2, CYAN, 0.2); burst('spark', p[i], 1, p[i + 1], 7, [CYAN, rgb('#fff6a8')], { v: 6, up: 4, s: 0.45, l: 0.35, add: 1 }); decal('ring', p[i], p[i + 1], 0.2, 1.2, CYAN, 0.3, -1); } if (U.lob) return snd('thunder', 250); pop(t, 'dien'); snd(t === U.me ? 'thunder' : 'pop', 350); if (t === U.me && U.play) shake(0.08); }
/** Vệt đạn thẳng hiện rồi tắt nhanh (dùng ở phòng chờ) */
const ray = (h, p, c, l, w) => U.rays.push({ h, x: p.x, z: p.z, t: 0, l, c, w });
function frostFx(x, z) { flash(x, 0.9, z, 3.2, ICE, 0.22); decal('ring', x, z, 0.3, 2.2, ICE, 0.4, -1); decal('soft', x, z, 1.4, 1.6, SNOW, 1.2, 0.55); burst('flake', x, 0.9, z, 9, [ICE, W0], { v: 5, up: 4, g: 7, s: 0.6, l: 0.7 }); snd('pop', 120); }
function pepperFx(x, z) { burst('disc', x, 1.9, z, 14, [PEP, rgb('#2f2430')], { v: 3, up: 3, g: 6, s: 0.17, l: 0.7 }); burst('puff', x, 1.8, z, 5, rgb('#b99a8c'), { v: 1.5, up: 1, g: -0.5, s: 0.8, l: 0.6, grow: 1, a: 0.6 }); snd('pop', 200); }
function crackFx(x, z) { flash(x, 1.1, z, 4.4, GOLD, 0.24); decal('crack', x, z, 1.3, 1.7, rgb('#5d4030'), 1, 0.8); decal('ring', x, z, 0.4, 2.4, NUT, 0.4, -1); burst('shard', x, 1.1, z, 11, [rgb('#cfd8e6'), rgb('#aab6c9'), GOLD], { v: 7, up: 6, g: 13, s: 0.55, l: 0.8 }); snd('knock', 100); snd('slam', 300); }
function starFx(x, z) { flash(x, 1.1, z, 3.6, PURP, 0.24); decal('ring', x, z, 0.3, 2.2, PURP, 0.4, -1); burst('star', x, 1.1, z, 12, [PURP, rgb('#e9dcff'), GOLD], { v: 6.5, up: 5, s: 0.55 }); snd('knock', 120); }
function thornFx(x0, z0, x, z) { const a = Math.atan2(z - z0, x - x0); burst('crumb', x0 + Math.cos(a) * 0.7, 1.1, z0 + Math.sin(a) * 0.7, 6, W0, { v: 7, dir: a, sp: 0.4, up: 2.5, g: 9, s: 0.5, l: 0.4 }); decal('ring', x0, z0, 0.6, 1.5, rgb('#e0a45c'), 0.3, -0.8); }
/** Đòn đánh thường chạm mục tiêu: người đánh đeo món gì thì vết trúng đòn khác đi theo món đó */
function hitItem(e, s) {
  const h = U.heroes[e.h]; if (!h) return; const L = s ? s.h[e.h][19] : U.lob.wear != null ? [[U.lob.wear, 3]] : [];
  for (const [i, lv] of L) { const id = ITEMS[i].id;
    if (id === 'kiem' && e.f) { const a = Math.atan2(e.z - h.z, e.x - h.x); flash(e.x, 1.1, e.z, 4, TINT.kiem, 0.24); decal('slash', e.x - Math.cos(a) * 0.6, e.z - Math.sin(a) * 0.6, 1.5, 2.6, TINT.kiem, 0.3, -1, { spin: 9, off: a }); decal('slash', e.x - Math.cos(a) * 0.6, e.z - Math.sin(a) * 0.6, 1.3, 2.3, W0, 0.26, -0.9, { spin: 9, off: a }); burst('heart', e.x, 1, e.z, 5, [TINT.kiem, W0], { v: 6, up: 5, s: 0.42 }); shake(0.16); if (!U.lob) pop(e.h, 'kiem'); snd('slam', 200); }
    if (id === 'gang' && !e.b) { burst('drop', e.x, 1, e.z, 3 + lv, HONEY, { v: 3, up: 3, s: 0.42, l: 0.5 }); decal('disc', e.x + rnd(-0.3, 0.3), e.z + rnd(-0.3, 0.3), 0.3, 0.55 + lv * 0.12, HONEY, 1, 0.75); }
    if (id === 'nanh') for (let q = 0; q < lv + (s && s.h[e.h][3] < s.h[e.h][4] * 0.35 ? 3 : 0); q++) U.wisps.push({ x: e.x, z: e.z, h, t: -q * 0.06, o: rnd(-0.9, 0.9) });
    if (id === 'bua' && !e.b) { burst('shard', e.x, 1.1, e.z, 1 + lv, [rgb('#cfd8e6'), rgb('#aab6c9')], { v: 5, dir: Math.atan2(e.z - h.z, e.x - h.x), sp: 0.9, up: 4, s: 0.36, l: 0.5 }); flash(e.x, 1.1, e.z, 2, NUT, 0.12); }
    if (id === 'tieu' && !e.b) burst('disc', e.x, 1.2, e.z, 3 + lv, PEP, { v: 3, up: 3, s: 0.15, l: 0.5 });
    if (id === 'ot') { burst('flame', e.x, 0.9, e.z, e.b ? 8 : 1 + lv, W0, { v: e.b ? 6 : 4, up: 4, g: 8, s: e.b ? 0.9 : 0.5, l: 0.45 }); if (e.b) { flash(e.x, 1.2, e.z, 4.2, HOT, 0.24); decal('ring', e.x, e.z, 0.6, 3, HOT, 0.4, -1); burst('puff', e.x, 1.4, e.z, 4, rgb('#6b4a58'), { v: 2, up: 3, g: -1, s: 1, l: 0.7, grow: 1.2, a: 0.6 }); if (!U.lob) pop(e.h, 'ot'); } }
  }
}
/** Đồ đang đeo hiện ra trên người tướng, bậc càng cao càng rực. L: [[món, bậc]], fl: cờ trạng thái, calm: đang yên ổn */
function worn(h, x, z, L, fl, fx, low, now, run, calm, y = h.air || 0) {
  const ca = Math.cos(h.a), sa = Math.sin(h.a), hx = x + ca * 0.45 - sa * 0.62, hz = z + sa * 0.45 + ca * 0.62, hy = 1.05 + y;
  for (const [i, lv] of L) switch (ITEMS[i].id) {
    case 'lua': {
      low.flat('zone', x, z, AURA_R * 2.17, AURA_R * 2.17, HOT, 0.28 + 0.06 * lv, now / 1400); low.flat('soft', x, z, 3.2 + lv * 0.5, 3.2 + lv * 0.5, FIRE, 0.35 + 0.1 * lv); const n = 3 + lv * 2;
      for (let q = 0; q < n; q++) { const a = (q / n) * 6.283 + now / 900, s = (0.5 + 0.16 * lv) * (1 + 0.22 * Math.sin(now / 70 + q * 2.3)); fx.add('flame', x + Math.cos(a) * 0.82, y + s * 0.5, z + Math.sin(a) * 0.82, s, s * 1.25, W0, 1); }
      for (const q of [-1, 1]) { const s = (0.42 + 0.16 * lv) * (1 + 0.18 * Math.sin(now / 60 + q)); fx.add('flame', x - sa * 0.62 * q - ca * 0.15, 1.62 + y + s * 0.35, z + ca * 0.62 * q - sa * 0.15, s, s * 1.4, W0, 0.95); } fx.add('soft', x, 1.2 + y, z, 2.6, 3, HOT, -0.22 - 0.05 * lv); if (Math.random() < 0.12 * lv) burst('spark', x + rnd(-0.6, 0.6), 1, z + rnd(-0.4, 0.4), 1, [HOT, GOLD], { v: 0.6, up: 4, g: -1, s: 0.35, l: 0.7, add: 1 }); break;
    }
    case 'dien': { const on = fl & 32768, k = on ? 1 : 0.45 + lv * 0.1; fx.add('soft', hx, hy, hz, 0.9 * k + 0.5, 0.9 * k + 0.5, CYAN, on ? -0.95 : -0.7); const n = on ? 5 : Math.random() < 0.45 + 0.15 * lv ? 2 : 0; for (let q = 0; q < n; q++) { const a = Math.random() * 6.28, l = rnd(0.4, 0.8) * (on ? 1.4 : 1), mx = hx + Math.cos(a) * l * 0.5 + rnd(-0.15, 0.15), mz = hz + rnd(-0.2, 0.2), my = hy + Math.sin(a) * l * 0.5; U.st.top.beam('white', hx, hy, hz, mx, my, mz, 0.1, rgb('#fffbd0'), 1); U.st.top.beam('white', mx, my, mz, hx + Math.cos(a) * l, hy + Math.sin(a) * l, hz, 0.08, CYAN, 1); } if (on) fx.add('spark', hx, hy, hz, 1.2, 1.2, rgb('#fff6a8'), -0.9, now / 60); break; }
    case 'kiem': if (fl & 16384) { fx.add('soft', hx, hy + 0.2, hz, 1.9, 1.9, TINT.kiem, -0.95); fx.add('star', hx, hy + 0.35, hz, 0.75, 0.75, TINT.kiem, 1, now / 160); } break;
    case 'sach': for (let q = 0; q <= lv; q++) { const a = now / 700 + (q / (lv + 1)) * 6.283; fx.add('page', x + Math.cos(a) * 1.15, 1.3 + y + 0.18 * Math.sin(now / 300 + q), z + Math.sin(a) * 1.15, 0.62 * (0.55 + 0.45 * Math.abs(Math.cos(a))), 0.6, W0, 1, 0.2 * Math.sin(now / 200 + q)); } break;
    case 'gay': for (let q = 0; q < Math.max(1, lv - 1); q++) { const a = -now / 520 + q * 3.14; fx.add('star', x + Math.cos(a) * 0.98, 2.1 + y, z + Math.sin(a) * 0.98, 0.32 + lv * 0.05, 0.32 + lv * 0.05, PURP, 1, now / 200); fx.add('soft', x + Math.cos(a) * 0.98, 2.1 + y, z + Math.sin(a) * 0.98, 0.95, 0.95, PURP, -0.6); } break;
    case 'rua': { const up = now < (h.shellT || 0); if (up) { const s = clamp((h.shellT - now) / 250, 0, 1); for (let q = 0; q < 7; q++) { const a = (q / 7) * 6.283 + now / 1500; fx.add('hex', x + Math.cos(a) * 1.25, 1.2 + y + (q % 2 ? 0.55 : -0.25), z + Math.sin(a) * 1.25, 0.95 * s, 0.95 * s, GREEN, 0.85); } fx.add('bub', x, 1.35 + y, z, 3.6 * s, 3.6 * s, GREEN, -0.7); } else if (fl & 65536) for (let q = 0; q < 2; q++) { const a = now / 1100 + q * 3.14; fx.add('hex', x + Math.cos(a) * 1.08, 0.75 + y, z + Math.sin(a) * 1.08, 0.36 + lv * 0.06, 0.36 + lv * 0.06, GREEN, 0.9); } break; }
    case 'giap': for (let q = 0; q < lv; q++) { const a = -now / 1300 + (q / lv) * 6.283; fx.add('crumb', x + Math.cos(a) * 0.95, 0.95 + y, z + Math.sin(a) * 0.95, 0.42, 0.42, W0, 1, a); } break;
    case 'tim': if (calm) { low.flat('ring', x, z, 2.9 + 0.2 * Math.sin(now / 240), 2.9 + 0.2 * Math.sin(now / 240), rgb('#ff8fb6'), -0.75); low.flat('disc', x, z, 2.6, 2.6, GREEN, 0.25); for (let q = 0; q < lv; q++) { const a = now / 600 + (q / lv) * 6.283, s = 0.62 + 0.1 * Math.sin(now / 130 + q); fx.add('heart', x + Math.cos(a) * 1.15, 1.7 + y + 0.15 * Math.sin(now / 200 + q), z + Math.sin(a) * 1.15, s, s, rgb('#ff6f9f'), 1); } } if (calm && Math.random() < 0.08 + 0.04 * lv) burst('heart', x + rnd(-0.6, 0.6), rnd(0.6, 1.4) + y, z, 1, [rgb('#ff8fb6'), rgb('#ffc2d6')], { v: 0.3, up: 2.2, g: -0.6, s: 0.34 + lv * 0.05, l: 1 }); break;
    case 'giay': if (run > 0.6) { if (Math.random() < 0.18 * lv) burst('streak', x, rnd(0.2, 0.9), z, 1, CYAN, { v: 0.4, up: 0.3, g: 0, s: 0.6, l: 0.28, add: 1 }); if (now - (h.pawT || 0) > 210) { h.pawT = now; h.pawS = -(h.pawS || 1); U.decals.push({ k: 'paw', x: x - sa * 0.22 * h.pawS, z: z + ca * 0.22 * h.pawS, r0: 0.3, r1: 0.3, c: CYAN, l: 0.9, a: 0.6, t: 0, rot: h.a + Math.PI / 2 }); } } break;
    case 'gang': if (Math.random() < 0.04 * lv) burst('drop', hx, hy, hz, 1, HONEY, { v: 0.2, up: 0.2, g: 5, s: 0.3, l: 0.5 }); fx.add('soft', hx, hy, hz, 0.7, 0.7, HONEY, -0.45); break;
    case 'nanh': fx.add('soft', hx, hy, hz, 0.85, 0.85, RED, -0.5 - 0.1 * lv); if (h.hpK < 0.35) { low.flat('disc', x, z, 2.9, 2.9, RED, 0.34); low.flat('zone', x, z, 3.6, 3.6, RED, 0.95, -now / 500); for (let q = 0; q < 3; q++) { const g = (now / 700 + q / 3) % 1, a = q * 2.1 + now / 900; fx.add('drop', x + Math.cos(a) * 1.05, 0.3 + g * 2.2, z + Math.sin(a) * 1.05, 0.45, 0.45, RED, Math.sin(g * 3.14)); } fx.add('soft', x, 1.2 + y, z, 2.8, 3.2, RED, -0.45 - 0.12 * Math.sin(now / 110)); if (Math.random() < 0.25) burst('drop', x + rnd(-0.6, 0.6), 0.4, z, 1, RED, { v: 0.3, up: 3, g: -0.5, s: 0.32, l: 0.6 }); } break; // khát máu
    case 'bua': fx.add('shard', hx, hy + 0.15, hz, 0.36 + 0.07 * lv, 0.36 + 0.07 * lv, rgb('#ffd9a0'), 1, now / 400); fx.add('soft', hx, hy, hz, 0.9, 0.9, NUT, -0.5); break;
    case 'kem': for (let q = 0; q < lv; q++) { const a = now / 950 + (q / lv) * 6.283; fx.add('flake', x + Math.cos(a) * 1.02, 1.7 + y + 0.12 * Math.sin(now / 250 + q), z + Math.sin(a) * 1.02, 0.46, 0.46, ICE, 1, now / 500); } if (Math.random() < 0.05 * lv) burst('flake', x + rnd(-0.6, 0.6), 1.6 + y, z, 1, W0, { v: 0.3, up: 0.2, g: 1.5, s: 0.26, l: 0.9 }); break;
    case 'tieu': if (Math.random() < 0.06 * lv) burst('disc', hx, hy + 0.3, hz, 1, PEP, { v: 0.5, up: 1, g: 4, s: 0.13, l: 0.5 }); fx.add('soft', hx, hy, hz, 0.8, 0.8, TINT.tieu, -0.45); break;
    case 'ot': fx.add('soft', hx, hy, hz, 0.75, 0.75, HOT, -0.45); if (Math.random() < 0.03 * lv) burst('spark', hx, hy, hz, 1, HOT, { v: 0.5, up: 1.5, g: 0, s: 0.3, l: 0.4, add: 1 }); break;
  }
}
/** Lửa bùng: cầu lửa nổ, vòng lửa, sao băng */
function fire(x, z, rr, big) {
  flash(x, 0.9, z, rr * (big ? 3 : 2.4), HOT, big ? 0.32 : 0.22); decal('ring', x, z, 0.4, rr * 1.5, HOT, 0.42, -1); decal('ring', x, z, 0.2, rr * 1.05, GOLD, 0.3, -1); decal('soft', x, z, rr * 0.9, rr * 1.05, rgb('#3a1410'), big ? 1.8 : 1, 0.6);
  burst('flame', x, 0.5, z, big ? 20 : 9, W0, { v: rr * 2, up: big ? 8 : 5, g: 9, s: big ? 0.95 : 0.7, l: 0.6, r0: rr * 0.4 }); burst('spark', x, 0.6, z, big ? 20 : 9, [HOT, GOLD], { v: rr * 3, up: 6, s: 0.5, l: 0.5, add: 1 }); burst('puff', x, 0.5, z, big ? 12 : 5, rgb('#6b4a58'), { v: rr, up: 3, g: -1, s: 1.2, l: 0.8, grow: 1.4, a: 0.6 });
}
function feedRow(html, mine) { const F = U.el.feed, d = document.createElement('div'); d.innerHTML = html; if (mine) d.className = 'me'; F.append(d); while (F.children.length > 2) F.firstChild.remove(); setTimeout(() => d.remove(), 3500); }
function feed(e, mine) {
  const p = (i) => (i >= 0 ? `<img class="t${U.heroes[i].team}" src="${IMG}hero_${U.heroes[i].k}.webp" alt="${esc(U.heroes[i].who)}">` : '🗼'); feedRow(`${p(e.by)}<b>⚔</b>${p(e.u)}${e.m > 1 ? `<em>×${e.m}</em>` : ''}`, mine);
}
// ---------- Báo hạ gục: một dải sát mép trên, càng liên tiếp càng rực; không bao giờ nằm giữa sân ----------
const MULTI = ['', '', 'DOUBLE KILL!', 'TRIPLE KILL!', 'QUADRA KILL!', 'PENTA KILL!', 'HEXA KILL!'], SPREE = ['', '', '', 'Đang hăng máu', 'Nóng bừng bừng', 'Không ai cản nổi', 'Áp đảo cả sân', 'Vô đối', 'Huyền thoại', 'Siêu huyền thoại'];
const multiName = (m) => MULTI[Math.min(m, 6)] || '', spreeName = (s) => SPREE[Math.min(s, 9)] || '';
/** Trả về true khi đã tự phát tiếng. Mạng thường không dính tới mình thì chỉ hiện ở góc trái */
function announce(e, me) {
  const mine = me >= 0 && e.by === me, dead = me >= 0 && e.u === me, help = me >= 0 && e.as.includes(me), m = e.m || 0, s = e.s || 0, cut = e.cut || 0;
  const T = Math.min(5, Math.max(m > 1 ? m : 0, s > 8 ? 5 : s > 6 ? 4 : s > 4 ? 3 : s > 2 ? 2 : 0, e.ace ? 3 : 0, cut > 2 || e.one ? 2 : 0, 1)); if (T < 2 && !mine && !dead && !help) return false;
  const nm = (i) => (i < 0 ? 'Trụ' : i === me ? 'Bạn' : /^Bot/.test(U.heroes[i].who || 'Bot') ? HEROES[U.heroes[i].k].name : U.heroes[i].who), line = dead ? `${nm(e.by)} hạ bạn` : `${nm(e.by)} hạ ${nm(e.u)}`;
  const t = m > 1 ? multiName(m) : s > 2 ? spreeName(s) : cut > 2 ? `Chặn chuỗi ${cut}!` : e.ace ? 'Quét sạch!' : e.one ? 'Chiến công đầu!' : mine ? 'Hạ gục!' : dead ? 'Bạn bị hạ' : 'Trợ giúp!';
  const sub = [m > 1 && s > 2 ? spreeName(s) : line, e.ace && t !== 'Quét sạch!' ? 'Quét sạch!' : '', cut > 2 && (m > 1 || s > 2) ? `Chặn chuỗi ${cut}` : ''].filter(Boolean).slice(0, 2).join(' · ');
  U.annQ = U.annQ.filter((q) => q.by !== e.by && q.T > 1).slice(-1); U.annQ.push({ by: e.by, u: e.u, T, t, sub, s, foe: e.by < 0 ? dead : U.heroes[e.by].team !== U.v, mine, dead }); // cùng người hạ tiếp thì thay luôn dòng cũ
  if (!U.annBy || U.annBy.by === e.by || U.annBy.T < T || dead) annNext();
  return true;
}
function annNext() {
  clearTimeout(U.annT); const el = U.el.ann, q = U.annQ.shift(); U.annBy = q || null; if (!q) { el.className = 'mb-ann'; return; }
  const face = (i, c) => (i < 0 ? `<span class="${c}">🗼</span>` : `<span class="${c} t${U.heroes[i].team}"><img src="${IMG}hero_${U.heroes[i].k}.webp" alt=""></span>`);
  el.innerHTML = `<i class="ray"></i>${face(q.by, 'f1')}<div><b>${esc(q.t)}</b><small>${esc(q.sub)}</small></div>${face(q.u, 'f2')}${q.s > 2 ? `<u>🔥${q.s}</u>` : ''}`; el.className = 'mb-ann'; void el.offsetWidth; el.className = `mb-ann on a${q.T}${q.foe ? ' foe' : ''}${q.mine ? ' me' : ''}`;
  if (q.dead) snd('lose', 500); else if (q.foe) snd('killFoe' + q.T, 200, () => C.sfx.killUp(q.T, true)); else snd('killUp' + q.T, 200, () => C.sfx.killUp(q.T));
  if (q.mine && q.T > 1) { const p = U.pred; for (let i = 0; i < q.T - 1; i++) later(i * 130, () => { decal('ring', p.x, p.z, 0.6, 3 + i, GOLD, 0.5, -1); burst('star', p.x, 1.4, p.z, 6 + 2 * q.T, [GOLD, W0], { v: 5, up: 8, s: 0.55 }); }); }
  const run = U; U.annT = setTimeout(() => { if (U === run && U.el?.ann === el) annNext(); }, [0, 1700, 2100, 2500, 2900, 3400][q.T]);
}
function effect(e, s) {
  if (!U.st || !U.heroes?.length) return; const mineT = U.lob ? -9 : U.me, now = performance.now(), dir = e.fx != null ? Math.atan2(e.z - e.fz, e.x - e.fx) : null;
  switch (e.k) {
    case 'n': if (near(e.x) && e.v > 0) { const mine = e.by === mineT; if (!mine && e.u !== mineT + 1) break; const o = U.nums.find((n) => n.u === e.u && n.m === e.s && n.t < 0.42 && performance.now() - n.b < 700); // cùng mục tiêu, đòn dồn dập: cộng dồn thành 1 số cho khỏi rối
      if (o) { o.v += e.v; o.x = e.x; o.z = e.z; o.t = Math.min(o.t, 0.1); } else U.nums.push({ b: performance.now(), u: e.u, m: e.s, v: e.v, x: e.x + rnd(-0.3, 0.3), y: mine ? 2 : 1.3, z: e.z, c: mine ? [W0, GOLD, CYAN, ORANGE][e.s] : RED, s: mine ? (e.s ? 0.82 : 0.66) : 0.46, t: 0 }); } break;
    case 'heal': if (!near(e.x) || (s.h[e.u] && unseen(s.h[e.u], e.u))) break; if (e.v < 60 && e.u !== mineT && U.nums.some((n) => n.p && hyp(n.x - e.x, n.z - e.z) < 1 && n.t < 0.3)) break; U.nums.push({ v: e.v, x: e.x, y: 2.2, z: e.z, c: GREEN, s: 0.8, t: 0, p: 1 }); burst('heart', e.x, 1, e.z, 9, rgb('#ff8fb6'), { g: -2, v: 2, s: 0.45 }); decal('ring', e.x, e.z, 0.4, 1.8, GREEN, 0.5, -1); snd('coin'); break;
    case 'gold': if (e.h === mineT && U.play) { U.nums.push({ v: e.v, coin: 1, x: e.x, y: 2.5, z: e.z, c: GOLD, s: 0.62, t: -0.12 }); snd('coin', 120); } break;
    case 'buy': if (e.h === mineT ? U.play : near(e.x) && !unseen(s.h[e.h], e.h)) gotFx(e); break;
    case 'zap': if (near(e.p[0]) || near(e.p[2])) zapFx(e.p, e.h); break;
    case 'star': if (near(e.x)) { starFx(e.x, e.z); pop(e.h, 'gay'); } break;
    case 'frost': if (near(e.x)) { frostFx(e.x, e.z); pop(e.h, 'kem'); } break;
    case 'pepper': if (near(e.x)) { pepperFx(e.x, e.z); pop(e.h, 'tieu'); } break;
    case 'crack': if (near(e.x)) { crackFx(e.x, e.z); pop(e.h, 'bua'); } break;
    case 'yank': { const h = U.heroes[e.h], u = U.heroes[e.u]; if (near(e.x)) { U.rays.push({ h, u, t: 0, l: 0.3, tong: 1 }); flash(e.x, 1.1, e.z, 3, TONG, 0.2); burst('drop', e.x, 1.1, e.z, 10, [TONG, W0], { v: 5, up: 4, s: 0.4 }); snd('bump', 100); } break; }
    case 'fount': { const f = { ...buildOf(e.t), a: 0, D: {} }; if (!near(e.x) && !near(f.x)) break; const w = 1 + Math.min(3, e.n) * 0.35, c = TEAM[e.t].map(rgb)[0]; U.rays.push({ h: f, u: e.u >= 0 ? U.heroes[e.u] : null, x: e.x, z: e.z, t: 0, l: 0.34, c, w, y0: 3.1, zap: 1 }); flash(f.x, 3.1, f.z, 4.5 * w, c, 0.24); flash(e.x, 1, e.z, 3.4 * w, W0, 0.2); decal('ring', e.x, e.z, 0.3, 1.9 * w, c, 0.35, -1); decal('crack', e.x, e.z, 1, 1.3, rgb('#4a3024'), 1.2, 0.7); burst('spark', e.x, 0.9, e.z, 10, [c, W0], { v: 7, up: 6, s: 0.5, l: 0.4, add: 1 }); snd('thunder', 300); if (e.u === mineT && U.play) shake(0.25); break; }
    case 'thorn': if (near(e.x)) { const h = U.heroes[e.h]; thornFx(h.x, h.z, e.x, e.z); pop(e.h, 'giap'); } break;
    case 'shell': { const h = s.h[e.h]; U.heroes[e.h].shellT = now + 3500; pop(e.h, 'rua', 0); snd('gong', 500); decal('ring', h[0], h[1], 0.5, 2.4, GREEN, 0.5, -1); burst('spark', h[0], 1, h[1], 10, GREEN, { v: 4, up: 3, add: 1 }); break; }
    case 'atk': { const h = U.heroes[e.h], own = e.h === mineT && U.play, gap = atkGap(h.D, s.h[e.h][6], sumItems(s.h[e.h][19], h.ru).as + (s.h[e.h][10] & 8388608 ? RAPID : 0)) * 1000; if (own) { U.tgt = e.to; U.tgtT = now; } if (own && now - U.preA < gap * 0.75) break; if (own) { U.preA = now; U.nextAtk = now + gap - 40; } swing(e.h, e.x, e.z); break; }
    case 'hit': if (near(e.x)) {
      if (e.h != null) hitItem(e, s);
      if (e.w === 1) { flash(e.x, 1, e.z, 2.6, GOLD); decal('ring', e.x, e.z, 0.3, 1.5, ORANGE, 0.26, -0.9); burst('spark', e.x, 1, e.z, 7, [GOLD, CREAM], { v: 7, dir, sp: 0.9, up: 3, s: 0.42, l: 0.3, add: 1 }); burst('star', e.x, 1, e.z, 2, GOLD, { v: 4, up: 4, s: 0.35 }); if (e.fx != null && hyp(e.x - (U.pred?.x || 0), e.z - (U.pred?.z || 0)) < 4) shake(0.07); snd('knock', 110); }
      else if (e.w === 2) { flash(e.x, 1, e.z, 1.9, CREAM); burst('spark', e.x, 1, e.z, 5, GOLD, { v: 6, dir, sp: 1, up: 2, s: 0.36, l: 0.26, add: 1 }); snd('pop', 90); }
      else if (e.w === 3) { flash(e.x, 0.9, e.z, 3.4, HOT, 0.2); decal('ring', e.x, e.z, 0.4, 1.9, HOT, 0.3, -1); burst('spark', e.x, 0.8, e.z, 8, [HOT, GOLD], { v: 7, up: 4, s: 0.45, l: 0.35, add: 1 }); snd('bump', 120); }
      else if (e.w > 3) { const c = SHOT[U.heroes[e.h]?.k] || GOLD; flash(e.x, 1, e.z, 2.1, c); burst(e.w === 7 ? 'flake' : 'spark', e.x, 1, e.z, 6, [c, W0], { v: 6, dir, sp: 1, up: 2.5, s: 0.4, l: 0.3, add: e.w !== 7 }); snd('pop', 90); }
      else { flash(e.x, 0.8, e.z, 0.7, CREAM, 0.1); if (hyp(e.x - (U.pred?.x || 0), e.z - (U.pred?.z || 0)) < 7) snd('pop', 220); }
    } break;
    case 'splash': if (!near(e.x)) break;
      if (e.k2 === 3) { const s2 = e.big ? 1.5 : 1; flash(e.x, 1.1, e.z, 3 * s2, GOLD, 0.2); burst('spark', e.x, 1.1, e.z, 12, [GOLD, W0], { v: 8 * s2, up: 4, s: 0.5, l: 0.35, add: 1 }); decal('ring', e.x, e.z, 0.3, 1.8 * s2, GOLD, 0.32, -1); if (e.big) { burst('star', e.x, 1.2, e.z, 7, [GOLD, HOT], { v: 6, up: 6, s: 0.5 }); shake(0.1); } snd('knock', 90); break; }
      if (e.k2 === 4) { flash(e.x, 1, e.z, 1.7, QUILL, 0.14); burst('spark', e.x, 1, e.z, 5, [QUILL, W0], { v: 5, up: 3, s: 0.36, l: 0.3, add: 1 }); snd('pop', 90); break; }
      if (e.k2 === 5) { flash(e.x, 0.9, e.z, 3, ICE, 0.2); decal('soft', e.x, e.z, 1.3, 1.7, SNOW, 1, 0.6); burst('puff', e.x, 0.8, e.z, 9, W0, { v: 4, up: 3, g: 2, s: 0.9, l: 0.5, grow: 0.8, a: 0.9 }); burst('flake', e.x, 1, e.z, 7, ICE, { v: 5, up: 4, s: 0.5, l: 0.6 }); snd('bump', 110); break; }
      if (e.k2 === 6) { flash(e.x, 1, e.z, 2.8, TONG, 0.2); burst('drop', e.x, 1, e.z, 10, [TONG, W0], { v: 5, up: 4, s: 0.4 }); snd('bump', 110); break; }
      if (e.k2 === 7) { flash(e.x, 1, e.z, 2.8, HOT, 0.2); burst('flame', e.x, 0.9, e.z, 5, W0, { v: 4, up: 4, g: 6, s: 0.6, l: 0.45 }); burst('spark', e.x, 1, e.z, 6, [HOT, GOLD], { v: 6, up: 4, s: 0.4, l: 0.3, add: 1 }); snd('bump', 110); break; }
      if (e.k2 === 1) { flash(e.x, 1, e.z, 2.6, CARROT, 0.2); decal('ring', e.x, e.z, 0.3, 1.8, CARROT, 0.35, -1); burst('drop', e.x, 1, e.z, 12, [CARROT, LEAF, CREAM], { v: 6, up: 5, s: 0.42 }); snd('knock', 110); break; }
      if (e.k2 === 2) { flash(e.x, 0.8, e.z, 3.2, CREAM, 0.2); burst('disc', e.x, 0.4, e.z, 10, [MUD, rgb('#8c7a74')], { v: 5, up: 8, g: 20, s: 0.3, l: 0.7 }); burst('star', e.x, 1.2, e.z, 5, GOLD, { v: 5, up: 5, s: 0.45 }); shake(0.12); snd('knock', 110); break; }
      flash(e.x, 1, e.z, 3, CYAN, 0.2); decal('ring', e.x, e.z, 0.3, 2.2, CYAN, 0.38, -1); decal('soft', e.x, e.z, 1.2, 1.7, SEA, 0.8, 0.5); burst('drop', e.x, 1, e.z, 16, [CYAN, SEA, W0], { v: 6, up: 5, s: 0.46 }); snd('bump', 120); break;
    case 'ram': flash(e.x, 1.1, e.z, 4.2, GOLD, 0.24); decal('ring', e.x, e.z, 0.5, 3, GOLD, 0.4, -1); decal('crack', e.x, e.z, 1.4, 1.7, rgb('#5d4030'), 1.1, 0.7); burst('star', e.x, 1.2, e.z, 9, GOLD, { v: 6, up: 5, s: 0.55 }); burst('puff', e.x, 0.4, e.z, 8, CREAM, { v: 6, dir: Math.atan2(e.az || 0, e.ax || 1), sp: 1, up: 1.5, g: 1, s: 1.1, grow: 1.2, a: 0.8 }); shake(0.28); snd('knock', 100); break;
    case 'boom': if (e.k2 === 1) { fire(e.x, e.z, e.r, true); burst('egg', e.x, 0.8, e.z, 8, W0, { v: 6, up: 7, g: 14, s: 0.4, l: 0.7 }); decal('soft', e.x, e.z, e.r * 0.7, e.r * 0.8, GOLD, 1, 0.7); shake(0.4); snd('slam', 100); break; } fire(e.x, e.z, e.r, false); snd('bump', 100); break;
    case 'slam': if (e.k2 === 2 || e.k2 === 3) { fire(e.x, e.z, e.r, e.k2 === 3); if (e.k2 === 3) decal('crack', e.x, e.z, e.r, e.r * 1.15, rgb('#4a1a10'), 2, 0.9); shake(e.k2 === 3 ? 0.5 : 0.18); snd(e.k2 === 3 ? 'slam' : 'bump', 100); break; }
      if (e.k2 === 4) { flash(e.x, 0.5, e.z, 3.4, HONEY, 0.2); decal('ring', e.x, e.z, 0.4, e.r * 1.3, HONEY, 0.35, -1); burst('drop', e.x, 0.6, e.z, 18, [HONEY, rgb('#e8901e'), CREAM], { v: 5, up: 6, s: 0.5, l: 0.6 }); snd('bump', 100); break; }
      if (e.k2 === 9) { flash(e.x, 0.8, e.z, 4.4, GOLD, 0.24); decal('ring', e.x, e.z, 0.3, 2.2, GOLD, 0.4, -1); decal('disc', e.x, e.z, 0.9, 1.3, rgb('#ffe08a'), 1.3, 0.85); burst('shard', e.x, 0.6, e.z, 12, [CREAM, rgb('#ffe9b0')], { v: 5, up: 7, g: 15, s: 0.5, l: 0.7 }); burst('drop', e.x, 0.5, e.z, 10, [GOLD, HONEY], { v: 4, up: 6, s: 0.45 }); shake(0.18); snd('knock', 100); snd('bump', 100); break; }
      if (e.k2 === 10) { burst('flake', e.x, 1, e.z, 20, [ICE, W0], { v: 6, up: 7, g: 10, s: 0.6, l: 0.7, r0: 1.6 }); burst('puff', e.x, 0.3, e.z, 12, W0, { v: 4, up: 1.4, g: 1, s: 1.2, l: 0.6, grow: 1.2, r0: 2, a: 0.85 }); flash(e.x, 1, e.z, 6, ICE, 0.22); shake(0.2); snd('slam', 100); break; }
      if (e.k2 === 11) { flash(e.x, 0.8, e.z, 5, HOT, 0.2); decal('ring', e.x, e.z, 0.6, e.r * 1.35, MUD, 0.45, 0.95); decal('slash', e.x, e.z, 1.4, 3.5, CREAM, 0.36, -1, { spin: 13 }); decal('soft', e.x, e.z, e.r, e.r * 1.15, MUD, 1.6, 0.75); decal('crack', e.x, e.z, 2, 2.6, MUD, 1.6, 0.8); burst('drop', e.x, 0.8, e.z, 26, [MUD, rgb('#c98f5c'), rgb('#7d5233')], { v: 9, up: 6, s: 0.6, l: 0.7, r0: 0.7 }); shake(0.25); snd('bump', 100); snd('slam', 200); break; }
      if (e.k2 === 12) { for (let q = 0; q < 3; q++) later(q * 55, () => decal('ring', e.x, e.z, 0.6, e.r * (1.1 + q * 0.25), q === 1 ? W0 : FROG, 0.4, -1)); for (let q = 0; q < 16; q++) burst('streak', e.x, rnd(0.4, 1.8), e.z, 1, [W0, FROG], { v: 14, up: 0.5, g: 0, s: 0.9, l: 0.3, add: 1 }); burst('puff', e.x, 0.8, e.z, 20, [W0, rgb('#dff5d0')], { v: 10, up: 1.6, g: 0, s: 1.4, l: 0.55, grow: 1.5, a: 0.85 }); shake(0.3); snd('whoosh'); snd('slam', 200); break; }
      if (e.k2 === 6) { for (let q = 0; q < 3; q++) later(q * 60, () => decal('ring', e.x, e.z, 0.6, e.r * (1.1 + q * 0.2), [FROG, W0, HONEY][q], 0.45, -1)); for (let q = 0; q < 10; q++) { const a = q * 0.628; U.parts.push({ k: 'web', x: e.x + Math.cos(a), y: 1.4, z: e.z + Math.sin(a), vx: Math.cos(a) * e.r * 2, vy: 0, vz: Math.sin(a) * e.r * 2, g: 0, s: 1.1, c: q % 2 ? FROG : W0, t: 0, l: 0.4, r: 0, a: 1, grow: 1 }); } flash(e.x, 1.2, e.z, e.r * 2, FROG, 0.24); shake(0.35); snd('gong', 100); snd('slam', 200); break; }
      if (e.k2 === 7) { decal('crack', e.x, e.z, e.r, e.r * 1.1, rgb('#4a3024'), 1.8, 0.9); decal('ring', e.x, e.z, 0.4, e.r * 1.4, QUILL, 0.4, -1); for (let q = 0; q < 16; q++) { const a = q * 2.4, d = e.r * 0.92 * Math.sqrt((q + 0.5) / 16); U.rays.push({ spike: 1, x: e.x + Math.cos(a) * d, z: e.z + Math.sin(a) * d, t: 0, l: 1.1, w: rnd(1.5, 2.6) }); } burst('disc', e.x, 0.4, e.z, 14, [MUD, NUT], { v: 5, up: 9, g: 20, s: 0.3, l: 0.7, r0: 1 }); shake(0.4); snd('slam', 100); break; }
      if (e.k2 === 8) { flash(e.x, 0.8, e.z, e.r * 2.4, ICE, 0.3); decal('ring', e.x, e.z, 0.5, e.r * 1.5, ICE, 0.5, -1); decal('soft', e.x, e.z, e.r, e.r * 1.1, SNOW, 1.6, 0.6); burst('flake', e.x, 0.8, e.z, 26, [ICE, W0], { v: 8, up: 7, g: 9, s: 0.65, l: 0.8 }); shake(0.3); snd('slam', 100); snd('win', 400); break; }
      flash(e.x, 0.5, e.z, 7, GOLD, 0.26); decal('crack', e.x, e.z, e.r * 1.1, e.r * 1.25, rgb('#4a3024'), 2, 0.9); decal('ring', e.x, e.z, 0.6, e.r * 1.7, GOLD, 0.45, -1); decal('ring', e.x, e.z, 0.3, e.r * 1.2, W0, 0.3, -1); burst('puff', e.x, 0.3, e.z, 20, [CREAM, rgb('#e2bd84')], { v: 9, up: 1.6, g: 2, s: 1.5, l: 0.7, grow: 1.6, r0: 1, a: 0.85 }); burst('disc', e.x, 0.4, e.z, 14, [MUD, rgb('#8c7a74')], { v: 6, up: 9, g: 20, s: 0.3, l: 0.8, r0: 0.8 }); shake(0.5); snd('slam', 100); break;
    case 'drop': for (let i = 0; i < 5; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * e.r * 0.95; U.falls.push({ x: e.x + Math.cos(a) * r, z: e.z + Math.sin(a) * r, t: -i * 0.07 }); } snd('bump', 200); break;
    case 'camp': if (near(e.x)) { burst('puff', e.x, 0.8, e.z, 12, W0, { v: 4, up: 3, s: 1, g: -1, l: 0.7, grow: 1, a: 0.85 }); burst(e.k2 ? 'disc' : 'star', e.x, 1, e.z, 14, e.k2 ? [GOLD, HONEY] : [PURP, CYAN, GOLD], { v: 5, up: 8, g: 14, s: e.k2 ? 0.34 : 0.55, l: 0.9 }); flash(e.x, 1, e.z, 4.5, e.k2 ? GOLD : PURP, 0.24); if (e.h === mineT) snd('coin', 80); snd('bump', 100); } break;
    case 'cast': if (s.h[e.h]?.[19]?.some(([n]) => ITEMS[n].id === 'sach') && near(e.x) && !(s.h[e.h] && unseen(s.h[e.h], e.h))) { burst('page', e.x, 1.6, e.z, 7, [W0, rgb('#e9dcff')], { v: 4, up: 5, g: 6, s: 0.5, l: 0.7 }); decal('ring', e.x, e.z, 0.3, 1.8, PURP, 0.4, -1); pop(e.h, 'sach', 3000); } if (e.h === mineT && U.play && now - (U.preC[e.i] || 0) < 2500) { U.preC[e.i] = 0; break; } castFx(e); break;
    case 'spell': if (e.h === mineT && U.play && now - (U.preS[e.s] || 0) < 2500) { U.preS[e.s] = 0; break; } spellFx(e); break;
    case 'rune': runeFx(e); break;
    case 'kill': { burst('puff', e.x, 0.8, e.z, 14, W0, { v: 4, up: 3, s: 1, g: -1, l: 0.8, grow: 1, a: 0.85 }); burst('star', e.x, 1, e.z, 10, GOLD, { v: 6, up: 6, s: 0.5 }); flash(e.x, 1, e.z, 5, W0, 0.25); shake(0.3); feed(e, U.play && (e.by === mineT || e.u === mineT || e.as.includes(mineT))); const on = U.play; U.strk[e.u] = 0; if (e.by >= 0) U.strk[e.by] = e.s || 0; if (announce(e, on ? mineT : -1)) break;
      if (on && e.u === mineT) snd('lose', 500); else if (on && (e.by === mineT || e.as.includes(mineT))) snd('bigCombo', 500); else snd('pop', 200); break; }
    case 'tower': { const z = e.z || 0; flash(e.x, 2, z, 9, CREAM, 0.35); decal('ring', e.x, z, 1, 7, TEAM[e.team].map(rgb)[0], 0.7, -1); burst('puff', e.x, 1, z, 24, [CREAM, W0], { v: 6, up: 3, g: 1, s: 1.9, l: 1.1, grow: 1.5, a: 0.9 }); burst('disc', e.x, 2, z, 22, [...TEAM[e.team].map(rgb), rgb('#d9ccd6')], { v: 7, up: 9, g: 18, s: 0.45, l: 1.1 }); shake(0.7); if (e.i >= 0) feedRow(`<b>${DOT[e.team]} Trụ vỡ</b>`); snd('thunder', 400); if (e.team !== U.v) coachDone('push'); break; }
    case 'fall': feedRow(`<b>${DOT[e.team]} ${e.team === U.v && U.play ? 'Nhà bạn' : TEAMS[e.team].replace('Đội', 'Nhà')} sập rồi</b>`, e.team === U.v); snd(e.team === U.v ? 'lose' : 'fanfare', 500); break;
    case 'lv': { const h = s.h[e.h]; if (!near(h[0]) || unseen(h, e.h)) break; decal('ring', h[0], h[1], 0.5, 2.6, GOLD, 0.6, -1); decal('ring', h[0], h[1], 0.3, 1.8, CREAM, 0.8, -1); burst('spark', h[0], 0.4, h[1], 14, GOLD, { v: 2, up: 6, g: 2, s: 0.45, l: 0.8, r0: 0.9, add: 1 }); if (e.h === mineT) snd('win', 900); break; }
    case 'spawn': { const h = s.h[e.h]; if (!near(h[0]) && e.h !== mineT) break; decal('ring', h[0], h[1], 2.8, 0.6, GOLD, 0.6, -1); if (e.h === mineT) { U.pred = { x: h[0], z: h[1] }; U.hist = []; } break; }
  }
}
const DOT = ['🔵', '🔴', '🟡'];
function endShow(w) { if (U.shop) closeShop(); if (U.info) closeInfo(); U.el.coach.classList.add('hidden'); U.annQ = []; annNext(); const me = U.v === w; big(U.play ? (me ? 'CHIẾN THẮNG!' : 'Thua mất rồi') : `${TEAMS[w]} thắng!`, (me ? 'good' : 'bad') + ' end'); snd(me ? 'fanfare' : 'lose', 500); }

// ---------- Mỗi khung hình ----------
const ease = (q) => 1 - (1 - q) ** 3;
function frame() {
  if (!U || U.mode !== 'fight') return; U.raf = requestAnimationFrame(frame);
  const now = performance.now(), gone = Math.min(0.25, U.last ? (now - U.last) / 1000 : 0.016), dt = Math.min(0.05, gone); U.last = now; // gone: thời gian thật, để khựng hình vẫn đi đủ quãng đường
  C.fast.pump?.(); if (!U || U.mode !== 'fight' || !U.snaps.length) return; const st = U.st, L = U.snaps, last = latest(); if (!U.go) { U.go = true; U.el.wait.classList.add('hidden'); }
  perf(dt);
  // Lùi lại một chút để luôn có đủ 2 mốc mà vẽ mượt
  U.delay = lerp(U.delay, clamp((U.gap || 0.05) * 1.25 + U.jit * 2 + 0.012, 0.045, 0.32), 0.03);
  const T = now / 1000 - U.off - U.delay; let i = L.length - 1; while (i > 0 && L[i].s.t > T) i--;
  const A = L[i], B = L[Math.min(i + 1, L.length - 1)], k = B === A ? 0 : clamp((T - A.s.t) / (B.s.t - A.s.t), 0, 1), S = last.s;
  if (now - U.sent > 33) send(false);
  U.jobs = U.jobs.filter(([t, fn]) => { if (now < t) return true; fn(); return false; });
  // --- Tướng mình: đoán trước bước đi và đòn đánh ---
  const me = S.h[U.me]; let goA = null; const ik = me[19].join(); if (U.ik !== ik) { U.ik = ik; U.I = sumItems(me[19], U.ru); }
  if (U.play && U.pred) {
    const p = U.pred, f = me[10], M = U.mot && now < U.mot.end ? U.mot : null, mot = motOn(now), lock = !M && (me[8] > 0 || (f & (1 | 128)) || ((f & 12) && !mot) || now - (U.lock || 0) < 60), mvn = hyp(U.joy.x, U.joy.z) > 0.12, want = U.atk || now < U.atkT; let jx = U.joy.x, jz = U.joy.z;
    if (U.qd && !whyNot(U.qd.i)) { const q = U.qd; U.qd = null; cast(q.i, q.aim.auto && U.D.sk[q.i].kind !== 'self' ? { ...autoAim(q.i), auto: 1 } : q.aim); } else if (U.qd && now > U.qd.t) U.qd = null;
    if (!lock && !M && !(f & (16 | 2097152)) && U.over < 0) {
      const g = want || (!mvn && U.nextAtk < now) ? findTarget() : null;
      if (g && want && g.d <= U.D.range && now >= U.nextAtk) { U.preA = now; U.nextAtk = now + atkGap(U.D, me[6], U.I.as + (f & 8388608 ? RAPID : 0)) * 1000; U.tgtT = now; swing(U.me, g.x, g.z); if (!U.atk) U.atkT = Math.max(U.atkT, now + U.lat + 180); }
      else if (g && want && !mvn && g.d > U.D.range) { const l = hyp(g.x - p.x, g.z - p.z) || 1; jx = (g.x - p.x) / l; jz = (g.z - p.z) / l; goA = Math.atan2(jz, jx); }
      if (g && want) { U.tgt = g.id; U.tgtT = now; }
    }
    if (M) { // đang lướt hoặc nhảy: máy mình tự tính
      if (M.air) { const q = clamp((now - M.t0) / (M.end - M.t0), 0, 1); p.x = lerp(M.x0, M.x1, q); p.z = lerp(M.z0, M.z1, q); } else { const g = Math.min(gone, (M.end - now + gone * 1000) / 1000); p.x += M.vx * g; p.z += M.vz * g; stepMove(p, 0, 0, 0, 0.01, solids(), U.map); if (M.ram && foesOf(S).some(([q, t]) => hyp(q[0] - p.x, q[1] - p.z) < U.heroes[t].D.r + 1)) M.end = now; }
    } else if (lock) { const q = hyp(me[0] - p.x, me[1] - p.z) > 6 ? 1 : 1 - Math.exp(-dt * 22); p.x = lerp(p.x, me[0], q); p.z = lerp(p.z, me[1], q); } else {
      const sp = me[20] * (now - U.preA < 170 ? windK(U.D) : 1), sol = solids(), ek = 1 - Math.exp(-dt * 7), ex = U.err.x * ek, ez = U.err.z * ek; U.err.x -= ex; U.err.z -= ez; if (ex || ez) { p.x += ex; p.z += ez; U.hist.forEach((q) => { q.x += ex; q.z += ez; }); }
      for (let left = gone; left > 0.0005; left -= 0.034) stepMove(p, jx, jz, sp, Math.min(0.034, left), sol, U.map);
    }
    U.hist.push({ t: now, x: p.x, z: p.z }); while (U.hist.length > 90) U.hist.shift();
  }
  const low = st.low, fx = st.fx, top = st.top; low.begin(); fx.begin(); top.begin();
  const ell = (key, x, z, r, c, a, rot = 0) => low.flat(key, x, z, r * 2.17, r * 2.17, c, a, rot);
  // --- Vùng chiêu, tầm trụ ---
  const walls = [], nests = [];
  for (const z of S.z) {
    const mine = z[2] === U.v, kd = z[1], zx = z[3], zz = z[4], zr = z[5], T0 = ZT[kd], q = clamp(1 - z[6] / T0, 0.02, 1), c = mine ? [CYAN, CYAN, GREEN, HONEY, ORANGE, ORANGE, CYAN, FROG, FROG, QUILL, ICE, ICE, GOLD][kd] : RED; if (!near(zx)) continue;
    if (kd === 10) { const up = clamp((T0 - z[6]) / 0.16, 0, 1), o = clamp(z[6] / 0.25, 0, 1); walls.push([zx, zz, 1, Math.max(0.03, ease(up) * o), z[0] * 1.7]); ell('soft', zx, zz, 1.25, mine ? ICE : RED, 0.8 * o); if (Math.random() < 0.05) burst('spark', zx + rnd(-0.6, 0.6), rnd(0.8, 2.2), zz, 1, W0, { v: 0.2, up: 1, g: 0, s: 0.4, l: 0.5, add: 1 }); continue; }
    if (kd === 12) { const up = clamp((T0 - z[6]) / 0.5, 0, 1); nests.push([zx, zz, 0.95 * ease(up) + 0.01, 1, z[0]]); ell('ring', zx, zz, 1.05, c, 0.6 + 0.3 * Math.sin(now / 260), now / 1500); continue; }
    ell('zone', zx, zz, zr, c, 0.75 + 0.2 * Math.sin(now / 90), now / 900);
    if (kd === 1) ell('swirl', zx, zz, zr * 0.8, c, -0.45, now / 350);
    else if (kd === 2) { ell('soft', zx, zz, zr * 0.95, LEAF, 0.45); const up = clamp((T0 - z[6]) / 0.3, 0, 1) * clamp(z[6] / 0.25, 0, 1); for (let i = 0; i < 7; i++) { const a = i * 2.4 + z[0], d = zr * (0.25 + 0.6 * ((i * 0.37) % 1)), hx = zx + Math.cos(a) * d, hz = zz + Math.sin(a) * d; ell('soft', hx, hz, 0.45, DARK, 0.4 * up); fx.add('carrot', hx, 0.65 * up + 0.08 * Math.sin(now / 160 + i), hz, 1.35 * up, 1.35 * up, W0, 1, 0.75 + 0.12 * Math.sin(now / 200 + i)); } if (Math.random() < 0.25) burst(mine ? 'heart' : 'spark', zx + rnd(-1, 1) * zr * 0.7, 0.4, zz + rnd(-1, 1) * zr * 0.7, 1, mine ? rgb('#ff9cc0') : RED, { v: 0.4, up: 3, g: 0, s: 0.4, l: 0.7 }); }
    else if (kd === 3) { if (z[6] < 3) { const g = Math.min(1, z[6] / 0.4); ell('soft', zx, zz, zr * 1.25, HONEY, 0.95 * g); ell('soft', zx, zz, zr * 1.1, rgb('#f0a51c'), 0.9 * g); for (let i = 0; i < 6; i++) { const a = i * 1.05 + z[0], d = zr * 0.62; ell('disc', zx + Math.cos(a) * d, zz + Math.sin(a) * d, 0.55 + 0.12 * Math.sin(now / 260 + i * 2), HONEY, 0.9 * g); } ell('disc', zx, zz, zr * 0.5, HONEY, 0.9 * g); ell('disc', zx - 0.3, zz - 0.4, 0.22, CREAM, 0.9 * g); } }
    else if (kd === 11) { ell('soft', zx, zz, zr * 1.05, SNOW, 0.6); ell('swirl', zx, zz, zr * 0.95, ICE, -0.8, -now / 260); ell('ring', zx, zz, zr * q, W0, 0.9); for (let i = 0; i < 14; i++) { const g = ((now / 900 + i * 0.37) % 1), a = i * 2.4 + now / 420, d = zr * (0.25 + 0.7 * ((i * 0.618) % 1)); fx.add(i % 3 ? 'flake' : 'puff', zx + Math.cos(a) * d, 4.2 * (1 - g), zz + Math.sin(a) * d, i % 3 ? 0.6 : 1.1, i % 3 ? 0.6 : 1.1, i % 2 ? W0 : ICE, 0.9 * Math.sin(g * 3.14), now / 300 + i); } }
    else { ell('zone', zx, zz, zr * q, c, 0.8); if (kd === 9) for (let i = 0; i < 7; i++) ell('soft', zx + Math.cos(i * 0.9) * zr * 0.6, zz + Math.sin(i * 0.9) * zr * 0.6, 0.5 * q, DARK, 0.6); ell('soft', zx, zz, zr * 0.75 * q, kd === 5 ? FIRE : DARK, 0.6);
      if (kd === 5) { const y = 15 * (1 - q), o = 4 * (1 - q); fx.beam('streak', zx + o + 2.4, y + 7, zz, zx + o, y, zz, 3.4, HOT, -1); fx.add('soft', zx + o, y + 0.5, zz, 5, 5, HOT, -0.8); fx.add('meteor', zx + o, y + 0.8, zz, 3.6, 3.6, W0, 1, 0.12 * Math.sin(now / 50)); if (Math.random() < 0.8) burst('flame', zx + o, y + 1.5, zz, 1, W0, { v: 1, up: 2, g: 0, s: 0.7, l: 0.4 }); } }
  }
  st.prop('icew', walls); st.prop('nest', nests);
  U.map.camps.forEach((c, q) => { const t = S.c?.[q]; if (t > 0 && near(c.x)) { const n = String(t); top.add('disc', c.x, 0.9, c.z, 1.15, 1.15, DARK, 0.5); top.num(n, c.x, 0.9, c.z, 0.62, c.kind === 'nam' ? PURP : GOLD, 0.95); } }); // còn bao lâu quái mọc lại
  st.builds.forEach((b, q) => {
    const alive = S.b[q] > 0; if (b.m.visible !== alive) { b.m.visible = alive; b.r.visible = !alive; } if (!alive || !near(b.x)) return;
    const own = b.team === U.v, tw = !b.nx, c = TEAM[b.team].map(rgb)[0]; ell('soft', b.x, b.z, tw ? 2.1 : 3.1, DARK, 0.55); fx.add('soft', b.x, tw ? 3.5 : 3.1, b.z, tw ? 2 : 3, tw ? 2 : 3, c, -0.4 - 0.15 * Math.sin(now / 300 + q));
    if (!own && U.pred && hyp(b.x - U.pred.x, b.z - U.pred.z) < 13) { const hot = S.bt[q] === U.me + 1; ell('ring', b.x, b.z, twOf({ tower: tw ? 0 : -1 }).range + 0.65, hot ? RED : CREAM, hot ? 1 : 0.45, now / 4000); if (hot) { const p = U.pred; fx.beam('white', b.x, tw ? 3.5 : 3.2, b.z, p.x, 1, p.z, 0.09 + 0.04 * Math.sin(now / 60), RED, -0.8); ell('ring', p.x, p.z, 1.35 + 0.15 * Math.sin(now / 90), RED, 1); } }
  });
  // Bệ hồi máu: đài pha lê có vòng sét; địch lại gần thì hiện vòng đỏ báo trước
  for (let tm = 0; tm < U.map.n; tm++) { const { px: x, pz } = st.fount[tm]; if (!near(x) || U.gone.includes(tm)) continue; const c = TEAM[tm].map(rgb)[0], own = tm === U.v; ell('swirl', x, pz, FT.range * 0.9, c, -0.25, (own ? 1 : -1) * now / 900); ell('zone', x, pz, FT.range, own ? c : RED, own ? 0.3 : 0.75 + 0.2 * Math.sin(now / 160), now / 2500); fx.add('soft', x, 2.9, pz, 3.2, 3.6, c, -0.5 - 0.2 * Math.sin(now / 220)); for (let i = 0; i < 3; i++) { const a = now / 480 + i * 2.094; fx.add('spark', x + Math.cos(a) * 1.3, 2.9 + 0.4 * Math.sin(now / 300 + i), pz + Math.sin(a) * 1.3, 0.7, 0.7, i % 2 ? W0 : c, -1, a); } }
  S.f.forEach((on, q) => { const g = st.fruit[q]; g.visible = !!on; if (on) { g.position.y = 0.15 + Math.sin(now / 300 + q) * 0.12; g.rotation.y = now / 900; ell('ring', g.position.x, g.position.z, 1 + 0.08 * Math.sin(now / 300), GREEN, 0.7); } });
  if (U.play && U.pred && me[8] <= 0 && (U.atk || now - (U.ringT || -9e9) < 700)) ell('ring', U.pred.x, U.pred.z, U.D.range + 0.5, W0, 0.5);
  if (U.aim) drawAim(low);
  // --- Tướng ---
  FIRES.length = 0; S.h.forEach((q, t) => { if (q[8] <= 0 && !(q[10] & 768) && q[19].some(([n]) => ITEMS[n].id === 'lua')) FIRES.push([U.heroes[t].x, U.heroes[t].z, U.heroes[t].team]); }); // ai đang rực lửa: địch đứng gần cũng bén lửa
  U.heroes.forEach((h, t) => {
    const a = A.s.h[t], b = B.s.h[t], cur = S.h[t], mine = t === U.me && U.play && U.pred, far = hyp(b[0] - a[0], b[1] - a[1]) > 3.4, heo = h.D.range < 3, K = h.k;
    let x = mine ? U.pred.x : far ? b[0] : lerp(a[0], b[0], k), z = mine ? U.pred.z : far ? b[1] : lerp(a[1], b[1], k), an = angLerp(a[2], b[2], k); const M = mine && U.mot && now < U.mot.end ? U.mot : null, fl = mine ? (cur[10] & (motOn(now) ? ~12 : -1)) | (M ? (M.air ? 8 : 4) : 0) : k > 0.5 ? b[10] : a[10], dead = (mine ? cur : b)[8] > 0;
    if (mine && !dead && !(fl & 4)) { if (hyp(U.joy.x, U.joy.z) > 0.1) an = Math.atan2(U.joy.z, U.joy.x); else if (goA != null) an = goA; else an = h.stay ?? an; if (U.faceT && now < U.faceT[1]) an = U.faceT[0]; }
    if (h.face && now < h.face[1] && !(fl & 4)) an = h.face[0]; if (mine) h.stay = an;
    if (!h.seen) { h.a = an; h.x = x; h.z = z; h.seen = true; }
    const ox = h.x, oz = h.z, mv = hyp(x - h.x, z - h.z); h.mv = lerp(h.mv, dt > 0 && mv < 2 ? mv / dt : 0, 0.3); h.x = x; h.z = z; h.a = angLerp(h.a, an, 1 - Math.exp(-dt * (h.face && now < h.face[1] ? 36 : 26))); h.walk += Math.min(h.mv, 9) * dt * 2.3;
    const m = h.m, run = clamp(h.mv / 4, 0, 1), sn = Math.sin(h.walk); h.deadT = dead ? (h.deadT || 0) + dt : 0;
    const jump = M ? (M.air ? clamp((now - M.t0) / (M.end - M.t0), 0, 1) : 0) : fl & 8 ? clamp(1 - (mine ? cur : b)[14] / (h.D.sk[2].air || 0.75), 0, 1) : 0, air = Math.sin(jump * Math.PI) * 4.6; h.air = lerp(h.air || 0, air, 0.5); h.hpK = cur[3] / cur[4];
    const lx = pose(h, now, dt, run, fl, jump, dead, 1);
    const hidden = unseen(cur, t); m.g.visible = h.deadT < 0.9 && !hidden && (near(x) || mine); m.g.position.set(x + Math.cos(h.a) * lx, h.air, z + Math.sin(h.a) * lx); m.g.rotation.y = Math.PI / 2 - h.a;
    const hp = cur[3]; if (hp < (h.hp ?? hp) - 6) h.hot = now + 90; h.hp = hp; m.flash(now < (h.hot || 0), fl & (256 | 512));
    if (dead || hidden || !near(x)) return; const own = t === U.me;
    if (own && fl & 256) { ell('zone', x, z, 1.5, GREEN, 0.8, now / 1100); }
    if (fl & 2097152) { const a = now / 70; for (const q of [0, 2.09, 4.19]) fx.flat('slash', x, z, 5, 5, q ? QUILL : W0, q ? 0.85 : -0.8, a + q, 0.8 + q * 0.12, 0.1); ell('disc', x, z, 2.3, QUILL, 0.22); ell('ring', x, z, 2.45, GOLD, -1); for (let q = 0; q < 8; q++) { const b2 = a * 0.5 + q * 0.785, ca = Math.cos(b2), sa = Math.sin(b2); fx.beam('streak', x + ca * 0.9, 0.9, z + sa * 0.9, x + ca * 2.4, 0.8, z + sa * 2.4, 0.5, q % 2 ? QUILL : W0, 1); } if (Math.random() < 0.6) burst('spark', x + Math.cos(a) * 2, 0.8, z + Math.sin(a) * 2, 1, [QUILL, W0], { v: 3, dir: a + 1.57, sp: 0.4, up: 2, s: 0.4, l: 0.3, add: 1 }); snd('spin' + t, 240, C.sfx.whoosh); } // Nhím quay gai
    if (fl & 8388608) { ell('ring', x, z, 1.25 + 0.08 * Math.sin(now / 60), GOLD, -1); fx.add('spark', x + Math.cos(now / 90) * 0.9, 1.3, z + Math.sin(now / 90) * 0.9, 0.7, 0.7, GOLD, -1, now / 80); }
    const wn = (fl >> 24) & 3; for (let q = 0; q < wn; q++) { const a2 = now / 420 + (q / wn) * 6.283, wx = x + Math.cos(a2) * 1.45, wz = z + Math.sin(a2) * 1.45, wy = 1.35 + 0.18 * Math.sin(now / 170 + q * 2); ell('soft', wx, wz, 0.55, HOT, 0.45); fx.add('soft', wx, wy, wz, 1.7, 1.7, HOT, -0.75); fx.add('flame', wx, wy + 0.12, wz, 1.05, 1.25 + 0.12 * Math.sin(now / 60 + q), W0, 1); } // lửa ma trơi
    if (fl & 67108864) { ell('zone', x, z, 3.3, FROG, 0.6 + 0.3 * Math.sin(now / 70), now / 500); fx.add('bub', x, 1.7, z, 4.6 + 0.2 * Math.sin(now / 60), 4.4, FROG, 0.55); } // Ếch đang phồng bụng
    if (fl & 134217728) { for (let q = 0; q < 6; q++) { const a2 = now / 500 + q * 1.047; fx.add('drop', x + Math.cos(a2) * 1.35, 0.9 + 0.5 * Math.sin(now / 200 + q * 1.3), z + Math.sin(a2) * 1.35, 0.62, 0.62, q % 2 ? MUD : rgb('#7d5233'), 1); } ell('zone', x, z, 2.9, MUD, 0.75, now / 700); } // khiên bùn sắp nổ
    if (fl & 131072) { ell('soft', x, z, 1.5, HONEY, 0.9); ell('ring', x, z, 1.15, HONEY, 0.95); for (let q = 0; q < 3; q++) ell('disc', x + Math.cos(q * 2.1 + t) * 0.55, z + Math.sin(q * 2.1 + t) * 0.55, 0.28, HONEY, 0.95); if (run > 0.4 && now - (h.honT || 0) > 110) { h.honT = now; decal('disc', x + rnd(-0.25, 0.25), z + rnd(-0.25, 0.25), 0.34, 0.3, HONEY, 1.4, 0.8); } } // dính mật ong: kéo vệt vàng
    if (fl & 786432) { const n = (fl >> 18) & 3; for (let q = 0; q <= n; q++) { const a = now / 800 + (q / (n + 1)) * 6.283; fx.add('shard', x + Math.cos(a) * 1.1, 1.25 + 0.15 * Math.sin(now / 200 + q), z + Math.sin(a) * 1.1, 0.5, 0.5, n > 2 ? rgb('#ff9a7a') : rgb('#cfd8e6'), 1, a * 1.3); } } // giáp đang nứt
    if (fl & 1048576) { fx.add('puff', x + 0.1 * Math.sin(now / 90), 2.75, z, 1.1, 0.8, rgb('#a58a80'), 0.6); for (let q = 0; q < 4; q++) fx.add('disc', x + Math.cos(now / 240 + q * 1.57) * 0.6, 2.75 + 0.12 * Math.sin(now / 130 + q), z + Math.sin(now / 240 + q * 1.57) * 0.4, 0.15, 0.15, PEP, 1); } // dính tiêu
    if (fl & 4194304) { fx.add('hex', x, 1.25, z, 3.1, 3.3, ICE, 0.75); fx.add('soft', x, 1.2, z, 3.6, 3.6, ICE, -0.6); for (let q = 0; q < 4; q++) fx.add('flake', x + Math.cos(q * 1.57 + 0.6) * 1, 0.7 + (q % 2) * 1.1, z + Math.sin(q * 1.57 + 0.6) * 0.8, 0.6, 0.6, W0, 0.95); } // đóng băng
    if (fl & 1024 && run > 0.5 && Math.random() < 0.5) burst('streak', x, rnd(0.4, 1.6), z, 1, fl & 512 ? SMOKE : GREEN, { v: 0.6, up: 0.3, g: 0, s: 0.7, l: 0.3, add: 1 });
    if (run > 0.6 && !(fl & 12) && Math.sign(sn) !== h.step) { h.step = Math.sign(sn); if (near(x)) burst('puff', x, 0.1, z, 1, CREAM, { v: 0.5, up: 0.7, g: 0, s: 0.55, l: 0.35, grow: 1, a: 0.5 }); }
    ell('soft', x, z, 1.05 - h.air * 0.08, DARK, 0.3); ell('ring', x, z, 1.05, own ? GREEN : rgb(TEAM[h.team][0]), 0.95);
    if (fl & 4) { const c = DASH[K] || PURP; if (mv > 0.01) U.trails.push({ x0: ox, z0: oz, x1: x, z1: z, c, w: heo ? 2.3 : 1.6, t: 0 }); if (K === 'heo') { const ca = Math.cos(h.a), sa = Math.sin(h.a); fx.flat('slash', x + ca * 0.55, z + sa * 0.55, 3.3, 3.3, GOLD, -1, h.a - 0.55, 0.9); fx.flat('slash', x + ca * 0.9, z + sa * 0.9, 2.6, 2.6, W0, -0.8, h.a - 0.5, 1.2); } if (Math.random() < 0.8) burst(heo ? 'puff' : 'spark', x, 0.5, z, 1, heo ? CREAM : PURP, { v: 1, up: 1, g: 0, s: heo ? 1 : 0.5, l: 0.4, a: 0.8, add: !heo }); }
    if (fl & 2048 && Math.random() < 0.35) burst('flame', x + rnd(-0.4, 0.4), rnd(0.8, 1.8), z, 1, W0, { v: 0.4, up: 3, g: -1, s: 0.65, l: 0.5 });
    if (fl & 8192) { ell('ring', x, z, 1.3 + 0.08 * Math.sin(now / 100), GOLD, -1); fx.add('spark', x, 2.9 + h.air, z, 0.9, 0.9, GOLD, -0.9, now / 300); }
    if (fl & 32) { ell('ring', x, z, 1.25 + 0.1 * Math.sin(now / 80), PURP, -1); for (let q = 0; q < 2; q++) { const a2 = now / 170 + q * Math.PI; fx.add('spark', x + Math.cos(a2) * 0.95, 1.2, z + Math.sin(a2) * 0.95, 0.6, 0.6, PURP, -1, a2); } }
    if (fl & 16) { const q = 1 - (mine ? cur : b)[14] / 4; ell('zone', x, z, 1.7, GOLD, 0.7, now / 700); ell('ring', x, z, 0.3 + 1.7 * q, GOLD, -1); fx.add('soft', x, 1.3, z, 2.2, 3.4 * q + 0.4, GOLD, -0.45); }
    const its = cur[19]; if (its?.length && !(fl & 256 && h.team !== U.v)) { worn(h, x, z, its, fl & 768 ? 0 : fl, fx, low, now, run, now - (h.hot || 0) > 4000 && hp < cur[4] - 5); }
    if (FIRES.some(([fx0, fz0, tm]) => tm !== h.team && hyp(fx0 - x, fz0 - z) < AURA_R + h.D.r)) { top.add('flame', x + 0.35, 1.1 + 0.05 * Math.sin(now / 50), z, 0.6, 0.75 + 0.1 * Math.sin(now / 60), W0, 0.95); top.add('flame', x - 0.35, 0.8, z, 0.5, 0.65 + 0.1 * Math.sin(now / 70), W0, 0.95); }
    // thanh máu
    const Y = TALL[K] + h.air, w2 = 2.2, max = Math.max(cur[4], cur[3] + cur[5]), f = cur[3] / max, sh = cur[5] / max, X0 = 0.17; h.show = lerp(h.show ?? f, f, 0.12);
    top.add('white', x, Y, z, w2 + 0.12, 0.44, DARK, 0.88, 0, X0); const bar = (p0, p1, c, al) => { if (p1 > p0) top.add('white', x, Y, z, (p1 - p0) * w2, 0.31, c, al, 0, X0 - w2 / 2 + ((p0 + p1) / 2) * w2); };
    if (h.show > f) bar(f, h.show, W0, 0.85); bar(0, f, own ? GREEN : h.team === U.v ? BLUE : foeC(h.team), 1); if (sh > 0) bar(f, f + sh, W0, 0.95); for (let q = 250; q < max; q += 250) top.add('white', x, Y, z, 0.035, 0.2, DARK, 0.55, 0, X0 - w2 / 2 + (q / max) * w2, 0.05);
    top.add('disc', x, Y, z, 0.7, 0.7, DARK, 1, 0, X0 - w2 / 2 - 0.14); top.num(cur[6], x, Y, z, cur[6] > 9 ? 0.42 : 0.54, GOLD, 1, X0 - w2 / 2 - 0.14);
    if (fl & 1) for (let q = 0; q < 3; q++) { const a2 = now / 200 + q * 2.1; top.add('star', x + Math.cos(a2) * 0.75, Y - 0.55, z + Math.sin(a2) * 0.75, 0.45, 0.45, GOLD, 1); } else if (fl & 4096) top.add('swirl', x, Y - 0.55, z, 0.8, 0.8, PURP, 1, now / 300); else if (fl & 2) top.add('drop', x, Y, z, 0.42, 0.42, fl & 131072 ? HONEY : CYAN, 0.95, 0, 0, 0.5);
    if (cur[5] > 0) { fx.add('bub', x, 1.35 + h.air, z, 3.7 + 0.1 * Math.sin(now / 120), 3.7, fl & 134217728 ? rgb('#c98f5c') : rgb('#ffd9a0'), 0.8); fx.add('bub', x, 1.35 + h.air, z, 3.7, 3.7, GOLD, -0.35); }
  });
  drawMinions(A, B, k, st, now, dt, low, top);
  // --- Mục tiêu đang đánh: vòng đỏ dưới chân ---
  if (U.play && now - U.tgtT < 900 && U.tgt) { const h = U.heroes[U.tgt - 1] || U.units.get(U.tgt), b = st.builds[U.tgt - 1 - U.N]; if (h ? !(h.D && unseen(S.h[U.tgt - 1], U.tgt - 1)) : b) ell('ring', h ? h.x : b.x, h ? h.z : b.z, b ? 2.2 : h.D ? 1.4 : 0.95, RED, 1, now / 500); }
  // --- Đạn: có đầu sáng và đuôi dài để thấy rõ bay từ đâu tới đâu ---
  for (const [id, b] of B.sh) {
    const a = A.sh.get(id) || b, x = lerp(a[3], b[3], k), z = lerp(a[4], b[4], k); if (!near(x)) continue; const c = TEAM[b[2]].map(rgb)[0], kd = b[1]; let q = U.shot.get(id); if (!q) { q = { x, z, y: kd === 3 ? 3.5 : kd === 0 || kd === 7 || kd === 8 || kd > 13 ? 1.45 : 1.05, d: [Math.cos(b[5]), Math.sin(b[5])], n: 0 }; U.shot.set(id, q); }
    const l = hyp(x - q.x, z - q.z); if (l > 0.02) q.d = [(x - q.x) / l, (z - q.z) / l]; q.n += l; q.y = lerp(q.y, 1, kd === 3 ? 0.07 : 0.05); q.x = x; q.z = z; q.t = now; const tl = Math.min(q.n + 0.4, kd === 1 ? 3.6 : kd === 3 ? 2.8 : kd === 0 ? 2.5 : 1.3), bx = x - q.d[0] * tl, bz = z - q.d[1] * tl, y = q.y;
    ell('soft', x, z, kd === 1 ? 0.9 : 0.5, DARK, 0.3);
    if (kd === 1) { fx.beam('streak', bx, y, bz, x + q.d[0] * 0.5, y, z + q.d[1] * 0.5, 2.1, SEA, -1); fx.beam('streak', bx, y, bz, x + q.d[0] * 0.5, y, z + q.d[1] * 0.5, 1, W0, -0.8); fx.add('soft', x, y, z, 2.8, 2.8, SEA, -0.8); const o = st.at(x, y, z), o2 = st.at(x + q.d[0], y, z + q.d[1]); fx.add('fish', x, y, z, 2, 2, W0, 1, Math.atan2(o.y - o2.y, o2.x - o.x) + Math.PI + Math.sin(now / 45) * 0.18); if (Math.random() < 0.7) burst('bub', x, y, z, 1, CYAN, { v: 1, up: 1, g: 0, s: 0.4, l: 0.4 }); }
    else if (kd === 4 || kd === 5) { const cr = kd === 4, cc = cr ? CARROT : HOT, o = st.at(x, y, z), o2 = st.at(x + q.d[0], y, z + q.d[1]), an = Math.atan2(o.y - o2.y, o2.x - o.x); const ex = x - q.d[0] * 3.2, ez = z - q.d[1] * 3.2; fx.beam('streak', ex, y, ez, x + q.d[0] * 0.5, y, z + q.d[1] * 0.5, cr ? 1.7 : 2.4, cc, -1); fx.beam('streak', ex, y, ez, x, y, z, 0.9, cr ? CREAM : GOLD, -0.8); fx.add('soft', x, y, z, 2.8, 2.8, cc, -0.8); fx.add(cr ? 'carrot' : 'flame', x, y, z, cr ? 2.2 : 1.9, cr ? 2.2 : 1.9, W0, 1, cr ? an + 2.3 : an + Math.PI / 2 + Math.PI); if (Math.random() < 0.7) burst(cr ? 'spark' : 'flame', x, y, z, 1, cr ? LEAF : W0, { v: 1, up: 1, g: 0, s: cr ? 0.35 : 0.6, l: 0.35 }); }
    else if (kd === 16) { fx.beam('streak', x - q.d[0] * Math.min(q.n, 2.6), y, z - q.d[1] * Math.min(q.n, 2.6), x, y, z, 1.6, HOT, -1); fx.add('soft', x, y, z, 2.2, 2.2, HOT, -0.85); fx.add('flame', x, y + 0.1, z, 1.2, 1.3, W0, 1); if (Math.random() < 0.5) burst('spark', x, y, z, 1, GOLD, { v: 1, up: 1, g: 0, s: 0.4, l: 0.35, add: 1 }); }
    else if (kd === 9) { const ex = x - q.d[0] * Math.min(q.n, 5), ez = z - q.d[1] * Math.min(q.n, 5); fx.beam('streak', ex, y, ez, x + q.d[0] * 0.6, y, z + q.d[1] * 0.6, 1.5, GOLD, -1); fx.beam('streak', ex, y, ez, x, y, z, 0.6, W0, -1); fx.add('soft', x, y, z, 2.4, 2.4, GOLD, -0.9); fx.add('spark', x, y, z, 1.3, 1.3, W0, -1, now / 50); }
    else if (kd === 10) { fx.beam('streak', x - q.d[0] * 4, y, z - q.d[1] * 4, x, y, z, 3, HOT, -0.9); fx.add('soft', x, y + 0.3, z, 4, 4, GOLD, -0.8); fx.add('egg', x, y + 0.4 + 0.15 * Math.sin(now / 60), z, 2.5, 2.5, W0, 1, now / 130); if (Math.random() < 0.8) burst('flame', x, y, z, 1, W0, { v: 1, up: 1, g: 0, s: 0.8, l: 0.4 }); }
    else if (kd === 11) { const h = U.heroes.find((g) => g.k === 'coc' && g.team === b[2]); if (h) tongue(h.x, h.z, x, z, fx); }
    else if (kd === 12) { fx.beam('white', x - q.d[0] * 0.9, y, z - q.d[1] * 0.9, x + q.d[0] * 0.5, y, z + q.d[1] * 0.5, 0.2, rgb('#7a4c33'), 1); fx.beam('streak', x - q.d[0] * 1.8, y, z - q.d[1] * 1.8, x + q.d[0] * 0.6, y, z + q.d[1] * 0.6, 0.7, QUILL, -1); fx.add('soft', x + q.d[0] * 0.5, y, z + q.d[1] * 0.5, 0.6, 0.6, W0, -0.9); }
    else if (kd === 13) { const s = 1.2 + Math.min(1.3, q.n * 0.16); ell('soft', x, z, s * 0.7, DARK, 0.45); fx.add('disc', x, s * 0.5, z, s, s, SNOW, 1); fx.add('soft', x - 0.15 * s, s * 0.62, z, s * 0.75, s * 0.75, ICE, 0.5, 0); fx.add('swirl', x, s * 0.5, z, s * 0.8, s * 0.8, ICE, 0.8, -now / 90); fx.add('soft', x, s * 0.5, z, s * 1.9, s * 1.9, ICE, -0.5); if (Math.random() < 0.7) burst('puff', x - q.d[0] * 0.5, 0.2, z - q.d[1] * 0.5, 1, W0, { v: 0.8, up: 1.2, g: 1, s: 0.7, l: 0.45, grow: 0.8, a: 0.8 }); }
    else if (kd === 6) { ell('ring', x, z, 1.5, HONEY, 0.8); fx.flat('slash', x, z, 5.2, 5.2, CREAM, 0.95, Math.atan2(q.d[1], q.d[0]) - 0.55, 0.5, 0.25); fx.flat('slash', x, z, 4.4, 4.4, HONEY, 0.9, Math.atan2(q.d[1], q.d[0]) - 0.5, 0.8, 0.25); if (q.n - (q.cr || 0) > 1.3) { q.cr = q.n; decal('crack', x, z, 1.5, 1.8, rgb('#4a3024'), 1.1, 0.8); burst('disc', x, 0.3, z, 6, [MUD, rgb('#8c7a74')], { v: 3, up: 8, g: 20, s: 0.32, l: 0.6, r0: 0.8 }); burst('puff', x, 0.3, z, 4, CREAM, { v: 3, up: 2, g: 1, s: 1.1, l: 0.45, grow: 1.2, a: 0.8 }); shake(0.08); } }
    else { const r = kd === 3 ? 1.25 : kd === 0 || kd > 6 ? 0.72 : 0.5, cc = kd === 0 || kd === 14 ? GOLD : kd === 7 ? CARROT : kd === 8 ? HOT : kd === 15 ? ICE : c; fx.beam('streak', bx, y, bz, x, y, z, r * 1.5, cc, -1); fx.add('soft', x, y, z, r * 2.6, r * 2.6, cc, -0.9); fx.add('disc', x, y, z, r * 0.75, r * 0.75, kd === 0 ? rgb('#fff2c4') : W0, 1); if (kd === 3) fx.add('spark', x, y, z, 2.4, 2.4, W0, -0.8, now / 90); }
  }
  for (const [id, q] of U.shot) if (now - q.t > 200) U.shot.delete(id);
  // --- Thanh máu công trình ---
  st.builds.forEach((b, q) => { const hp = S.b[q]; if (hp <= 0 || !near(b.x)) return; const { nx, z: bz } = b, max = buildHp(b.tower, U.size, U.ffa), w = nx ? 3.6 : 2.8, y = nx ? 5.6 : 5.5, own = b.team === U.v, f = hp / max; b.sh = lerp(b.sh ?? f, f, 0.1); const seg = (p0, p1, c, al) => top.add('white', b.x, y, bz, (p1 - p0) * w, 0.3, c, al, 0, -w / 2 + ((p0 + p1) / 2) * w); top.add('white', b.x, y, bz, w + 0.12, 0.43, DARK, 0.88); if (b.sh > f) seg(f, b.sh, W0, 0.85); seg(0, f, own ? BLUE : foeC(b.team), 1); });
  drawFx(dt, now, low, fx, top);
  low.end(); fx.end(); top.end();
  // --- Máy quay: chừa nhiều chỗ phía trước mặt ---
  const h = U.heroes[U.gone.includes(U.heroes[U.me].team) ? Math.max(0, U.heroes.findIndex((q) => !U.gone.includes(q.team))) : U.me], fw = 1.7; let tx = h.x + Math.cos(U.rot0) * fw, tz = h.z * (U.ffa ? 1 : 0.8) + Math.sin(U.rot0) * fw; if (U.peek) { tx = U.peek.x; tz = U.peek.z; } if (U.aim && !U.aim.auto) { tx += U.aim.x * 0.3; tz += U.aim.z * 0.25; } if (U.over >= 0) { const p = U.map.pos(U.ffa ? S.g?.[S.g.length - 1] ?? 0 : 1 - U.over, U.map.nexus, 0); tx = p.x; tz = p.z; }
  U.cam ||= { x: tx, z: tz }; const ck = hyp(tx - U.cam.x, tz - U.cam.z) > 16 && U.over < 0 ? 1 : 1 - Math.exp(-dt * (U.over >= 0 ? 3 : 13)); U.cam.x = lerp(U.cam.x, tx, ck); U.cam.z = lerp(U.cam.z, tz, ck); U.shakeT = Math.max(0, U.shakeT - dt); const sk = Math.min(0.5, U.shakeT) * 0.5;
  st.look(U.cam.x + rnd(-sk, sk), U.cam.z + rnd(-sk, sk)); st.draw(now / 1000); hudFast(me);
}
/** Dáng người: chạy, vung đòn, ra chiêu. Trả về độ lao người về phía trước. Dùng chung cho trận đấu và phòng chờ */
function pose(h, now, dt, run, fl, jump, dead) {
  const m = h.m, P = m.p, K = h.k, heo = h.D.range < 3, sn = Math.sin(h.walk), swg = sn * run;
    let lx = 0, tw = 0, lean = run * 0.16, roll = Math.sin(h.walk) * 0.06 * run, hy = Math.abs(Math.cos(h.walk)) * 0.13 * run + Math.sin(now / 420 + h.ix) * 0.02, armR = swg * 0.55, armL = -swg * 0.55, armZ = 0, spin = 0, flip = 0, sy = 1 + Math.sin(now / 420 + h.ix) * 0.015 - Math.abs(sn) * 0.03 * run;
    // đòn thường: lấy đà → bổ mạnh → thu về
    if (h.swing) {
      h.swing += dt; const q = h.swing / 0.36, w = clamp(q / 0.3, 0, 1), s = clamp((q - 0.3) / 0.16, 0, 1), e = clamp((q - 0.55) / 0.45, 0, 1), o = 1 - ease(e);
      if (heo) { armR = (-2.7 * ease(w) + 3.9 * ease(s)) * o; armZ = 0.7 * ease(w) * (1 - s) * o; tw = (0.95 * ease(w) - 1.75 * ease(s)) * o; lx = (-0.28 * w + 0.95 * ease(s)) * o; lean = (-0.22 * w + 0.6 * s) * o; sy *= 1 + (0.08 * w - 0.16 * s) * o; }
      else { armR = (-1.5 * ease(w)) * o; armL = (-1.3 * ease(w) + 0.9 * ease(s)) * o; tw = (-0.55 * ease(w) + 0.4 * s) * o; lx = (-0.12 * w - 0.32 * ease(s)) * o; lean = (-0.1 * w - 0.2 * s) * o; }
      if (q >= 1) h.swing = 0;
    }
    if (h.act) { const q = (now - h.act[1]) / 1000, i = h.act[0]; if (q > 0.7) h.act = null; else if (K === 'heo' && i === 1) { const w = clamp(q / 0.42, 0, 1); spin = ease(w) * 12.566; sy *= 1 - 0.18 * Math.sin(w * Math.PI); armR = -1.5; armL = -1.5; } else if (K === 'gau') { const w = Math.sin(clamp(q / 0.5, 0, 1) * Math.PI); if (i === 1) { armR = armL = -1.5 * Math.min(1, w * 2); armZ = -0.8 * w; sy *= 1 + 0.12 * w; } else if (i === 0) { armL = -2.8 * w; tw = 0.6 * w; } else { hy += w * 1.1; armR = armL = -2.4 * w; sy *= 1 + 0.1 * w; } } else if (K === 'coc' || K === 'nhim') { const w = Math.sin(clamp(q / 0.45, 0, 1) * Math.PI); if (K === 'nhim' && i === 0) { armR = armL = -1.7 * w; lx = 0.4 * w; tw = 0.5 * w; } else if (i === 2) { armR = armL = -2.5 * w; hy += w * 0.5; sy *= 1 + 0.18 * w; } else if (K === 'coc' && i === 0) { lean = 0.45 * w; lx = 0.35 * w; sy *= 1 - 0.1 * w; } } else if (K === 'soc' && i === 1) { sy *= 1 - 0.3 * Math.sin(clamp(q / 0.4, 0, 1) * Math.PI); spin = ease(clamp(q / 0.4, 0, 1)) * 6.283; } else if (!heo && (i === 0 || (K === 'cut' && i === 1) || (K === 'vit' && i > 0))) { const w = clamp(q / 0.08, 0, 1), o = 1 - ease(clamp((q - 0.12) / 0.25, 0, 1)); armR = -2 * w * o; armL = -1.6 * w * o; tw = -0.7 * w * o; lx = 0.35 * w * o; } else if (!heo && i > 0 && !(K === 'meo' && i === 1)) { const w = Math.sin(clamp(q / 0.6, 0, 1) * Math.PI); armR = armL = -2.9 * Math.min(1, w * 1.6); hy += w * 0.7; lean = -0.25 * w; spin = ease(clamp(q / 0.6, 0, 1)) * 6.283; } }
    if (fl & 4) { lean = K === 'heo' ? 0.95 : 0.6; if (K === 'soc') { flip = now / 42; armR = armL = -2.2; sy *= 0.85; } else if (heo) { armR = -1.4; armL = -1.4; } else spin = now / 45; sy *= 0.9; }
    if (fl & 8) { flip = jump * 6.283; armR = armL = -2.6; if (jump > 0.8) sy *= 1.15; }
    if (fl & 2097152) { spin = now / 55; armR = armL = -1.5; armZ = 0.9; sy *= 0.94; hy += 0.12; }
    let fat = 1; if (fl & 67108864) { h.fat = Math.min(1, (h.fat || 0) + dt * 4); fat = 1 + 0.42 * h.fat + 0.03 * Math.sin(now / 45); armR = armL = -1.2; armZ = 0.9; roll += Math.sin(now / 60) * 0.05; } else if (h.fat > 0) { h.fat = Math.max(0, h.fat - dt * 9); fat = 1 + 0.42 * h.fat; }
    if (fl & 1) roll = Math.sin(now / 70) * 0.13;
    m.body.rotation.set(dead ? -Math.min(1.5, h.deadT * 6) : lean + flip, tw + spin, roll); m.body.position.y = hy + (flip ? (fl & 4 ? 0.5 : 0.6 * Math.sin(jump * Math.PI)) : 0); m.body.scale.set(fat / Math.sqrt(sy), sy * (1 + (fat - 1) * 0.45), fat / Math.sqrt(sy));
    P.legL.rotation.x = swg * 1.05; P.legR.rotation.x = -swg * 1.05; P.armL.rotation.x = armL; P.armR.rotation.x = armR; P.armR.rotation.z = armZ; P.head.rotation.set(-lean * 0.5, -tw * 0.5, Math.sin(h.walk) * 0.06 * run); if (P.tail) P.tail.rotation.set(run * -0.4, 0, Math.sin(now / 260) * 0.4);
  return lx;
}
/** Lớp hiệu ứng chung: vệt, chớp, mảnh vụn, sét, con số */
function drawFx(dt, now, low, fx, top) {
  const ell = (key, x, z, r, c, a, rot = 0) => low.flat(key, x, z, r * 2.17, r * 2.17, c, a, rot, U.lob ? 0.12 : 0.05);
  // --- Vệt lướt, vệt chém, cá rơi, chớp, mảnh vụn, số ---
  U.trails = U.trails.filter((p) => { p.t += dt; const q = p.t / 0.32; if (q >= 1) return false; const dx = p.x1 - p.x0, dz = p.z1 - p.z0, l = hyp(dx, dz) || 1, w = (p.w / 2) * (1 - q * 0.6), nx = (-dz / l) * w, nz = (dx / l) * w; low.quad('white', [p.x0 - nx, 0.06, p.z0 - nz, p.x1 - nx, 0.06, p.z1 - nz, p.x1 + nx, 0.06, p.z1 + nz, p.x0 + nx, 0.06, p.z0 + nz], p.c, -0.5 * (1 - q)); fx.beam('white', p.x0, 1, p.z0, p.x1, 1, p.z1, w * 0.9, p.c, -0.4 * (1 - q)); return true; });
  U.slashes = U.slashes.filter((p) => { p.t += dt; const q = p.t / p.l; if (q >= 1) return false; const h = p.h, a = h.a - 0.55 + (ease(q) - 0.5) * 1.5, x = h.x + Math.cos(h.a) * 0.35, z = h.z + Math.sin(h.a) * 0.35, f = q < 0.45 ? 1 : 1 - (q - 0.45) / 0.55, s = p.s * 2.17 * (0.88 + 0.16 * q); fx.flat('slash', x, z, s * 1.05, s * 1.05, p.c, 0.95 * f, a - 0.12, 1.05, 0.25); fx.flat('slash', x, z, s, s, p.c, 0.95 * f, a, 1.07, 0.25); fx.flat('slash', x, z, s * 0.93, s * 0.93, W0, f, a + 0.06, 1.1, 0.25); return true; });
  U.comets = U.comets.filter((p) => { p.t += dt; const q = p.t / 0.22; if (q >= 1) { flash(p.x, 0.8, p.z, 3, SEA, 0.2); decal('ring', p.x, p.z, 0.3, 1.8, CYAN, 0.35, -1); burst('star', p.x, 0.9, p.z, 7, [GOLD, CYAN], { v: 5, up: 5, s: 0.5 }); snd('bump', 100); return false; } const y = 8 * (1 - q) + 0.8, o = 3 * (1 - q); fx.beam('streak', p.x + o + 1.6, y + 4.5, p.z, p.x + o, y, p.z, 1.6, SEA, -1); fx.add('star', p.x + o, y, p.z, 1.3, 1.3, GOLD, 1, q * 6); return true; });
  U.lobs = U.lobs.filter((p) => { p.t += dt; const q = p.t / p.l; if (q >= 1) return false; const x = lerp(p.x0, p.x1, q), z = lerp(p.z0, p.z1, q), y = 1.4 + Math.sin(q * Math.PI) * 3 - q; ell('soft', x, z, 0.7, DARK, 0.5); fx.add('soft', x, y, z, 2.6, 2.6, HONEY, -0.6); fx.add(p.k || 'pot', x, y, z, p.k ? 1.4 : 1.9, p.k ? 1.4 : 1.9, W0, 1, q * 7); return true; });
  U.falls = U.falls.filter((p) => { p.t += dt; if (p.t < 0) return true; const q = p.t / 0.3; if (q >= 1) { decal('ring', p.x, p.z, 0.2, 1.15, CYAN, 0.32, -1); burst('drop', p.x, 0.2, p.z, 5, [CYAN, W0, SEA], { v: 3.5, up: 5, s: 0.34, l: 0.4 }); flash(p.x, 0.4, p.z, 1.5, CYAN, 0.12); return false; } const y = 9 * (1 - q); ell('soft', p.x, p.z, 0.6 * q, DARK, 0.5); fx.beam('streak', p.x - 1.2, y + 3.4, p.z, p.x, y, p.z, 1.1, SEA, -0.9); fx.add('fish', p.x, y, p.z, 1.45, 1.45, W0, 1, 1.2 + Math.PI / 2); return true; });
  U.decals = U.decals.filter((d) => { d.t += dt; const q = d.t / d.l; if (q >= 1) return false; ell(d.k, d.x, d.z, lerp(d.r0, d.r1, ease(q)), d.c, d.a * (q < 0.35 ? 1 : 1 - (q - 0.35) / 0.65), d.spin ? (d.off || 0) + d.t * d.spin : d.rot); if (d.spin) fx.flat(d.k, d.x, d.z, lerp(d.r0, d.r1, ease(q)) * 2.17, lerp(d.r0, d.r1, ease(q)) * 2.17, d.c, d.a * (1 - q), (d.off || 0) + d.t * d.spin, 0.85); return true; });
  U.flashes = U.flashes.filter((p) => { p.t += dt; const q = p.t / p.l; if (q >= 1) return false; const s = p.s * (0.55 + 0.6 * ease(q)); top.add('flash', p.x, p.y, p.z, s, s, p.c, -(1 - q * q), p.r); top.add('soft', p.x, p.y, p.z, s * 0.42, s * 0.42, W0, -(1 - q) * 0.8); return true; });
  U.parts = U.parts.filter((p) => { p.t += dt; const q = p.t / p.l; if (q >= 1) return false; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.08) { p.y = 0.08; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; } const s = p.s * (1 + p.grow * q), a = p.a * (1 - q * q); fx.add(p.k, p.x, p.y, p.z, s, s, p.c, p.add ? -a : a, p.r + p.t * 3); return true; });
  U.nums = U.nums.filter((n) => { n.t += dt; if (n.t < 0) return true; const q = n.t / (n.coin ? 1.1 : 0.8); if (q >= 1) return false; const s = n.s * (q < 0.15 ? 0.7 + (q / 0.15) * 0.75 : 1.45 - Math.min(0.45, (q - 0.15) * 2.4)), y = n.y + (1 - (1 - q) ** 2) * 1.2; if (n.coin) { top.add('disc', n.x, y, n.z, s * 0.86, s * 0.86, rgb('#a8641c'), 1, 0, -1.05 * s); top.add('disc', n.x, y, n.z, s * 0.68, s * 0.68, GOLD, 1, 0, -1.05 * s); } if (n.p) top.add('plus', n.x, y, n.z, s * 0.7, s * 0.7, n.c, 1, 0, -0.95 * s); top.num(n.v, n.x, y, n.z, s, n.c, q > 0.65 ? (1 - q) / 0.35 : 1); return true; });
  U.bolts = U.bolts.filter((b) => { b.t += dt; const q = b.t / 0.42; if (q >= 1) return false; const al = 1 - q * q; for (let i = 0; i + 3 < b.p.length; i += 2) { const [x0, z0, x1, z1] = b.p.slice(i, i + 4), n = 6; if (b.t < (i / 2) * 0.045) break; let px = x0, py = 1.15, pz = z0; for (let k = 1; k <= n; k++) { const f = k / n, w = k < n ? 0.42 : 0, x = lerp(x0, x1, f) + rnd(-w, w), y = 1.1 + Math.sin(f * 3.14) * 0.5 + rnd(-w, w), z = lerp(z0, z1, f) + rnd(-w, w); top.beam('white', px, py, pz, x, y, z, 0.5, rgb('#4fa8ff'), -0.7 * al); top.beam('white', px, py, pz, x, y, z, 0.2, rgb('#fffbd0'), al); px = x; py = y; pz = z; } } return true; });
  U.rays = U.rays.filter((r) => { r.t += dt; const q = r.t / r.l; if (q >= 1) return false; // tia sét của bệ, lưỡi ếch, gai đất
    if (r.spike) { const u = q < 0.12 ? q / 0.12 : q > 0.7 ? 1 - (q - 0.7) / 0.3 : 1, y = r.w * u; const cx = Math.SQRT1_2 * 0.34, sl = (r.w - 2) * 0.35; for (const [k, c, d] of [[1, rgb('#6b4029'), 0], [0.62, rgb('#b98355'), 0.05], [0.26, rgb('#ffe9c4'), -0.02]]) fx.quad('white', [r.x - cx * k + d, 0, r.z - cx * k + d, r.x + cx * k + d, 0, r.z + cx * k + d, r.x + sl, y, r.z, r.x + sl, y, r.z], c, 1); fx.add('soft', r.x + 0.06, y, r.z, 0.5, 0.5, W0, -0.7 * u); return true; }
    const x1 = r.u ? r.u.x : r.x, z1 = r.u ? r.u.z : r.z, x0 = r.h.x, z0 = r.h.z; if (r.tong) { tongue(x0, z0, x1, z1, fx); return true; }
    if (!r.zap) { const k = Math.min(1, q * 2.5), xa = lerp(x0, x1, k), za = lerp(z0, z1, k); fx.beam('streak', x0, 1.2, z0, xa, 1.1, za, (r.w || 0.3) * 3, r.c, -(1 - q)); fx.beam('white', lerp(x0, x1, k * 0.6), 1.2, lerp(z0, z1, k * 0.6), xa, 1.1, za, r.w || 0.3, W0, 1 - q); return true; }
    const al = 1 - q * q; top.beam('white', x0, r.y0, z0, x1, 1, z1, 0.9 * r.w, r.c, -0.6 * al); for (let g = 0; g < 2; g++) { let px = x0, py = r.y0, pz = z0; for (let k = 1; k <= 8; k++) { const f = k / 8, w = k < 8 ? 0.45 : 0, x = lerp(x0, x1, f) + rnd(-w, w), y = lerp(r.y0, 1, f) + rnd(-w, w), z = lerp(z0, z1, f) + rnd(-w, w); top.beam('white', px, py, pz, x, y, z, (g ? 0.2 : 0.42) * r.w, g ? W0 : r.c, g ? al : -al); px = x; py = y; pz = z; } } return true; });
  U.wisps = U.wisps.filter((w) => { w.t += dt; if (w.t < 0) return true; const q = w.t / 0.42; if (q >= 1) return false; const k = q * q, x = lerp(w.x, w.h.x, k), z = lerp(w.z, w.h.z, k) + Math.sin(q * 3.14) * w.o, y = 1 + Math.sin(q * 3.14) * 0.6; fx.add('soft', x, y, z, 1, 1, RED, -0.7); fx.add('drop', x, y, z, 0.42, 0.42, rgb('#ff4a62'), 1); return true; });
  U.pops = U.pops.filter((p) => { p.t += dt; const q = p.t / p.l; if (q >= 1) return false; const h = p.h, y = (p.big ? 2.2 : 3.2) + ease(Math.min(1, q * 1.6)) * (p.big ? 1.9 : 0.9), s = p.s * (q < 0.18 ? 0.3 + (q / 0.18) * 0.9 : 1.2 - Math.min(0.2, (q - 0.18) * 2)), a = q > 0.75 ? (1 - q) / 0.25 : 1; if (p.big) { top.add('flash', h.x, y, h.z, s * 2, s * 2, p.c, -0.4 * a, now / 900); top.add('disc', h.x, y, h.z, s * 1.3, s * 1.3, DARK, 0.55 * a); } else top.add('disc', h.x, y, h.z, s * 1.15, s * 1.15, DARK, 0.6 * a); top.add(p.k, h.x, y, h.z, s, s, W0, a); return true; });
}
const FIRES = [];
/** Lưỡi ếch: dải hồng dày, đầu tròn dính */
function tongue(x0, z0, x1, z1, fx) { const l = hyp(x1 - x0, z1 - z0) || 1, ax = x0 + ((x1 - x0) / l) * 0.6, az = z0 + ((z1 - z0) / l) * 0.6; fx.beam('white', ax, 1.35, az, x1, 1.05, z1, 0.46, rgb('#c9506c'), 1); fx.beam('white', ax, 1.38, az, x1, 1.08, z1, 0.28, TONG, 1); fx.add('disc', x1, 1.1, z1, 0.95, 0.95, rgb('#c9506c'), 1); fx.add('disc', x1, 1.14, z1, 0.72, 0.72, TONG, 1); fx.add('soft', x1, 1.2, z1, 0.4, 0.4, W0, 0.9); }
/** Quái rừng: to hơn lính, thở phập phồng, đánh thì nhào tới; cua đi ngang */
function drawMob(id, b, a, k, st, now, dt, low, top) {
  let u = U.units.get(id); const crab = b[1] === 3; if (!u) { u = { m: st.unit(crab ? 'cua' : 'nam', 0), a: b[5], w: 0, x: b[3], z: b[4], hp: 1, born: now }; U.units.set(id, u); }
  const x = lerp(a[3], b[3], k), z = lerp(a[4], b[4], k), v = dt ? hyp(x - u.x, z - u.z) / dt : 0; u.x = x; u.z = z; u.a = angLerp(u.a, b[5], 0.18); u.w += dt * 10; u.seen = now; const run = v > 0.5, on = near(x), hit = b[7] & 1;
  if (hit && !u.hit) { u.sw = now; if (on) { U.slashes.push({ h: u, s: 1.7, c: crab ? HONEY : PURP, l: 0.22, t: 0 }); snd('whoosh', 150); } } u.hit = hit; if (b[6] < u.hp - 0.004) { u.hot = now + 90; u.kn = now; } u.hp = b[6];
  const q = u.sw ? (now - u.sw) / 320 : 1, s = q < 1 ? Math.sin(Math.min(1, q * 1.3) * Math.PI) : 0, kn = u.kn && now - u.kn < 170 ? Math.sin(((now - u.kn) / 170) * Math.PI) : 0, br = Math.sin(now / 480 + id) * 0.035, up = ease(clamp((now - u.born) / 400, 0, 1)), M = u.m, g = M.g;
  g.visible = on; g.position.set(x + Math.cos(u.a) * 0.7 * Math.max(0, s), run ? Math.abs(Math.sin(u.w)) * (crab ? 0.1 : 0.28) : 0, z + Math.sin(u.a) * 0.7 * Math.max(0, s)); g.rotation.y = Math.PI / 2 - u.a; M.body.rotation.set(Math.max(0, s) * 0.45 - kn * 0.22, run && crab ? Math.sin(u.w) * 0.25 : 0, run ? Math.sin(u.w) * 0.12 : 0); M.body.scale.set((1 + kn * 0.14 - br) * up, (1 - kn * 0.16 + br) * up, (1 + kn * 0.14 - br) * up); M.flash(now < (u.hot || 0)); if (!on) return;
  low.flat('soft', x, z, 2.7, 2.7, DARK, 0.4); if (b[7] & 2) low.flat('disc', x, z, 2, 2, HONEY, 0.8); if (b[7] & 4) st.fx.add('hex', x, 1, z, 2.8, 2.8, ICE, 0.75);
  const Y = crab ? 2.45 : 3.05, w = 1.7; top.add('white', x, Y, z, w + 0.1, 0.32, DARK, 0.88); u.sh = lerp(u.sh ?? b[6], b[6], 0.12); top.add('white', x, Y, z, w * u.sh, 0.21, W0, 0.8, 0, (-w * (1 - u.sh)) / 2); top.add('white', x, Y, z, w * b[6], 0.21, crab ? GOLD : PURP, 1, 0, (-w * (1 - b[6])) / 2);
}
function drawMinions(A, B, k, st, now, dt, low, top) {
  for (const [id, b] of B.m) {
    if (b[1] > 1) { drawMob(id, b, A.m.get(id) || b, k, st, now, dt, low, top); continue; }
    let u = U.units.get(id); if (!u) { u = { m: st.unit(['mel', 'ran', 'nam', 'cua'][b[1]], b[2] === MOB ? 0 : b[2]), a: b[5], w: Math.random() * 6, x: b[3], z: b[4], hp: 1 }; U.units.set(id, u); }
    const a = A.m.get(id) || b, x = lerp(a[3], b[3], k), z = lerp(a[4], b[4], k), v = dt ? hyp(x - u.x, z - u.z) / dt : 0; u.x = x; u.z = z; u.a = angLerp(u.a, b[5], 0.2); u.w += dt * 11; const run = v > 0.6, on = near(x);
    const hitN = b[7] & 1; if (hitN && !u.hit) { u.sw = now; if (on && !b[1]) U.slashes.push({ h: u, s: 1.25, c: rgb(SOFT[b[2]] || '#ffffff'), l: 0.2, t: 0 }); else if (on) flash(x + Math.cos(u.a) * 0.5, 1.2, z + Math.sin(u.a) * 0.5, 0.6, rgb((TEAM[b[2]] || TEAM[0])[0]), 0.13); } u.hit = hitN;
    const q = u.sw ? (now - u.sw) / 280 : 1, s = q < 1 ? Math.sin(Math.min(1, q * 1.3) * Math.PI) : 0; if (b[6] < u.hp - 0.01) { u.hot = now + 90; u.kn = now; } u.hp = b[6]; const kn = u.kn && now - u.kn < 160 ? Math.sin(((now - u.kn) / 160) * Math.PI) : 0, f = (b[1] ? -0.12 : 0.55) * Math.max(0, s) - kn * 0.16;
    u.m.g.visible = on; u.m.g.position.set(x + Math.cos(u.a) * f, (run ? Math.abs(Math.sin(u.w)) * 0.2 : 0) + (b[1] ? Math.max(0, s) * 0.25 : 0), z + Math.sin(u.a) * f); u.m.g.rotation.y = Math.PI / 2 - u.a; u.m.body.rotation.set(Math.max(0, s) * (b[1] ? -0.35 : 0.6) - kn * 0.3, b[1] ? 0 : Math.max(0, s) * -0.7, run ? Math.sin(u.w) * 0.13 : 0); u.m.body.scale.set(1 + kn * 0.12, 1 - kn * 0.14, 1 + kn * 0.12); u.m.flash(now < (u.hot || 0)); u.seen = now; if (!on) continue;
    if (FIRES.some(([a0, b0, tm]) => tm !== b[2] && hyp(a0 - x, b0 - z) < AURA_R + 0.4)) st.top.add('flame', x, 0.9, z + 0.2, 0.6, 0.75 + 0.12 * Math.sin(now / 60 + id), W0, 0.95);
    low.flat('soft', x, z, 1.3, 1.3, DARK, st.lite ? 0.5 : 0.3); if (b[7] & 2) low.flat('disc', x, z, 1.1, 1.1, HONEY, 0.85); if (b[7] & 4) st.fx.add('hex', x, 0.7, z, 1.7, 1.7, ICE, 0.75); const own = b[2] === U.v; top.add('white', x, 1.95, z, 1.04, 0.22, DARK, 0.85); top.add('white', x, 1.95, z, 0.96 * b[6], 0.14, own ? BLUE : foeC(b[2]), 1, 0, -0.48 * (1 - b[6]));
  }
  for (const [id, u] of U.units) if (u.seen !== now) { u.m.remove(); U.units.delete(id); if (near(u.x)) { burst('puff', u.x, 0.6, u.z, 5, W0, { v: 2.4, up: 1.5, s: 0.75, g: -1, l: 0.45, grow: 0.8, a: 0.85 }); burst('star', u.x, 0.7, u.z, 3, GOLD, { v: 3, up: 5, s: 0.3 }); } }
}
function drawAim(low) {
  const A = U.aim, p = U.pred, S = A.S, c = A.cancel ? RED : CYAN; if (A.auto && A.hop) { const j = U.joy, l = hyp(j.x, j.z), h = U.heroes[U.me]; A.x = (l > 0.2 ? j.x / l : Math.cos(h.a)) * S.r; A.z = (l > 0.2 ? j.z / l : Math.sin(h.a)) * S.r; } else if (A.auto && S.kind !== 'self') Object.assign(A, autoAim(A.i));
  const E = (k, x, z, r, a) => low.flat(k, x, z, r * 2.17, r * 2.17, c, a, performance.now() / 1500);
  if (S.kind === 'self') return E('zone', p.x, p.z, S.w, 0.95);
  const l = hyp(A.x, A.z) || 1; E('ring', p.x, p.z, S.range, 0.7);
  if (S.wall) { const q = Math.min(1, S.range / l), cx = p.x + A.x * q, cz = p.z + A.z * q, ux = A.x / l, uz = A.z / l, w = 3.3, d = 0.75, P = (a, b) => [cx - uz * a + ux * b, 0.06, cz + ux * a + uz * b]; low.quad('white', [...P(-w, -d), ...P(w, -d), ...P(w, d), ...P(-w, d)], c, 0.45); return E('disc', cx, cz, 0.35, 0.9); }
  if (S.kind === 'spot') { const q = Math.min(1, S.range / l); return E('zone', p.x + A.x * q, p.z + A.z * q, S.w, 1); }
  const ux = A.x / l, uz = A.z / l, R = S.range, w = S.w, P = (d, s) => [p.x + ux * d + uz * s, 0.06, p.z + uz * d - ux * s];
  low.quad('line', [...P(0.7, -w), ...P(R - 0.5, -w), ...P(R - 0.5, w), ...P(0.7, w)], c, 0.85); low.quad('arrow', [...P(R - 0.9, -w * 1.6), ...P(R + 0.7, -w * 1.6), ...P(R + 0.7, w * 1.6), ...P(R - 0.9, w * 1.6)], c, 1);
}
/** Máy đuối (nóng máy, pin yếu) thì bớt dần: bóng lính → độ nét → mảnh bay → độ nét thấp. Thà bớt đẹp còn hơn giật */
function perf(dt) {
  U.fps = lerp(U.fps, 1 / Math.max(dt, 0.004), 0.04); if (U.fps < 50) U.slowT += dt; else U.slowT = Math.max(0, U.slowT - dt * 0.5);
  if (U.slowT < 1.6 || U.lvl > 4) return; U.slowT = 0; const st = U.st;
  // Tiết kiệm pin thì iPhone khoá cứng 30 hình/giây: bớt nét cũng không nhanh lên, nên trả lại nét đẹp và thôi giảm
  if (U.lvl === 2 && U.fps < U.fps0 + 3 && U.fps > 26) { U.lvl = 9; if (U.dpr !== U.dpr0) { U.dpr = U.dpr0; st.size(U.W, U.H, U.dpr); } return; }
  if (!U.lvl) { U.fps0 = U.fps; U.dpr0 = U.dpr; } U.lvl++; const d = [0, 0, 1.6, 1.6, 1.3, 1][U.lvl];
  if (U.lvl === 1) { st.lite = 1; U.units.forEach((u) => u.m.shade(false)); } if (d && d < U.dpr) { U.dpr = d; st.size(U.W, U.H, d); }
}

// ---------- Bảng thông số ----------
const setT = (e, t) => { if (e && e._t !== t) { e._t = t; e.textContent = t; } };
/** Vòng quanh nút chiêu, mỗi khúc là một bậc: đã nâng thì sáng */
const arcs = (n, m) => `conic-gradient(${Array.from({ length: m }, (_, q) => { const a = 360 / m, g = 7; return `transparent ${q * a}deg ${q * a + g}deg, ${q < n ? '#5fe9ff' : 'rgba(255,255,255,.28)'} ${q * a + g}deg ${(q + 1) * a}deg`; }).join(',')})`;
function hudFast(me) {
  if (!U.play) return; { const on = !!(me[10] & 16), H = U.el.home; if (H._on !== on) { H._on = on; H.classList.toggle('on', on); setT(H.lastElementChild, on ? 'Đang về, đứng yên…' : ''); } } U.el.sp.forEach((b, j) => { if (!b) return; const c = me[9][3 + j], f = Math.ceil((c / spellCd(U.sp[j], U.I)) * 60) / 60; if (b._f !== f) { b._f = f; b.children[1].style.setProperty('--f', f); } setT(b.lastElementChild, c > 0.05 ? String(Math.ceil(c)) : ''); const off = c > 0.05; if (b._o !== off) { b._o = off; b.classList.toggle('off', off); } }); U.el.sk.forEach((b, i) => { const c = me[9][i], rk = me[18][i], tot = cdOf(U.hero, i, rk, U.I?.cdr), q = b.firstElementChild.nextElementSibling, f = Math.ceil((c / tot) * 60) / 60; if (b._f !== f) { b._f = f; q.style.setProperty('--f', f); } setT(b.lastElementChild, !rk ? '🔒' : c > 0.05 ? (c < 1 ? c.toFixed(1) : String(Math.ceil(c))) : ''); const off = c > 0.05 || !rk; if (b._o !== off) { b._o = off; b.classList.toggle('off', off); if (!off && U.go) b.classList.add('rdy'); setTimeout(() => b.classList.remove('rdy'), 500); } const can = !whyNoUp(me[18], me[17], me[6], i) && !U.casts.some((c) => c[1] === 10 + i), u = U.el.up[i], pk = rk + '/' + can; if (u._k !== pk) { u._k = pk; u.classList.toggle('hidden', !can); U.el.pip[i].style.background = arcs(rk, SKMAX[i]); } });
}
function hudSlow() {
  if (!U || U.mode !== 'fight') return; const L = latest(), E = U.el, now = performance.now(); if (!L) { if (now - U.seen > 5000) E.wait.textContent = 'Đang nối tới máy chủ phòng, chờ chút nha…'; return; } const s = L.s, h = s.h[U.me];
  const stale = now - U.seen > 2200 && U.over < 0; E.wait.classList.toggle('hidden', !stale); if (stale) setT(E.wait, 'Mất tín hiệu với máy chủ phòng, đang nối lại…');
  setT(E.time, `${Math.floor(s.t / 60)}:${String(Math.floor(s.t % 60)).padStart(2, '0')}`); (U.ffa ? s.k : [s.k[U.v], s.k[1 - U.v]]).forEach((k, i) => setT(E.kills[i], String(k))); setT(E.lv, String(h[6])); U.gone = s.g || [];
  if (U.ffa && (s.mk ?? -1) !== U.mark) { U.mark = s.mk ?? -1; if (U.mark >= 0) feedRow(`<b>🎯 ${U.mark === U.v && U.play ? 'Lính hai nhà đang dồn vào nhà bạn' : `Dồn lính vào ${TEAMS[U.mark].replace('Đội', 'Nhà')} ${DOT[U.mark]}`}</b>`, U.mark === U.v); }
  const xp = `${h[6] >= MAXLV ? 100 : Math.round(clamp(h[7] / needXp(h[6]), 0, 1) * 100)}%`; if (E.lv._x !== xp) { E.lv._x = xp; E.lv.style.setProperty('--x', xp); }
  if (U.play) hudShop(h); if (U.info) drawInfo(); setT(E.kda, `${h[11]}/${h[12]}/${h[13]}${U.strk[U.me] > 2 ? ` 🔥${U.strk[U.me]}` : ''}`);
  const bad = C.fast.mode() !== 'host' && U.lat > 180; setT(E.net, bad ? `Mạng chậm ${Math.round(U.lat)}ms` : `${Math.round(U.fps)} hình/s`); E.net.classList.toggle('bad', bad);
  const out = h[8] > 900; if (out && !U.outAt) { U.outAt = now; U.root.classList.add('mb-out'); letAll(false); if (U.shop) closeShop(); } const dead = h[8] > 0 && U.over < 0; E.dead.classList.toggle('hidden', !dead || (out && now - U.outAt > 6000)); if (dead) setT(E.dead, h[8] > 900 ? 'Nhà bạn sập rồi, xem tiếp hoặc bấm Thoát' : `Hồi sinh ${Math.ceil(h[8])}`); U.root.classList.toggle('mb-low', h[8] <= 0 && h[3] / h[4] < 0.3);
  if (U.play && U.over < 0) {
    if (U.atk && U.coach < 99) coachDone('atk'); const c = COACH[U.coach]; U.coachT ||= now; if (c && !dead && now - U.coachT > 9000) coachDone(c[0]); else if (c && c[0] === 'up' && !h[17]) coachDone('up'); const show = c && !dead && U.over < 0; E.coach.classList.toggle('hidden', !show); if (show) setT(E.coach, c[1]);
  }
  E.ppl.childNodes.forEach((e) => { const i = +e.dataset.i, q = s.h[i], d = q[8] > 0, hid = !d && unseen(q, i), f = d ? 0 : hid ? e._h || 100 : Math.ceil((q[3] / q[4]) * 50) * 2; if (e._h !== f) { e._h = f; e.children[1].firstChild.style.width = f + '%'; } if (e._d !== d) { e._d = d; e.classList.toggle('dd', d); } const fr = U.strk[i] > 2 ? String(U.strk[i]) : ''; if (e._f !== fr) { e._f = fr; e.classList.toggle('hot', !!fr); e.dataset.s = '🔥' + fr; } setT(e.lastChild, d ? (q[8] > 900 ? '✕' : String(Math.ceil(q[8]))) : ''); });
  drawMini(s);
}
// ---------- Bản đồ nhỏ góc trái: cùng chiều với màn hình, có mặt tướng, trụ, lính, ô rừng ----------
const MW = 270, MH = 234;
/** Điểm trên sân -> điểm trên bản đồ nhỏ */
const mini = (x, z) => { const p = toMini(x, z, U.rot0), k = U.ffa ? 3.6 : 4; return [MW / 2 + (p.x - U.mc.x) * k, MH / 2 + (p.y - U.mc.y) * k]; };
function miniBg() { // nền chỉ vẽ một lần
  const c = document.createElement('canvas'); c.width = MW * 2; c.height = MH * 2; const g = c.getContext('2d'), M = U.map; g.scale(2, 2); U.mc = { x: 0, y: 0 }; if (U.ffa) { const P = [0, 1, 2].map((t) => { const p = M.pos(t, M.fount, 0); return toMini(p.x, p.z, U.rot0); }); U.mc = { x: (Math.min(...P.map((p) => p.x)) + Math.max(...P.map((p) => p.x))) / 2, y: (Math.min(...P.map((p) => p.y)) + Math.max(...P.map((p) => p.y))) / 2 }; }
  g.fillStyle = 'rgba(24,30,42,.6)'; g.beginPath(); g.roundRect(0, 0, MW, MH, 16); g.fill(); g.save(); g.clip();
  const L = document.createElement('canvas'); L.width = MW * 2; L.height = MH * 2; const q = L.getContext('2d'); q.scale(2, 2); // hình sân: tô từng chấm nhỏ nằm trong sân nên đúng mọi kiểu sân
  q.fillStyle = '#7fae86'; const R = 40, st = 0.6; for (let x = -R; x < R; x += st) for (let z = -R; z < R; z += st) { const p = M.clamp({ x, z }); if (Math.abs(p.x - x) + Math.abs(p.z - z) > 0.01) continue; const [a, b] = mini(x, z); q.fillRect(a - 1.6, b - 1.6, 3.2, 3.2); }
  g.globalAlpha = 0.5; g.drawImage(L, 0, 0, MW, MH); g.globalAlpha = 0.85; g.strokeStyle = '#e9d9b4'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
  if (U.ffa) for (let t = 0; t < 3; t++) { const p = M.pos(t, M.nexus, 0); g.moveTo(...mini(0, 0)); g.lineTo(...mini(p.x, p.z)); } else { g.moveTo(...mini(-30, 0)); g.lineTo(...mini(30, 0)); } g.stroke();
  g.globalAlpha = 0.8; g.fillStyle = '#4b8f58'; for (const b of M.bushes) { g.beginPath(); g.arc(...mini(b.x, b.z), 5.5, 0, 7); g.fill(); }
  g.restore(); return c;
}
function drawMini(s) {
  const cv = U.el.mini, g = cv.getContext('2d'); if (!U.mbg) { U.mbg = miniBg(); cv.width = MW * 2; cv.height = MH * 2; g.scale(2, 2); } g.clearRect(0, 0, MW, MH); g.drawImage(U.mbg, 0, 0, MW, MH);
  const dot = (x, z, r) => { const p = mini(x, z); g.beginPath(); g.arc(p[0], p[1], r, 0, 7); return p; };
  U.map.camps.forEach((c, i) => { if (s.c?.[i]) return; const [a, b] = mini(c.x, c.z); g.fillStyle = c.kind === 'nam' ? '#c79bff' : '#ffd34d'; g.beginPath(); g.moveTo(a, b - 6); g.lineTo(a + 6, b); g.lineTo(a, b + 6); g.lineTo(a - 6, b); g.fill(); });
  if (s.mk >= 0) { const p = U.map.pos(s.mk, U.map.nexus, 0); g.strokeStyle = '#ff5a6e'; g.lineWidth = 3; dot(p.x, p.z, 17 + 4 * Math.sin(performance.now() / 260)); g.stroke(); }
  U.map.builds.forEach((b, i) => { const [x, y] = mini(b.x, b.z), r = b.tower < 0 ? 9 : 6; g.fillStyle = s.b[i] > 0 ? TEAM[b.team][0] : 'rgba(120,110,125,.8)'; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); if (b.tower < 0) { g.moveTo(x, y - r - 2); g.lineTo(x + r, y); g.lineTo(x, y + r + 2); g.lineTo(x - r, y); g.closePath(); } else g.roundRect(x - r, y - r, r * 2, r * 2, 3); g.fill(); if (s.b[i] > 0) g.stroke(); });
  s.m.forEach((m) => { if (m[2] === MOB) return; g.fillStyle = SOFT[m[2]]; dot(m[3], m[4], 3.6); g.fill(); });
  s.h.map((q, i) => [q, i]).sort((a, b) => (a[1] === U.me) - (b[1] === U.me)).forEach(([q, i]) => {
    if (q[8] > 0 || unseen(q, i)) return; const own = i === U.me, r = own ? 16 : 14, im = U.faces?.[i]; g.save(); const [x, y] = dot(q[0], q[1], r); g.fillStyle = TEAM[U.heroes[i].team][1]; g.fill(); g.clip(); if (im?.width) { const k = (r * 2.5) / im.width; g.drawImage(im, x - r * 1.25, y - r * 1.05, im.width * k, im.height * k); } g.restore(); g.strokeStyle = own ? '#5fe08a' : TEAM[U.heroes[i].team][0]; g.lineWidth = 3.4; dot(q[0], q[1], r); g.stroke();
  });
}
