// Giao diện 🪢 Kéo Co Trí Tuệ: sân kéo co hai đội, dây có cờ chạy theo sức kéo, câu hỏi chung 4 đáp án.
import { avaHTML } from '../ava.js';
import { ttlTag } from '../shop.js';

let ui = null;
const LET = ['A', 'B', 'C', 'D'];
const TEAM = [{ n: 'Đội Đỏ', c: '#ff5d6c', e: '🔴' }, { n: 'Đội Xanh', c: '#4aa8ff', e: '🔵' }];
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function reset() { ui = null; }

function build(board, ctx) {
  board.innerHTML = `
    <div class="kc-head"><span class="kc-round"></span><span class="kc-time hidden"><span class="kc-left"></span>s</span></div>
    <div class="kc-field">
      <div class="kc-team l"></div>
      <div class="kc-ropewrap"><div class="kc-goal l">🏁</div><div class="kc-rope"><div class="kc-pit"></div><div class="kc-flag">🚩</div></div><div class="kc-goal r">🏁</div></div>
      <div class="kc-team r"></div>
    </div>
    <div class="kc-pull"></div>
    <div class="kc-q"><div class="kc-text"></div></div>
    <div class="kc-opts"></div>
    <div class="kc-foot"><span class="kc-host hidden"><button class="btn soft" data-a="end">⏹ Kết thúc</button></span></div>`;
  const opts = board.querySelector('.kc-opts');
  for (let i = 0; i < 4; i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'kc-o'; b.dataset.i = i;
    b.innerHTML = `<b>${LET[i]}</b><span></span>`;
    b.onclick = () => { if (b.disabled) return; ctx.socket.emit('act', { a: 'pick', i }); ctx.sfx.select(); };
    opts.appendChild(b);
  }
  board.querySelector('.kc-host button').onclick = () => { ctx.sfx.pop(); ctx.socket.emit('act', { a: 'end' }); };
  return {
    board, btns: [...opts.querySelectorAll('.kc-o')], round: board.querySelector('.kc-round'), time: board.querySelector('.kc-time'),
    teams: [board.querySelector('.kc-team.l'), board.querySelector('.kc-team.r')], flag: board.querySelector('.kc-flag'),
    rope: board.querySelector('.kc-rope'), text: board.querySelector('.kc-text'), pull: board.querySelector('.kc-pull'), host: board.querySelector('.kc-host'),
  };
}

