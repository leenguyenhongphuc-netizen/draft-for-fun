// Giao diện 🔤 Nối Từ: chữ cần nối to giữa bàn, mạng từng người, lịch sử từ, ô gõ từ.
import { avaHTML } from '../ava.js';
import { ttlTag } from '../shop.js';
import { speak } from '../voice.js';

let ui = null;

export function reset() { ui = null; }

function build(board, ctx) {
  board.innerHTML = `
    <div class="db-players nt-players"></div>
    <div class="nt-head"><span class="nt-count"></span><button class="nt-read" type="button" title="Đọc từ lên"></button><span class="nt-time"><span class="nt-left"></span>s</span></div>
    <div class="nt-need"><small>Bắt đầu bằng</small><b></b></div>
    <div class="nt-last"></div>
    <div class="nt-log"></div>`;
  const box = ctx.$('#stageMine');
  box.innerHTML = '';
  const form = document.createElement('form');
  form.className = 'nt-form';
  form.innerHTML = '<input type="text" autocomplete="off" autocapitalize="off" enterkeyhint="send" maxlength="40" placeholder="Gõ từ 2 chữ…"><button class="btn pink" type="submit">Gửi</button>';
  const input = form.querySelector('input');
  form.onsubmit = (e) => {
    e.preventDefault();
    const t = input.value.trim();
    if (!t) return;
    ctx.socket.emit('act', { a: 'word', text: t });
    input.value = '';
    ctx.sfx.pop();
  };
  const give = document.createElement('div');
  give.className = 'db-chips nt-btns';
  give.innerHTML = '<button class="btn soft" data-a="giveup">🏳️ Bỏ cuộc</button><button class="btn soft host-only" data-a="stop">⏹ Kết thúc</button>';
  give.querySelectorAll('button').forEach((b) => { b.onclick = () => { ctx.sfx.pop(); ctx.socket.emit('act', { a: b.dataset.a }); }; });
  const rd = board.querySelector('.nt-read');
  const paint = () => { rd.textContent = ctx.store.get('ntRead', true) ? '🗣️ Đọc: bật' : '🔇 Đọc: tắt'; };
  rd.onclick = () => { ctx.store.set('ntRead', !ctx.store.get('ntRead', true)); paint(); ctx.sfx.pop(); };
  paint();
  const vote = document.createElement('div');
  vote.className = 'nt-vote hidden';
  vote.innerHTML = '<div class="nt-vq"></div><div class="nt-vb"><button class="btn pink" data-ok="1">👍 Đúng</button><button class="btn soft" data-ok="0">👎 Sai chính tả</button></div>';
  vote.querySelectorAll('button').forEach((b) => { b.onclick = () => { ctx.sfx.pop(); ctx.socket.emit('act', { a: 'vote', ok: b.dataset.ok === '1' }); }; });
  box.append(vote, form, give);
  return {
    board, box, form, input, give, vote,
    players: board.querySelector('.nt-players'), count: board.querySelector('.nt-count'), need: board.querySelector('.nt-need b'),
    last: board.querySelector('.nt-last'), log: board.querySelector('.nt-log'), time: board.querySelector('.nt-time'),
  };
}

