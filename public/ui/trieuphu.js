// Giao diện 💰 Ai Là Triệu Phú: thẻ câu hỏi, 4 đáp án A-B-C-D, quyền trợ giúp 50:50.
import { avaHTML } from '../ava.js';
import { ttlTag } from '../shop.js';

let ui = null;
const LET = ['A', 'B', 'C', 'D'];
const LV = { 1: '🌱 Dễ', 2: '🔥 Vừa', 3: '💎 Khó' };

export function reset() { ui = null; }

function build(board, ctx) {
  board.innerHTML = `
    <div class="db-players tq-players"></div>
    <div class="dh-head"><span class="dh-q tq-q"></span><span class="dh-cat tq-lv"></span><span class="dh-time"><span class="dh-left"></span>s</span></div>
    <div class="tq-card"><div class="tq-text"></div></div>
    <div class="tq-opts"></div>
    <div class="tq-foot"><button class="btn soft tq-50">✂️ 50:50</button><span class="tq-host hidden"><button class="btn soft" data-a="skip">⏭ Qua câu</button><button class="btn soft" data-a="stop">⏹ Kết thúc</button></span></div>`;
  const opts = board.querySelector('.tq-opts');
  for (let i = 0; i < 4; i++) {
    const b = document.createElement('button');
    b.className = 'tq-o'; b.dataset.i = i;
    b.innerHTML = `<b>${LET[i]}</b><span></span>`;
    b.onclick = () => {
      if (b.disabled || !ui || !ui.cur || ui.cur.tp.phase !== 'q' || ui.cur.tp.my != null) return;
      ctx.socket.emit('act', { a: 'pick', i });
      ctx.sfx.select();
    };
    opts.appendChild(b);
  }
  board.querySelector('.tq-50').onclick = () => { ctx.socket.emit('act', { a: '50' }); ctx.sfx.pop(); };
  board.querySelectorAll('.tq-host button').forEach((b) => { b.onclick = () => { ctx.sfx.pop(); ctx.socket.emit('act', { a: b.dataset.a }); }; });
  return {
    board, opts, cur: null, btns: [...opts.querySelectorAll('.tq-o')],
    players: board.querySelector('.tq-players'), q: board.querySelector('.tq-q'), lv: board.querySelector('.tq-lv'),
    time: board.querySelector('.dh-time'), text: board.querySelector('.tq-text'), card: board.querySelector('.tq-card'),
    b50: board.querySelector('.tq-50'), host: board.querySelector('.tq-host'),
  };
}

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const tp = s.tp;
  if (!tp || s.state === 'waiting') { board.className = 'hidden'; board.innerHTML = ''; ui = null; ctx.banner('', false); return; }
  board.className = 'dicebet trieuphu';
  if (!ui || !board.contains(ui.text)) ui = build(board, ctx);
  ui.cur = s;
  const me = s.mySeat;
  const reveal = tp.phase === 'reveal' || s.state === 'ended';

  ui.players.innerHTML = '';
  s.seats.map((p, k) => [p, k]).filter(([p]) => p).sort((a, b) => (tp.score[b[0].id] || 0) - (tp.score[a[0].id] || 0)).forEach(([p, k]) => {
    const d = document.createElement('div');
    const ok = reveal && tp.picks && tp.picks[k] === tp.right;
    d.className = 'db-p' + (k === me ? ' me' : '') + (ok ? ' win' : '');
    const mark = reveal ? (tp.picks && tp.picks[k] != null ? (ok ? '✓ ' : '✗ ') : '– ') : (tp.picked[k] ? '✋ ' : '');
    d.innerHTML = `<span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><span class="bt">${mark}${tp.score[p.id] || 0}đ</span>`;
    d.querySelector('.nm').textContent = p.name;
    ttlTag(d.querySelector('.nm'), p);
    ui.players.appendChild(d);
  });

  ui.q.textContent = `Câu ${tp.q + 1}/${tp.total}`;
  ui.lv.textContent = `${LV[tp.level] || ''} · ${tp.pts}đ`;
  ui.time.classList.toggle('hidden', tp.phase !== 'q');
  if (ui.text.dataset.q !== String(tp.q)) {
    ui.text.dataset.q = tp.q;
    ui.card.classList.remove('pop'); void ui.card.offsetWidth; ui.card.classList.add('pop');
  }
  ui.text.textContent = tp.text;

  ui.btns.forEach((b, i) => {
    b.querySelector('span').textContent = tp.opts[i] ?? '';
    const hid = tp.hidden.includes(i);
    b.classList.toggle('gone', hid && !reveal);
    b.classList.toggle('mine', tp.my === i);
    b.classList.toggle('right', reveal && tp.right === i);
    b.classList.toggle('wrong', reveal && tp.my === i && tp.right !== i);
    b.disabled = reveal || hid || tp.my != null || me < 0 || s.state !== 'playing';
  });
  const can50 = me >= 0 && !tp.used50 && tp.phase === 'q' && tp.my == null;
  ui.b50.classList.toggle('hidden', me < 0);
  ui.b50.disabled = !can50;
  ui.b50.textContent = tp.used50 ? '✂️ 50:50 (đã dùng)' : '✂️ 50:50';
  ui.host.classList.toggle('hidden', s.hostId !== ctx.playerId() || s.state !== 'playing');

  if (s.state !== 'playing') return ctx.banner('', false);
  if (reveal) {
    const g = me >= 0 && tp.gains ? (s.seats[me] ? tp.gains[s.seats[me].id] : 0) : 0;
    ctx.banner(g > 0 ? `🎉 Đúng rồi! +${g} điểm` : `💡 Đáp án: <b>${LET[tp.right]}</b>`, g > 0, true);
  } else if (tp.my != null) ctx.banner('✋ Đã chốt đáp án, chờ mọi người…', true);
  else ctx.banner('💰 Chọn nhanh để được thêm điểm thưởng!', false);
}

export function tick(s, ctx) {
  const el = document.querySelector('.tq-players') && document.querySelector('.dh-left');
  if (el && s.tp && s.tp.phase === 'q') {
    const left = Math.max(0, Math.ceil((s.deadline - ctx.now()) / 1000));
    el.textContent = left;
    el.parentElement.classList.toggle('hurry', left <= 5);
  }
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'tp') return;
  if (ev.what === 'q') ctx.sfx.deal();
  if (ev.what === 'reveal') {
    const me = ctx.mySeat();
    const s = ui && ui.cur;
    const ok = s && s.tp && s.tp.picks && s.tp.picks[me] === ev.right;
    if (ok) { ctx.sfx.coin(); ctx.confetti(); } else ctx.sfx.pass();
  }
}