export function render(s, prev, ctx) {
  const board = ctx.$('#board');
  const kc = s.kc;
  if (!kc || s.state === 'waiting') { board.className = 'hidden'; board.innerHTML = ''; ui = null; ctx.banner('', false, true); return; }
  board.className = 'dicebet keoco';
  if (!ui || !board.contains(ui.text)) ui = build(board, ctx);
  const me = s.mySeat;
  const reveal = kc.phase === 'reveal' || s.state === 'ended';
  const playing = s.state === 'playing';
  const mySide = me >= 0 ? kc.side[me] : -1;

  ui.round.textContent = `Vòng ${Math.min(kc.total, kc.round + 1)}/${kc.total}`;
  ui.time.classList.toggle('hidden', !(playing && kc.phase === 'q'));
  // đội hình
  [0, 1].forEach((t) => {
    const el = ui.teams[t]; el.innerHTML = '';
    el.style.setProperty('--tc', TEAM[t].c);
    const title = document.createElement('div'); title.className = 'kc-tn'; title.textContent = `${TEAM[t].e} ${TEAM[t].n}${mySide === t ? ' (bạn)' : ''}`; el.appendChild(title);
    Object.keys(kc.side).map(Number).filter((k) => kc.side[k] === t).forEach((k) => {
      const p = s.seats[k]; if (!p) return;
      const d = document.createElement('div');
      const got = reveal && kc.pts ? kc.pts[k] : null;
      d.className = 'kc-p' + (k === me ? ' me' : '') + (kc.answered[k] && !reveal ? ' done' : '') + (reveal && got != null ? ' ok' : reveal ? ' no' : '');
      d.innerHTML = `<span class="av">${avaHTML(p.avatar, p.acc)}</span><span class="nm"></span><em>${reveal ? (got != null ? `+${got}` : '✗') : kc.answered[k] ? '✋' : ''}</em>`;
      d.querySelector('.nm').textContent = p.name;
      ttlTag(d.querySelector('.nm'), p);
      el.appendChild(d);
    });
  });
  // dây: -100 (đội Đỏ thắng, bên trái) … +100 (đội Xanh thắng, bên phải)
  const pct = 50 + (kc.rope / kc.goal) * 46;
  ui.flag.style.left = pct + '%';
  ui.teams[0].style.transform = `translateX(${Math.max(-6, Math.min(0, kc.rope / 12))}px)`;
  ui.teams[1].style.transform = `translateX(${Math.min(6, Math.max(0, kc.rope / 12))}px)`;
  ui.pull.innerHTML = reveal && kc.gains
    ? `<span style="color:${TEAM[0].c}">Đỏ kéo ${kc.gains[0]}</span><b>${kc.delta === 0 ? '⚖️ Hoà vòng' : kc.delta < 0 ? '◀ Đỏ thắng vòng' : 'Xanh thắng vòng ▶'}</b><span style="color:${TEAM[1].c}">Xanh kéo ${kc.gains[1]}</span>`
    : '<span>Đáp án đúng + nhanh = kéo mạnh 💪</span>';

  // câu hỏi
  ui.text.textContent = kc.q ? kc.q.text : '';
  ui.text.classList.toggle('math', !!kc.q && kc.q.kind === 'math');
  ui.btns.forEach((b, i) => {
    b.querySelector('span').textContent = kc.q ? kc.q.opts[i] ?? '' : '';
    b.classList.toggle('mine', kc.my === i && !reveal);
    b.classList.toggle('right', reveal && kc.right === i);
    b.classList.toggle('wrong', reveal && kc.my === i && kc.right !== i);
    b.disabled = !playing || kc.phase !== 'q' || kc.my != null || me < 0;
  });
  ui.host.classList.toggle('hidden', s.hostId !== ctx.playerId() || !playing);

  if (!playing) return ctx.banner(s.state === 'ended' && kc.win != null ? `🏆 ${TEAM[kc.win].n} thắng kéo co!` : '', false, true);
  if (reveal) {
    const ok = me >= 0 && kc.pts && kc.pts[me] != null;
    return ctx.banner(ok ? `💪 Đúng rồi! Bạn kéo +${kc.pts[me]}` : `💡 Đáp án: <b>${LET[kc.right]}</b>`, !!ok, true);
  }
  if (me < 0) return ctx.banner('👀 Bạn đang xem kéo co', false, true);
  ctx.banner(kc.my != null ? '✋ Đã chốt, chờ cả đội…' : `💪 ${TEAM[mySide].n}: trả lời thật nhanh để kéo mạnh!`, kc.my == null, true);
}

export function tick(s, ctx) {
  const el = document.querySelector('.kc-left');
  if (el && s.kc && s.kc.phase === 'q' && s.deadline) {
    const left = Math.max(0, Math.ceil((s.deadline - ctx.now()) / 1000));
    el.textContent = left; el.parentElement.classList.toggle('hurry', left <= 4);
  }
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'kc') return;
  const s = ctx.state && ctx.state();
  if (ev.what === 'q') ctx.sfx.deal();
  if (ev.what === 'reveal') {
    if (ev.delta === 0) ctx.sfx.pass(); else { ctx.sfx.slam ? ctx.sfx.slam(Math.min(1, Math.abs(ev.delta) / 20)) : ctx.sfx.coin(); ctx.shake && Math.abs(ev.delta) >= 18 && ctx.shake(); }
  }
  if (ev.what === 'end' && ev.side != null) { ctx.bigText(`🏆 ${TEAM[ev.side].n} thắng!`, true); ctx.confetti(); }
}
