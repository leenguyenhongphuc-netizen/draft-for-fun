// Giao diện 🛶 Đua Thuyền Giấy: cảnh sông nhìn từ trên cao, bám theo thuyền của mình,
// nút CHÈO và nút lái. Vị trí thuyền nhận từ máy chủ rồi vẽ lại trên máy mình (mượt, không cần đợi).
import { curve, TRACK_L } from '../game/boat.js';

const ANIMAL = ['🐸', '🐱', '🐶', '🐰'];
const ZONE = [
  { sky: ['#7cc8ff', '#e3f6ff'], bank: '#6cc35c', far: '#4fa646', deco: ['🌾', '🌴', '🌳', '🐟', '🪷'] },
  { sky: ['#9bd3a8', '#e6f7d9'], bank: '#8bbf5a', far: '#5b9e4a', deco: ['🎋', '🎍', '🐦', '🍃', '🌿'] },
  { sky: ['#ffb07c', '#ffe3c2'], bank: '#d9b47a', far: '#b57a4a', deco: ['🏮', '🛶', '🐚', '🎐', '🪨'] },
  { sky: ['#ffa8c7', '#fff0c2'], bank: '#a8dc74', far: '#f06292', deco: ['🌸', '🌼', '🎈', '🌷', '🎉'] },
];

let ui = null;
let raf = 0;
let live = null;
let steerVal = 0;

export function reset() { cancelAnimationFrame(raf); raf = 0; ui = null; live = null; steerVal = 0; }

function build(board, ctx) {
  board.innerHTML = `
    <div class="bt-stage">
      <canvas class="bt-cv"></canvas>
      <div class="bt-top"><div class="bt-pos"></div><div class="bt-zone"></div></div>
      <div class="bt-track"><i>🏁</i></div>
      <div class="bt-count"></div>
      <div class="bt-ticker"></div>
      <div class="bt-podium hidden"></div>
    </div>
    <div class="bt-ctrl">
      <button class="bt-steer bt-l" aria-label="Lái trái">◀</button>
      <button class="bt-paddle">🛶 CHÈO!</button>
      <button class="bt-steer bt-r" aria-label="Lái phải">▶</button>
    </div>`;
  const u = {
    board, ctx, stage: board.querySelector('.bt-stage'), ctrl: board.querySelector('.bt-ctrl'),
    cv: board.querySelector('.bt-cv'), pos: board.querySelector('.bt-pos'), zone: board.querySelector('.bt-zone'),
    track: board.querySelector('.bt-track'), count: board.querySelector('.bt-count'), ticker: board.querySelector('.bt-ticker'),
    podium: board.querySelector('.bt-podium'), paddle: board.querySelector('.bt-paddle'),
    left: board.querySelector('.bt-l'), right: board.querySelector('.bt-r'), hitT: 0, lastCd: -1,
  };
  u.c2 = u.cv.getContext('2d');
  // Chèo: chạm (không để giữ để khỏi kích hoạt menu chạm dài trên điện thoại)
  u.paddle.addEventListener('pointerdown', (e) => { e.preventDefault(); paddle(ctx); });
  const steer = (v) => (e) => { e.preventDefault(); setSteer(v); };
  const release = (e) => { e.preventDefault(); setSteer(0); };
  u.left.addEventListener('pointerdown', steer(-1)); u.right.addEventListener('pointerdown', steer(1));
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => { u.left.addEventListener(ev, release); u.right.addEventListener(ev, release); });
  return u;
}

let lastPaddle = 0;
function paddle(ctx) {
  const t = performance.now();
  if (t - lastPaddle < 60) return;            // chống nhấn đúp ngoài ý muốn
  lastPaddle = t;
  ctx.socket.emit('act', { a: 'paddle' });
  ctx.sfx.select();
}
function setSteer(v) {
  if (!ui || v === steerVal) return;
  steerVal = v;
  ui.ctx.socket.emit('act', { a: 'steer', v });
}

