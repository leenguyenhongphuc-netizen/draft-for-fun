// Giao diện 🐊 Cá Sấu Cắn Tay: miệng cá sấu 24 nút bấm, bẫy ẩn, bài kỹ năng, hoạt cảnh cắn tay.
import { avaHTML } from '../ava.js';
import { ttlTag } from '../shop.js';
import { CARDS } from '../game/casau.js';
import { create as create3d } from './casau3d.js';

let ui = null, cur = null, targeting = false, flash = null, flashTimer = 0, armed = -1, ctl3 = null, ctlFail = false;

export function reset() { if (ctl3) { ctl3.dispose(); ctl3 = null; } ui = null; cur = null; targeting = false; flash = null; clearTimeout(flashTimer); }

function pressKey(ctx, i) {
  const s = cur, cs = s.cs;
  if (s.state !== 'playing' || s.turn !== s.mySeat) { ctx.toast(s.mySeat >= 0 && cs.alive[s.mySeat] ? 'Chưa tới lượt bạn nha ⏳' : 'Bạn đang xem thôi nha 👀'); return; }
  if (cs.pause) { ctx.toast('Đợi cá sấu há miệng lại đã 🐊'); return; }
  if (cs.pressed[i]) return;
  if (cs.peek.includes(i) && armed !== i) { armed = i; ctx.sfx.error(); ctx.toast('Nút này là BẪY bạn đã soi thấy! Chạm lần nữa nếu vẫn muốn bấm 😱'); return; }
  armed = -1;
  ctx.sfx.select();
  ctx.socket.emit('act', { a: 'press', i });
}

const want3d = () => !!(cur && cur.settings && cur.settings.cs3d !== false);   // luật phòng do chủ phòng chọn

function sync3d(ctx) {
  const s = cur, cs = s.cs, host = ui.board.querySelector('.cs3-host');
  const on = want3d() && !ctlFail;
  ui.croc.classList.toggle('m3d', on);
  if (!on) { if (ctl3) { ctl3.dispose(); ctl3 = null; } return; }
  if (ctl3 && !host.contains(ctl3.canvas)) { ctl3.dispose(); ctl3 = null; }
  if (!ctl3) {
    try { ctl3 = create3d(host, { onPick: (i) => { if (cur && cur.cs) pressKey(ctx, i); } }); }
    catch (e) { ctlFail = true; ui.croc.classList.remove('m3d'); ctx.toast('Máy không chạy được 3D, dùng bàn 2D nha'); return; }
  }
  const myTurn = s.state === 'playing' && s.turn === s.mySeat && !cs.pause;
  const players = s.seats.map((p, k) => p && p.inGame ? { seat: k, name: p.name, avatar: p.avatar, hands: cs.hands[k], alive: cs.alive[k], me: k === s.mySeat } : null).filter(Boolean);
  ctl3.setState({ pressed: cs.pressed, peek: cs.peek, flash, glow: myTurn, scared: cs.scared, players, active: s.state === 'playing' ? s.turn : -1 });
}

function build(board, ctx) {
  board.innerHTML = `
    <div class="cs-top"><span class="cs-round"></span><span class="cs-time hidden"><span class="cs-left"></span>s</span></div>
    <div class="cs-players"></div>
    <div class="cs-croc">
      <div class="cs-jaw up"><i class="cs-eye l"></i><i class="cs-eye r"></i></div>
      <div class="cs3-host"></div>
      <div class="cs-mouth"><div class="cs-grid"></div></div>
      <div class="cs-pop"></div>
      <div class="cs-jaw down"></div>
    </div>
    <div class="cs-meter"><div class="cs-bar"><i></i></div><span class="cs-mtxt"></span></div>
    <div class="cs-cardhead"></div>
    <div class="cs-cards"></div>`;
  const grid = board.querySelector('.cs-grid');
  const btns = [];
  for (let i = 0; i < 24; i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cs-b'; b.dataset.i = i; b.textContent = i + 1;
    grid.appendChild(b); btns.push(b);
  }
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.cs-b');
    if (!b || !cur) return;
    if (cur.settings && cur.settings.cs3d !== false && ctl3) return;
    pressKey(ctx, +b.dataset.i);
    if (cur.state === 'playing' && cur.turn === cur.mySeat && !cur.cs.pause) b.classList.add('pending');
  });
  return {
    board, btns, grid, croc: board.querySelector('.cs-croc'), round: board.querySelector('.cs-round'), time: board.querySelector('.cs-time'),
    players: board.querySelector('.cs-players'), bar: board.querySelector('.cs-bar i'), mtxt: board.querySelector('.cs-mtxt'),
    head: board.querySelector('.cs-cardhead'), cards: board.querySelector('.cs-cards'), pop: board.querySelector('.cs-pop'),
  };
}

