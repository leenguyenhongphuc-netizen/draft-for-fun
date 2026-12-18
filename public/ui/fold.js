// Giao diện 📐 Gấp Hình Đua: kéo hai đầu nếp gấp (đường nét đứt) để phần giấy gấp lại khớp với hình đích.
// Ai khớp trước thì được điểm cao. Máy này tự tính độ khớp để vẽ xem trước; máy chủ mới là người chấm.
import { SIZE, makePuzzle, matchOf, isSolution, foldParts, snap, ROUND_MS } from '../game/fold.js';
const COLORS = ['#ff5c8a', '#3f8cff', '#2fc47a', '#ffb02e', '#a56bff', '#18c7d6', '#ff7b3d', '#7bcf3c'];
const TRY_MS = 160;
const LIFT = 1.2;      // đơn vị: đầu nếp gấp nổi lên phía trên ngón tay để không bị che
let touchLift = 0;
let ui = null, live = null, puz = null, puzSeed = null, raf = 0, lastTry = 0, lastTryMatch = -1;
let L = null, drag = -1, cur = 0;   // L: [x1,y1,x2,y2] nếp gấp hiện tại; drag: đầu đang kéo (0/1)

export function reset() { cancelAnimationFrame(raf); raf = 0; ui = null; live = null; puz = null; puzSeed = null; L = null; drag = -1; }

