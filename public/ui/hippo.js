// Giao diện 🦛 Phao Hà Mã: nhìn từ trên xuống, phao hình vòng ở giữa sông, các hà mã ngồi quanh phao.
// Vị trí phao nhận từ máy chủ rồi được "đoán tiếp" theo vận tốc để chuyển động mượt trên mọi máy.
import { LEN, WALL, RR, LIMIT_S } from '../game/hippo.js';
import { avaHTML } from '../ava.js';

const WALL_H = WALL + 0.8;
let ui = null;
let raf = 0;
let live = null;           // {ht, seats, mine, recvAt}

export function reset() { cancelAnimationFrame(raf); raf = 0; ui = null; live = null; }

function thrust(i, n) { return n === 2 ? (i === 0 ? 0 : Math.PI / 2) : (2 * Math.PI * i) / n; }
const deco = (n, seed) => Array.from({ length: n }, (_, k) => ({ x: ((seed * 37 + k * 53) % 600) / 10 + k * 60, y: k % 2 ? 0 : 1, e: ['🌴', '🌾', '🌳', '🐟', '🪷', '🐸', '🌿', '🦆'][(seed + k) % 8] }));
const DECO_TOP = deco(18, 1), DECO_BOT = deco(18, 5);


function build(board, ctx) {
  board.innerHTML = `
    <div class="hp-stage">
      <canvas class="hp-cv"></canvas>
      <div class="hp-top">
        <div class="hp-time"></div>
        <div class="hp-prog"><i></i><b>🏁</b></div>
        <div class="hp-cp"></div>
      </div>
      <div class="hp-count"></div>
      <div class="hp-result hidden"></div>
    </div>
    <div class="hp-ctrl">
      <button class="hp-puff">💨 XÌ HƠI!</button>
    </div>`;
  const u = {
    board, ctx, stage: board.querySelector('.hp-stage'), cv: board.querySelector('.hp-cv'),
    time: board.querySelector('.hp-time'), prog: board.querySelector('.hp-prog i'), cp: board.querySelector('.hp-cp'),
    count: board.querySelector('.hp-count'), result: board.querySelector('.hp-result'), puff: board.querySelector('.hp-puff'),
    ctrl: board.querySelector('.hp-ctrl'), lastCd: -1,
  };
  u.c2 = u.cv.getContext('2d');
  u.puff.addEventListener('pointerdown', (e) => { e.preventDefault(); doPuff(ctx); });
  return u;
}

let lastPuff = 0;
function doPuff(ctx) {
  const t = performance.now();
  if (t - lastPuff < 120) return;
  lastPuff = t;
  ctx.socket.emit('act', { a: 'puff' });
  ctx.sfx.select();
  if (ui) { ui.puff.classList.add('go'); clearTimeout(ui.puffT); ui.puffT = setTimeout(() => ui && ui.puff.classList.remove('go'), 120); }
}
const keyDown = (e) => {
  if (!ui || !live || !document.body.contains(ui.cv) || e.repeat) return;
  if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') { e.preventDefault(); doPuff(ui.ctx); }
};
window.addEventListener('keydown', keyDown);

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const ht = s.ht;
  if (!ht || s.state === 'waiting') { reset(); board.className = 'hidden'; board.innerHTML = ''; ctx.banner('', false); return; }
  board.className = 'dicebet hippo';
  if (!ui || !board.contains(ui.cv)) ui = build(board, ctx);
  ui.ctx = ctx;
  live = { ht, seats: s.seats, mine: ht.mine, state: s.state, snap: ht.snap || {}, recvAt: performance.now() };
  if (!raf) raf = requestAnimationFrame(frame);

  const racing = s.state === 'playing' && phaseOf(live) !== 'done';
  ui.ctrl.classList.toggle('hidden', !racing || ht.mine < 0);
  ctx.banner(bannerText(s, ht), true);
}

const phaseOf = (l) => (l.snap && l.snap.ph) || l.ht.phase;
function bannerText(s, ht) {
  const ph = (live && phaseOf(live)) || ht.phase;
  if (s.state !== 'playing' || ph === 'done') return '🏁 Trận đã xong, xem kết quả nha';
  if (ph === 'count') return '🦛 Ngồi vào chỗ! Cả đội cùng xì khi đủ đếm ngược';
  if (ht.mine < 0) return '👀 Đang xem cả đội đẩy phao';
  return '💨 Hà mã phía SAU xì để tới trước · hai bên xì để lái';
}

// Vị trí hiện tại: vị trí cuối máy chủ gửi + vận tốc * thời gian đã trôi (tối đa 0,25 giây)
function predicted(now) {
  const r = live.snap.r; if (!r) return null;
  const dt = Math.min(0.25, (now - live.recvAt) / 1000);
  return { x: r[0] + r[3] * dt, y: r[1] + r[4] * dt, th: r[2], vx: r[3], vy: r[4] };
}

