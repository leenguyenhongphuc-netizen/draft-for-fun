// Giao diện ♟️ Cờ Vua 4 người: bàn chữ thập 14×14, bàn tự xoay để quân của bạn luôn ở phía dưới.
// Chạm quân của mình để thấy ô đi được (chấm xanh / vòng đỏ khi ăn), chạm ô đích để đi.
import { avaHTML } from '../ava.js';
import { ttlTag } from '../shop.js';
import { burst, shake, banner, ping, pillar, floaty, vignette, trail, cantMove, showCan } from './boardfx.js';
import { PATHS, BASE } from './chess.js';

const N = 14;
const COLORS = ['#e5484d', '#3b82f6', '#f5b82e', '#2fb36a'];
const NAMES = ['Đỏ', 'Xanh', 'Vàng', 'Lục'];
const dark = (c) => c; // màu viền đậm đặt bằng CSS
const piece = (o, k) => `<svg viewBox="0 0 100 100" class="c4-pc" aria-hidden="true"><g fill="${COLORS[o]}" stroke="#2a1a14" stroke-width="3" stroke-linejoin="round">${PATHS[k]}${BASE}</g></svg>`;
let ui = null, cur = null, sel = -1, animId = 0;

const timeLeft = (s, ctx) => `⏳ ${s.deadline ? Math.max(0, Math.ceil((s.deadline - ctx.now()) / 1000)) : ''}s`;

export function tick(s, ctx) {
  const el = document.querySelector('.c4-pl .tm.turn');
  if (!el || !s.c4 || s.state !== 'playing') return;
  el.textContent = (s.turn === s.mySeat ? 'LƯỢT BẠN ' : '') + timeLeft(s, ctx);
  const left = s.deadline ? (s.deadline - ctx.now()) / 1000 : 99;
  el.classList.toggle('hurry', left <= 8);
}

export function reset() { ui = null; sel = -1; }

// ô hiển thị (dx,dy) <-> ô thật: xoay k bước 90° (k = ghế của mình) để quân mình ở dưới
const rot = (k, x, y) => { for (let i = 0; i < k; i++) [x, y] = [N - 1 - y, x]; return [x, y]; };
const mine = () => (cur && cur.mySeat >= 0 ? cur.mySeat : 0);
const realOf = (dx, dy) => { const [x, y] = rot(mine(), dx, dy); return y * N + x; };
const dispOf = (i) => { const k = (4 - mine()) % 4; const [x, y] = rot(k, i % N, (i / N) | 0); return y * N + x; };
const voidCell = (x, y) => (x < 3 || x > 10) && (y < 3 || y > 10);

function build(board, ctx) {
  board.innerHTML = `<div class="c4-wrap"><div class="c4-files">${[...'abcdefghijklmn'].map((x) => `<i>${x}</i>`).join('')}</div><div class="c4-ranks">${Array.from({ length: 14 }, (_, i) => `<i>${14 - i}</i>`).join('')}</div><div class="c4-grid"></div><div class="c4-players"></div><div class="c4-fx"></div></div><div class="c4-foot"><span class="c4-info"></span></div><div class="c4-caps"></div>`;
  const grid = board.querySelector('.c4-grid'), cells = [];
  for (let k = 0; k < N * N; k++) {
    const x = k % N, y = (k / N) | 0;
    const c = document.createElement('button');
    c.className = 'c4-sq' + (voidCell(x, y) ? ' void' : '');
    c.dataset.k = k; c.tabIndex = -1;
    grid.appendChild(c); cells.push(c);
  }
  grid.addEventListener('click', (e) => {
    const c = e.target.closest('.c4-sq');
    if (c && !c.classList.contains('void') && cur && cur.c4) onTap(ctx, +c.dataset.k);
  });
  return { board, grid, cells, players: board.querySelector('.c4-players'), info: board.querySelector('.c4-info'), caps: board.querySelector('.c4-caps'), fx: board.querySelector('.c4-fx'), wrap: board.querySelector('.c4-wrap') };
}

function onTap(ctx, dk) {
  const s = cur, c4 = s.c4, real = realOf(dk % N, (dk / N) | 0);
  if (s.state !== 'playing' || s.mySeat < 0) return;
  if (s.turn !== s.mySeat) { ctx.toast('Chưa tới lượt bạn nha ⏳'); return; }
  if (sel >= 0 && (c4.moves[sel] || []).includes(real)) { ctx.socket.emit('act', { a: 'move', from: sel, to: real }); sel = -1; draw(); return; }
  sel = c4.moves[real] ? (sel === real ? -1 : real) : -1;
  if (sel >= 0) ctx.sfx.select();
  else if (!c4.moves[real]) { const p = c4.cells[real]; cantMove(ctx, { own: !!p && +p[0] === s.mySeat, checked: !!c4.checks[s.mySeat], redraw: () => { if (ui && cur && cur.c4) draw(); } }); }
  draw();
}

