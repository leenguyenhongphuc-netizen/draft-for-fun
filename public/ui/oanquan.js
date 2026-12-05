// Giao diện 🥣 Ô Ăn Quan: bàn 2 hàng × 5 ô dân + 2 ô quan. Bên mình luôn ở hàng dưới.
// Chạm ô dân của mình → chọn chiều rải (◀ trái / phải ▶). Nước đi được diễn hoạt từng viên.
import { avaHTML } from '../ava.js';
import { ttlTag } from '../shop.js';
import { skinOf } from './boardfx.js';

let ui = null, cur = null, sel = -1, anim = null, timer = null, curCtx = null;

export function reset() { ui = null; sel = -1; anim = null; clearInterval(timer); timer = null; }

function build(board, ctx) {
  board.innerHTML = `<div class="ch-players"></div>
    <div class="oq-wrap"><button class="oq-c oq-big l"></button><div class="oq-row top"></div><div class="oq-row bot"></div><button class="oq-c oq-big r"></button></div>
    <div class="oq-dirs hidden"><button class="btn soft" data-d="-1">◀ Rải trái</button><button class="btn pink" data-d="1">Rải phải ▶</button></div>
    <div class="ch-foot"><span class="ch-info"></span><button class="ch-resign">🏳️ Đầu hàng</button></div>`;
  const cells = new Array(12);
  const top = board.querySelector('.oq-row.top'), bot = board.querySelector('.oq-row.bot');
  for (let j = 0; j < 5; j++) for (const row of [top, bot]) { const b = document.createElement('button'); b.className = 'oq-c'; b.dataset.pos = (row === top ? 't' : 'b') + j; row.appendChild(b); }
  const bigs = board.querySelectorAll('.oq-big');
  board.querySelector('.oq-wrap').addEventListener('click', (e) => {
    const c = e.target.closest('.oq-c'); if (!c || !cur || !cur.oq) return;
    onTap(ctx, +c.dataset.i);
  });
  board.querySelectorAll('.oq-dirs button').forEach((b) => (b.onclick = () => {
    if (sel < 0 || !cur || cur.state !== 'playing' || cur.turn !== cur.mySeat || anim) return;
    const d = Number(b.dataset.d);
    ctx.socket.emit('act', { a: 'move', c: sel, d });
    ctx.sfx.pop();
    sel = -1; draw(ctx); render(cur, cur, ctx);
  }));
  board.querySelector('.ch-resign').onclick = () => { if (cur && cur.state === 'playing' && cur.mySeat >= 0 && confirm('Đầu hàng ván này nha?')) ctx.socket.emit('act', { a: 'resign' }); };
  return { board, cells, top, bot, bigs, players: board.querySelector('.ch-players'), info: board.querySelector('.ch-info'), dirs: board.querySelector('.oq-dirs') };
}

const flipped = () => cur && cur.mySeat === 1;
// Ô thật cho từng vị trí hiển thị
function idxOf(pos) {
  const f = flipped();
  if (pos === 'L') return f ? 6 : 0;
  if (pos === 'R') return f ? 0 : 6;
  const j = +pos[1];
  if (pos[0] === 'b') return f ? 7 + j : 1 + j;
  return f ? 5 - j : 11 - j;
}
const mineIdx = (seat, i) => (seat === 0 ? i >= 1 && i <= 5 : i >= 7 && i <= 11);

function onTap(ctx, i) {
  const s = cur;
  if (anim) return;
  if (s.state !== 'playing') return;
  if (s.turn !== s.mySeat) { ctx.toast('Chưa tới lượt bạn nha ⏳'); return; }
  if (!mineIdx(s.mySeat, i)) { ctx.toast('Chọn ô dân bên phía mình (hàng dưới) nha'); return; }
  if (s.oq.n[i] <= 0) { ctx.toast('Ô này hết dân rồi'); return; }
  sel = sel === i ? -1 : i;
  if (sel >= 0) ctx.sfx.select();
  draw(ctx);
  render(cur, cur, ctx);
}

function stones(n) {
  const k = Math.min(n, 15);
  return '<span class="oq-st">' + '<i></i>'.repeat(k) + '</span>';
}

