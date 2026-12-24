// Giao diện 🀄 Cờ Tướng: bàn 9×10 có sông, cung, quân tròn chữ Hán. Chạm quân để thấy nước đi, chạm điểm đến để đi.
// Bên dưới là bên của bạn (quân Đen thì bàn tự quay 180°).
import { avaHTML } from '../ava.js';
import { ttlTag } from '../shop.js';
import { burst, shake, banner, setClock, cantMove, showCan } from './boardfx.js';
const CH = { K: '帥', A: '仕', E: '相', R: '俥', C: '炮', H: '傌', P: '兵', k: '將', a: '士', e: '象', r: '車', c: '砲', h: '馬', p: '卒' };
let ui = null, cur = null, sel = -1, opt = null;   // opt: nước vừa bấm, hiện ngay trước khi chủ phòng xác nhận
const red = (p) => p === p.toUpperCase();

export function reset() { ui = null; sel = -1; opt = null; }

function lines() {
  const L = [];
  for (let r = 0; r < 10; r++) L.push(`<line x1=".5" y1="${r + .5}" x2="8.5" y2="${r + .5}"/>`);
  for (let c = 0; c < 9; c++) {
    if (c === 0 || c === 8) L.push(`<line x1="${c + .5}" y1=".5" x2="${c + .5}" y2="9.5"/>`);
    else L.push(`<line x1="${c + .5}" y1=".5" x2="${c + .5}" y2="4.5"/><line x1="${c + .5}" y1="5.5" x2="${c + .5}" y2="9.5"/>`);
  }
  L.push('<line x1="3.5" y1=".5" x2="5.5" y2="2.5"/><line x1="5.5" y1=".5" x2="3.5" y2="2.5"/><line x1="3.5" y1="7.5" x2="5.5" y2="9.5"/><line x1="5.5" y1="7.5" x2="3.5" y2="9.5"/>');
  return L.join('');
}

function build(board, ctx) {
  board.innerHTML = `<div class="ch-players xq-players"></div><div class="xq-wrap"><svg class="xq-svg" viewBox="0 0 9 10" preserveAspectRatio="none"><g stroke="#7a4b21" stroke-width=".045" fill="none" stroke-linecap="round">${lines()}</g></svg><div class="xq-river"><span>楚 河</span><span>漢 界</span></div><div class="xq-layer"></div></div><div class="ch-foot"><span class="ch-info"></span><button class="ch-resign">🏳️ Đầu hàng</button></div>`;
  const layer = board.querySelector('.xq-layer');
  // 90 điểm bấm (giao điểm)
  const pts = [];
  for (let k = 0; k < 90; k++) {
    const b = document.createElement('button'); b.className = 'xq-pt'; b.dataset.k = k;
    b.style.left = (((k % 9) + .5) / 9 * 100) + '%'; b.style.top = ((((k / 9) | 0) + .5) / 10 * 100) + '%';
    layer.appendChild(b); pts.push(b);
  }
  // pointerdown: phản hồi ngay khi chạm, không đợi iOS xác nhận 'click'
  layer.addEventListener('pointerdown', (e) => { const b = e.target.closest('.xq-pt'); if (b && cur && cur.xq) { e.preventDefault(); onTap(ctx, +b.dataset.k); } });
  board.querySelector('.ch-resign').onclick = () => { if (cur && cur.state === 'playing' && cur.mySeat >= 0 && confirm('Đầu hàng ván này nha?')) ctx.socket.emit('act', { a: 'resign' }); };
  return { board, pts, layer, players: board.querySelector('.xq-players'), info: board.querySelector('.ch-info') };
}

const flipped = () => cur.mySeat >= 0 && cur.xq.red !== cur.mySeat;
const sqOf = (k) => (flipped() ? 89 - k : k);

function onTap(ctx, k) {
  const s = cur, xq = s.xq, sq = sqOf(k);
  if (s.state !== 'playing' || s.turn !== s.mySeat) { if (s.state === 'playing') ctx.toast('Chưa tới lượt bạn nha ⏳'); return; }
  if (sel >= 0 && (xq.moves[sel] || []).includes(sq)) {
    ctx.socket.emit('act', { a: 'move', from: sel, to: sq });
    // Hiện nước đi ngay (không chờ mạng); nếu bị từ chối thì sau 1,5s bàn tự trở lại như cũ
    opt = { from: sel, to: sq, n: xq.n }; ctx.sfx.tock && ctx.sfx.tock();
    const o = opt; setTimeout(() => { if (opt === o) { opt = null; if (ui && cur) draw(); } }, 1500);
    sel = -1; draw(); return;
  }
  sel = xq.moves[sq] ? (sel === sq ? -1 : sq) : -1;
  if (sel >= 0) ctx.sfx.select();
  else if (!xq.moves[sq]) { const p = xq.b[sq]; cantMove(ctx, { own: !!p && red(p) === (xq.red === s.mySeat), checked: xq.check >= 0, king: 'Tướng', redraw: () => { if (ui && cur && cur.xq) draw(); } }); }
  draw();
}