function draw() {
  const s = cur, c4 = s.c4;
  const targets = sel >= 0 ? c4.moves[sel] || [] : [];
  const can = s.state === 'playing' && s.mySeat >= 0 && s.turn === s.mySeat && showCan(!!c4.checks[s.mySeat], sel);
  const kings = {};
  c4.cells.forEach((p, i) => { if (p && p[1] === 'K') kings[+p[0]] = i; });
  ui.cells.forEach((el, dk) => {
    if (el.classList.contains('void')) return;
    const real = realOf(dk % N, (dk / N) | 0);
    const p = c4.cells[real];
    let cls = 'c4-sq ' + (((real % N) + ((real / N) | 0)) % 2 ? 'dk' : 'lt');
    if (real === sel) cls += ' sel';
    if (c4.last && (real === c4.last[0] || real === c4.last[1])) cls += ' last';
    if (p && p[1] === 'K' && c4.checks[+p[0]]) cls += ' chk';
    if (can && c4.moves[real]) cls += ' can';
    if (targets.includes(real)) cls += p ? ' cap' : ' dot';
    if (el.className !== cls) el.className = cls;
    if (el.dataset.p !== (p || '')) { el.dataset.p = p || ''; el.innerHTML = p ? `<i class="c4-p">${piece(+p[0], p[1])}</i>` : ''; }
    el.classList.toggle('mate', !!(p && c4.team && s.mySeat >= 0 && +p[0] !== s.mySeat && +p[0] % 2 === s.mySeat % 2));
  });
}

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const c4 = s.c4;
  cur = s;
  if (!c4) { board.className = 'hidden'; board.innerHTML = ''; ui = null; ctx.banner('', false); return; }
  board.className = 'chess4';
  if (!ui || !board.contains(ui.grid)) ui = build(board, ctx);
  if (s.state !== 'playing' || !prev || !prev.c4 || prev.c4.n > c4.n) sel = -1;
  if (sel >= 0 && !c4.moves[sel]) sel = -1;
  draw();
  // 4 người chơi (mình đứng đầu)
  ui.players.innerHTML = '';
  const me = mine();
  [0, 1, 2, 3].map((j) => (me + j) % 4).forEach((k) => {
    const p = s.seats[k];
    if (!p) return;
    const alive = c4.alive[k];
    const d = document.createElement('div');
    d.className = 'c4-pl pos' + ((k - me + 4) % 4) + (s.turn === k && s.state === 'playing' ? ' active' : '') + (k === s.mySeat ? ' me' : '') + (!alive ? ' out' : '') + (c4.checks[k] && alive ? ' chk' : '') + (c4.team ? ' team t' + (k % 2) : '');
    d.style.setProperty('--pc', COLORS[k]);
    d.innerHTML = `<span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><span class="st">${alive ? (c4.checks[k] ? '⚠️' : '') : '💥'}</span>`;
    const nm = d.querySelector('.nm');
    nm.textContent = k === s.mySeat ? 'Bạn' : p.name;
    ttlTag(nm, p);
    const mate = c4.team && s.mySeat >= 0 && k !== s.mySeat && k % 2 === s.mySeat % 2;
    if (mate) d.classList.add('mate');
    const sub = document.createElement('span'); sub.className = 'tm';
    const turnNow = s.state === 'playing' && s.turn === k && alive;
    if (!alive) { sub.textContent = '💥 BỊ LOẠI'; sub.classList.add('out'); }
    else if (c4.checks[k] && s.state === 'playing') { sub.textContent = '⚠️ BỊ CHIẾU!'; sub.classList.add('chk'); }
    else if (turnNow) { sub.classList.add('turn'); sub.dataset.k = k; sub.textContent = (s.turn === s.mySeat ? 'LƯỢT BẠN ' : '') + timeLeft(s, ctx); }
    else if (c4.team && s.mySeat >= 0) sub.textContent = k === s.mySeat ? 'đội bạn' : mate ? 'ĐỒNG ĐỘI 🤝' : 'đối thủ';
    d.appendChild(sub);
    ui.players.appendChild(d);
  });
  // Quân đã ăn của từng người (điểm: tốt 1, mã/tượng 3, xe 5, hậu 9)
  const VALS = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
  ui.caps.innerHTML = '';
  [0, 1, 2, 3].map((j) => (me + j) % 4).forEach((k) => {
    const p = s.seats[k];
    if (!p) return;
    const list = (c4.caps && c4.caps[k]) || [];
    const pts = list.reduce((a, x) => a + VALS[x[1]], 0);
    const row = document.createElement('div');
    row.className = 'c4-cap pos' + ((k - me + 4) % 4) + (!c4.alive[k] ? ' out' : '');
    row.style.setProperty('--pc', COLORS[k]);
    const icons = [...list].sort((a, b) => VALS[b[1]] - VALS[a[1]]).map((x) => `<i class="c4-mini">${piece(+x[0], x[1])}</i>`).join('');
    row.innerHTML = `<div class="hd"><b class="dt"></b><span class="who"></span><span class="pt">${pts ? '+' + pts : ''}</span></div><div class="ic">${icons || '<em>chưa ăn quân nào</em>'}</div>`;
    row.querySelector('.who').textContent = (k === s.mySeat ? 'Bạn' : p.name) + (c4.team && s.mySeat >= 0 && k !== s.mySeat && k % 2 === s.mySeat % 2 ? ' 🤝' : '');
    ui.caps.appendChild(row);
  });
  const left = c4.limit - c4.noCap;
  const t = s.seats[s.turn];
  let msg = '';
  if (s.state === 'ended') msg = Array.isArray(s.results) && s.results[0] ? s.results[0].note : '';
  else if (s.turn === s.mySeat) msg = `✨ Tới lượt bạn · quân ${NAMES[s.mySeat]}${c4.team ? ` · đồng đội: ${NAMES[(s.mySeat + 2) % 4]} 🤝` : ''}`;
  else msg = t ? `⏳ ${t.avatar} ${t.name} (${NAMES[s.turn]}) đang nghĩ…` : '';
  if (s.state === 'playing' && c4.checks[s.mySeat] && s.mySeat >= 0) msg += ' · ⚠️ Vua bạn bị chiếu — phải cứu Vua!';
  else if (s.state === 'playing' && c4.limit - c4.noCap <= 30) msg += ` · còn ${c4.limit - c4.noCap} nước hoà`;
  ui.info.textContent = msg;
  ui.info.classList.toggle('mine', s.state === 'playing' && s.turn === s.mySeat);
  ctx.$('#stageMine').innerHTML = '';
  ctx.banner('', false);
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'c4') return;
  if (ev.what === 'move' && ui && cur && cur.c4) {
    const dk = dispOf(ev.to), x = ((dk % N) + 0.5) / N * 100, y = (((dk / N) | 0) + 0.5) / N * 100;
    const me = ctx.mySeat(), team = !!cur.c4.team;
    const ally = (o) => me >= 0 && o !== me && team && o % 2 === me % 2;       // đồng đội (chỉ khi 2 chọi 2)
    const pos = (i) => { const d = dispOf(i); return [((d % N) + 0.5) / N * 100, (((d / N) | 0) + 0.5) / N * 100]; };
    const kingAt = (o) => (o === ev.seat && ev.k === 'K' ? ev.to : (cur.c4.cells || []).findIndex((c) => c === o + 'K'));
    const fd = dispOf(ev.from), dist = Math.hypot((fd % N) - (dk % N), ((fd / N) | 0) - ((dk / N) | 0));
    setTimeout(() => {
      const sf = ctx.sfx, L = ui.fx, W = ui.wrap;
      if (ev.cap === 'K') { sf.knockCap(1.3); setTimeout(() => sf.slam(1.2), 120); setTimeout(sf.gong, 260); burst(L, x, y, 'king', 1.2); shake(W, true); vignette(W, 'gold'); banner(W, 'ĂN VUA!', true); }
      else if (ev.cap) {
        sf.knockCap(ev.cap === 'Q' ? 1.3 : ev.cap === 'P' ? 0.8 : 1);
        if (ev.cap === 'Q' || ev.cap === 'R') sf.slam(ev.cap === 'Q' ? 0.8 : 0.5);
        burst(L, x, y, ev.cap === 'Q' ? 'queen' : 'capture', ev.cap === 'Q' ? 1.6 : ev.cap === 'P' ? 0.7 : 1);
        if (ev.cap === 'Q' || ev.cap === 'R') shake(W, true); else if (ev.cap !== 'P') shake(W, false);
      } else {
        sf.knock(1);
        if (ev.k === 'N' && dist > 2) burst(L, x, y, 'dust', 0.7);
        else if (dist > 4.5) { sf.whoosh(); const [fx, fy] = pos(ev.from); trail(L, fx, fy, x, y); }
      }
      // mất Hậu / ăn Hậu
      if (ev.cap === 'Q') {
        const vic = ev.capOwner, mineV = vic === me, allyV = ally(vic), capMe = ev.seat === me, capAlly = ally(ev.seat);
        const txt = mineV ? 'MẤT HẬU! 💔' : allyV ? 'ĐỒNG ĐỘI MẤT HẬU! 💔' : capMe ? 'ĂN HẬU! 👑' : capAlly ? 'ĐỒNG ĐỘI ĂN HẬU! 👑' : null;
        setTimeout(() => {
          if (txt) { (mineV || allyV ? sf.sadDrop : sf.coin)(); banner(W, txt, 'purple'); vignette(W, 'purple'); if (mineV) { floaty(L, x, y, '😭'); W.classList.remove('fx-gray'); void W.offsetWidth; W.classList.add('fx-gray'); setTimeout(() => W.classList.remove('fx-gray'), 1300); } }
          else floaty(L, x, y - 6, `${ctx.nameOf(vic)} mất Hậu 💔`, 'red');
        }, 140);
      }
      // máu đầu
      if (ev.cap && cur.c4.caps && cur.c4.caps.flat().length <= 1 && ev.cap !== 'K') floaty(L, x, y - 8, '🩸 MÁU ĐẦU!', 'red');
      // tốt về đích → phong Hậu
      if (ev.promo) {
        const mineP = ev.seat === me, allyP = ally(ev.seat);
        setTimeout(() => { sf.fanfare(); burst(L, x, y, 'promo', 1.3); pillar(L, x, y); floaty(L, x, y - 6, '♛ HẬU MỚI!', 'gold'); if (mineP || allyP) { banner(W, mineP ? 'PHONG HẬU!' : 'ĐỒNG ĐỘI PHONG HẬU!', 'gold'); vignette(W, 'gold'); } if (mineP) ctx.confetti(); }, ev.cap === 'Q' ? 1000 : 160);
      }
      // chiếu Vua
      (ev.check || []).forEach((o, n) => {
        const kq = kingAt(o); if (kq < 0) return;
        const [kx, ky] = pos(kq);
        setTimeout(() => {
          ping(L, kx, ky);
          if (o === me) { sf.checkAlarm(); shake(W, true); vignette(W); banner(W, 'BỊ CHIẾU!'); }
          else if (ally(o)) { sf.checkAlarm(); vignette(W); floaty(L, kx, ky - 9, '⚠️ ĐỒNG ĐỘI BỊ CHIẾU', 'red'); }
          else { sf.knock(0.6); floaty(L, kx, ky - 9, `⚠️ CHIẾU ${ctx.nameOf(o)}`, 'red'); }
        }, 200 + n * 260);
      });
    }, 60);
    if (ev.promo) ctx.toast(ev.seat === me ? '👑 Tốt của bạn thành Hậu!' : `👑 ${ctx.nameOf(ev.seat)} phong Hậu!`);
    if (ev.out != null) { ctx.bigText(`${ctx.nameOf(ev.out)} bị loại! 💥`, true); if (ev.out === me) setTimeout(ctx.sfx.sadDrop, 500); }
  }
  if (ev.what === 'mate') { ctx.sfx.gong(); ctx.bigText(`${ctx.nameOf(ev.seat)} bị chiếu hết! 💥`, true); if (ev.seat === ctx.mySeat()) setTimeout(ctx.sfx.sadDrop, 500); }
  if (ev.what === 'start') ctx.toast(ev.team ? `${ctx.nameOf(ev.seat)} đi trước. 2 chọi 2: Đỏ + Vàng đấu Xanh + Lục 🤝` : `${ctx.nameOf(ev.seat)} đi trước. Mỗi người một màu, ăn Vua ai thì người đó bị loại 👑`);
  if (ev.what === 'end') {
    if (ev.team) {
      if (ev.winTeam < 0) { ctx.bigText('Hai đội hoà nhau 🤝', true); return; }
      const mt = ctx.mySeat();
      const mine = mt >= 0 && mt % 2 === ev.winTeam;
      ctx.bigText(mine ? 'Đội bạn thắng! 🎉' : `Đội ${ev.winTeam === 0 ? 'Đỏ + Vàng' : 'Xanh + Lục'} thắng! 🏆`, true);
      if (mt >= 0) (mine ? ctx.sfx.win : ctx.sfx.lose)();
      if (mine) ctx.confetti();
      return;
    }
    if (ev.timeout) { ctx.bigText('Hết nước ăn quân — tính theo quân còn lại', true); return; }
    const me = ev.seat === ctx.mySeat();
    ctx.bigText(me ? 'Bạn thắng! 🎉' : `${ctx.nameOf(ev.seat)} thắng! 🏆`, true);
    (me ? ctx.sfx.win : ctx.sfx.lose)();
    if (me) ctx.confetti();
  }
}
void dark;
