// Giao diện ♟️ Cờ Vua: bàn 8×8 màu kẹo, chạm quân để thấy các ô đi được, chạm ô đích để đi.
// Bên dưới là bên của bạn (quân đen thì bàn tự lật).
import { avaHTML } from '../ava.js';
import { cutePiece } from '../art.js';
import { ttlTag } from '../shop.js';
import { create as create3d, setIcons } from './chess3d.js';
import { burst, shake, banner, ping, pillar, floaty, vignette, trail, setClock, skinOf, cantMove, showCan } from './boardfx.js';
// Quân cờ vẽ bằng SVG (kiểu Staunton): trắng = ngà, đen = mun. Gradient dùng chung khai báo 1 lần trong bàn.
export const PATHS = {
  P: '<circle cx="50" cy="29" r="12"/><ellipse cx="50" cy="45" rx="15" ry="4.5"/><path d="M37 80C38 64 42 54 44 48H56C58 54 62 64 63 80Z"/>',
  R: '<path d="M29 18H38V26H45.5V18H54.5V26H62V18H71V38H29Z"/><path d="M33 38H67L64 72H36Z"/><path d="M29 72H71V80H29Z"/>',
  N: '<path d="M30 80C31 64 35 53 43 44C38 43 33 45 29 49C26 52 22 50 23 46C25 40 31 34 36 28L38 18L44 24C50 19 58 21 63 29C71 40 72 60 70 80Z"/><circle class="ey" cx="46" cy="33" r="2.6"/><path class="dt" d="M31 47L36 45"/>',
  B: '<circle cx="50" cy="16" r="5"/><path d="M50 22C38 30 36 44 40 55C42 59 44 60 44 62H56C56 60 58 59 60 55C64 44 62 30 50 22Z"/><path class="dt" d="M46 33L55 43"/><ellipse cx="50" cy="64" rx="14" ry="4.2"/><path d="M40 66C42 74 38 78 34 80H66C62 78 58 74 60 66Z"/>',
  Q: '<circle cx="26" cy="20" r="4.2"/><circle cx="38" cy="14" r="4.2"/><circle cx="50" cy="11" r="4.2"/><circle cx="62" cy="14" r="4.2"/><circle cx="74" cy="20" r="4.2"/><path d="M26 25L36 52L39 22L50 50L61 22L64 52L74 25L70 62H30Z"/><rect x="29" y="62" width="42" height="8" rx="3"/><path d="M32 70H68L72 80H28Z"/>',
  K: '<rect x="47" y="6" width="6" height="22" rx="2"/><rect x="40" y="13" width="20" height="6" rx="2"/><path d="M29 38C29 28 40 25 50 28C60 25 71 28 71 38L67 60H33Z"/><rect x="31" y="60" width="38" height="9" rx="3"/><path d="M33 69H67L71 80H29Z"/>',
};
setIcons(PATHS);
export const BASE = '<path d="M25 80H75A4 4 0 0 1 79 84V90H21V84A4 4 0 0 1 25 80Z"/>';
let cute = true;   // quân dễ thương / cổ điển (mỗi người tự chọn trong 🎨 Bàn)
const pieceSvg = (t, w) => cute ? `<svg viewBox="0 0 100 100" class="pcs cute ${w ? 'w' : 'b'}" aria-hidden="true"><g fill="url(#cp${w ? 'W' : 'B'})" stroke="${w ? '#7a5470' : '#1d1238'}" stroke-width="2.600" stroke-linejoin="round">${cutePiece(t, !w)}</g></svg>` : `<svg viewBox="0 0 100 100" class="pcs ${w ? 'w' : 'b'}" aria-hidden="true"><g fill="url(#cp${w ? 'W' : 'B'})" stroke="${w ? '#6a4722' : '#000'}" stroke-width="2.4" stroke-linejoin="round">${PATHS[t]}${BASE}</g></svg>`;
const SPRITE = '<svg class="ch-defs" width="0" height="0" aria-hidden="true"><defs><linearGradient id="cpW" gradientUnits="userSpaceOnUse" x1="22" y1="0" x2="78" y2="0"><stop offset="0" style="stop-color:var(--pw0,#fffdf7)"/><stop offset=".5" style="stop-color:var(--pw1,#efdcb8)"/><stop offset="1" style="stop-color:var(--pw2,#c5a064)"/></linearGradient><linearGradient id="cpB" gradientUnits="userSpaceOnUse" x1="22" y1="0" x2="78" y2="0"><stop offset="0" style="stop-color:var(--pb0,#7a6666)"/><stop offset=".45" style="stop-color:var(--pb1,#3b2e2e)"/><stop offset="1" style="stop-color:var(--pb2,#140d0d)"/></linearGradient></defs></svg>';
const FILES = 'abcdefgh';
const THEMES = [['pum', 'Nhà Pum'], ['mochi', 'Mochi tím mộng'], ['keo', 'Kẹo dâu bạc hà'], ['wood', 'Gỗ óc chó'], ['mahogany', 'Gỗ gụ khảm vàng'], ['garden', 'Vườn đá'], ['forest', 'Rừng thần tiên'], ['temple', 'Đền biển'], ['coral', 'Phòng sách (quân san hô)']];
let ui = null, cur = null, sel = -1, promo = null, curCtx = null, animId = 0;
let ctl3 = null, ctlFail = false;
const want3d = () => !!(cur && cur.settings && cur.settings.ch3d === true);   // luật phòng do chủ phòng chọn lúc tạo
const white = (p) => p === p.toUpperCase();