// Phím: Space / ↑ chèo, ← → lái (chỉ khi đang trong trận)
const keyDown = (e) => {
  if (!ui || !live || !document.body.contains(ui.cv)) return;
  if (e.repeat) return;
  if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); paddle(ui.ctx); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); setSteer(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); setSteer(1); }
};
const keyUp = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setSteer(0); };
window.addEventListener('keydown', keyDown);
window.addEventListener('keyup', keyUp);

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const bt = s.bt;
  if (!bt || s.state === 'waiting') { reset(); board.className = 'hidden'; board.innerHTML = ''; ctx.banner('', false); return; }
  board.className = 'dicebet boat';
  if (!ui || !board.contains(ui.cv)) ui = build(board, ctx);
  ui.ctx = ctx;
  live = { track: bt.track, startAt: bt.startAt, phase: bt.phase, mine: bt.mine, boats: bt.boats, order: bt.order, seats: s.seats, state: s.state };
  if (!raf) raf = requestAnimationFrame(frame);

  const me = bt.mine;
  const racing = s.state === 'playing' && bt.phase !== 'done';
  const myBoat = bt.boats.find((b) => b[0] === me);
  ui.ctrl.classList.toggle('hidden', !racing || !(me >= 0) || (myBoat && myBoat[6]));
  if (!racing) setSteer(0);

  // Bảng xếp hạng cuối trận
  const showPod = s.state === 'ended' && bt.order;
  ui.podium.classList.toggle('hidden', !showPod);
  if (showPod) {
    ui.podium.innerHTML = '<div class="bt-pod-title">🏁 Kết quả</div>' + bt.order.slice(0, 3).map((seat, k) => {
      const p = s.seats[seat];
      return `<div class="bt-pod p${k + 1}"><span>${['🥇', '🥈', '🥉'][k]}</span><span>${ANIMAL[seat % 4]}</span><b></b></div>`;
    }).join('');
    ui.podium.querySelectorAll('.bt-pod b').forEach((el, k) => { const p = s.seats[bt.order[k]]; el.textContent = p ? p.name : ''; });
  }
  live.s = s; live.myBoat = myBoat;
  setBanner(ctx);
}

let lastBanner = '';
function setBanner(ctx) {
  if (!live) return;
  const phase = live.phase === 'done' ? 'done' : live.phase;
  const mb = live.boats.find((b) => b[0] === live.mine);
  const txt = bannerText(live.s, { phase, order: live.order }, mb);
  if (txt !== lastBanner) { lastBanner = txt; ctx.banner(txt, true); }
}

function bannerText(s, bt, myBoat) {
  if (!s) return '';
  if (bt.phase === 'count') return '🛶 Chuẩn bị chèo! Giữ nhịp, chạm CHÈO thật nhanh';
  if (s.state !== 'playing' || bt.phase === 'done') {
    const w = bt.order && s.seats[bt.order[0]];
    return w ? `🏆 ${w.name} thắng cuộc đua!` : 'Đua xong rồi nha';
  }
  if (!myBoat) return '👀 Đang xem cuộc đua';
  if (myBoat[6]) return '🏁 Bạn đã về đích! Chờ mọi người nha';
  return myBoat[4] ? '💫 Bị chặn lại, chờ một chút…' : '🛶 Chèo đều tay, né đá và xoáy nước!';
}

function fit() {
  const r = ui.stage.getBoundingClientRect();
  const dpr = Math.min(1.5, window.devicePixelRatio || 1, Math.sqrt(1.3e6 / Math.max(1, r.width * r.height)));
  const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  if (ui.cv.width !== w || ui.cv.height !== h) { ui.cv.width = w; ui.cv.height = h; }
}

function frame() {
  raf = 0;
  if (!ui || !live || !document.body.contains(ui.cv)) return;
  fit();
  const now = ui.ctx.now();
  draw(now - live.startAt);
  hud(now - live.startAt);
  if (ui.ctx) setBanner(ui.ctx);
  if (live.state === 'playing' && live.phase !== 'done') raf = requestAnimationFrame(frame);
}

