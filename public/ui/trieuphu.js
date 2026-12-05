// Giao diện 💰 Ai Là Triệu Phú: ghế nóng, thang giải thưởng 15 bậc có mốc, 4 quyền trợ giúp, dừng cuộc chơi.
import { avaHTML } from '../ava.js';
import { ttlTag } from '../shop.js';
import { speak } from '../voice.js';
import { PRIZES, SAFE, fmtMoney, securedOf, fallbackOf } from '../game/trieuphu.js';

let ui = null;
let sel = null;          // đáp án đang chọn (chưa chốt) của người ngồi ghế nóng
let selQ = -1;
const LET = ['A', 'B', 'C', 'D'];
const LV = { 1: 'Câu hỏi dễ', 2: 'Câu hỏi vừa', 3: 'Câu hỏi khó' };
const HELPS = [
  { k: 'f5', ic: '✂️', name: '50:50', act: 'f5' },
  { k: 'call', ic: '📞', name: 'Gọi người thân', act: 'call' },
  { k: 'aud', ic: '👥', name: 'Hỏi khán giả', act: 'aud' },
  { k: 'exp', ic: '🎓', name: 'Tư vấn tại chỗ', act: 'exp' },
];
const money = (n) => fmtMoney(n) + 'đ';

/** Đọc câu hỏi + 4 đáp án như MC */
function readQ(tp) {
  if (!tp || !tp.opts || tp.qi == null) return;
  speak(`Câu số ${tp.qi + 1}. ${tp.text}. ${tp.opts.map((o, i) => `${LET[i]}: ${o}`).join('. ')}.`);
}

export function reset() { ui = null; sel = null; selQ = -1; }

function build(board, ctx) {
  board.innerHTML = `
    <div class="db-players mt-players"></div>
    <div class="mt-bar"><span class="mt-qn"></span><span class="mt-lv"></span><span class="mt-time hidden"><span class="mt-left"></span>s</span><button class="mt-read" type="button"></button><button class="mt-ladder-btn" type="button">🏆 Thang</button></div>
    <div class="mt-ladder hidden"></div>
    <div class="mt-helps"></div>
    <div class="mt-panel hidden"></div>
    <div class="mt-q"><div class="mt-text"></div></div>
    <div class="mt-opts"></div>
    <div class="mt-foot"><button class="btn pink mt-lock hidden" type="button">🔒 Chốt đáp án</button><button class="btn soft mt-stop hidden" type="button"></button><span class="mt-host hidden"><button class="btn soft" data-a="skip">⏭ Qua lượt</button><button class="btn soft" data-a="end">⏹ Kết thúc</button></span></div>`;
  const helps = board.querySelector('.mt-helps');
  HELPS.forEach((h) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mt-h'; b.dataset.k = h.k; b.title = h.name;
    b.innerHTML = `<i>${h.ic}</i><small>${h.name}</small>`;
    b.onclick = () => { if (b.disabled) return; ctx.sfx.pop(); ctx.socket.emit('act', { a: h.act }); };
    helps.appendChild(b);
  });
  const opts = board.querySelector('.mt-opts');
  for (let i = 0; i < 4; i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mt-o'; b.dataset.i = i;
    b.innerHTML = `<b>${LET[i]}:</b><span></span>`;
    b.onclick = () => {
      if (b.disabled || !ui || !ui.cur) return;
      const tp = ui.cur.tp;
      if (tp.phase !== 'q') return;
      if (ui.cur.mySeat === tp.hot) { sel = i; selQ = tp.qi; ctx.sfx.select(); render(ui.cur, null, ctx); }
    };
    opts.appendChild(b);
  }
  board.querySelector('.mt-lock').onclick = () => {
    if (!ui || !ui.cur || sel == null) return;
    ctx.socket.emit('act', { a: 'pick', i: sel }); ctx.sfx.select();
  };
  board.querySelector('.mt-stop').onclick = () => {
    if (!ui || !ui.cur) return;
    const tp = ui.cur.tp;
    if (!confirm(`Dừng cuộc chơi và nhận ${money(securedOf(tp.qi))}?`)) return;
    ctx.socket.emit('act', { a: 'stop' }); ctx.sfx.coin();
  };
  const rd = board.querySelector('.mt-read');
  const paintRd = () => { rd.textContent = ctx.store.get('tpRead', true) ? '🗣️ Đọc' : '🔇 Tắt'; };
  paintRd();
  rd.onclick = () => { const on = !ctx.store.get('tpRead', true); ctx.store.set('tpRead', on); paintRd(); ctx.sfx.pop(); if (on && ui && ui.cur) readQ(ui.cur.tp); };
  board.querySelector('.mt-ladder-btn').onclick = () => board.querySelector('.mt-ladder').classList.toggle('hidden');
  board.querySelectorAll('.mt-host button').forEach((b) => { b.onclick = () => { ctx.sfx.pop(); ctx.socket.emit('act', { a: b.dataset.a }); }; });
  return {
    board, cur: null, btns: [...opts.querySelectorAll('.mt-o')], helps: [...helps.children],
    players: board.querySelector('.mt-players'), qn: board.querySelector('.mt-qn'), lv: board.querySelector('.mt-lv'),
    time: board.querySelector('.mt-time'), text: board.querySelector('.mt-text'), card: board.querySelector('.mt-q'),
    ladder: board.querySelector('.mt-ladder'), panel: board.querySelector('.mt-panel'),
    lock: board.querySelector('.mt-lock'), stop: board.querySelector('.mt-stop'), host: board.querySelector('.mt-host'),
  };
}

