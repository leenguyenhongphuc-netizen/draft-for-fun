// Giao diện 🐍 Rắn Săn Mồi: sân canvas 24×24, vuốt màn hình / bấm mũi tên / phím mũi tên để đổi hướng.
// Máy chủ tính từng bước; máy này vẽ lại mỗi khi nhận trạng thái mới (và vẽ lại khi xoay màn hình).
import { COLS, ROWS } from '../game/snake.js';
const COLORS = ['#ff5c8a', '#3f8cff', '#2fc47a', '#ffb02e', '#a56bff', '#18c7d6'];
const DARK = ['#d63a68', '#2468d6', '#1d9a5c', '#d98d0f', '#7d49d6', '#0e9aa8'];
let ui = null, live = null, raf = 0;

export function reset() { cancelAnimationFrame(raf); raf = 0; ui = null; live = null; }

function build(board, ctx) {
  board.innerHTML = `
    <div class="sn-top"><div class="sn-scores"></div><div class="sn-time"></div></div>
    <div class="sn-stage"><canvas class="sn-cv"></canvas><div class="sn-count"></div><div class="sn-dead hidden">☠️ Bạn đã chết, xem tiếp nha</div></div>
    <div class="sn-pad"><button data-d="0">▲</button><button data-d="3">◀</button><button data-d="2">▼</button><button data-d="1">▶</button></div>`;
  const u = { board, ctx, stage: board.querySelector('.sn-stage'), cv: board.querySelector('.sn-cv'), scores: board.querySelector('.sn-scores'), time: board.querySelector('.sn-time'), count: board.querySelector('.sn-count'), dead: board.querySelector('.sn-dead'), lastCd: -1, scoreKey: '' };
  board.querySelectorAll('.sn-pad button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); send(+b.dataset.d); }));
  // vuốt
  let sx = 0, sy = 0, tracking = false;
  u.stage.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; tracking = true; });
  u.stage.addEventListener('pointermove', (e) => {
    if (!tracking) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    send(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    sx = e.clientX; sy = e.clientY;
  });
  const end = () => { tracking = false; };
  u.stage.addEventListener('pointerup', end); u.stage.addEventListener('pointercancel', end); u.stage.addEventListener('pointerleave', end);
  return u;
}

let lastDir = -1, lastSent = 0;
function send(d) {
  if (!ui || !live) return;
  const now = performance.now();
  if (d === lastDir && now - lastSent < 60) return;
  lastDir = d; lastSent = now;
  ui.ctx.socket.emit('act', { a: 'dir', d });
}
const KEYS = { ArrowUp: 0, w: 0, W: 0, ArrowRight: 1, d: 1, D: 1, ArrowDown: 2, s: 2, S: 2, ArrowLeft: 3, a: 3, A: 3 };
window.addEventListener('keydown', (e) => {
  if (!ui || !live || !document.body.contains(ui.cv) || !(e.key in KEYS) || e.target.tagName === 'INPUT') return;
  e.preventDefault(); send(KEYS[e.key]);
});

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const sn = s.sn;
  if (!sn || s.state === 'waiting') { reset(); board.className = 'hidden'; board.innerHTML = ''; ctx.banner('', false); return; }
  board.className = 'dicebet snake';
  if (!ui || !board.contains(ui.cv)) { reset(); ui = build(board, ctx); }
  ui.ctx = ctx;
  live = { sn, seats: s.seats, snap: sn.snap, mine: sn.mine, state: s.state };
  ui.pendingPad = true;
  ui.board.querySelector('.sn-pad').classList.toggle('hidden', !(s.state === 'playing' && sn.mine >= 0));
  ctx.banner(s.state === 'playing' ? (sn.mine < 0 ? '👀 Đang xem rắn đua nhau' : '🐍 Vuốt hoặc bấm mũi tên để đổi hướng · ăn 🍎 và 🪙 để dài ra') : '🏁 Xong ván rồi, xem kết quả nha', true);
  ctx.$('#stageMine').innerHTML = '';
  paint();
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'sn') return;
  if (ev.snap && live) { live.snap = ev.snap; paint(); }
  const mine = live && live.sn && live.sn.order[live.mine] === ev.seat;
  if (ev.what === 'go') ctx.toast('🐍 Chạy thôi!');
  if (ev.what === 'eat' && mine) (ev.coin ? ctx.sfx.coin : ctx.sfx.pop)();
  if (ev.what === 'die') { if (mine) { ctx.sfx.lose(); ctx.toast('💥 Rắn của bạn đâm rồi!'); } else ctx.sfx.deselect(); }
  if (ev.what === 'end') {
    const me = live && live.sn.order[live.mine] === ev.winner;
    ctx.bigText(me ? 'Bạn là vua rắn! 🐍👑' : `${ctx.nameOf(ev.winner)} thắng! 🏆`, true);
    (me ? ctx.sfx.win : ctx.sfx.lose)();
    if (me) ctx.confetti();
  }
}

function paint() { if (!raf) raf = requestAnimationFrame(draw); }