function draw() {
  const xq = cur.xq;
  let bd = xq.b, last = xq.last;
  if (opt && opt.n === xq.n) { bd = xq.b.slice(); bd[opt.to] = bd[opt.from]; bd[opt.from] = ''; last = [opt.from, opt.to]; }
  const can = !opt && cur.state === 'playing' && cur.turn === cur.mySeat && showCan(xq.check >= 0, sel);
  ui.pts.forEach((b, k) => {
    const sq = sqOf(k), p = bd[sq];
    let cls = 'xq-pt';
    if (p) cls += red(p) ? ' r' : ' b';
    if (sq === sel) cls += ' sel';
    if (last && (sq === last[0] || sq === last[1])) cls += ' last';
    if (sq === xq.check) cls += ' chk';
    if (can && xq.moves[sq]) cls += ' can';
    if (ui.land && ui.land.sq === sq && performance.now() - ui.land.t < 600) cls += ' land' + (ui.land.cap ? ' hit' : '');
    if (sel >= 0 && (xq.moves[sel] || []).includes(sq)) cls += p ? ' cap' : ' dot';
    if (b.className !== cls) b.className = cls;
    const t = p ? CH[p] : '';
    if (b.textContent !== t) b.textContent = t;
  });
}

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const xq = s.xq;
  cur = s;
  if (!xq) { board.className = 'hidden'; board.innerHTML = ''; ui = null; ctx.banner('', false); return; }
  board.className = 'xiangqi';
  if (!ui || !board.contains(ui.layer)) ui = build(board, ctx);
  if (!prev || !prev.xq || prev.xq.n !== xq.n || s.state !== 'playing') sel = -1;
  if (opt && opt.n !== xq.n) opt = null;
  draw();
  ui.players.innerHTML = '';
  [1, 0].forEach((side) => {
    const k = side === 0 ? (s.mySeat >= 0 ? s.mySeat : 0) : (s.mySeat >= 0 ? 1 - s.mySeat : 1);
    const p = s.seats[k];
    const isR = xq.red === k;
    const d = document.createElement('div');
    d.className = 'cr-p ch-p' + (s.turn === k ? ' active' : '') + (k === s.mySeat ? ' me' : '');
    const caps = (xq.cap[k] || []).map((x) => `<i class="xq-cap ${red(x) ? 'r' : 'b'}">${CH[x]}</i>`).join('');
    d.innerHTML = p ? `<b class="mk">${isR ? '🔴' : '⚫'}</b><span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><span class="caps">${caps}</span>${s.clock ? `<span class="clk" data-k="${k}"></span>` : ''}` : `<b class="mk">${isR ? '🔴' : '⚫'}</b><span class="nm">Chờ người…</span>`;
    if (p) d.querySelector('.nm').textContent = p.name + (k === s.mySeat ? ' (bạn)' : '');
    if (p) ttlTag(d.querySelector('.nm'), p);
    ui.players.appendChild(d);
  });
  setClock(s, ui.players);
  ctx.$('#stageMine').innerHTML = '';
  const endRow = s.state === 'ended' && Array.isArray(s.results) ? s.results.find((r) => r.rank === 1) : null;
  if (endRow && endRow.note) ui.info.textContent = endRow.note;
  else ui.info.textContent = xq.check >= 0 && s.state === 'playing' ? '⚠️ Tướng đang bị chiếu!' : `Nước thứ ${xq.n + 1}`;
  if (s.state === 'playing') {
    const t = s.seats[s.turn];
    if (s.turn === s.mySeat && xq.check >= 0) ctx.banner('⚠️ Tướng bị chiếu · chạm quân viền xanh', true);
    else if (s.turn === s.mySeat) ctx.banner(`✨ Tới lượt bạn (${xq.red === s.mySeat ? 'quân Đỏ' : 'quân Đen'}) · chạm quân rồi chạm ô đích`, true);
    else ctx.banner(t ? `⏳ ${t.avatar} ${t.name} đang nghĩ…` : '', false);
  } else ctx.banner('', false);
  ui.board.querySelector('.ch-resign').classList.toggle('hidden', !(s.state === 'playing' && s.mySeat >= 0));
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'xq') return;
  if (ev.what === 'move' && ui && cur && cur.xq) {
    const k = flipped() ? 89 - ev.to : ev.to, x = ((k % 9) + 0.5) / 9 * 100, y = (((k / 9) | 0) + 0.5) / 10 * 100;
    ui.land = { sq: ev.to, t: performance.now(), cap: ev.cap };
    const wrap = ui.board.querySelector('.xq-wrap'), layer = ui.layer;
    const big = ev.big === 'R' || ev.big === 'C' || ev.big === 'H';
    if (ev.mate) { ctx.sfx.slam(1.3); setTimeout(ctx.sfx.gong, 160); burst(layer, x, y, 'mate', 1); shake(wrap, true); banner(wrap, 'CHIẾU BÍ!', true); }
    else if (ev.check) { ctx.sfx.slam(ev.cap ? 1 : 0.6); setTimeout(ctx.sfx.checkAlarm, 120); if (ev.cap) burst(layer, x, y, 'capture', 1); shake(wrap, true); banner(wrap, 'CHIẾU TƯỚNG!'); }
    else if (ev.cap) { ctx.sfx.slam(big ? 1.2 : 0.8); burst(layer, x, y, 'capture', big ? 1.4 : 1); shake(wrap, big); }
    else ctx.sfx.tock();
    draw();
  }
  if (ev.what === 'start') ctx.toast(`${ctx.nameOf(ev.red)} cầm quân Đỏ, đi trước 🔴`);
  if (ev.what === 'end') {
    if (ev.seat == null) { ctx.bigText('Hoà rồi! 🤝', true); return; }
    const me = ev.seat === ctx.mySeat();
    ctx.bigText(me ? 'Bạn thắng! 🎉' : `${ctx.nameOf(ev.seat)} thắng! 🏆`, true);
    (me ? ctx.sfx.win : ctx.sfx.lose)();
    if (me) ctx.confetti();
  }
}
