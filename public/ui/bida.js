// Giao diện 🎱 Bi-a lỗ: bàn vẽ bằng canvas (màn dọc thì xoay đứng cho to), kéo ngón để ngắm, thanh lực, nút Bắn.
// Cú đánh chạy lại ở mọi máy bằng cùng một mô phỏng (bida-phys.js) nên ai cũng thấy y hệt.
import { avaHTML } from '../ava.js';
import { ttlTag } from '../shop.js';
import { W, H, R, POCKETS, typeOf, simulate, castRay } from '../game/bida-phys.js';

const COL = { 1: '#f5c400', 2: '#1e5bd8', 3: '#e02b2b', 4: '#6a2aa8', 5: '#f57c00', 6: '#1e8e3e', 7: '#8b1a1a', 8: '#151515' };
const colorOf = (id) => COL[id > 8 ? id - 8 : id] || '#fff';
const M = 15; // viền gỗ (px)

let ui = null, cur = null, ctxRef = null;
let aim = { dx: 1, dy: 0 }, power = 0.55, mode = 'aim', preview = null, anim = null, raf = 0, lastKey = '';
let geo = { s: 1, vert: false, cw: 0, ch: 0 };

export function reset() { ui = null; anim = null; cancelAnimationFrame(raf); lastKey = ''; }

