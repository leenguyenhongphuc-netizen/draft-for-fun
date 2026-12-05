// Giao diện 🁣 Domino: dải quân đã nối (cuộn ngang), tay bài, chọn quân rồi chọn đầu trái/phải.
import { avaHTML } from '../ava.js';
import { ttlTag } from '../shop.js';
import { skinOf } from './boardfx.js';

let ui = null, sel = -1;

export function reset() { ui = null; sel = -1; }

const PIPS = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function half(n) {
  let h = '<span class="dm-h">';
  for (let k = 0; k < 9; k++) h += `<i${PIPS[n].includes(k) ? ' class="on"' : ''}></i>`;
  return h + '</span>';
}
function tileEl(a, b, cls = '') {
  const t = document.createElement('div');
  t.className = 'dm-t' + (a === b ? ' dbl' : '') + (cls ? ' ' + cls : '');
  t.innerHTML = half(a) + '<em></em>' + half(b);
  return t;
}
const TILES = [];
for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) TILES.push([a, b]);

function build(board, ctx) {
  board.innerHTML = `<div class="dm-players"></div>
    <div class="dm-table"><div class="dm-chain"></div></div>
    <div class="dm-info"><span class="dm-stock"></span><span class="dm-ends"></span></div>`;
  const box = ctx.$('#stageMine');
  box.innerHTML = '';
  const bar = document.createElement('div');
  bar.className = 'dm-bar';
  bar.innerHTML = `<div class="dm-acts"><button class="btn soft dm-l hidden">⬅ Đầu trái</button><button class="btn pink dm-r hidden">Đầu phải ➡</button><button class="btn soft dm-draw hidden">🂠 Bốc</button><button class="btn soft dm-pass hidden">⏭ Bỏ lượt</button></div><div class="dm-hand"></div>`;
  box.appendChild(bar);
  const emit = (o) => { ctx.socket.emit('act', o); ctx.sfx.pop(); };
  bar.querySelector('.dm-l').onclick = () => { if (sel >= 0) { emit({ a: 'play', t: sel, side: 'L' }); sel = -1; } };
  bar.querySelector('.dm-r').onclick = () => { if (sel >= 0) { emit({ a: 'play', t: sel, side: 'R' }); sel = -1; } };
  bar.querySelector('.dm-draw').onclick = () => emit({ a: 'draw' });
  bar.querySelector('.dm-pass').onclick = () => emit({ a: 'pass' });
  return {
    board, box, bar, players: board.querySelector('.dm-players'), chain: board.querySelector('.dm-chain'), table: board.querySelector('.dm-table'),
    stock: board.querySelector('.dm-stock'), ends: board.querySelector('.dm-ends'), hand: bar.querySelector('.dm-hand'),
    bl: bar.querySelector('.dm-l'), br: bar.querySelector('.dm-r'), bd: bar.querySelector('.dm-draw'), bp: bar.querySelector('.dm-pass'), cur: null, ctx,
  };
}

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const dm = s.dm;
  if (!dm || s.state === 'waiting') { board.className = 'hidden'; board.innerHTML = ''; if (ui) ui.box.innerHTML = ''; ui = null; sel = -1; ctx.banner('', false); return; }
  board.className = 'domino';
  board.dataset.dm = skinOf(ctx, 'dmtable');
  if (!ui || !board.contains(ui.chain) || !ui.box.contains(ui.bar)) ui = build(board, ctx);
  ui.cur = s;
  const me = s.mySeat;
  const myTurn = s.state === 'playing' && s.turn === me && me >= 0;
  if (!myTurn || !s.hand.includes(sel)) sel = -1;

  // Người chơi
  ui.players.innerHTML = '';
  s.seats.map((p, k) => [p, k]).filter(([p]) => p && p.cardCount != null).forEach(([p, k]) => {
    const d = document.createElement('div');
    d.className = 'dm-p' + (s.turn === k && s.state === 'playing' ? ' active' : '') + (k === me ? ' me' : '');
    d.innerHTML = `<span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><span class="bt">🁣 ${p.cardCount}</span>`;
    d.querySelector('.nm').textContent = p.name + (k === me ? ' (bạn)' : '');
    ttlTag(d.querySelector('.nm'), p);
    ui.players.appendChild(d);
  });

  // Dải quân đã nối
  ui.chain.innerHTML = '';
  if (!dm.chain.length) {
    const e = document.createElement('div'); e.className = 'dm-empty'; e.textContent = dm.must >= 0 ? 'Đánh quân đôi lớn nhất để mở ván 👇' : 'Bàn trống';
    ui.chain.appendChild(e);
  }
  dm.chain.forEach((t, i) => {
    const el = tileEl(t.a, t.b, 'flat' + (dm.last && dm.last.id === t.id ? ' last' : ''));
    el.dataset.i = i;
    ui.chain.appendChild(el);
  });
  const lastEl = ui.chain.querySelector('.last');
  if (lastEl && lastEl.scrollIntoView) lastEl.scrollIntoView({ block: 'nearest', inline: 'center' });
  const L = dm.chain.length ? dm.chain[0].a : '–', R = dm.chain.length ? dm.chain[dm.chain.length - 1].b : '–';
  ui.stock.textContent = `🂠 Kho: ${dm.stock}`;
  ui.ends.textContent = `Hai đầu: ${L} · ${R}`;

  // Tay bài
  ui.hand.innerHTML = '';
  const sorted = [...s.hand].sort((x, y) => (TILES[x][0] + TILES[x][1]) - (TILES[y][0] + TILES[y][1]));
  sorted.forEach((id) => {
    const [a, b] = TILES[id];
    const ok = myTurn && dm.playable[id];
    const el = tileEl(a, b, 'hand' + (ok ? ' can' : '') + (id === sel ? ' sel' : '') + (myTurn && !ok ? ' dim' : ''));
    el.onclick = () => {
      if (!myTurn) { ctx.toast('Chưa tới lượt bạn nha ⏳'); return; }
      const sd = dm.playable[id];
      if (!sd) { ctx.toast('Quân này chưa nối được'); ctx.sfx.error && ctx.sfx.error(); return; }
      if (sd.length === 1) { ctx.socket.emit('act', { a: 'play', t: id, side: sd[0] }); ctx.sfx.pop(); sel = -1; return; }
      sel = sel === id ? -1 : id; ctx.sfx.select(); render(ui.cur, ui.cur, ctx);
    };
    ui.hand.appendChild(el);
  });
  const sd = sel >= 0 ? dm.playable[sel] || [] : [];
  ui.bl.classList.toggle('hidden', !sd.includes('L'));
  ui.br.classList.toggle('hidden', !sd.includes('R'));
  ui.bd.classList.toggle('hidden', !dm.canDraw);
  ui.bp.classList.toggle('hidden', !(myTurn && !Object.keys(dm.playable).length && dm.stock === 0));

  if (s.state !== 'playing') {
    // Ván xong: lộ bài còn lại
    ctx.banner('', false);
    return;
  }
  const t = s.seats[s.turn];
  if (myTurn) {
    if (dm.canDraw) ctx.banner('🂠 Không có quân nối được · bấm Bốc', true);
    else if (!Object.keys(dm.playable).length) ctx.banner('Hết quân đánh được · bỏ lượt', true);
    else if (sel >= 0) ctx.banner('👉 Chọn đầu trái hay phải để nối', true);
    else ctx.banner(dm.must >= 0 ? '✨ Bạn đi trước · đánh quân đôi lớn nhất' : '✨ Tới lượt bạn · chạm quân sáng viền', true);
  } else ctx.banner(t ? `⏳ ${t.avatar} ${t.name} đang nghĩ…` : '', false);
}

export function tick(s, ctx) {
  if (!ui || s.state !== 'playing') return;
  const left = Math.max(0, Math.ceil((s.deadline - ctx.now()) / 1000));
  const p = ui.players.querySelector('.dm-p.active .bt');
  if (p && left <= 9) p.dataset.t = left; else if (p) delete p.dataset.t;
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'dm') return;
  if (ev.what === 'start') ctx.sfx.deal();
  if (ev.what === 'play') { ev.dbl ? ctx.sfx.slam(0.6) : ctx.sfx.tock(); }
  if (ev.what === 'draw') ctx.sfx.select();
  if (ev.what === 'pass') { ctx.sfx.pass(); if (ev.seat !== ctx.mySeat()) ctx.toast(`⏭ ${ctx.nameOf(ev.seat)} bỏ lượt`); }
  if (ev.what === 'end') { if (ev.seat === ctx.mySeat()) { ctx.sfx.win(); ctx.confetti && ctx.confetti(); } else ctx.sfx.pass(); }
}
