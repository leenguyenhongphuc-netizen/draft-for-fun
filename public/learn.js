// 📚 Học cờ vua: xem lại ván của kiện tướng từng nước có lời bình, học khai cuộc, bẫy hay gặp,
// và chế độ "Đoán nước": tự đi thay kiện tướng, đoán đúng nước của họ.
import { GAMES, OPENINGS, TRAPS, replay, labelOf } from './game/chessbook.js';
import { PATHS, BASE } from './ui/chess.js';

const PRINCIPLES = [
  ['🎯', 'Chiếm trung tâm', 'Đẩy tốt e hoặc d ra giữa (e4, d4). Quân đứng giữa bàn mạnh hơn quân ở rìa.'],
  ['🐴', 'Ra quân nhanh', 'Đưa Mã, Tượng ra trước rồi mới đến Hậu. Mỗi quân ra là thêm một quân tham chiến.'],
  ['🏰', 'Nhập thành sớm', 'Vua an toàn, Xe ra cột giữa. Thường xong trong 10 nước đầu.'],
  ['🚫', 'Đừng đi một quân hai lần', 'Khi khai cuộc, mỗi nước nên đưa thêm quân mới vào cuộc.'],
  ['👑', 'Hậu chưa vội ra', 'Hậu ra sớm dễ bị đuổi, mất nhịp. Hãy ra Mã, Tượng trước.'],
  ['🔍', 'Trước mỗi nước, hỏi 3 câu', 'Đối thủ vừa đi gì? Nó đe doạ gì? Quân nào của mình đang bị đe doạ?'],
];
const NAMES = { P: 'Tốt', N: 'Mã', B: 'Tượng', R: 'Xe', Q: 'Hậu', K: 'Vua' };
const LV = ['', '⭐ Dễ', '⭐⭐ Vừa', '⭐⭐⭐ Khó'];
const white = (p) => p === p.toUpperCase();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DEFS = '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><linearGradient id="lrW" gradientUnits="userSpaceOnUse" x1="22" y1="0" x2="78" y2="0"><stop offset="0" stop-color="#fffdf7"/><stop offset=".5" stop-color="#efdcb8"/><stop offset="1" stop-color="#c5a064"/></linearGradient><linearGradient id="lrB" gradientUnits="userSpaceOnUse" x1="22" y1="0" x2="78" y2="0"><stop offset="0" stop-color="#7a6666"/><stop offset=".45" stop-color="#3b2e2e"/><stop offset="1" stop-color="#140d0d"/></linearGradient></defs></svg>';
const pieceSvg = (t, w) => `<svg viewBox="0 0 100 100" class="lr-pc" aria-hidden="true"><g fill="url(#lr${w ? 'W' : 'B'})" stroke="${w ? '#6a4722' : '#000'}" stroke-width="2.4" stroke-linejoin="round">${PATHS[t]}${BASE}</g></svg>`;

let root = null, S = null, timer = 0, sfx = null;

export function openLearn(opts = {}) {
  sfx = opts.sfx || null;
  close();
  root = document.createElement('div');
  root.className = 'lr-root';
  root.innerHTML = DEFS + '<div class="lr-card"><div class="lr-top"><button class="lr-x" type="button" aria-label="Đóng">✕</button><div class="lr-title"></div></div><div class="lr-body"></div></div>';
  document.body.appendChild(root);
  root.querySelector('.lr-x').onclick = () => { if (S) { S = null; home(); } else close(); };
  root.addEventListener('pointerdown', (e) => { if (e.target === root) close(); });
  home();
}
export function close() { clearInterval(timer); timer = 0; if (root) root.remove(); root = null; S = null; }

const setTitle = (t) => { root.querySelector('.lr-title').textContent = t; };
const body = () => root.querySelector('.lr-body');