function ladderHTML(qi, over) {
  let h = '';
  for (let i = PRIZES.length - 1; i >= 0; i--) {
    const cls = ['mt-step', SAFE.includes(i) ? 'safe' : '', i === qi && !over ? 'now' : '', i < qi ? 'past' : ''].join(' ');
    h += `<div class="${cls}"><b>${i + 1}</b><span>${money(PRIZES[i])}</span></div>`;
  }
  return h;
}

function panelHTML(tp, s, me) {
  const h = tp.help || {};
  const out = [];
  if (h.call) {
    if (h.call.pending) out.push(`<div class="mt-pn">📞 Đang gọi cho <b>${esc(h.call.name)}</b>… chờ bạn ấy trả lời nha</div>`);
    else if (h.call.silent) out.push(`<div class="mt-pn">📞 <b>${esc(h.call.name)}</b> không kịp trả lời 😅</div>`);
    else if (h.call.ans != null) out.push(`<div class="mt-pn">📞 <b>${esc(h.call.name)}</b>: “Mình nghĩ là đáp án <b>${LET[h.call.ans]}</b>.”</div>`);
  }
  if (h.aud) {
    if (h.aud.pending) out.push(`<div class="mt-pn">👥 Khán giả đang bình chọn… (${h.aud.n} phiếu)</div>`);
    else if (h.aud.pct) out.push(`<div class="mt-pn mt-aud">${h.aud.pct.map((p, i) => `<div class="mt-bar-c"><i style="height:${Math.max(3, p)}%"></i><em>${p}%</em><b>${LET[i]}</b></div>`).join('')}</div>`);
  }
  if (h.exp) out.push(`<div class="mt-pn">🎓 ${h.exp.says.map((e) => `${e.name}: <b>${LET[e.ans]}</b>`).join(' · ')}</div>`);
  return out.join('');
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const tp = s.tp;
  if (!tp || s.state === 'waiting') { board.className = 'hidden'; board.innerHTML = ''; ui = null; sel = null; ctx.banner('', false, true); return; }
  board.className = 'dicebet trieuphu';
  if (!ui || !board.contains(ui.text)) ui = build(board, ctx);
  ui.cur = s;
  const me = s.mySeat;
  const ended = s.state !== 'playing' || tp.phase === 'end';
  const hotP = tp.hot >= 0 ? s.seats[tp.hot] : null;
  const isHot = !ended && me >= 0 && me === tp.hot;
  const hasQ = tp.qi != null && tp.opts && !ended;
  const reveal = hasQ && (tp.phase === 'reveal' || tp.phase === 'between');
  if (tp.qi !== selQ) { sel = null; selQ = tp.qi; }
  if (tp.phase !== 'q' && tp.phase !== 'intro') { if (tp.locked != null) sel = tp.locked; }

  // Người chơi + tiền đã nhận
  ui.players.innerHTML = '';
  tp.order.forEach((k) => {
    const p = s.seats[k]; if (!p) return;
    const d = document.createElement('div');
    const got = tp.prize[p.id];
    d.className = 'db-p' + (k === me ? ' me' : '') + (k === tp.hot && !ended ? ' dealer' : '') + (got != null ? ' win' : '');
    d.innerHTML = `<span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><span class="bt">${k === tp.hot && !ended ? '🎤' : got != null ? money(got) : '…'}</span>`;
    d.querySelector('.nm').textContent = p.name;
    ttlTag(d.querySelector('.nm'), p);
    ui.players.appendChild(d);
  });

  ui.board.classList.toggle('mt-intro', !hasQ);
  ui.qn.textContent = hasQ ? `Câu ${tp.qi + 1}/${tp.total} · ${money(PRIZES[tp.qi])}` : (ended ? 'Kết thúc' : 'Chuẩn bị…');
  ui.lv.textContent = hasQ ? LV[tp.level] : '';
  ui.time.classList.toggle('hidden', !(hasQ && tp.phase === 'q'));
  ui.ladder.innerHTML = ladderHTML(hasQ ? tp.qi : -1, ended);
  ui.text.textContent = hasQ ? tp.text : (hotP ? `🎤 ${hotP.name} sắp ngồi vào ghế nóng!` : '💰 Ai Là Triệu Phú');
  if (hasQ && ui.text.dataset.q !== `${tp.oi}:${tp.qi}:${tp.hot}`) {
    ui.text.dataset.q = `${tp.oi}:${tp.qi}:${tp.hot}`;
    ui.card.classList.remove('pop'); void ui.card.offsetWidth; ui.card.classList.add('pop');
    if (ctx.store.get('tpRead', true) && tp.phase === 'q') readQ(tp);
  }

  // Đáp án
  ui.btns.forEach((b, i) => {
    b.querySelector('span').textContent = hasQ ? (tp.opts[i] ?? '') : '';
    const hid = hasQ && tp.hidden.includes(i);
    const picked = hasQ && (tp.locked === i || (isHot && tp.phase === 'q' && sel === i));
    b.classList.toggle('gone', hid);
    b.classList.toggle('mine', picked && !reveal);
    b.classList.toggle('lockd', hasQ && tp.locked === i && tp.phase === 'lock');
    b.classList.toggle('right', reveal && tp.right === i);
    b.classList.toggle('wrong', reveal && tp.locked === i && tp.right !== i);
    b.disabled = !hasQ || tp.phase !== 'q' || hid || !isHot;
  });

  // Quyền trợ giúp
  const canQ = isHot && hasQ && tp.phase === 'q';
  const waiting = hasQ && tp.help && ((tp.help.aud && tp.help.aud.pending) || (tp.help.call && tp.help.call.pending));
  ui.helps.forEach((b) => {
    const used = hasQ && tp.used && tp.used[b.dataset.k];
    b.classList.toggle('used', !!used);
    b.disabled = !canQ || !!used || !!waiting;
  });
  ui.helps.forEach((b) => b.classList.toggle('hidden', !hasQ));

  // Bảng kết quả trợ giúp + khán giả bình chọn / người thân trả lời
  let ph = hasQ ? panelHTML(tp, s, me) : '';
  const h = hasQ && tp.help;
  if (hasQ && me >= 0 && !isHot && tp.phase === 'q' && h) {
    if (h.call && h.call.askedMe) ph += `<div class="mt-pn mt-ask">📞 <b>${esc(hotP ? hotP.name : '')}</b> đang gọi cho bạn! Theo bạn đáp án nào đúng?<div class="mt-vote">${LET.map((l, i) => `<button type="button" data-adv="${i}"${tp.hidden.includes(i) ? ' disabled' : ''}>${l}</button>`).join('')}</div></div>`;
    if (h.aud && h.aud.pending && !h.aud.voted) ph += `<div class="mt-pn mt-ask">👥 Bạn là khán giả — bình chọn đáp án nào đúng nè!<div class="mt-vote">${LET.map((l, i) => `<button type="button" data-vote="${i}"${tp.hidden.includes(i) ? ' disabled' : ''}>${l}</button>`).join('')}</div></div>`;
    if (h.aud && h.aud.pending && h.aud.voted) ph += '<div class="mt-pn">✅ Bạn đã bình chọn rồi, chờ kết quả…</div>';
  }
  ui.panel.innerHTML = ph;
  ui.panel.classList.toggle('hidden', !ph);
  ui.panel.querySelectorAll('[data-vote]').forEach((b) => { b.onclick = () => { ctx.sfx.select(); ctx.socket.emit('act', { a: 'vote', i: Number(b.dataset.vote) }); }; });
  ui.panel.querySelectorAll('[data-adv]').forEach((b) => { b.onclick = () => { ctx.sfx.select(); ctx.socket.emit('act', { a: 'advise', i: Number(b.dataset.adv) }); }; });

  // Nút chốt / dừng
  ui.lock.classList.toggle('hidden', !(canQ && sel != null && !waiting));
  ui.lock.textContent = sel != null ? `🔒 Chốt đáp án ${LET[sel]}` : '🔒 Chốt đáp án';
  ui.stop.classList.toggle('hidden', !canQ);
  if (canQ) ui.stop.textContent = `🛑 Dừng · nhận ${money(securedOf(tp.qi))}`;
  ui.host.classList.toggle('hidden', s.hostId !== ctx.playerId() || s.state !== 'playing');

  // Thông báo
  if (ended) return ctx.banner('', false, true);
  const nm = hotP ? esc(hotP.name) : 'Bạn';
  if (tp.phase === 'intro') return ctx.banner(`🎤 ${isHot ? 'Đến lượt bạn' : nm} ngồi vào ghế nóng!`, false, true);
  if (tp.phase === 'between') {
    const r = tp.result || {};
    const txt = r.why === 'win' ? `🏆 ${nm} trở thành TRIỆU PHÚ! Mang về ${money(r.amount)}` : r.why === 'wrong' ? `😢 ${nm} trả lời sai, ra về với ${money(r.amount)}` : r.why === 'timeout' ? `⏰ ${nm} hết giờ, nhận ${money(r.amount)}` : `🛑 ${nm} dừng cuộc chơi, mang về ${money(r.amount)}`;
    return ctx.banner(txt, r.why === 'win' || r.why === 'stop', true);
  }
  if (tp.phase === 'lock') return ctx.banner(`🔒 ${nm} chốt đáp án ${LET[tp.locked]}… hồi hộp quá!`, false, true);
  if (tp.phase === 'reveal') return ctx.banner(tp.ok ? `✅ Chính xác! ${isHot ? 'Bạn' : nm} có ${money(PRIZES[tp.qi])}` : `❌ Rất tiếc, đáp án đúng là <b>${LET[tp.right]}</b>`, !!tp.ok, true);
  if (waiting) return ctx.banner('⏳ Đang chờ trợ giúp…', false, true);
  if (isHot) {
    const safe = fallbackOf(tp.qi);
    return ctx.banner(sel == null ? `💰 Chọn đáp án · sai sẽ về ${money(safe)}` : `Chắc chưa? Bấm “Chốt đáp án ${LET[sel]}” nha`, false, true);
  }
  ctx.banner(`👀 Khán giả: xem ${nm} chơi · ${money(PRIZES[tp.qi])}`, false, true);
}