const handsHTML = (n) => '<span class="hd">' + [0, 1].map((k) => (k < n ? '✋' : '🩹')).join('') + '</span>';

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const cs = s.cs;
  cur = s;
  if (!cs || s.state === 'waiting') { board.className = 'hidden'; board.innerHTML = ''; ui = null; ctx.banner('', false, true); return; }
  board.className = 'dicebet casau';
  if (!ui || !board.contains(ui.grid)) ui = build(board, ctx);
  const me = s.mySeat;
  const playing = s.state === 'playing';
  const myTurn = playing && s.turn === me && !cs.pause;
  if (!myTurn || !cs.cards.includes('point')) targeting = false;

  ui.round.textContent = `Vòng ${cs.round} · cá sấu đã cắn ${cs.bites} lần`;
  ui.time.classList.toggle('hidden', !(playing && !cs.pause));

  // Người chơi
  ui.players.innerHTML = '';
  s.seats.forEach((p, k) => {
    if (!p || !p.inGame) return;
    const alive = cs.alive[k];
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'cs-p' + (playing && s.turn === k ? ' active' : '') + (k === me ? ' me' : '') + (!alive ? ' ghost' : '') + (targeting && alive && k !== me ? ' pick' : '');
    d.innerHTML = `<span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span>${alive ? handsHTML(cs.hands[k]) : '<span class="hd">👻</span>'}<em>🃏${cs.cardN[k]}</em>`;
    const nm = d.querySelector('.nm'); nm.textContent = p.name + (k === me ? ' (bạn)' : '');
    ttlTag(nm, p);
    d.onclick = () => {
      if (!targeting || !alive || k === me) return;
      targeting = false; ctx.sfx.select();
      ctx.socket.emit('act', { a: 'card', c: 'point', to: k });
    };
    ui.players.appendChild(d);
  });

  // Nút
  const known = new Set(cs.peek);
  cs.pressed.forEach((v, i) => {
    const b = ui.btns[i];
    const cls = 'cs-b' + (v ? ' done' : '') + (known.has(i) && !v ? ' trap' : '') + (flash && flash.has(i) ? ' boom' : '') + (cs.last && cs.last.i === i && !cs.last.trap && v ? ' last' : '') + (myTurn ? ' can' : '');
    if (b.className !== cls) b.className = cls;
    const txt = flash && flash.has(i) ? '🪤' : known.has(i) && !v ? '🪤' : v ? '✓' : String(i + 1);
    if (b.textContent !== txt) b.textContent = txt;
  });

  sync3d(ctx);

  // Thang nguy hiểm: số bẫy / số nút còn lại
  const danger = cs.unpressed ? Math.min(1, cs.traps / cs.unpressed) : 1;
  ui.bar.style.width = Math.round(danger * 100) + '%';
  ui.bar.style.background = danger < 0.2 ? '#3fc97f' : danger < 0.35 ? '#ffb300' : '#ff4d5e';
  ui.mtxt.textContent = `Nguy hiểm ${Math.round(danger * 100)}% · ${cs.traps} bẫy / ${cs.unpressed} nút còn lại`;
  ui.croc.classList.toggle('scared', cs.scared);

  // Bài kỹ năng
  const alive = me >= 0 && cs.alive[me];
  ui.head.textContent = me < 0 ? '👀 Bạn đang xem' : alive ? '🃏 Bài của bạn (chạm để dùng)' : '👻 Bạn là hồn ma: vẫn hù được người sống';
  ui.cards.innerHTML = '';
  cs.cards.forEach((c) => {
    const def = CARDS[c];
    const b = document.createElement('button');
    b.type = 'button';
    const usable = playing && !cs.pause && (def.own ? myTurn && cs.used < 2 : s.turn !== me && cs.alive[s.turn]);
    b.className = 'cs-card' + (usable ? ' ok' : '') + (def.own ? ' own' : ' bad') + (targeting && c === 'point' ? ' sel' : '');
    b.innerHTML = `<b>${def.icon}</b><span>${def.name}</span><small>${def.desc}</small>`;
    b.onclick = () => {
      if (!usable) {
        ctx.toast(def.own ? (myTurn ? 'Hết lượt dùng bài rồi' : 'Bài này dùng ở lượt của bạn') : 'Bài này dùng lúc người khác đang bấm');
        return;
      }
      ctx.sfx.pop();
      if (c === 'point') { targeting = !targeting; ctx.toast(targeting ? 'Chạm vào người bạn muốn bắt bấm thay 🎯' : 'Thôi không chỉ định nữa'); ctx.rerender(); return; }
      ctx.socket.emit('act', { a: 'card', c });
    };
    ui.cards.appendChild(b);
  });
  if (!cs.cards.length) ui.cards.innerHTML = '<div class="cs-nocard">Hết bài rồi! Sau mỗi cú cắn sẽ được rút thêm 🃏</div>';

  // Dòng trạng thái
  if (!playing) ctx.banner('', false);
  else if (cs.pause) ctx.banner('🐊 Cá sấu đang xếp lại miệng…', false);
  else if (myTurn) ctx.banner(targeting ? '🎯 Chạm vào người cần chỉ định' : '✨ Tới lượt bạn · đưa tay bấm 1 nút!', true);
  else { const t = s.seats[s.turn]; ctx.banner(t ? `😰 ${t.avatar} ${t.name} đang đưa tay vào miệng cá sấu…` : '', false); }
  tick(s, ctx);
}