export function reset() { if (ctl3) { ctl3.dispose(); ctl3 = null; } ui = null; sel = -1; promo = null; }

function build(board, ctx) {
  board.innerHTML = `${SPRITE}<div class="ch-players"></div><div class="ch-stage"><div class="ch-wrap"><div class="ch-files"></div><div class="ch-ranks"></div><div class="ch-grid"></div><div class="ch3-host"></div><div class="ch-fx"></div><div class="ch-promo hidden"></div></div></div><div class="ch-foot"><span class="ch-info"></span><button class="ch-theme" type="button">🎨 Bàn</button><button class="ch-learn" type="button">📚 Học</button><button class="ch-resign">🏳️ Đầu hàng</button></div>`;
  const grid = board.querySelector('.ch-grid'), cells = [];
  for (let k = 0; k < 64; k++) { const c = document.createElement('button'); c.className = 'ch-sq'; c.dataset.k = k; grid.appendChild(c); cells.push(c); }
  grid.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.ch-sq'); if (!c || !cur || !cur.ch) return;
    e.preventDefault();
    onTap(ctx, +c.dataset.k);
  });
  board.querySelector('.ch-learn').onclick = () => import('../learn.js').then((m) => m.openLearn({ sfx: ctx.sfx }));
  board.querySelector('.ch-resign').onclick = () => { if (cur && cur.state === 'playing' && cur.mySeat >= 0 && confirm('Đầu hàng ván này nha?')) ctx.socket.emit('act', { a: 'resign' }); };
  return { board, cells, grid, files: board.querySelector('.ch-files'), ranks: board.querySelector('.ch-ranks'), anim: null, players: board.querySelector('.ch-players'), promo: board.querySelector('.ch-promo'), info: board.querySelector('.ch-info') };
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
  else if (!ch.moves[sq]) { const p = ch.b[sq]; cantMove(ctx, { own: !!p && white(p) === (ch.white === s.mySeat), checked: ch.check >= 0, redraw: () => { if (ui && cur && cur.ch) draw(ctx); } }); }
  draw(ctx);
}

function sync3d(ctx) {
  const s = cur, ch = s.ch, wrap = ui.board.querySelector('.ch-wrap'), host = ui.board.querySelector('.ch3-host');
  const on = want3d() && !ctlFail;
  wrap.classList.toggle('m3d', on);
  if (!on) { if (ctl3) { ctl3.dispose(); ctl3 = null; } return; }
  if (ctl3 && !host.contains(ctl3.canvas)) { ctl3.dispose(); ctl3 = null; }
  if (!ctl3) {
    try { ctl3 = create3d(host, { onPick: (sq) => { if (cur && cur.ch) onTap(ctx, flipped() ? 63 - sq : sq); } }); }
    catch (e) { ctlFail = true; wrap.classList.remove('m3d'); ctx.toast('Máy không chạy được 3D, dùng bàn 2D nha'); return; }
  }
  ctl3.setBoard(ch.b, { flip: flipped(), sel, moves: sel >= 0 ? ch.moves[sel] || [] : [], last: ch.last, check: ch.check });
}