// ---------- Màn danh sách ----------
function card(kind, g, sub) {
  return `<button class="lr-item" data-k="${kind}" data-id="${g.id}" type="button"><b>${esc(g.title || g.name)}</b><span>${esc(sub)}</span>${g.lv ? `<i>${LV[g.lv]}</i>` : ''}</button>`;
}
function home() {
  clearInterval(timer);
  setTitle('📚 Học cờ vua');
  body().innerHTML = `
    <p class="lr-lead">Xem lại các ván nổi tiếng của kiện tướng, từng nước đều có lời bình. Muốn thử sức thì bật <b>🎯 Đoán nước</b>: bạn đi thay họ và tìm đúng nước.</p>
    <h3>🏆 Ván kinh điển</h3><div class="lr-list">${GAMES.map((g) => card('g', g, `${g.who} · ${g.year}`)).join('')}</div>
    <h3>♟️ Học khai cuộc</h3><div class="lr-list">${OPENINGS.map((g) => card('o', g, g.by)).join('')}</div>
    <h3>🪤 Bẫy hay gặp</h3><div class="lr-list">${TRAPS.map((g) => card('t', g, 'Ván ngắn, nhớ để khỏi mắc bẫy')).join('')}</div>
    <h3>🧭 6 nguyên tắc vàng khi mới học</h3><div class="lr-pr">${PRINCIPLES.map(([ic, h, t]) => `<div><b>${ic} ${h}</b><span>${t}</span></div>`).join('')}</div>
    <p class="lr-foot">Bot trong game cũng đi theo sách khai cuộc của các dòng này, nên khi chơi với bot bạn sẽ thấy nó dàn trận giống kiện tướng.</p>`;
  body().onclick = (e) => {
    const b = e.target.closest('.lr-item'); if (!b) return;
    const arr = b.dataset.k === 'g' ? GAMES : b.dataset.k === 'o' ? OPENINGS : TRAPS;
    start(arr.find((x) => x.id === b.dataset.id), b.dataset.k);
  };
}

// ---------- Màn bài học ----------
function start(g, kind) {
  const r = replay(g.san);
  S = { g, kind, r, i: 0, mode: 'watch', side: 'w', tries: 0, hit: 0, miss: 0, sel: -1, hint: -1, flip: false, busy: false };
  view();
  if (kind === 'g') toast('Bấm ▶ để xem từng nước. Lời bình sẽ hiện ở dưới bàn cờ.');
}
const toast = (t) => { const c = root && root.querySelector('.lr-say'); if (c) c.dataset.tip = t; };