const pts = (poly) => !poly.length ? '' : poly.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(3)} ${y.toFixed(3)}`).join('') + 'Z';

function build(board, ctx) {
  board.innerHTML = `
    <div class="fd-top"><div class="fd-round"></div><div class="fd-time"><i></i></div><div class="fd-match"></div></div>
    <div class="fd-stage">
      <svg class="fd-svg" viewBox="-0.3 -0.3 ${SIZE + 0.6} ${SIZE + 0.6}" preserveAspectRatio="xMidYMid meet">
        <rect x="0" y="0" width="${SIZE}" height="${SIZE}" class="fd-sheet"/>
        <g class="fd-grid"></g>
        <path class="fd-blank"/>
        <path class="fd-target"/>
        <path class="fd-kept"/>
        <path class="fd-flap"/>
        <line class="fd-ans"/>
        <line class="fd-crease"/>
        <circle class="fd-h fd-h0" r="0.32"/><circle class="fd-h fd-h1" r="0.32"/>
      </svg>
      <div class="fd-count"></div>
    </div>
    <div class="fd-how"><b>Cách chơi</b><ol><li>Chạm hoặc kéo <b>vòng tròn trắng</b> để đặt nếp gấp (đường nét đứt).</li><li>Phần giấy nhỏ hơn sẽ gấp sang phía bên kia.</li><li>Làm hình <b>hồng</b> trùng khít với <b>viền xanh</b> đích. Đủ 100% là xong vòng!</li></ol><button class="fd-how-x" type="button">Đã hiểu ✓</button></div>
    <div class="fd-tip"></div>
    <div class="fd-list"></div>`;
  const grid = board.querySelector('.fd-grid');
  let g = '';
  for (let k = 1; k < SIZE; k++) g += `<line x1="${k}" y1="0" x2="${k}" y2="${SIZE}"/><line x1="0" y1="${k}" x2="${SIZE}" y2="${k}"/>`;
  grid.innerHTML = g;
  const u = {
    board, ctx,
    round: board.querySelector('.fd-round'), time: board.querySelector('.fd-time i'), match: board.querySelector('.fd-match'),
    svg: board.querySelector('.fd-svg'), stage: board.querySelector('.fd-stage'), count: board.querySelector('.fd-count'), tip: board.querySelector('.fd-tip'),
    blank: board.querySelector('.fd-blank'), target: board.querySelector('.fd-target'), kept: board.querySelector('.fd-kept'), flap: board.querySelector('.fd-flap'), ans: board.querySelector('.fd-ans'),
    crease: board.querySelector('.fd-crease'), h: [board.querySelector('.fd-h0'), board.querySelector('.fd-h1')], list: board.querySelector('.fd-list'),
    lastCd: -1, listKey: '', how: board.querySelector('.fd-how'),
  };
  const toUnit = (e) => {
    const r = u.svg.getBoundingClientRect();
    const vb = SIZE + 0.6, s = Math.min(r.width, r.height) / vb;
    const ox = r.left + (r.width - vb * s) / 2, oy = r.top + (r.height - vb * s) / 2;
    return [(e.clientX - ox) / s - 0.3, (e.clientY - oy) / s - 0.3];
  };
  u.svg.addEventListener('pointerdown', (e) => {
    if (!canPlay()) return;
    const [x, y] = toUnit(e);
    const d = [0, 1].map((k) => Math.hypot(L[2 * k] - x, L[2 * k + 1] - y));
    drag = d[0] <= d[1] ? 0 : 1;
    touchLift = e.pointerType === 'touch' ? LIFT : 0;
    // chạm xa đầu: đầu gần nhất nhảy tới chỗ chạm, rồi kéo tiếp từ đó
    setHandle(drag, x, y - touchLift);
    u.svg.setPointerCapture(e.pointerId);
    e.preventDefault();
    tryNow(false);
  });
  u.svg.addEventListener('pointermove', (e) => {
    if (drag < 0) return;
    const [x, y] = toUnit(e);
    setHandle(drag, x, y - touchLift);
    tryNow(false);
  });
  const up = () => { if (drag < 0) return; drag = -1; tryNow(true); };
  u.svg.addEventListener('pointerup', up);
  u.svg.addEventListener('pointercancel', up);
  return u;
}

const howSeen = { v: false };
const canPlay = () => live && live.fold && live.fold.phase === 'play' && live.mine >= 0 && !(live.fold.solved || []).some((x) => x[0] === live.mine);
function setHandle(k, x, y) {
  const sx = Math.min(SIZE, Math.max(0, snap(x))), sy = Math.min(SIZE, Math.max(0, snap(y)));
  L[2 * k] = sx; L[2 * k + 1] = sy;
  paint();
}
function tryNow(final) {
  if (!live || !puz) return;
  howSeen.v = true;     // đã bắt đầu chơi thì gọn màn hình lại
  const now = performance.now();
  if (!final && now - lastTry < TRY_MS) return;
  if (!final && lastTryMatch >= 0 && lastTryMatch === Math.round(matchOf(puz, L) * 1000)) return;
  lastTry = now;
  lastTryMatch = Math.round(matchOf(puz, L) * 1000);
  ui.ctx.socket.emit('act', { a: 'try', x1: L[0], y1: L[1], x2: L[2], y2: L[3] });
}

/** Đường thẳng qua hai đầu, cắt ra trong khung 0..SIZE (để vẽ). */
function clipLine(l) {
  const [x1, y1, x2, y2] = l;
  const dx = x2 - x1, dy = y2 - y1; const ts = [];
  if (dx) { ts.push((0 - x1) / dx, (SIZE - x1) / dx); }
  if (dy) { ts.push((0 - y1) / dy, (SIZE - y1) / dy); }
  const ok = ts.map((t) => [x1 + t * dx, y1 + t * dy]).filter(([x, y]) => x >= -1e-9 && x <= SIZE + 1e-9 && y >= -1e-9 && y <= SIZE + 1e-9);
  if (ok.length < 2) return [x1, y1, x2, y2];
  return [ok[0][0], ok[0][1], ok[ok.length - 1][0], ok[ok.length - 1][1]];
}

function ensurePuzzle(seed) {
  if (puzSeed === seed && puz) return;
  puzSeed = seed; puz = makePuzzle(seed);
  L = [1.5, 5, 8.5, 5];       // nếp gấp mở đầu: ngang giữa tờ giấy
  lastTryMatch = -1; drag = -1;
}

const setLine = (el, l) => { el.setAttribute('x1', l[0]); el.setAttribute('y1', l[1]); el.setAttribute('x2', l[2]); el.setAttribute('y2', l[3]); };
function paintShapes() {
  const f = live.fold;
  const ok = !!(f.solved && f.solved.some((x) => x[0] === live.mine));
  ui.blank.setAttribute('d', pts(puz.poly));
  // hình đích = hình sau khi gấp theo đáp án
  const ans = foldParts(puz.poly, puz.crease);
  ui.target.setAttribute('d', pts(ans.kept) + pts(ans.flap));
  // hình của mình = hình sau khi gấp theo nếp đang kéo
  const mine = foldParts(puz.poly, L);
  ui.kept.setAttribute('d', pts(mine.kept));
  ui.flap.setAttribute('d', pts(mine.flap));
  ui.kept.classList.toggle('ok', ok); ui.flap.classList.toggle('ok', ok);
  // đáp án hiện ra sau mỗi vòng
  const reveal = f.phase === 'between' || f.phase === 'done';
  ui.ans.classList.toggle('off', !reveal);
  if (reveal) setLine(ui.ans, clipLine(puz.crease));
  // nếp gấp của mình + hai đầu kéo
  const play = canPlay();
  setLine(ui.crease, clipLine(L));
  ui.crease.classList.toggle('off', !play && !ok);
  ui.h[0].setAttribute('cx', L[0]); ui.h[0].setAttribute('cy', L[1]);
  ui.h[1].setAttribute('cx', L[2]); ui.h[1].setAttribute('cy', L[3]);
  ui.h.forEach((h) => { h.classList.toggle('off', !play); h.setAttribute('r', play ? 0.5 : 0.4); });
  // độ khớp
  const m = matchOf(puz, L);
  const sol = isSolution(puz, L);
  ui.match.textContent = sol || ok ? '✅ 100%' : `${Math.round(m * 100)}%`;
  ui.match.dataset.lv = sol || ok ? 'win' : m >= 0.95 ? 'hot' : m >= 0.75 ? 'warm' : 'cold';
}

function paintList() {
  const f = live.fold, names = live.seats;
  const rows = [];
  f.inGame.forEach((on, s) => { if (on && names[s]) rows.push(s); });
  const solvedAt = new Map((f.solved || []).map(([s, t]) => [s, t]));
  rows.sort((a, b) => (solvedAt.has(b) - solvedAt.has(a)) || (solvedAt.get(a) ?? 0) - (solvedAt.get(b) ?? 0) || ((f.prog[b] || 0) - (f.prog[a] || 0)));
  const key = rows.map((s) => `${s}:${solvedAt.get(s) ?? '-'}:${Math.round((f.prog[s] || 0) * 100)}`).join('|') + (live.mine);
  if (key === ui.listKey) return;
  ui.listKey = key;
  ui.list.innerHTML = rows.map((s) => {
    const p = names[s], done = solvedAt.has(s), pr = Math.round((f.prog[s] || 0) * 100);
    return `<div class="fd-row${s === live.mine ? ' me' : ''}${done ? ' done' : ''}" style="--c:${COLORS[s % COLORS.length]}">
      <span class="fd-av">${p.avatar || '🙂'}</span>
      <span class="fd-mid"><span class="fd-nm">${esc(p.name)}</span><span class="fd-bar"><i style="width:${done ? 100 : pr}%"></i></span></span>
      <span class="fd-pc">${done ? '✅ ' + (solvedAt.get(s) / 1000).toFixed(1) + 's' : pr + '%'}</span></div>`;
  }).join('');
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function paint() { if (!raf) raf = requestAnimationFrame(draw); }
/** Giờ của máy chủ (ước lượng từ lúc nhận trạng thái). */
const nowS = () => Date.now() + (live ? live.clockOffset : 0);

function draw() {
  raf = 0;
  if (!ui || !live || !document.body.contains(ui.svg)) return;
  const f = live.fold;
  if (!f) return;
  if (f.phase === 'play' || f.phase === 'between' || f.phase === 'done') ensurePuzzle(f.pseed);
  ui.round.textContent = `Vòng ${f.round}/${f.rounds}`;
  ui.how.classList.toggle('hidden', howSeen.v || f.phase === 'between' || f.phase === 'done');
  ui.how.querySelector('.fd-how-x').onclick = () => { howSeen.v = true; ui.how.classList.add('hidden'); };
  // đồng hồ vòng
  if (f.phase === 'play') {
    const left = Math.max(0, (f.endAt - nowS()) / ROUND_MS);
    ui.time.style.transform = `scaleX(${left})`;
  } else ui.time.style.transform = 'scaleX(0)';
  // đếm ngược trước khi bắt đầu
  const cd = f.phase === 'count' ? Math.ceil((f.startAt - nowS()) / 1000) : 0;
  const shown = cd > 0 ? cd : 0;
  if (shown !== ui.lastCd) { ui.lastCd = shown; ui.count.textContent = shown || ''; if (shown) { ui.count.classList.remove('pop'); void ui.count.offsetWidth; ui.count.classList.add('pop'); ui.ctx.sfx.select(); } }
  ui.stage.classList.toggle('counting', f.phase === 'count');
  ui.stage.classList.toggle('between', f.phase === 'between');
  if (puz) paintShapes();
  paintList();
  const who = f.phase === 'between' ? '⏳ Vòng sau sắp bắt đầu…' : f.phase === 'play' ? (canPlay() ? '✋ Kéo hai đầu nếp gấp (đường nét đứt) để khớp hình đích' : (live.mine >= 0 ? '✅ Bạn đã gấp xong! Chờ người khác…' : '👀 Đang xem mọi người gấp')) : '';
  ui.tip.textContent = who;
}

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const f = s.fold;
  if (!f || s.state === 'waiting') { reset(); board.className = 'hidden'; board.innerHTML = ''; ctx.banner('', false); return; }
  board.className = 'dicebet fold';
  if (!ui || !board.contains(ui.svg)) { reset(); ui = build(board, ctx); }
  ui.ctx = ctx;
  live = { fold: f, seats: s.seats, mine: f.mine, clockOffset: 0 };
  live.clockOffset = s.now ? s.now - Date.now() : 0;
  ctx.banner(s.state === 'playing' ? (f.phase === 'play' && live.mine >= 0 ? '📐 Gấp cho khớp hình đích, ai nhanh nhất được điểm cao!' : '📐 Đua gấp hình') : '🏁 Xong rồi, xem bảng điểm nha', true);
  ctx.$('#stageMine').innerHTML = '';
  paint();
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'fd') return;
  if (ev.what === 'prog' && live) { live.fold = { ...live.fold, prog: ev.prog }; ui.listKey = ''; paint(); return; }
  if (ev.what === 'start') ctx.toast('📐 Chuẩn bị gấp nha!');
  if (ev.what === 'solved') {
    const me = live && ev.seat === live.mine;
    if (me) { ctx.sfx.coin(); ctx.toast('🎉 Khớp rồi! Chờ mọi người nha'); }
    else ctx.sfx.pop();
    if (live) { live.fold = { ...live.fold, solved: [...(live.fold.solved || []).filter((x) => x[0] !== ev.seat), [ev.seat, ev.t]] }; ui.listKey = ''; }
    paint();
  }
  if (ev.what === 'round') {
    const first = ev.order[0];
    const who = first ? ctx.nameOf(first.seat) : null;
    ctx.toast(first ? `🏅 Vòng ${ev.round}: ${who} gấp nhanh nhất!` : `⏱ Vòng ${ev.round} hết giờ, chưa ai khớp`);
    if (first && live && first.seat === live.mine) ctx.confetti();
    paint();
  }
  if (ev.what === 'end') {
    const me = live && ev.winner === live.mine;
    ctx.bigText(me ? 'Bạn là thần gấp giấy! 📐👑' : `${ctx.nameOf(ev.winner)} thắng! 🏆`, true);
    (me ? ctx.sfx.win : ctx.sfx.lose)();
    if (me) ctx.confetti();
  }
}

window.addEventListener('resize', () => paint());