function draw(ctx) {
  const s = cur, ch = s.ch;
  const A = ui.anim && performance.now() - ui.anim.t < 1200 ? ui.anim : null;
  const can = s.state === 'playing' && s.turn === s.mySeat && showCan(ch.check >= 0, sel);
  ui.cells.forEach((c, k) => {
    const sq = sqOf(k), p = ch.b[sq], r = k >> 3, col = k & 7;
    let cls = 'ch-sq ' + ((r + col) % 2 ? 'dk' : 'lt') + (p ? ' occ' : '');
    if (sq === sel) cls += ' sel';
    if (ch.last && (sq === ch.last[0] || sq === ch.last[1])) cls += ' last';
    if (sq === ch.check) cls += ' chk';
    if (can && ch.moves[sq]) cls += ' can';
    if (sel >= 0 && (ch.moves[sel] || []).includes(sq)) cls += p ? ' cap' : ' dot';
    if (c.className !== cls) c.className = cls;
    const key = p || '';
    if (c.dataset.p !== key) { c.dataset.p = key; c.innerHTML = p ? `<i class="pc"><span class="pcm">${pieceSvg(p.toUpperCase(), white(p))}</span></i>` : ''; }
    // Quân vừa đi: nhảy từ ô cũ sang ô mới; quân bị ăn nằm lại đến lúc bị đập
    if (A && sq === A.to && p && white(p) === A.white) {
      const el = c.querySelector('.pc');
      if (el && el.dataset.a !== String(A.id)) {
        el.dataset.a = String(A.id);
        const kf = flipped() ? 63 - A.from : A.from;
        el.style.setProperty('--dx', (((kf & 7) - col) / 0.92 * 100).toFixed(1) + '%');
        el.style.setProperty('--dy', (((kf >> 3) - r) / 1.12 * 100).toFixed(1) + '%');
        el.style.setProperty('--dur', (0.3 + Math.min(0.22, Math.hypot((kf & 7) - col, (kf >> 3) - r) * 0.05)).toFixed(2) + 's');
        el.classList.remove('mv'); void el.offsetWidth; el.classList.add('mv');
        if (A.cap && A.big && !c.querySelector('.ghost')) {
          const gh = document.createElement('i');
          gh.className = 'pc ghost';
          gh.innerHTML = `<span class="pcm">${pieceSvg(A.big, !A.white)}</span>`;
          gh.style.setProperty('--dur', el.style.getPropertyValue('--dur'));
          c.insertBefore(gh, el);
          setTimeout(() => gh.remove(), 1100);
        }
      }
    }
  });
  // Toạ độ a–h / 1–8 trên viền gỗ
  const fl = flipped();
  const fs = (fl ? [...FILES].reverse() : [...FILES]).map((x) => `<i>${x}</i>`).join('');
  const rs = (fl ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1]).map((x) => `<i>${x}</i>`).join('');
  if (ui.files.dataset.f !== String(fl)) { ui.files.dataset.f = String(fl); ui.files.innerHTML = fs; ui.ranks.innerHTML = rs; }
  sync3d(ctx);
  if (promo) {
    const w = white(ch.b[promo.from]);
    ui.promo.classList.remove('hidden');
    ui.promo.innerHTML = ['q', 'r', 'b', 'n'].map((x) => `<button data-p="${x}">${pieceSvg(x.toUpperCase(), w)}</button>`).join('');
    ui.promo.querySelectorAll('button').forEach((b) => { b.onclick = () => { ctx.sfx.select(); ctx.socket.emit('act', { a: 'move', from: promo.from, to: promo.to, promo: b.dataset.p }); promo = null; ui.promo.classList.add('hidden'); draw(ctx); }; });
  } else ui.promo.classList.add('hidden');
}