function view() {
  const { g } = S;
  setTitle(g.title || g.name);
  body().innerHTML = `
    <div class="lr-sub">${esc(g.who || g.by || '')}${g.year ? ' · ' + g.year + (g.place ? ' · ' + esc(g.place) : '') : ''}</div>
    <div class="lr-board"></div>
    <div class="lr-say"></div>
    <div class="lr-ctl">
      <button data-a="first" aria-label="Về đầu">⏮</button><button data-a="prev" aria-label="Lùi">◀</button>
      <button data-a="play" class="big" aria-label="Phát">▶</button>
      <button data-a="next" aria-label="Tiến">▶︎</button><button data-a="last" aria-label="Cuối">⏭</button>
    </div>
    <div class="lr-ctl2"><button data-a="quiz" type="button">🎯 Đoán nước</button><button data-a="flip" type="button">🔄 Lật bàn</button></div>
    ${g.intro ? `<p class="lr-intro">${esc(g.intro)}</p>` : (g.note ? `<p class="lr-intro">${esc(g.note)}</p>` : (g.ideas ? '' : ''))}
    ${g.lessons ? `<h4>💡 Học được gì</h4><ul>${g.lessons.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    ${g.ideas ? `<h4>💡 Ý tưởng chính</h4><ul>${g.ideas.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    <h4>📝 Danh sách nước</h4><div class="lr-moves"></div>`;
  const bd = body().querySelector('.lr-board');
  for (let k = 0; k < 64; k++) { const c = document.createElement('div'); c.className = 'lr-sq ' + (((k >> 3) + (k & 7)) % 2 ? 'dk' : 'lt'); c.dataset.k = k; bd.appendChild(c); }
  bd.addEventListener('pointerdown', (e) => { const c = e.target.closest('.lr-sq'); if (c) onTap(+c.dataset.k); });
  body().onclick = (e) => {
    const b = e.target.closest('button[data-a]'); if (b) return act(b.dataset.a);
    const m = e.target.closest('[data-i]'); if (m && S.mode === 'watch') { stop(); S.i = +m.dataset.i; draw(); }
  };
  draw();
}

const flipped = () => (S.mode === 'quiz' ? S.side === 'b' : false) !== S.flip;
const sqOf = (k) => (flipped() ? 63 - k : k);

function stop() { clearInterval(timer); timer = 0; const p = root && root.querySelector('[data-a="play"]'); if (p) p.textContent = '▶'; }
function act(a) {
  const n = S.r.moves.length;
  if (a === 'quiz') return toggleQuiz();
  if (a === 'flip') { S.flip = !S.flip; return draw(); }
  if (S.mode === 'quiz') return;
  if (a === 'play') {
    if (timer) return stop();
    if (S.i >= n) S.i = 0;
    const p = root.querySelector('[data-a="play"]'); p.textContent = '⏸';
    const stepFn = () => { if (S.i >= n) return stop(); S.i++; draw(true); if (S.i >= n) stop(); };
    stepFn(); timer = setInterval(stepFn, 1700);
    return;
  }
  stop();
  if (a === 'first') S.i = 0; else if (a === 'last') S.i = n;
  else if (a === 'prev') S.i = Math.max(0, S.i - 1); else if (a === 'next') S.i = Math.min(n, S.i + 1);
  draw(a === 'next');
}

function toggleQuiz() {
  stop();
  if (S.mode === 'quiz') { S.mode = 'watch'; S.sel = -1; S.hint = -1; draw(); return; }
  S.mode = 'quiz'; S.side = /^(century|french|sicilian|kid|caro)$/.test(S.g.id) ? 'b' : 'w';   // bên người học đóng vai
  S.i = 0; S.tries = 0; S.hit = 0; S.miss = 0; S.sel = -1; S.hint = -1; S.flip = false;
  draw(); autoOpp();
}
function autoOpp() {
  if (!S || S.mode !== 'quiz') return;
  const m = S.r.moves[S.i];
  if (!m || m.w === (S.side === 'w')) return;
  S.busy = true;
  setTimeout(() => { if (!S || S.mode !== 'quiz') return; S.i++; S.busy = false; draw(true); autoOpp(); }, 750);
}

function onTap(k) {
  if (!S || S.mode !== 'quiz' || S.busy) return;
  const m = S.r.moves[S.i]; if (!m) return;
  const sq = sqOf(k), st = S.r.positions[S.i], p = st.b[sq];
  if (S.sel < 0) { if (p && white(p) === (S.side === 'w')) { S.sel = sq; sfx && sfx.select && sfx.select(); draw(); } return; }
  if (p && white(p) === (S.side === 'w') && sq !== S.sel) { S.sel = sq; draw(); return; }
  if (sq === S.sel) { S.sel = -1; draw(); return; }
  const from = S.sel; S.sel = -1;
  if (from === m.f && sq === m.t) {
    if (S.tries === 0) S.hit++; else S.miss++;
    S.tries = 0; S.hint = -1; S.i++; sfx && sfx.tock && sfx.tock(); draw(true);
    if (S.i >= S.r.moves.length) return finish();
    autoOpp();
  } else {
    S.tries++; sfx && sfx.error && sfx.error();
    S.hint = S.tries >= 2 ? m.f : -1;
    if (S.tries >= 4) S.hint = m.t;
    draw();
    const bd = body().querySelector('.lr-board'); bd.classList.remove('shake'); void bd.offsetWidth; bd.classList.add('shake');
  }
}
function finish() {
  const tot = S.hit + S.miss;
  root.querySelector('.lr-say').innerHTML = `<b>🎉 Xong rồi!</b> Bạn đoán đúng ngay lần đầu <b>${S.hit}/${tot}</b> nước. ${S.hit === tot ? 'Hoàn hảo, như kiện tướng luôn! 🏆' : 'Xem lại lời bình rồi thử lần nữa nhé 💪'}`;
}

function draw(ding) {
  const { r, g } = S, st = r.positions[S.i], last = S.i > 0 ? r.moves[S.i - 1] : null;
  const n = r.moves.length;
  const bd = body().querySelector('.lr-board');
  const sqs = bd.children;
  const targets = new Set();
  if (S.mode === 'quiz' && S.sel >= 0) { /* chỉ chọn quân, không lộ nước đúng */ }
  for (let k = 0; k < 64; k++) {
    const sq = sqOf(k), p = st.b[sq], c = sqs[k];
    let cls = 'lr-sq ' + (((k >> 3) + (k & 7)) % 2 ? 'dk' : 'lt');
    if (last && (sq === last.f || sq === last.t)) cls += ' last';
    if (sq === S.sel) cls += ' sel';
    if (S.hint >= 0 && sq === S.hint) cls += ' hint';
    if (c.className !== cls) c.className = cls;
    const key = p || '';
    if (c.dataset.p !== key) { c.dataset.p = key; c.innerHTML = p ? pieceSvg(p.toUpperCase(), white(p)) : ''; }
  }
  const say = body().querySelector('.lr-say');
  const lbl = last ? labelOf(S.i - 1, last.san) : '';
  if (S.mode === 'quiz') {
    const nxt = r.moves[S.i];
    if (S.i >= n) finish();
    else if (nxt && nxt.w === (S.side === 'w')) {
      const hintTxt = S.hint >= 0 ? (S.tries >= 4 ? ' · Gợi ý: đi tới ô được tô sáng' : ' · Gợi ý: hãy chọn quân ở ô sáng') : '';
      say.innerHTML = `<b>🎯 Tới lượt bạn (${S.side === 'w' ? 'Trắng' : 'Đen'})</b>: tìm nước của kiện tướng${S.tries ? ' — chưa đúng, thử lại' : ''}${hintTxt}` + (last && g.notes && g.notes[lbl] ? `<br><span class="lr-note">💬 ${esc(g.notes[lbl])}</span>` : '');
    }
  } else if (!S.i) {
    say.innerHTML = `Bấm <b>▶</b> để bắt đầu xem. ${g.notes ? '' : ''}Thế cờ ban đầu.`;
  } else {
    const note = g.notes && g.notes[lbl];
    const mv = last ? `${NAMES[st.b[last.t] ? st.b[last.t].toUpperCase() : 'P'] || ''}` : '';
    say.innerHTML = `<span class="lr-mv">${esc(lbl)}</span> <span>${esc(mv)}${last.cap ? ' ăn quân' : ''}</span>` + (note ? `<div class="lr-note">💬 ${esc(note)}</div>` : '');
    if (S.i >= n) say.innerHTML += `<div class="lr-end">🏁 Hết ván${g.result ? ' · kết quả ' + g.result : ''}.</div>`;
  }
  // danh sách nước
  const ml = body().querySelector('.lr-moves');
  ml.innerHTML = r.moves.map((m, i) => `<span data-i="${i + 1}" class="${i + 1 === S.i ? 'on' : ''}${g.notes && g.notes[labelOf(i, m.san)] ? ' has' : ''}">${i % 2 === 0 ? `${(i >> 1) + 1}.` : ''}${esc(m.san)}</span>`).join(' ');
  const on = ml.querySelector('.on'); if (on) ml.scrollTop = Math.max(0, on.offsetTop - ml.clientHeight / 2);   // chỉ cuộn trong danh sách, không kéo cả trang
  const qb = body().querySelector('[data-a="quiz"]'); qb.textContent = S.mode === 'quiz' ? '👀 Quay lại xem' : '🎯 Đoán nước';
  body().querySelector('.lr-ctl').classList.toggle('off', S.mode === 'quiz');
  if (ding && sfx && sfx.tock && S.mode === 'watch') sfx.tock();
}