function draw() {
  raf = 0;
  if (!ui || !live || !document.body.contains(ui.cv)) return;
  const snap = live.snap || { s: [], f: [], ph: 'count', left: 0 };
  const r = ui.stage.getBoundingClientRect();
  const side = Math.max(60, Math.floor(Math.min(r.width, r.height)));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (ui.side !== side) { ui.side = side; ui.cv.style.width = ui.cv.style.height = side + 'px'; ui.cv.width = ui.cv.height = Math.round(side * dpr); }
  const g = ui.cv.getContext('2d');
  g.setTransform(ui.cv.width / (COLS), 0, 0, ui.cv.height / (ROWS), 0, 0);       // 1 đơn vị = 1 ô
  // nền: ô caro xanh lá
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { g.fillStyle = (x + y) % 2 ? '#c9efb0' : '#bfe8a4'; g.fillRect(x, y, 1, 1); }
  g.strokeStyle = '#7bbf6a'; g.lineWidth = 0.12; g.strokeRect(0.06, 0.06, COLS - 0.12, ROWS - 0.12);
  // mồi
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const t = performance.now() / 1000;
  snap.f.forEach(([i, k]) => {
    const x = (i % COLS) + 0.5, y = ((i / COLS) | 0) + 0.5;
    if (k === 'coin') {
      g.fillStyle = '#ffc93c'; g.beginPath(); g.arc(x, y, 0.4, 0, 7); g.fill();
      g.strokeStyle = '#e09a00'; g.lineWidth = 0.09; g.stroke();
      g.fillStyle = '#e09a00'; g.font = 'bold 0.5px system-ui'; g.fillText('$', x, y + 0.03);
    } else { g.font = '0.85px system-ui, "Apple Color Emoji", "Segoe UI Emoji"'; g.fillText(k, x, y + 0.06); }
  });
  // rắn
  const nameOf = (seat) => { const p = live.seats[seat]; return p ? p.name : ''; };
  snap.s.forEach((sn, idx) => {
    if (!sn.a || !sn.b.length) return;
    const c = COLORS[idx % COLORS.length], dk = DARK[idx % DARK.length];
    const pts = sn.b.map((i) => [(i % COLS) + 0.5, ((i / COLS) | 0) + 0.5]);
    for (let k = pts.length - 1; k >= 0; k--) {
      const [x, y] = pts[k], rad = k === 0 ? 0.48 : 0.42 - Math.min(0.1, k * 0.004);
      if (k > 0) { const [px, py] = pts[k - 1]; g.strokeStyle = k % 2 ? c : dk; g.lineWidth = rad * 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke(); }
      g.fillStyle = k % 2 ? c : dk; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
    // đầu + mắt
    const [hx, hy] = pts[0], d = sn.d, ex = [0, 1, 0, -1][d], ey = [-1, 0, 1, 0][d];
    g.fillStyle = c; g.beginPath(); g.arc(hx, hy, 0.5, 0, 7); g.fill();
    [-1, 1].forEach((sd) => {
      const px = hx + ex * 0.18 - ey * sd * 0.22, py = hy + ey * 0.18 + ex * sd * 0.22;
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 0.17, 0, 7); g.fill();
      g.fillStyle = '#222'; g.beginPath(); g.arc(px + ex * 0.06, py + ey * 0.06, 0.08, 0, 7); g.fill();
    });
    if (idx === live.mine) { g.strokeStyle = '#fff'; g.lineWidth = 0.1; g.beginPath(); g.arc(hx, hy, 0.62 + Math.sin(t * 6) * 0.05, 0, 7); g.stroke(); }
  });
  // bảng điểm + đồng hồ + đếm ngược
  const key = snap.s.map((s) => `${s.q}:${s.sc}:${s.a}:${s.b.length}`).join('|');
  if (key !== ui.scoreKey) {
    ui.scoreKey = key;
    ui.scores.innerHTML = snap.s.map((s, idx) => `<span class="sn-sc${s.a ? '' : ' dead'}${idx === live.mine ? ' me' : ''}"><i style="background:${COLORS[idx % COLORS.length]}"></i>${s.a ? '' : '☠️'}<b>${s.sc}</b><small>${(nameOf(s.q) || '').slice(0, 7)}</small></span>`).join('');
  }
  ui.time.textContent = snap.ph === 'run' ? `⏱ ${Math.floor(snap.left / 60)}:${String(snap.left % 60).padStart(2, '0')}` : '⏱ —';
  const cd = snap.ph === 'count' ? Math.ceil((live.sn.startAt - Date.now()) / 1000) : 0;
  const shown = cd > 0 ? cd : 0;
  if (shown !== ui.lastCd) { ui.lastCd = shown; ui.count.textContent = shown || ''; if (shown) { ui.count.classList.remove('pop'); void ui.count.offsetWidth; ui.count.classList.add('pop'); ui.ctx.sfx.select(); } }
  const me = snap.s[live.mine];
  ui.dead.classList.toggle('hidden', !(me && !me.a && snap.ph === 'run'));
  if (snap.ph === 'count' || ui.lastCd) paint();
}
window.addEventListener('resize', () => paint());