function draw(ctx) {
  if (!ui || !cur) return;
  const v = anim ? anim.frame : cur.oq;
  const seat = cur.mySeat;
  const my = cur.state === 'playing' && cur.turn === seat;
  const paint = (el, i) => {
    el.dataset.i = i;
    const big = i === 0 || i === 6;
    const n = v.n[i], q = v.q[i];
    const html = big ? `<span class="oq-q">${q ? '👑' : '·'}</span>${stones(n)}<b class="oq-n">${n + (q ? '+10' : '')}</b>` : `${stones(n)}<b class="oq-n">${n}</b>`;
    if (el.innerHTML !== html) el.innerHTML = html;
    el.classList.toggle('sel', i === sel && !anim);
    el.classList.toggle('mine', !big && mineIdx(seat, i));
    el.classList.toggle('can', my && !anim && !big && mineIdx(seat, i) && n > 0);
    el.classList.toggle('at', !!(anim && anim.frame.at === i));
    el.classList.toggle('cap', !!(anim && anim.frame.at === i && anim.frame.cap));
  };
  ui.bot.querySelectorAll('.oq-c').forEach((el) => paint(el, idxOf(el.dataset.pos)));
  ui.top.querySelectorAll('.oq-c').forEach((el) => paint(el, idxOf(el.dataset.pos)));
  paint(ui.bigs[0], idxOf('L')); paint(ui.bigs[1], idxOf('R'));
  ui.dirs.classList.toggle('hidden', !(sel >= 0 && my && !anim));
}

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const oq = s.oq;
  cur = s; curCtx = ctx;
  if (!oq) { board.className = 'hidden'; board.innerHTML = ''; ui = null; ctx.banner('', false); return; }
  board.className = 'oanquan';
  board.dataset.oq = skinOf(ctx, 'oqboard');
  if (!ui || !board.contains(ui.top)) ui = build(board, ctx);
  if (s.state !== 'playing') sel = -1;
  if (!prev || (prev.oq && prev.oq.count !== oq.count)) sel = -1;
  draw(ctx);
  // màn dọc: bàn xoay đứng nên trái/phải thành lên/xuống
  const vert = matchMedia('(orientation: portrait)').matches;
  ui.dirs.querySelector('[data-d="-1"]').textContent = vert ? '▲ Rải lên' : '◀ Rải trái';
  ui.dirs.querySelector('[data-d="1"]').textContent = vert ? 'Rải xuống ▼' : 'Rải phải ▶';
  // người chơi + điểm
  ui.players.innerHTML = '';
  const v = anim ? anim.frame : oq;
  [1, 0].forEach((side) => {
    const k = side === 0 ? (s.mySeat >= 0 ? s.mySeat : 0) : (s.mySeat >= 0 ? 1 - s.mySeat : 1);
    const p = s.seats[k];
    const d = document.createElement('div');
    d.className = 'cr-p ch-p' + (s.turn === k ? ' active' : '') + (k === s.mySeat ? ' me' : '');
    d.innerHTML = p ? `<b class="mk">🥣</b><span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><span class="clk run">🍚 ${v.sc[k]}</span>` : '<b class="mk">🥣</b><span class="nm">Chờ người…</span>';
    if (p) d.querySelector('.nm').textContent = p.name + (k === s.mySeat ? ' (bạn)' : '');
    if (p) ttlTag(d.querySelector('.nm'), p);
    ui.players.appendChild(d);
  });
  ui.info.textContent = s.state === 'playing' ? `Nước thứ ${oq.count + 1}` : 'Hết ván';
  ui.board.querySelector('.ch-resign').classList.toggle('hidden', !(s.state === 'playing' && s.mySeat >= 0));
  if (s.state === 'playing') {
    const t = s.seats[s.turn];
    if (anim) ctx.banner('🥣 Đang rải dân…', false);
    else if (s.turn === s.mySeat) ctx.banner(sel >= 0 ? (matchMedia('(orientation: portrait)').matches ? '👉 Chọn chiều rải: lên hay xuống?' : '👉 Chọn chiều rải: trái hay phải?') : '✨ Tới lượt bạn · chạm 1 ô dân bên mình', true);
    else ctx.banner(t ? `⏳ ${t.avatar} ${t.name} đang nghĩ…` : '', false);
  } else ctx.banner('', false);
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'oq') return;
  if (ev.what === 'move' && ev.frames && ev.frames.length && ui) {
    clearInterval(timer);
    let k = 0;
    anim = { frame: ev.frames[0] };
    let lastSc = [...(cur && cur.oq ? cur.oq.sc : [0, 0])];
    timer = setInterval(() => {
      k++;
      if (k >= ev.frames.length) { clearInterval(timer); timer = null; anim = null; if (curCtx) { draw(curCtx); if (cur) render(cur, cur, curCtx); } return; }
      anim.frame = ev.frames[k];
      const f = anim.frame;
      if (f.cap) { ctx.sfx.slam ? ctx.sfx.slam(Math.min(1, f.cap / 12)) : ctx.sfx.pop(); ctx.toast && f.cap >= 10 && ctx.toast('👑 Ăn quan! +' + f.cap); }
      else ctx.sfx.tock ? ctx.sfx.tock() : ctx.sfx.pop();
      void lastSc;
      draw(ctx);
      if (cur) { const keep = cur; render(keep, keep, ctx); }
    }, ev.frames.length > 40 ? 90 : 150);
  }
  if (ev.what === 'end') { ctx.sfx.win && ev.seat === (cur && cur.mySeat) ? ctx.sfx.win() : ctx.sfx.pass(); }
}