function build(board, ctx) {
  board.innerHTML = `<div class="ch-players bd-players"></div>
    <div class="bd-tray"></div>
    <div class="bd-stage"><canvas class="bd-cv"></canvas></div>
    <div class="bd-ctl hidden"><button class="bd-nudge" data-n="-1" type="button">⟲</button><input class="bd-pow" type="range" min="5" max="100" value="55"><button class="bd-nudge" data-n="1" type="button">⟳</button><button class="btn pink bd-fire" type="button">🎱 Bắn</button></div>
    <div class="ch-foot"><span class="ch-info"></span><button class="btn soft bd-mode hidden" type="button"></button><button class="ch-resign">🏳️ Đầu hàng</button></div>`;
  const cv = board.querySelector('.bd-cv');
  const pow = board.querySelector('.bd-pow');
  pow.oninput = () => { power = pow.value / 100; draw(); };
  board.querySelectorAll('.bd-nudge').forEach((b) => (b.onclick = () => {
    const a = 0.006 * Number(b.dataset.n) * 2; const c = Math.cos(a), s = Math.sin(a);
    aim = { dx: aim.dx * c - aim.dy * s, dy: aim.dx * s + aim.dy * c }; draw();
  }));
  board.querySelector('.bd-fire').onclick = () => {
    if (!canAct() || cur.bd.hand && mode === 'place') return;
    ctx.socket.emit('act', { a: 'shoot', dx: aim.dx, dy: aim.dy, power });
    ctx.sfx.pop();
  };
  board.querySelector('.bd-mode').onclick = () => { mode = mode === 'place' ? 'aim' : 'place'; ctx.sfx.pop(); render(cur, cur, ctx); };
  board.querySelector('.ch-resign').onclick = () => { if (cur && cur.state === 'playing' && cur.mySeat >= 0 && confirm('Đầu hàng ván này nha?')) ctx.socket.emit('act', { a: 'resign' }); };
  let down = false;
  const pt = (e) => { const r = cv.getBoundingClientRect(); return toTable(e.clientX - r.left, e.clientY - r.top); };
  const move = (e) => {
    if (!down || !canAct() || anim) return;
    const p = pt(e);
    const c = cur.bd.balls[0];
    if (cur.bd.hand && mode === 'place') { preview = { x: Math.min(W - R, Math.max(R, p.x)), y: Math.min(H - R, Math.max(R, p.y)) }; }
    else { const dx = p.x - c.x, dy = p.y - c.y; if (dx * dx + dy * dy > 4) aim = { dx, dy }; }
    draw();
  };
  cv.addEventListener('pointerdown', (e) => { down = true; try { cv.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ } move(e); });
  cv.addEventListener('pointermove', move);
  const up = () => {
    if (!down) return; down = false;
    if (preview && canAct() && cur.bd.hand && mode === 'place') { ctx.socket.emit('act', { a: 'place', x: preview.x, y: preview.y }); }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  return { board, cv, g: cv.getContext('2d'), players: board.querySelector('.bd-players'), tray: board.querySelector('.bd-tray'), ctl: board.querySelector('.bd-ctl'), pow, info: board.querySelector('.ch-info'), fire: board.querySelector('.bd-fire'), modeBtn: board.querySelector('.bd-mode') };
}

const canAct = () => cur && cur.state === 'playing' && cur.bd && cur.bd.phase === 'aim' && cur.bd.turn === cur.mySeat && !anim;

// ---------- toạ độ ----------
function toScreen(x, y) { const { s, vert } = geo; return vert ? [M + y * s, M + (W - x) * s] : [M + x * s, M + y * s]; }
function toTable(px, py) { const { s, vert } = geo; return vert ? { x: W - (py - M) / s, y: (px - M) / s } : { x: (px - M) / s, y: (py - M) / s }; }

function resize() {
  const board = ui.board;
  const bw = Math.min(board.clientWidth || innerWidth * 0.96, 640);
  const vert = matchMedia('(orientation: portrait)').matches;
  let s;
  if (vert) { const availH = Math.max(300, innerHeight - 450); s = Math.min((bw - 2 * M) / H, (availH - 2 * M) / W); }
  else { const availH = Math.max(160, innerHeight - 250); s = Math.min((bw - 2 * M) / W, (availH - 2 * M) / H); }
  geo = { s, vert, cw: Math.round((vert ? H : W) * s + 2 * M), ch: Math.round((vert ? W : H) * s + 2 * M) };
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const k = `${geo.cw}x${geo.ch}x${dpr}`;
  if (k !== lastKey) { lastKey = k; ui.cv.width = geo.cw * dpr; ui.cv.height = geo.ch * dpr; ui.cv.style.width = geo.cw + 'px'; ui.cv.style.height = geo.ch + 'px'; ui.g.setTransform(dpr, 0, 0, dpr, 0, 0); }
}

// ---------- vẽ ----------
function drawBall(g, cx, cy, r, id, dim) {
  g.save();
  g.globalAlpha = dim ? 0.35 : 1;
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(cx + r * 0.18, cy + r * 0.22, r, 0, 7); g.fill();
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip();
  g.fillStyle = id === 0 ? '#fdfdf8' : id > 8 ? '#fbfbf4' : colorOf(id);
  g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  if (id > 8) { g.fillStyle = colorOf(id); g.fillRect(cx - r, cy - r * 0.56, 2 * r, r * 1.12); }
  if (id > 0) {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r * 0.5, 0, 7); g.fill();
    g.fillStyle = '#111'; g.font = `800 ${Math.max(6, r * 0.66)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(id), cx, cy + r * 0.04);
  }
  const gr = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.05);
  gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.32)');
  g.fillStyle = gr; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g.restore();
}

function draw() {
  if (!ui || !cur || !cur.bd) return;
  resize();
  const g = ui.g, { s, cw, ch } = geo;
  const theme = ui.board.dataset.bd || '';
  g.clearRect(0, 0, cw, ch);
  // khung gỗ
  const wood = g.createLinearGradient(0, 0, cw, ch); wood.addColorStop(0, '#8a5a2b'); wood.addColorStop(1, '#5e3a17');
  g.fillStyle = wood; g.beginPath(); g.roundRect(0, 0, cw, ch, 18); g.fill();
  // nỉ
  const fw = geo.vert ? H * s : W * s, fh = geo.vert ? W * s : H * s;
  const felt = g.createRadialGradient(cw / 2, ch / 2, 20, cw / 2, ch / 2, Math.max(cw, ch) * 0.7);
  felt.addColorStop(0, theme === 'red' ? '#c4465a' : theme === 'blue' ? '#2b6fb8' : '#1f9d62'); felt.addColorStop(1, theme === 'red' ? '#8c2234' : theme === 'blue' ? '#16467f' : '#0f6b40');
  g.fillStyle = felt; g.fillRect(M, M, fw, fh);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(M, M, fw, fh);
  // đường khai cuộc + chấm
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5;
  const a = toScreen(W * 0.25, 0), b = toScreen(W * 0.25, H); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  const fs = toScreen(W * 0.72, H / 2); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(fs[0], fs[1], 2.2, 0, 7); g.fill();
  // lỗ
  POCKETS.forEach((p) => { const [px, py] = toScreen(p[0], p[1]); g.fillStyle = '#0b0b0e'; g.beginPath(); g.arc(px, py, p[2] * s * 0.95, 0, 7); g.fill(); g.strokeStyle = '#c9a15d'; g.lineWidth = 2; g.stroke(); });

  const st = cur.bd;
  const f = anim ? anim.frame : null;
  const bs = st.balls.map((b, i) => (f ? { id: b.id, x: f[i * 3], y: f[i * 3 + 1], p: !f[i * 3 + 2] } : { ...b }));
  if (!anim && preview && mode === 'place' && st.hand) { bs[0].x = preview.x; bs[0].y = preview.y; bs[0].p = false; }
  const c0 = bs[0];
  const myTurn = canAct();
  // tia ngắm
  if (myTurn && !c0.p && !(st.hand && mode === 'place')) {
    const rr = castRay(bs, c0.x, c0.y, aim.dx, aim.dy);
    const len = Math.sqrt(aim.dx * aim.dx + aim.dy * aim.dy) || 1; const ux = aim.dx / len, uy = aim.dy / len;
    const e = toScreen(rr.gx, rr.gy), o = toScreen(c0.x, c0.y);
    g.save(); g.setLineDash([6, 5]); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(e[0], e[1]); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.5; g.beginPath(); g.arc(e[0], e[1], R * s, 0, 7); g.stroke();
    if (rr.type === 'ball') {
      const nx = rr.bx - rr.gx, ny = rr.by - rr.gy; const nl = Math.sqrt(nx * nx + ny * ny) || 1;
      const tx = rr.bx + (nx / nl) * 34, ty = rr.by + (ny / nl) * 34;
      const bsr = toScreen(rr.bx, rr.by), tsr = toScreen(tx, ty);
      g.strokeStyle = 'rgba(255,230,120,.95)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(bsr[0], bsr[1]); g.lineTo(tsr[0], tsr[1]); g.stroke();
      const dot = ux * (nx / nl) + uy * (ny / nl); const px = ux - dot * (nx / nl), py = uy - dot * (ny / nl);
      const pl = Math.sqrt(px * px + py * py);
      if (pl > 0.05) { const d2 = toScreen(rr.gx + (px / pl) * 18, rr.gy + (py / pl) * 18); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(d2[0], d2[1]); g.stroke(); }
    }
    g.restore();
    // cây cơ
    const pull = 6 + power * 34;
    const s0 = toScreen(c0.x - ux * (R + 2 + pull), c0.y - uy * (R + 2 + pull)), s1 = toScreen(c0.x - ux * (R + 2 + pull + 95), c0.y - uy * (R + 2 + pull + 95));
    const cg = g.createLinearGradient(s0[0], s0[1], s1[0], s1[1]); cg.addColorStop(0, '#f3dfb0'); cg.addColorStop(0.12, '#caa468'); cg.addColorStop(1, '#6b4420');
    g.strokeStyle = cg; g.lineCap = 'round'; g.lineWidth = Math.max(4, R * s * 0.9); g.beginPath(); g.moveTo(s0[0], s0[1]); g.lineTo(s1[0], s1[1]); g.stroke();
  }
  // bi
  bs.forEach((b) => { if (b.p) return; const [x, y] = toScreen(b.x, b.y); drawBall(g, x, y, R * s, b.id, false); });
  if (myTurn && st.hand && mode === 'place') { const [x, y] = toScreen(c0.x, c0.y); g.strokeStyle = '#ffe680'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, R * s + 4, 0, 7); g.stroke(); }
}

function ballChip(id, gone) {
  const c = colorOf(id);
  const bg = id > 8 ? `linear-gradient(180deg,#fff 0 28%,${c} 28% 72%,#fff 72%)` : c;
  return `<i class="bd-b${gone ? ' gone' : ''}" style="background:${bg};color:${id > 8 || id === 1 || id === 5 ? '#222' : '#fff'}">${id}</i>`;
}

function renderTray(s) {
  const st = s.bd; const me = s.mySeat; const mySide = me >= 0 ? st.side[me] : 0;
  const potted = new Set(st.balls.filter((b) => b.p).map((b) => b.id));
  const row = (type) => (type === 's' ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15]).map((id) => ballChip(id, potted.has(id))).join('');
  const label = (sd) => { const names = Object.keys(st.side).filter((k) => st.side[k] === sd).map((k) => (s.seats[k] ? s.seats[k].name : '')).join(' & '); return names; };
  if (st.open) ui.tray.innerHTML = `<div class="bd-tr"><span>Trơn</span>${row('s')}</div><div class="bd-tr"><span>Sọc</span>${row('t')}</div>`;
  else ui.tray.innerHTML = [mySide, 1 - mySide].map((sd) => `<div class="bd-tr${st.turn >= 0 && st.side[st.turn] === sd ? ' on' : ''}"><span>${esc(label(sd)).slice(0, 14) || '—'}</span>${row(st.groups[sd])}<i class="bd-b e${potted.has(8) ? ' gone' : ''}" style="background:#151515;color:#fff">8</i></div>`).join('');
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const bd = s.bd;
  cur = s; ctxRef = ctx;
  if (!bd) { board.className = 'hidden'; board.innerHTML = ''; ui = null; ctx.banner('', false); return; }
  board.className = 'bida';
  board.dataset.bd = (ctx.hostCos && ctx.hostCos() && ctx.hostCos().bida) || '';
  if (!ui || !board.contains(ui.cv)) { ui = build(board, ctx); lastKey = ''; }
  const turnKey = `${bd.count}:${bd.turn}:${s.state}`;
  if (ui.turnKey !== turnKey) {
    ui.turnKey = turnKey; preview = null;
    mode = 'aim';
    // ngắm sẵn về bi gần nhất
    const c = bd.balls[0]; const t = bd.balls.filter((b) => !b.p && b.id !== 0 && b.id !== 8).sort((a, b) => (a.x - c.x) ** 2 + (a.y - c.y) ** 2 - ((b.x - c.x) ** 2 + (b.y - c.y) ** 2))[0];
    if (t) aim = { dx: t.x - c.x, dy: t.y - c.y };
  }
  // người chơi
  ui.players.innerHTML = '';
  Object.keys(bd.side).map(Number).sort((a, b) => bd.side[a] - bd.side[b] || a - b).forEach((k) => {
    const p = s.seats[k]; if (!p) return;
    const d = document.createElement('div');
    const grp = bd.groups[bd.side[k]];
    d.className = 'cr-p ch-p' + (bd.turn === k && s.state === 'playing' ? ' active' : '') + (k === s.mySeat ? ' me' : '');
    d.innerHTML = `<b class="mk">${bd.side[k] === 0 ? '🟡' : '🔵'}</b><span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><span class="clk run">${grp === 's' ? '● Trơn' : grp === 't' ? '◐ Sọc' : '❔'}</span>`;
    d.querySelector('.nm').textContent = p.name + (k === s.mySeat ? ' (bạn)' : '');
    ttlTag(d.querySelector('.nm'), p);
    ui.players.appendChild(d);
  });
  renderTray(s);
  const my = canAct();
  ui.ctl.classList.toggle('hidden', !my);
  ui.modeBtn.classList.toggle('hidden', !(my && bd.hand));
  ui.info.classList.toggle('hidden', my && bd.hand);
  ui.modeBtn.textContent = mode === 'place' ? '✅ Đặt xong, ngắm bi' : '✋ Dời bi cái';
  ui.pow.value = Math.round(power * 100);
  ui.fire.disabled = bd.hand && mode === 'place';
  ui.info.textContent = bd.msg || (bd.open ? 'Bàn đang mở' : '');
  ui.board.querySelector('.ch-resign').classList.toggle('hidden', !(s.state === 'playing' && s.mySeat >= 0));
  draw();
  if (s.state !== 'playing') return ctx.banner('', false);
  const t = s.seats[bd.turn];
  if (bd.phase === 'roll' || anim) ctx.banner('🎱 Bi đang lăn…', false);
  else if (bd.turn === s.mySeat) ctx.banner(bd.hand ? (mode === 'place' ? '✋ Chạm trên bàn để đặt bi cái' : bd.broke ? '✋ Bạn được cầm bi cái · bấm “Dời bi cái” hoặc ngắm luôn' : '🎯 Khai cuộc! Kéo ngón để ngắm, chỉnh lực rồi bắn') : '🎯 Tới lượt bạn · kéo ngón để ngắm rồi bấm Bắn', true);
  else ctx.banner(t ? `⏳ ${t.avatar} ${t.name} đang ngắm…` : '', false);
}

export function tick() { /* không cần */ }

export function onEvent(ev, ctx) {
  if (ev.kind !== 'bd') return;
  if (ev.what === 'judge' && ev.foul) ctx.toast(`⚠️ ${ctx.nameOf(ev.seat)} phạm lỗi: ${ev.why}`);
  if (ev.what === 'judge' && !ev.foul && ev.pot && ev.pot.length) ctx.toast(`🎯 ${ctx.nameOf(ev.seat)} bỏ bi ${ev.pot.join(', ')}`);
  if (ev.what === 'end') ctx.sfx.win && ctx.sfx.win();
  if (ev.what !== 'shot' || !ui) return;
  const start = ev.balls.map((b, i) => ({ id: i, x: b[0], y: b[1], p: !!b[2] }));
  const sim = simulate(start, { dx: ev.dx, dy: ev.dy, power: ev.power }, true);
  cancelAnimationFrame(raf);
  const t0 = performance.now(); let k = 0, ei = 0;
  anim = { frame: sim.frames[0] };
  ctx.sfx.pop && ctx.sfx.pop();
  const loop = (now) => {
    const i = Math.min(sim.frames.length - 1, Math.floor((now - t0) / 16.667));
    anim.frame = sim.frames[i];
    while (ei < sim.events.length && sim.events[ei].f <= i) {
      const e = sim.events[ei++];
      if (e.t === 'p') ctx.sfx.coin && ctx.sfx.coin(); else if (ctx.sfx.tock) ctx.sfx.tock(); else ctx.sfx.pop && ctx.sfx.pop();
    }
    k = i; draw();
    if (i >= sim.frames.length - 1) { anim = null; if (cur) render(cur, cur, ctx); return; }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}