function frame() {
  raf = 0;
  if (!ui || !live || !document.body.contains(ui.cv)) return;
  fit();
  const now = performance.now();
  const p = predicted(now);
  if (p) draw(p, now);
  hud(now);
  if (live.state === 'playing' && phaseOf(live) !== 'done') raf = requestAnimationFrame(frame);
}

function fit() {
  const r = ui.stage.getBoundingClientRect();
  const dpr = Math.min(1.5, window.devicePixelRatio || 1, Math.sqrt(1.3e6 / Math.max(1, r.width * r.height)));
  const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  if (ui.cv.width !== w || ui.cv.height !== h) { ui.cv.width = w; ui.cv.height = h; }
}

function draw(p, now) {
  const cv = ui.cv, c = ui.c2, W = cv.width, H = cv.height;
  const sc = H / (2 * WALL_H + 1);                  // đơn vị thế giới -> pixel
  const cx = W * 0.3;                               // phao nằm ở 30% chiều ngang, nhìn được phía trước
  const toX = (x) => cx + (x - p.x) * sc;
  const toY = (y) => H / 2 + y * sc;
  const t = now / 1000;

  const top = toY(-WALL), bot = toY(WALL);
  // Bờ trên/dưới: cỏ, cây
  c.fillStyle = '#7cc56a'; c.fillRect(0, 0, W, H);
  DECO_TOP.forEach((d) => { const x = toX(d.x + Math.floor(p.x / 60) * 60) ; const wrapX = ((x % (W + 200)) + W + 200) % (W + 200) - 100; emoji(c, d.e, wrapX, top * 0.5, sc * 1.1); });
  DECO_BOT.forEach((d) => { const x = toX(d.x + Math.floor(p.x / 60) * 60); const wrapX = ((x % (W + 200)) + W + 200) % (W + 200) - 100; emoji(c, d.e, wrapX, (bot + H) / 2, sc * 1.1); });

  // Sông
  c.fillStyle = '#4fb8f0'; c.fillRect(0, top, W, bot - top);
  // Gợn nước chạy theo dòng
  c.fillStyle = 'rgba(255,255,255,.35)';
  const off = (p.x * sc) % 60;
  for (let x = -60 + off; x < W + 60; x += 60) {
    for (let k = 0; k < 4; k++) { const yy = top + ((k + 0.5) * (bot - top)) / 4; c.fillRect(x + (k % 2) * 22, yy, 26, 3); }
  }
  // Bờ có hàng rào
  c.fillStyle = '#e53935'; c.fillRect(0, top - 6, W, 6); c.fillRect(0, bot, W, 6);
  c.fillStyle = '#fff';
  for (let x = -60 + off; x < W + 60; x += 30) { c.fillRect(x, top - 6, 15, 6); c.fillRect(x, bot, 15, 6); }

  // Checkpoint
  live.ht.course.cps.forEach((cp, k) => {
    const x = toX(cp);
    if (x < -40 || x > W + 40) return;
    c.fillStyle = '#ffd54f'; c.fillRect(x - 3, top - 22, 6, bot - top + 44);
    c.font = `800 ${Math.max(11, sc * 0.5)}px system-ui, sans-serif`; c.textAlign = 'center'; c.fillStyle = '#7d4b00';
    c.fillText(`✓${k + 1}`, x, top - 26);
  });
  // Vạch đích ca-rô
  const fx = toX(LEN);
  if (fx < W + 60) {
    for (let r = 0; r < 12; r++) for (let k = 0; k < 2; k++) { c.fillStyle = (r + k) % 2 ? '#111' : '#fff'; c.fillRect(fx + k * 10, top + r * ((bot - top) / 12), 10, (bot - top) / 12); }
    emoji(c, '🏁', fx + 26, H / 2 - sc * 1.5, sc * 2.2);
  }

  // Đá và khúc gỗ
  live.ht.course.obs.forEach((o) => {
    const x = toX(o.x), y = toY(o.y);
    if (x < -60 || x > W + 60) return;
    emoji(c, o.type === 'rock' ? '🪨' : '🪵', x, y, o.r * sc * 2.4);
  });

  // Phao: vòng tròn
  const px = toX(p.x), py = toY(p.y);
  const rr = RR * sc;
  c.beginPath(); c.arc(px, py, rr, 0, Math.PI * 2);
  c.lineWidth = rr * 0.55; c.strokeStyle = '#ff8a65'; c.stroke();
  c.beginPath(); c.arc(px, py, rr * 0.98, 0, Math.PI * 2);
  c.lineWidth = Math.max(1, rr * 0.08); c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
  c.beginPath(); c.arc(px, py, rr * 0.72, 0, Math.PI * 2);
  c.fillStyle = 'rgba(80,170,230,.55)'; c.fill();                      // lòng phao

  // Hà mã ngồi quanh phao, quay mặt ra ngoài; đang xì thì phụt khí ra ngoài
  const n = live.ht.order.length;
  for (let i = 0; i < n; i++) {
    const seat = live.ht.order[i];
    const ang = thrust(i, n) + Math.PI;            // hà mã nằm ngược hướng đẩy
    const hx = px + Math.cos(ang) * rr * 1.2, hy = py + Math.sin(ang) * rr * 1.2;
    const size = rr * 1.05;
    const puffing = live.snap.puff && live.snap.puff[i];
    if (puffing) {
      for (let k = 0; k < 3; k++) {
        const d = rr * (1.2 + 0.5 + k * 0.45);
        emoji(c, k === 1 ? '💨' : '💦', px + Math.cos(ang) * d, py + Math.sin(ang) * d, sc * (0.7 + k * 0.2));
      }
    }
    const mine = i === live.ht.mine;
    if (mine) { c.beginPath(); c.arc(hx, hy, size * 0.62, 0, Math.PI * 2); c.fillStyle = 'rgba(255,79,109,.45)'; c.fill(); }
    emoji(c, '🦛', hx, hy, size);
    const pl = live.seats[seat];
    const label = mine ? 'BẠN' : (pl ? pl.name : '');
    const fs = Math.max(10, sc * 0.42);
    c.font = `800 ${fs}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tw = c.measureText(label).width + 10;
    const ly = hy - size * 0.75;
    c.fillStyle = mine ? '#ff4f6d' : 'rgba(255,255,255,.92)';
    c.beginPath(); if (c.roundRect) c.roundRect(hx - tw / 2, ly - fs * 0.7, tw, fs * 1.4, fs * 0.7); else c.rect(hx - tw / 2, ly - fs * 0.7, tw, fs * 1.4); c.fill();
    c.fillStyle = mine ? '#fff' : '#5b3030'; c.fillText(label, hx, ly);
  }
  void t;
}

function emoji(c, e, x, y, size) {
  if (size < 4) return;
  c.font = `${Math.round(size)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#000';
  c.fillText(e, x, y);
}

function hud(now) {
  if (!live) return;
  const snap = live.snap;
  const since = Math.min(0.5, (now - live.recvAt) / 1000);
  const el = (snap.el || 0) + (phaseOf(live) === 'race' && live.state === 'playing' ? since : 0);
  const left = Math.max(0, Math.ceil(LIMIT_S - el));
  const r = snap.r || [0];
  const ph = phaseOf(live);
  ui.time.textContent = ph === 'count' ? '⏱ —' : `⏱ ${left}s`;
  ui.time.classList.toggle('hurry', left <= 15 && ph === 'race');
  ui.prog.style.width = Math.min(100, (r[0] / LEN) * 100).toFixed(1) + '%';
  ui.cp.textContent = `✓ ${snap.cp || 0}/${live.ht.course.cps.length}`;
  const cd = ph === 'count' ? Math.ceil((live.ht.startAt - Date.now()) / 1000) : 0;
  if (cd !== ui.lastCd) {
    ui.lastCd = cd;
    if (cd > 0) { ui.count.textContent = cd; ui.count.classList.remove('pop'); void ui.count.offsetWidth; ui.count.classList.add('pop'); ui.ctx.sfx.select(); }
    else if (ph === 'race' && el < 1.2) { ui.count.textContent = 'XÌ!'; ui.count.classList.remove('pop'); void ui.count.offsetWidth; ui.count.classList.add('pop'); }
    else if (ui.count.textContent) ui.count.textContent = '';
  }
  if (ph === 'race' && el >= 1.2 && ui.count.textContent === 'XÌ!') ui.count.textContent = '';
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'ht') return;
  if (ev.snap && live) { live.snap = ev.snap; live.recvAt = performance.now(); }
  if (ev.what === 'go') { ctx.sfx.bigCombo(); ctx.toast('🦛 Xì nào cả đội!'); }
  if (ev.what === 'hit') { ctx.sfx.pass(); }
  if (ev.what === 'wall') { ctx.sfx.select(); }
  if (ev.what === 'cp') { ctx.sfx.coin(); ctx.toast(`✓ Qua checkpoint ${ev.n}!`); }
  if (ev.what === 'win') { ctx.bigText('🏆 CẢ ĐỘI VỀ ĐÍCH!', true); ctx.confetti(); ctx.sfx.win(); }
  if (ev.what === 'lose') { ctx.bigText('⏰ HẾT GIỜ!', false); ctx.sfx.lose(); }
}
