// Giao diện ♟️ Cờ Vua: bàn 8×8 màu kẹo, chạm quân để thấy các ô đi được, chạm ô đích để đi.
// Bên dưới là bên của bạn (quân đen thì bàn tự lật).
import { avaHTML } from '../ava.js';
import { burst, shake, banner, setClock } from './boardfx.js';
const GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
const TXT = '︎';                       // ép hiện chữ thay vì emoji trên iPhone
let ui = null, cur = null, sel = -1, promo = null, curCtx = null;
const white = (p) => p === p.toUpperCase();

export function reset() { ui = null; sel = -1; promo = null; }

function build(board, ctx) {
  board.innerHTML = `<div class="ch-players"></div><div class="ch-wrap"><div class="ch-grid"></div><div class="ch-fx"></div><div class="ch-promo hidden"></div></div><div class="ch-foot"><span class="ch-info"></span><button class="ch-resign">🏳️ Đầu hàng</button></div>`;
  const grid = board.querySelector('.ch-grid'), cells = [];
  for (let k = 0; k < 64; k++) { const c = document.createElement('button'); c.className = 'ch-sq'; c.dataset.k = k; grid.appendChild(c); cells.push(c); }
  grid.addEventListener('click', (e) => {
    const c = e.target.closest('.ch-sq'); if (!c || !cur || !cur.ch) return;
    onTap(ctx, +c.dataset.k);
  });
  board.querySelector('.ch-resign').onclick = () => { if (cur && cur.state === 'playing' && cur.mySeat >= 0 && confirm('Đầu hàng ván này nha?')) ctx.socket.emit('act', { a: 'resign' }); };
  return { board, cells, grid, players: board.querySelector('.ch-players'), promo: board.querySelector('.ch-promo'), info: board.querySelector('.ch-info') };
}

const flipped = () => cur.mySeat >= 0 && cur.ch.white !== cur.mySeat;
const sqOf = (k) => (flipped() ? 63 - k : k);                   // ô hiển thị k -> ô thật

function onTap(ctx, k) {
  const s = cur, ch = s.ch, sq = sqOf(k);
  if (promo) return;
  if (s.state !== 'playing' || s.turn !== s.mySeat) { if (s.state === 'playing') ctx.toast('Chưa tới lượt bạn nha ⏳'); return; }
  if (sel >= 0 && (ch.moves[sel] || []).includes(sq)) {
    const p = ch.b[sel];
    if (p && p.toUpperCase() === 'P' && (sq >> 3 === 0 || sq >> 3 === 7)) { promo = { from: sel, to: sq }; sel = -1; draw(ctx); return; }
    ctx.socket.emit('act', { a: 'move', from: sel, to: sq }); sel = -1; draw(ctx); return;
  }
  sel = ch.moves[sq] ? (sel === sq ? -1 : sq) : -1;
  if (sel >= 0) ctx.sfx.select();
  draw(ctx);
}