export function tick(s, ctx) {
  const el = document.querySelector('.cs-left');
  if (el && s.cs && s.state === 'playing' && s.deadline) {
    const left = Math.max(0, Math.ceil((s.deadline - ctx.now()) / 1000));
    el.textContent = left; el.parentElement.classList.toggle('hurry', left <= 5);
  }
}

const popText = (t) => {
  if (!ui) return;
  ui.pop.textContent = t; ui.pop.classList.remove('go'); void ui.pop.offsetWidth; ui.pop.classList.add('go');
};

export function onEvent(ev, ctx) {
  if (ev.kind !== 'cs') return;
  const me = ctx.mySeat();
  if (ev.what === 'start') ctx.toast(`${ctx.nameOf(ev.first)} bấm đầu tiên 🐊`);
  else if (ev.what === 'press') {
    if (ctl3) ctl3.hand(ev.i, ev.seat, ev.trap);
    if (!ev.trap) { if (ev.seat !== me) ctx.sfx.select(); popText('Hú hồn! An toàn 😮‍💨'); }
  }
  else if (ev.what === 'bite') {
    const lag = ctl3 ? 700 : 0;   // 3D: đợi tay thò vào và hàm sập xuống rồi mới báo
    setTimeout(() => {
      ctx.sfx.slam(1.3); setTimeout(() => ctx.sfx.sadDrop(), 250);
      ctx.shake();
      if (ui) { ui.croc.classList.remove('chomp'); void ui.croc.offsetWidth; ui.croc.classList.add('chomp'); }
      flash = new Set(ev.traps);
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => { flash = null; ctx.rerender(); }, 2200);
      ctx.rerender();
      popText(ev.out ? 'CẮN CẢ 2 TAY! 👻' : 'GẸT! 🩹');
      const who = ctx.nameOf(ev.seat);
      ctx.bigText(ev.seat === me ? (ev.out ? 'Bạn mất cả 2 tay! 👻' : 'Bạn bị cắn mất 1 tay! 🩹') : ev.out ? `${who} thành hồn ma! 👻` : `${who} bị cắn 1 tay! 🐊`, false);
    }, lag);
  } else if (ev.what === 'card') {
    const def = CARDS[ev.c];
    if (!def) return;
    ctx.sfx.whoosh();
    const who = ev.seat === me ? 'Bạn' : ctx.nameOf(ev.seat);
    if (ev.c === 'scare') { popText('😱 Hù!'); ctx.bigText(ev.to === me ? `${who} hù bạn! 😱` : `${who} hù ${ctx.nameOf(ev.to)} 😱`, false); }
    else if (ev.c === 'trap') { popText('🪤 +1 bẫy'); ctx.toast(`${ev.ghost ? '👻 ' : ''}${who} gài thêm 1 bẫy 🪤`); }
    else if (ev.c === 'defuse') { popText('🧯 −1 bẫy'); ctx.toast(`${who} gỡ bớt 1 bẫy 🧯`); }
    else if (ev.c === 'point') ctx.toast(`${who} chỉ định ${ev.to === me ? 'BẠN' : ctx.nameOf(ev.to)} bấm thay 🎯`);
    else if (ev.c === 'peek') ctx.toast(`${who} đang soi bẫy 🔍`);
  } else if (ev.what === 'end') {
    const win = ev.winner === me;
    (win ? ctx.sfx.win : ctx.sfx.lose)();
    ctx.bigText(win ? 'Bạn sống sót! 🏆' : `${ctx.nameOf(ev.winner)} sống sót! 🏆`, true);
    if (win) ctx.confetti();
  }
}