function draw(t) {
  const cv = ui.cv, c = ui.c2, W = cv.width, H = cv.height;
  const L = live.track.L;
  const boats = live.boats.map((a) => ({ seat: a[0], s: a[1], r: a[2], v: a[3], st: a[4], bo: a[5], done: a[6], ft: a[7], cp: a[8] }));
  const mine = boats.find((b) => b.seat === live.mine);
  const focus = mine || boats.slice().sort((a, b) => b.s - a.s)[0] || { s: 0 };
  const camS = Math.max(0, focus.s - 14);

  const HZ = H * 0.28, BOT = H * 0.9, halfW = W * 0.44;
  const proj = (s, r) => {
    const z = s - camS;
    if (z < -8) return null;
    const p = 1 / (1 + Math.max(0, z) / 34);
    const y = BOT - (BOT - HZ) * (1 - p);
    const x = W / 2 + (curve(s) - curve(camS)) * halfW * 2.4 * p + r * halfW * p;
    return { x, y, p };
  };
  const zi = Math.min(3, Math.floor((focus.s / L) * 4));
  const Z = ZONE[zi];
  // Trời
  const g = c.createLinearGradient(0, 0, 0, HZ);
  g.addColorStop(0, Z.sky[0]); g.addColorStop(1, Z.sky[1]);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // Đồi xa trôi theo khúc sông
  c.fillStyle = Z.far;
  c.beginPath(); c.moveTo(0, HZ + 4);
  for (let x = 0; x <= W; x += 10) c.lineTo(x, HZ - 14 - Math.sin(x / 70 + camS / 90) * 12 - Math.sin(x / 31) * 5);
  c.lineTo(W, HZ + 4); c.closePath(); c.fill();
  // Bờ sông
  c.fillStyle = Z.bank; c.fillRect(0, HZ, W, H - HZ);

  const s0 = Math.floor(camS / 4) * 4;
  // Mép sông và vạch lề
  for (let s = s0; s < camS + 120; s += 4) {
    const a = proj(s, -1.08), b = proj(s + 4, -1.08), d = proj(s + 4, 1.08), e = proj(s, 1.08);
    if (!a || !b || !d || !e) continue;
    c.fillStyle = Math.floor(s / 8) % 2 ? '#ffffff' : '#e53935';
    quad(c, a, b, d, e);
  }
  // Mặt nước / đường thuyền
  for (let s = s0; s < camS + 120; s += 4) {
    const a = proj(s, -1), b = proj(s + 4, -1), d = proj(s + 4, 1), e = proj(s, 1);
    if (!a || !b || !d || !e) continue;
    const alt = Math.floor(s / 12) % 2;
    c.fillStyle = alt ? '#3ba7e6' : '#45b3f0';
    quad(c, a, b, d, e);
    // Dòng nước chảy
    const m = proj(s + 2, 0.45 * Math.sin(s / 30 + camS / 40));
    if (m) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(m.x, m.y, 14 * m.p + 2, 3 * m.p + 1, 0, 0, Math.PI * 2); c.fill(); }
  }
  // Trang trí hai bờ
  for (let s = s0; s < camS + 120; s += 22) {
    const k = Math.floor(s / 22);
    const deco = Z.deco[Math.abs(k * 7) % Z.deco.length];
    [-1, 1].forEach((side, j) => {
      const p = proj(s, side * (1.6 + ((k + j) % 3) * 0.25));
      if (p && p.x > -60 && p.x < W + 60) emoji(c, (k + j) % 4 === 0 ? deco : Z.deco[(k + j) % Z.deco.length], p.x, p.y, 46 * p.p);
    });
  }
  // Vạch checkpoint và vạch đích
  live.track.cps.forEach((cp, i) => {
    const a = proj(cp, -1.08), e = proj(cp, 1.08);
    if (!a || !e) return;
    c.fillStyle = 'rgba(255,213,79,.9)'; c.fillRect(a.x, a.y - 5 * a.p, e.x - a.x, 6 * a.p + 2);
    const m = proj(cp, 0); if (m) { c.font = `800 ${Math.max(10, 18 * m.p)}px system-ui, sans-serif`; c.textAlign = 'center'; c.fillStyle = '#7d4b00'; c.fillText(`✓ Checkpoint ${i + 1}`, m.x, m.y - 10 * m.p); }
  });
  const fa = proj(L, -1.08), fe = proj(L, 1.08);
  if (fa && fe) {
    for (let k = 0; k < 10; k++) {
      const u1 = -1.08 + (2.16 * k) / 10, u2 = u1 + 2.16 / 10;
      const q1 = proj(L, u1), q2 = proj(L, u2), q3 = proj(L + 6, u2), q4 = proj(L + 6, u1);
      if (q1 && q2 && q3 && q4) { c.fillStyle = k % 2 ? '#111' : '#fff'; quad(c, q1, q2, q3, q4); }
    }
  }

  // Chướng ngại và sao
  live.track.obs.forEach((o) => {
    if (o.s < camS - 6 || o.s > camS + 120) return;
    const p = proj(o.s, o.r); if (!p) return;
    emoji(c, o.type === 'rock' ? '🪨' : o.type === 'log' ? '🪵' : '🌀', p.x, p.y, 44 * p.p);
  });
  live.track.stars.forEach((st) => {
    if (st.s < camS - 6 || st.s > camS + 120) return;
    const p = proj(st.s, st.r); if (!p) return;
    const bob = Math.sin(t / 240 + st.s) * 3 * p.p;
    emoji(c, '⭐', p.x, p.y - 22 * p.p + bob, 34 * p.p);
  });

  // Thuyền: xa trước, gần sau
  boats.slice().sort((a, b) => a.s - b.s).forEach((b) => {
    const p = proj(b.s, b.r); if (!p) return;
    const size = 52 * p.p;
    const isMine = b.seat === live.mine;
    // Vệt nước
    c.fillStyle = 'rgba(255,255,255,.45)';
    c.beginPath(); c.ellipse(p.x, p.y + size * 0.3, size * 0.5, size * 0.12, 0, 0, Math.PI * 2); c.fill();
    if (b.bo) emoji(c, '💨', p.x, p.y + size * 0.35, size * 0.7);
    emoji(c, '🛶', p.x, p.y, size);
    emoji(c, ANIMAL[b.seat % 4], p.x, p.y - size * 0.45, size * 0.62);
    if (b.st) emoji(c, '💫', p.x, p.y - size * 1.05, size * 0.5);
    // Nhãn tên
    const label = isMine ? 'BẠN' : (live.seats[b.seat] ? live.seats[b.seat].name : '');
    const fs = Math.max(10, Math.min(20, 15 * p.p + 4));
    c.font = `800 ${fs}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tw = c.measureText(label).width + 12;
    const ly = p.y - size * 1.25;
    c.fillStyle = isMine ? '#ff4f6d' : 'rgba(255,255,255,.92)';
    c.beginPath(); if (c.roundRect) c.roundRect(p.x - tw / 2, ly - fs * 0.8, tw, fs * 1.6, fs * 0.8); else c.rect(p.x - tw / 2, ly - fs * 0.8, tw, fs * 1.6); c.fill();
    c.fillStyle = isMine ? '#fff' : '#5b3030'; c.fillText(label, p.x, ly);
  });

  // Nháy đỏ khi bị chặn
  const hk = ui.hitT ? (ui.ctx.now() - ui.hitT) / 350 : 1;
  if (hk < 1) { c.fillStyle = `rgba(255,40,40,${0.28 * (1 - hk)})`; c.fillRect(0, 0, W, H); }
}

function quad(c, a, b, d, e) { c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(d.x, d.y); c.lineTo(e.x, e.y); c.closePath(); c.fill(); }
function emoji(c, e, x, y, size) {
  if (size < 4) return;
  c.font = `${Math.round(size)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#000';
  c.fillText(e, x, y);
}

function hud(t) {
  if (!live || !ui) return;
  const boats = live.boats.map((a) => ({ seat: a[0], s: a[1], done: a[6], ft: a[7] }));
  const sorted = boats.slice().sort((a, b) => (a.done && b.done ? a.ft - b.ft : a.done ? -1 : b.done ? 1 : b.s - a.s));
  const rk = sorted.findIndex((b) => b.seat === live.mine) + 1;
  ui.pos.innerHTML = rk ? `<b>${rk}</b><small>/${boats.length}</small>` : '';
  ui.pos.className = 'bt-pos r' + Math.min(4, rk || 4);
  ui.zone.textContent = t < 0 ? 'Chuẩn bị' : ['🌾 Thác nắng', '🎋 Rừng tre', '🌅 Sông hoàng hôn', '🌸 Đích hoa'][Math.min(3, Math.floor(((boats.find((b) => b.seat === live.mine) || { s: 0 }).s / TRACK_L) * 4))];
  // Thanh tiến độ: mỗi thuyền một con vật
  ui.track.innerHTML = '<i>🏁</i>';
  boats.forEach((b) => {
    const el = document.createElement('span');
    el.textContent = ANIMAL[b.seat % 4];
    el.style.left = (Math.min(1, b.s / TRACK_L) * 100).toFixed(2) + '%';
    if (b.seat === live.mine) el.className = 'me';
    ui.track.appendChild(el);
  });
  // Đếm ngược
  const cd = t < 0 ? Math.ceil(-t / 1000) : 0;
  if (cd !== ui.lastCd) {
    ui.lastCd = cd;
    if (cd > 0) { ui.count.textContent = cd; ui.count.classList.remove('pop'); void ui.count.offsetWidth; ui.count.classList.add('pop'); ui.ctx.sfx.select(); }
    else if (t >= 0 && t < 1200 && live.phase !== 'done') { ui.count.textContent = 'GO!'; ui.count.classList.remove('pop'); void ui.count.offsetWidth; ui.count.classList.add('pop'); }
    else ui.count.textContent = '';
  }
  if (t >= 1200 && ui.count.textContent) ui.count.textContent = '';
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'bt') return;
  if (ev.boats && live) live.boats = ev.boats;
  const mine = ctx.mySeat();
  if (ev.what === 'go') { ctx.sfx.bigCombo(); ctx.toast('🛶 Xuất phát!'); if (live) live.phase = 'race'; }
  if (ev.what === 'hit') {
    if (ev.seat === mine && ui) { ui.hitT = ctx.now(); ctx.sfx.thunder(0.4); }
    else ctx.sfx.pass();
  }
  if (ev.what === 'star' && ev.seat === mine) { ctx.sfx.coin(); ctx.toast('⭐ Tăng tốc!'); }
  if (ev.what === 'cp' && ev.seat === mine) { ctx.sfx.select(); ctx.toast(`✓ Qua checkpoint ${ev.n}`); }
  if (ev.what === 'fin') {
    if (ev.seat === mine) { ctx.bigText('🏁 VỀ ĐÍCH!', true); ctx.confetti(); ctx.sfx.win(); }
    else ctx.toast(`${ctx.nameOf(ev.seat)} về đích!`);
  }
}