const hearts = (n) => '❤️'.repeat(Math.max(0, n)) + '🖤'.repeat(Math.max(0, 3 - Math.max(0, n)));

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const nt = s.nt;
  if (!nt || s.state === 'waiting') { board.className = 'hidden'; board.innerHTML = ''; if (ui) ui.box.innerHTML = ''; ui = null; ctx.banner('', false); return; }
  board.className = 'dicebet noitu';
  if (!ui || !board.contains(ui.need) || !ui.box.contains(ui.form)) ui = build(board, ctx);
  const me = s.mySeat;
  const isHost = s.hostId === ctx.playerId();

  // Người chơi + mạng
  ui.players.innerHTML = '';
  s.seats.forEach((p, k) => {
    if (!p) return;
    const out = nt.out.includes(k);
    const d = document.createElement('div');
    d.className = 'db-p' + (k === me ? ' me' : '') + (k === nt.turn && nt.phase === 'turn' ? ' dealer' : '') + (out ? ' lose' : '');
    d.innerHTML = `<span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><span class="bt">${out ? '💀' : hearts(nt.lives[k])}</span>`;
    d.querySelector('.nm').textContent = p.name;
    ttlTag(d.querySelector('.nm'), p);
    ui.players.appendChild(d);
  });

  ui.count.textContent = `🔤 ${nt.count} từ · ${nt.len ? nt.len + ' chữ' : '2–4 chữ'}`;
  ui.input.placeholder = nt.len ? `Gõ từ ${nt.len} chữ…` : 'Gõ từ 2–4 chữ…';
  ui.need.textContent = nt.need.toUpperCase();
  ui.last.textContent = nt.last ? `Từ trước: ${nt.last}` : '';
  ui.time.classList.toggle('hidden', nt.phase !== 'turn' && !nt.vote);

  // Lịch sử từ gần nhất
  ui.log.innerHTML = '';
  nt.log.slice(0, 6).forEach((l) => {
    const r = document.createElement('div');
    const p = s.seats[l.seat];
    r.className = 'nt-l' + (l.seat === me ? ' mine' : '');
    r.textContent = p ? `${p.avatar} ${p.name}: ${l.text}` : `🎲 ${l.text}`;
    ui.log.appendChild(r);
  });

  const myTurn = s.state === 'playing' && nt.phase === 'turn' && nt.turn === me;
  const nv = nt.vote;
  const canVote = !!nv && me >= 0 && nv.voters.includes(me) && nv.mine == null;
  ui.vote.classList.toggle('hidden', !canVote);
  if (nv) ui.vote.querySelector('.nt-vq').textContent = `${s.seats[nv.seat] ? s.seats[nv.seat].name : 'Bạn ấy'} gõ “${nv.text}” — có đúng không?`;
  ui.form.classList.toggle('hidden', !myTurn);
  ui.give.classList.toggle('hidden', !(s.state === 'playing' && nt.phase === 'turn' && (myTurn || isHost)));
  ui.give.querySelector('.host-only').classList.toggle('hidden', !isHost);
  ui.give.querySelector('[data-a=giveup]').classList.toggle('hidden', !myTurn);
  if (myTurn) setTimeout(() => ui && ui.input.focus({ preventScroll: true }), 50);

  if (s.state !== 'playing') return ctx.banner('', false);
  if (nv) {
    if (nv.seat === me) return ctx.banner(`⏳ Đang chờ cả phòng duyệt “${nv.text}”…`, true);
    return ctx.banner(canVote ? `🗳️ Bình chọn: “${nv.text}” có đúng không?` : '✅ Đã chọn, chờ mọi người…', canVote, true);
  }
  if (nt.phase === 'done') return ctx.banner(`🏆 ${s.seats[nt.winner] ? s.seats[nt.winner].name : 'Ai đó'} thắng! Còn nguyên mạng`, true);
  if (myTurn) ctx.banner(`✨ Tới lượt bạn! Từ bắt đầu bằng "${nt.need}"`, true, true);
  else if (me >= 0 && nt.out.includes(me)) ctx.banner('💀 Bạn hết mạng rồi, ngồi xem nha', false);
  else {
    const t = s.seats[nt.turn];
    ctx.banner(t ? `⏳ Chờ ${t.avatar} ${t.name} nói từ "${nt.need}"…` : '', false, true);
  }
}

export function tick(s, ctx) {
  const el = document.querySelector('.nt-left');
  if (el && s.nt && s.nt.phase === 'turn') {
    const left = Math.max(0, Math.ceil((s.deadline - ctx.now()) / 1000));
    el.textContent = left;
    el.parentElement.classList.toggle('hurry', left <= 5);
  }
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'nt') return;
  if (ev.what === 'ok') { ctx.sfx.select(); if (ctx.store.get('ntRead', true)) speak(ev.text); }
  if (ev.what === 'lose') {
    ctx.sfx.pass();
    ctx.toast(`${ctx.nameOf(ev.seat)} ${ev.reason} · còn ${ev.lives} mạng`);
    if (ev.seat === ctx.mySeat()) ctx.sfx.thunder(0.6);
  }
  if (ev.what === 'vote') ctx.toast(`🗳️ ${ctx.nameOf(ev.seat)} gõ từ lạ: “${ev.text}” — cả phòng duyệt nha`);
  if (ev.what === 'voted') ctx.toast(ev.ok ? `✅ “${ev.text}” được duyệt (${ev.yes}–${ev.no})` : `🚫 “${ev.text}” bị bác (${(ev.noSeats || []).map((k) => ctx.nameOf(k)).join(', ')} bấm Sai)`);
  if (ev.what === 'out') { ctx.bigText(`💀 ${ctx.nameOf(ev.seat)} hết mạng!`, false); }
}