// 🎨 Bảng chọn bàn cờ (chủ phòng, cả phòng cùng thấy) và kiểu quân (riêng máy mình)
function openLook(ctx) {
  document.querySelector('.look-sheet')?.remove();
  const box = document.createElement('div'); box.className = 'sheet look-sheet';
  const cos = ctx.hostCos() || {}, now = cos.chth || 'pum', host = ctx.isHost();
  const mini = `<span class="lk-b">${Array.from({ length: 16 }, (_, i) => `<i class="ch-sq ${(i + (i >> 2)) % 2 ? 'dk' : 'lt'}"></i>`).join('')}</span>`;
  box.innerHTML = `<div class="sheet-card"><div class="sheet-head"><b>🎨 Giao diện cờ vua</b><button class="mini x" type="button">✕</button></div>
    <div class="lk-t">Kiểu quân (chỉ máy bạn)</div><div class="lk-pc"><button type="button" data-c="cute">🐷 Dễ thương</button><button type="button" data-c="classic">♞ Cổ điển</button></div>
    <div class="lk-t">Bàn cờ ${host ? '(cả phòng cùng thấy)' : '(chủ phòng chọn)'}</div><div class="lk-grid">${THEMES.map((t) => `<button type="button" data-t="${t[0]}" class="${t[0] === now ? 'sel' : ''}" ${host ? '' : 'disabled'}><span class="lk-p" data-lk="${t[0]}">${mini}</span><b>${t[1]}</b></button>`).join('')}</div>
    ${cos.chessboard ? '<div class="lk-note">Đang dùng bàn mua ở cửa hàng nên màu bàn mua được ưu tiên.</div>' : ''}</div>`;
  const mark = () => box.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('sel', b.dataset.c === ctx.store.get('chpc', 'cute')));
  mark();
  box.onclick = (e) => { if (e.target === box || e.target.closest('.x')) box.remove(); };
  box.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { ctx.store.set('chpc', b.dataset.c); mark(); ctx.sfx.select(); ctx.rerender(); }; });
  box.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => {
    const d = ctx.store.get('shop', { owned: [], eq: {} }); d.eq = d.eq || {}; d.eq.chth = b.dataset.t; ctx.store.set('shop', d);
    box.querySelectorAll('[data-t]').forEach((x) => x.classList.toggle('sel', x === b));
    ui && (ui.board.dataset.th = b.dataset.t === 'wood' ? '' : b.dataset.t); ctx.sfx.select(); ctx.syncProfile();
  }; });
  document.body.appendChild(box);
}

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const ch = s.ch;
  cur = s; curCtx = ctx;
  if (!ch) { board.className = 'hidden'; board.innerHTML = ''; ui = null; ctx.banner('', false); return; }
  board.className = 'chess';
  const th = (ctx.hostCos() || {}).chth || 'pum';
  board.dataset.th = th === 'wood' ? '' : th;
  const wantCute = ctx.store.get('chpc', 'cute') !== 'classic';
  if (wantCute !== cute) { cute = wantCute; ui = null; }
  board.dataset.cb = skinOf(ctx, 'chessboard'); board.dataset.cp = skinOf(ctx, 'chesspieces');
  if (!ui || !board.contains(ui.grid)) ui = build(board, ctx);
  const tb = board.querySelector('.ch-theme');
  if (tb && !tb.onclick) tb.onclick = () => openLook(ctx);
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
    const caps = (ch.cap[k] || []).map((x) => `<span class="cp">${pieceSvg(x.toUpperCase(), white(x))}</span>`).join('');
    d.innerHTML = p ? `<b class="mk">${isW ? '⚪' : '⚫'}</b><span class="av avr">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><span class="caps">${caps}</span>${s.clock ? `<span class="clk" data-k="${k}"></span>` : ''}` : `<b class="mk">${isW ? '⚪' : '⚫'}</b><span class="nm">Chờ người…</span>`;
    if (p) d.querySelector('.nm').textContent = p.name + (k === s.mySeat ? ' (bạn)' : '');
    if (p) ttlTag(d.querySelector('.nm'), p);
    ui.players.appendChild(d);
  });
  setClock(s, ui.players);
  void order;
  ctx.$('#stageMine').innerHTML = '';
  const endRow = s.state === 'ended' && Array.isArray(s.results) ? s.results.find((r) => r.rank === 1) : null;
  if (endRow && endRow.note) ui.info.textContent = endRow.note;
  else ui.info.textContent = ch.check >= 0 && s.state === 'playing' ? '⚠️ Bị chiếu!' : `Nước thứ ${ch.n + 1}`;
  if (s.state === 'playing') {
    const t = s.seats[s.turn];
    if (s.turn === s.mySeat && ch.check >= 0) ctx.banner('⚠️ Vua bị chiếu · chạm quân viền xanh', true);
    else if (s.turn === s.mySeat) ctx.banner(`✨ Tới lượt bạn (${ch.white === s.mySeat ? 'quân trắng' : 'quân đen'}) · chạm quân rồi chạm ô đích`, true);
    else ctx.banner(t ? `⏳ ${t.avatar} ${t.name} đang nghĩ…` : '', false);
  } else ctx.banner('', false);
  ui.board.querySelector('.ch-resign').classList.toggle('hidden', !(s.state === 'playing' && s.mySeat >= 0));
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'ch') return;
  if (ev.what === 'move' && ui && cur && cur.ch) {
    const k = flipped() ? 63 - ev.to : ev.to;
    let x = ((k & 7) + 0.5) / 8 * 100, y = ((k >> 3) + 0.5) / 8 * 100;
    const P3 = ctl3 ? ctl3.project(ev.to) : null; if (P3) { x = P3.x; y = P3.y; }
    const mw = cur.ch.white === ev.seat;
    const fk = flipped() ? 63 - ev.from : ev.from;
    const d = Math.hypot((fk & 7) - (k & 7), (fk >> 3) - (k >> 3));
    ui.anim = { id: ++animId, t: performance.now(), from: ev.from, to: ev.to, cap: ev.cap, big: ev.big, white: mw };
    const wrap = ui.board.querySelector('.ch-wrap'), layer = ui.board.querySelector('.ch-fx');
    const land = (0.3 + Math.min(0.22, d * 0.05)) * 1000 - 30;   // lúc quân chạm bàn
    const me = ctx.mySeat(), mine = me === ev.seat, watcher = me < 0;
    setTimeout(() => {
      const sf = ctx.sfx, L = layer, W = wrap;
      // --- nền: tiếng quân chạm bàn / ăn quân
      if (ev.cap) {
        sf.knockCap(ev.big === 'Q' ? 1.3 : ev.big === 'P' ? 0.8 : 1);
        if (ev.big === 'Q' || ev.big === 'R') sf.slam(ev.big === 'Q' ? 0.8 : 0.5);
        burst(L, x, y, ev.big === 'Q' ? 'queen' : 'capture', ev.big === 'Q' ? 1.6 : ev.big === 'P' ? 0.7 : 1);
        if (ev.big === 'Q' || ev.big === 'R') shake(W, true); else if (ev.big !== 'P') shake(W, false);
      } else if (ev.castle) {
        sf.castle(); burst(L, x, y, 'castle', 1); floaty(L, x, y - 8, 'NHẬP THÀNH 🏰');
      } else {
        sf.knock(1);
        if (ev.pc === 'N' && d > 2) { burst(L, x, y, 'dust', 0.7); }      // Mã nhảy xa: bụi bay
        else if (d > 3.5) { sf.whoosh(); const fx = ((fk & 7) + 0.5) / 8 * 100, fy = ((fk >> 3) + 0.5) / 8 * 100; trail(L, fx, fy, x, y); }
      }
      // --- chồng thêm: máu đầu, mất Hậu, phong cấp, chiếu
      if (ev.first && !ev.mate) floaty(L, x, y - 8, '🩸 MÁU ĐẦU!', 'red');
      if (ev.big === 'Q') {
        const txt = watcher ? 'HẬU BỊ ĂN! 👑' : mine ? 'ĂN HẬU! 👑' : 'MẤT HẬU! 💔';
        setTimeout(() => { if (!watcher && !mine) sf.sadDrop(); else sf.coin(); banner(W, txt, 'purple'); vignette(W, 'purple'); if (!watcher && !mine) { floaty(L, x, y, '😭'); W.classList.remove('fx-gray'); void W.offsetWidth; W.classList.add('fx-gray'); setTimeout(() => W.classList.remove('fx-gray'), 1300); } }, 140);
      }
      if (ev.promo) {
        setTimeout(() => { sf.fanfare(); burst(L, x, y, 'promo', 1.3); pillar(L, x, y); floaty(L, x, y - 6, '♛ HẬU MỚI!', 'gold'); if (!ev.mate && !ev.check) { banner(W, 'PHONG HẬU!', 'gold'); vignette(W, 'gold'); } ctx.confetti && mine && ctx.confetti(); }, ev.big === 'Q' ? 1000 : 160);
      }
      if (ev.mate) { sf.knockCap(1.2); setTimeout(() => sf.slam(1.3), 120); setTimeout(sf.gong, 260); burst(L, x, y, 'mate', 1); shake(W, true); vignette(W); banner(W, 'CHIẾU HẾT!', true); }
      else if (ev.check) {
        setTimeout(sf.checkAlarm, 220); shake(W, true); vignette(W);
        const ks = ev.ksq >= 0 ? (flipped() ? 63 - ev.ksq : ev.ksq) : k;
        const KP = ctl3 && ev.ksq >= 0 ? ctl3.project(ev.ksq) : { x: ((ks & 7) + 0.5) / 8 * 100, y: ((ks >> 3) + 0.5) / 8 * 100 };
        ping(L, KP.x, KP.y);
        if (!ev.promo && ev.big !== 'Q') banner(W, 'CHIẾU!');
        else floaty(L, KP.x, KP.y - 10, '⚠️ CHIẾU!', 'red');
      }
    }, land);
    if (ev.promo) { ctx.toast(mine ? '👑 Tốt của bạn thành Hậu!' : '👑 Đối thủ phong Hậu!'); }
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