export function tick(s, ctx) {
  const el = document.querySelector('.mt-left');
  if (el && s.tp && s.tp.phase === 'q' && s.deadline) {
    const left = Math.max(0, Math.ceil((s.deadline - ctx.now()) / 1000));
    el.textContent = left;
    el.parentElement.classList.toggle('hurry', left <= 10);
  }
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'tp') return;
  const me = ctx.mySeat();
  if (ev.what === 'turn') { ctx.sfx.deal(); ctx.bigText(`🎤 ${ctx.nameOf(ev.seat)} vào ghế nóng!`, false); }
  if (ev.what === 'q') ctx.sfx.deal();
  if (ev.what === 'lock') ctx.sfx.select();
  if (ev.what === 'reveal') {
    if (ev.ok) { ctx.sfx.coin(); if (ev.seat === me) ctx.confetti(); } else { ctx.sfx.pass(); if (ev.seat === me) ctx.shake(); }
  }
  if (ev.what === 'help') ctx.toast(`${{ f5: '✂️ 50:50', call: '📞 Gọi điện thoại cho người thân', aud: '👥 Hỏi ý kiến khán giả', exp: '🎓 Tư vấn tại chỗ' }[ev.key]} — ${ctx.nameOf(ev.seat)} dùng quyền trợ giúp`);
  if (ev.what === 'runend') {
    if (ev.why === 'win') { ctx.bigText(`🏆 ${ctx.nameOf(ev.seat)} là TRIỆU PHÚ!`, true); ctx.confetti(); ctx.sfx.win && ctx.sfx.win(); }
    ctx.sysChat(`💰 ${ctx.nameOf(ev.seat)} ${ev.why === 'win' ? 'chinh phục cả 15 câu' : ev.why === 'wrong' ? 'trả lời sai' : ev.why === 'timeout' ? 'hết giờ' : 'dừng cuộc chơi'} · mang về ${money(ev.amount)}`);
  }
}