function draw(ctx) {
  const s = cur, ch = s.ch;
  ui.cells.forEach((c, k) => {
    const sq = sqOf(k), p = ch.b[sq], r = k >> 3, col = k & 7;
    let cls = 'ch-sq ' + ((r + col) % 2 ? 'dk' : 'lt');
    if (sq === sel) cls += ' sel';
    if (ch.last && (sq === ch.last[0] || sq === ch.last[1])) cls += ' last';
    if (sq === ch.check) cls += ' chk';
    if (ui.land && ui.land.sq === sq && performance.now() - ui.land.t < 600) cls += ' land' + (ui.land.cap ? ' hit' : '');
    if (sel >= 0 && (ch.moves[sel] || []).includes(sq)) cls += p ? ' cap' : ' dot';
    if (c.className !== cls) c.className = cls;
    const html = p ? `<i class="pc ${white(p) ? 'w' : 'b'}">${GLYPH[p.toUpperCase()]}${TXT}</i>` : '';
    if (c.innerHTML !== html) c.innerHTML = html;
  });
  if (promo) {
    const w = white(ch.b[promo.from]);
    ui.promo.classList.remove('hidden');
    ui.promo.innerHTML = ['q', 'r', 'b', 'n'].map((x) => `<button data-p="${x}"><i class="pc ${w ? 'w' : 'b'}">${GLYPH[x.toUpperCase()]}${TXT}</i></button>`).join('');
    ui.promo.querySelectorAll('button').forEach((b) => { b.onclick = () => { ctx.sfx.select(); ctx.socket.emit('act', { a: 'move', from: promo.from, to: promo.to, promo: b.dataset.p }); promo = null; ui.promo.classList.add('hidden'); draw(ctx); }; });
  } else ui.promo.classList.add('hidden');
}

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const ch = s.ch;
  cur = s; curCtx = ctx;
  if (!ch) { board.className = 'hidden'; board.innerHTML = ''; ui = null; ctx.banner('', false); return; }
  board.className = 'chess';
  if (!ui || !board.contains(ui.grid)) ui = build(board, ctx);
  if (!prev || !prev.ch || prev.ch.n !== ch.n || (prev.ch.n === 0 && ch.n === 0 && prev.state !== s.state)) { sel = -1; promo = null; }
  if (s.state !== 'playing') { sel = -1; promo = null; }
  draw(ctx);
  // Hai người chơi (hiển thị bên mình ở dưới)
  ui.players.innerHTML = '';
  const order = flipped() || s.mySeat < 0 ? [0, 1] : [1, 0];
  [1, 0].forEach((side) => {
    const k = side === 0 ? (s.mySeat >= 0 ? s.mySeat : 0) : (s.mySeat >= 0 ? 1 - s.mySeat : 1);
    const p = s.seats[k];
    const isW = ch.white === k;
    const d = document.createElement('div');
    d.className = 'cr-p ch-p' + (s.turn === k ? ' active' : '') + (k === s.mySeat ? ' me' : '');
    const caps = (ch.cap[k] || []).map((x) => `<i class="pc ${white(x) ? 'w' : 'b'}">${GLYPH[x.toUpperCase()]}${TXT}</i>`).join('');
    d.innerHTML = p ? `<b class="mk">${isW ? '⚪' : '⚫'}</b><span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><span class="caps">${caps}</span>${s.clock ? `<span class="clk" data-k="${k}"></span>` : ''}` : `<b class="mk">${isW ? '⚪' : '⚫'}</b><span class="nm">Chờ người…</span>`;
    if (p) d.querySelector('.nm').textContent = p.name + (k === s.mySeat ? ' (bạn)' : '');
    ui.players.appendChild(d);
  });
  setClock(s, ui.players);
  void order;
  ctx.$('#stageMine').innerHTML = '';
  const endRow = s.state === 'ended' && Array.isArray(s.results) ? s.results.find((r) => r.rank === 1) : null;
  if (endRow && endRow.note) ui.info.textContent = endRow.note;
  else ui.info.textContent = ch.check >= 0 && s.state === 'playing' ? '⚠️ Đang bị chiếu!' : `Nước thứ ${ch.n + 1}`;
  if (s.state === 'playing') {
    const t = s.seats[s.turn];
    if (s.turn === s.mySeat) ctx.banner(`✨ Tới lượt bạn (${ch.white === s.mySeat ? 'quân trắng' : 'quân đen'}) · chạm quân rồi chạm ô đích`, true);
    else ctx.banner(t ? `⏳ ${t.avatar} ${t.name} đang nghĩ…` : '', false);
  } else ctx.banner('', false);
  ui.board.querySelector('.ch-resign').classList.toggle('hidden', !(s.state === 'playing' && s.mySeat >= 0));
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'ch') return;
  if (ev.what === 'move' && ui && cur && cur.ch) {
    const k = flipped() ? 63 - ev.to : ev.to, x = ((k & 7) + 0.5) / 8 * 100, y = ((k >> 3) + 0.5) / 8 * 100;
    ui.land = { sq: ev.to, t: performance.now(), cap: ev.cap };
    const wrap = ui.board.querySelector('.ch-wrap'), layer = ui.board.querySelector('.ch-fx');
    if (ev.mate) { ctx.sfx.slam(1.3); setTimeout(ctx.sfx.gong, 160); burst(layer, x, y, 'mate', 1); shake(wrap, true); banner(wrap, 'CHIẾU HẾT!', true); }
    else if (ev.check) { ctx.sfx.slam(ev.cap ? 1 : 0.6); setTimeout(ctx.sfx.checkAlarm, 120); if (ev.cap) burst(layer, x, y, 'capture', 1); shake(wrap, true); banner(wrap, 'CHIẾU!'); }
    else if (ev.cap) { ctx.sfx.slam(ev.big === 'Q' ? 1.3 : ev.big === 'P' ? 0.7 : 1); burst(layer, x, y, 'capture', ev.big === 'Q' ? 1.5 : 1); shake(wrap, ev.big === 'Q' || ev.big === 'R'); }
    else ctx.sfx.tock();
    if (ev.promo) { ctx.toast('👑 Phong cấp!'); setTimeout(ctx.sfx.coin, 200); }
    draw(ctx);
  }
  if (ev.what === 'start') ctx.toast(`${ctx.nameOf(ev.white)} cầm quân trắng, đi trước ⚪`);
  if (ev.what === 'end') {
    if (ev.seat == null) { ctx.bigText('Hoà rồi! 🤝', true); return; }
    const me = ev.seat === ctx.mySeat();
    ctx.bigText(me ? 'Bạn thắng! 🎉' : `${ctx.nameOf(ev.seat)} thắng! 🏆`, true);
    (me ? ctx.sfx.win : ctx.sfx.lose)();
    if (me) ctx.confetti();
  }
}
