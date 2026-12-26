// Giao diện 🧧 Đổi Quà Tết: cây mai hoặc cây đào treo bao lì xì, chụp ảnh quà, màn mở lì xì cả phòng cùng xem.
import { avaHTML } from '../ava.js';
import { PER_PERSON, MAX_GIFTS } from '../game/doiqua.js';

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Hình 3D dựng sẵn (Blender) xuất ra ảnh: nhìn khối thật mà máy chỉ phải vẽ ảnh
const IMG = '/img/tet/', N = 6;
const boxImg = (i, part = '') => `<img class="bx${part}" alt="" draggable="false" src="${IMG}bao${i % N}${part}.webp">`;
const TW = [[50, 10], [33, 17], [66, 18], [22, 30], [50, 28], [79, 31], [13, 45], [38, 43], [63, 44], [88, 47], [27, 57], [72, 57]];
const TREE = `<div class="dq-tree"><img class="t-mai" alt="" draggable="false" src="${IMG}mai.webp"><img class="t-dao" alt="" draggable="false" src="${IMG}dao.webp">${TW.map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${(i * 0.43) % 2.6}s"></i>`).join('')}</div>
  <div class="dq-pick"><button type="button" data-tree="mai"><span>🌼</span>Cây mai</button><button type="button" data-tree="dao"><span>🌸</span>Cây đào</button></div>`;

let ui = null, reveal = null, sheet = null, big = null, timers = [];
let pend = null;            // ảnh vừa treo, đang chờ chủ phòng nhận
const pics = new Map();     // id món -> {v, img, emoji} đã được mở
const mineThumb = new Map();
const asked = new Map();
let last = null, spinKey = '', spinT = null;

export function reset() {
  ui = null; clearInterval(spinT); spinKey = '';
  closeReveal(); [sheet, big].forEach((x) => x && x.remove()); sheet = big = null;
  if (pend) clearInterval(pend.t);
  pend = null; last = null; pics.clear(); asked.clear();
}
const later = (ms, fn) => timers.push(setTimeout(fn, ms));
function closeReveal() { timers.forEach(clearTimeout); timers = []; if (reveal) reveal.remove(); reveal = null; }

const E = (s, id) => s.dq.entries.find((e) => e.id === id) || { name: '?', avatar: '🎁' };
const waitingOf = (s) => s.seats.filter((p) => p && !p.isBot && !s.dq.entries.some((e) => e.owner === p.id));
const btn = (cls, text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + cls; b.textContent = text; b.onclick = fn; return b; };
const picHTML = (p) => (p && p.img ? `<img alt="" src="${p.img}">` : `<span class="dq-emo">${esc((p && p.emoji) || '🎁')}</span>`);

/** Xếp bao lì xì theo tán cây tròn: hẹp ở ngọn, xoè ở giữa. Trả về vị trí % và cỡ bao */
const ROWS = { 1: [1], 2: [2], 3: [1, 2], 4: [1, 3], 5: [2, 3], 6: [1, 3, 2], 7: [2, 3, 2], 8: [2, 3, 3], 9: [2, 4, 3], 10: [2, 4, 4], 11: [3, 4, 4], 12: [2, 3, 4, 3], 13: [2, 3, 4, 4], 14: [2, 4, 4, 4], 15: [2, 4, 5, 4], 16: [3, 4, 5, 4], 17: [3, 4, 5, 5], 18: [3, 5, 5, 5], 19: [2, 3, 5, 5, 4], 20: [2, 4, 5, 5, 4], 21: [2, 4, 5, 5, 5], 22: [3, 4, 5, 5, 5], 23: [3, 4, 5, 6, 5], 24: [3, 5, 5, 6, 5] };
const YS = { 1: [35], 2: [25, 48], 3: [17, 36, 55], 4: [14, 28.5, 43, 58], 5: [12, 24, 36, 48, 60] };
const WIDE = [[8, 14], [14, 24], [20, 33], [30, 41], [40, 45], [60, 45]];                    // nửa bề ngang tán cây theo độ cao
function spots(n) {
  const rows = ROWS[n] || [], ys = YS[rows.length] || [], out = [];
  const half = (y) => { for (let i = 1; i < WIDE.length; i++) if (y <= WIDE[i][0]) { const [a, p] = WIDE[i - 1], [b, q] = WIDE[i]; return p + ((q - p) * (Math.max(y, a) - a)) / (b - a); } return 45; };
  let size = 20;
  rows.forEach((k, r) => { if (k > 1) size = Math.min(size, (half(ys[r]) * 2 * 1.1) / k); });
  rows.forEach((k, r) => {
    const step = Math.min(size * 1.5, k > 1 ? (half(ys[r]) * 2 * 1.06 - size) / (k - 1) : 0);
    for (let i = 0; i < k; i++) { const c = i - (k - 1) / 2; out.push([50 + c * step, ys[r] - Math.abs(c) * 1.1]); }
  });
  return { out, size, high: rows.length > 1 ? (ys[1] - ys[0]) * (rows.length > 3 ? 0.6 : 0.68) : 24, many: rows.length > 3 };
}
/** Hàng mặt người chơi: ai treo rồi, ai đang chụp, ai mở rồi, ai đang tới lượt */
function strip(s) {
  const d = s.dq, one = (p, cls, mark) => `<span class="${cls}"><span class="av">${avaHTML(p.avatar, p.acc || '')}</span><b>${esc(p.name)}</b>${mark ? `<i>${mark}</i>` : ''}</span>`;
  if (d.phase === 'hang') return [...waitingOf(s).map((p) => one(p, 'wait' + (p.connected === false ? ' off' : ''), '📷')), ...d.entries.map((e) => one(e, 'ok', '✓'))].join('');
  const got = new Set(d.boxes.filter(Boolean).map((b) => b.by));
  return d.entries.map((e) => one(e, e.id === d.cur && d.phase !== 'spin' ? 'cur' : got.has(e.id) ? 'got' : '', got.has(e.id) ? '🎁' : '')).join('');
}

// ---------- Ảnh ----------
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image();
    await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = url; });
    const c = document.createElement('canvas');
    for (const [max, q] of [[640, 0.74], [560, 0.66], [480, 0.6], [400, 0.5], [320, 0.45]]) {
      const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      const d = c.toDataURL('image/jpeg', q);
      if (d.length < 95000) return d;
    }
    return c.toDataURL('image/jpeg', 0.3);
  } finally { URL.revokeObjectURL(url); }
}
const newId = (ctx) => (ctx.playerId() + '-' + Math.random().toString(36).slice(2, 7)).slice(-24);

/** Bảng chụp quà: 1 chạm mở camera, xem lại, treo */
function openSheet(s, ctx, entry, extra) {
  if (sheet) sheet.remove();
  const me = s.seats[s.mySeat];
  let img = null, busy = false;
  sheet = document.createElement('div');
  sheet.className = 'sheet dq-sheet';
  sheet.innerHTML = `<div class="sheet-card"><button type="button" class="btn soft x" aria-label="Đóng">✕</button>
    <div class="sheet-head"><b>${entry ? '📷 Chụp lại quà' : extra ? '➕ Treo hộ một người' : '📷 Món quà của bạn'}</b></div>
    <div class="dq-shot"><span>${boxImg(4)}<br>Chụp gói quà đã gói kín hay món quà bên trong đều được.<br>Không ai thấy ảnh cho tới lúc mở bao lì xì.</span></div>
    <div class="dq-src"><label class="btn mint">📷 Chụp ảnh<input type="file" accept="image/*" capture="environment"></label><label class="btn soft">🖼️ Chọn ảnh có sẵn<input type="file" accept="image/*"></label></div>
    <label class="dq-f">Quà này của ai?<input class="nm" maxlength="16" placeholder="Tên người tặng" autocomplete="off"></label>
    <label class="dq-f">Lời nhắn khi mở (không bắt buộc)<input class="ht" maxlength="60" placeholder="Ví dụ: Chúc bạn năm mới thật vui" autocomplete="off"></label>
    <button type="button" class="btn big pink go">🌸 Treo lên cây</button></div>`;
  const q = (x) => sheet.querySelector(x), shot = q('.dq-shot');
  q('.nm').value = entry ? entry.name : extra ? '' : (me ? me.name : '');
  sheet.querySelectorAll('input[type=file]').forEach((f) => { f.onchange = async () => {
    const file = f.files && f.files[0]; f.value = '';
    if (!file) return;
    busy = true; shot.innerHTML = '<span>Đang chuẩn bị ảnh…</span>';
    try { img = await shrink(file); shot.innerHTML = `<img alt="Ảnh quà của bạn" src="${img}">`; ctx.sfx.pop(); }
    catch { img = null; shot.innerHTML = '<span>Máy không đọc được ảnh này. Bạn chụp ảnh mới giúp nha.</span>'; }
    busy = false;
  }; });
  const close = () => { if (sheet) sheet.remove(); sheet = null; };
  q('.x').onclick = close;
  sheet.addEventListener('pointerdown', (e) => { if (e.target === sheet) close(); });
  q('.go').onclick = () => {
    if (busy) return ctx.toast('Ảnh đang chuẩn bị, chờ chút xíu nha');
    if (!img) return ctx.toast('Chụp hoặc chọn ảnh món quà trước nha 📷');
    const name = q('.nm').value.trim();
    if (!name) { q('.nm').focus(); return ctx.toast('Ghi tên người tặng giúp nha'); }
    const msg = { a: 'hang', id: entry ? entry.id : newId(ctx), v: Date.now(), name, hint: q('.ht').value.trim(), img };
    if (pend) clearInterval(pend.t);
    let n = 0;
    const send = () => ctx.socket.emit('act', msg);
    pend = { id: msg.id, v: msg.v, t: setInterval(() => {   // mạng chập chờn: tự gửi lại
      if (++n > 5) { clearInterval(pend.t); pend = null; ctx.toast('Chưa gửi được ảnh, mạng yếu. Bạn thử treo lại nha 🥲'); ctx.rerender(); return; }
      send();
    }, 5000) };
    mineThumb.set(msg.id, img);
    close(); ctx.sfx.whoosh(); send(); ctx.rerender();
  };
  document.body.appendChild(sheet);
}

function openBig(s, gift, by) {
  if (big) big.remove();
  const p = pics.get(gift), g = E(s, gift);
  big = document.createElement('div'); big.className = 'dq-big';
  big.innerHTML = `<div class="dq-pola">${picHTML(p)}<b>${esc(g.name)} → ${esc(E(s, by).name)}</b>${p && p.hint ? `<i>${esc(p.hint)}</i>` : ''}</div>`;
  big.onclick = () => { big.remove(); big = null; };
  document.body.appendChild(big);
}

// ---------- Màn mở lì xì (cả phòng cùng xem) ----------
function startReveal(ev, s, ctx, still = false) {
  closeReveal();
  const by = E(s, ev.by), gift = E(s, ev.gift), me = ctx.playerId();
  const mine = by.owner === me, given = gift.owner === me, shared = s.dq.entries.filter((e) => e.owner === me).length > 1; // chung máy: gọi tên từng người, không gọi “bạn”
  reveal = document.createElement('div');
  reveal.className = 'dq-rev'; reveal.dataset.gift = ev.gift;
  reveal.innerHTML = `<div class="dq-who"><span class="av">${avaHTML(by.avatar, '')}</span><b>${esc(by.name)}</b> mở bao số ${ev.box + 1}</div>
    <div class="dq-stage"><div class="dq-rays"></div><div class="dq-pola off">${picHTML(ev)}</div><div class="dq-hero">${boxImg(ev.box, '_body')}${boxImg(ev.box, '_lid')}</div><div class="dq-cnt"></div></div>
    <div class="dq-from">&nbsp;</div><div class="dq-note"></div><div class="dq-next"></div>`;
  document.body.appendChild(reveal);
  if (still) reveal.classList.add('still');
  const R = reveal, q = (x) => R.querySelector(x), cnt = q('.dq-cnt'), from = q('.dq-from');
  const count = (t) => { cnt.textContent = t; cnt.classList.remove('hit'); void cnt.offsetWidth; cnt.classList.add('hit'); };
  const finish = () => {
    R.classList.add('done');
    from.innerHTML = `<small>Quà của</small><span class="av">${avaHTML(gift.avatar, '')}</span><b>${esc(gift.name)}</b>`;
    q('.dq-note').textContent = [ev.hint ? `“${ev.hint}”` : '', mine && !shared ? 'Món này là của bạn rồi! 🎉' : given && !shared ? `Quà của bạn về tay ${by.name} nè 💝` : `${by.name} nhận món này 🎉`, ev.swap ? `🔄 Đổi với ${E(s, ev.swap).name}` : ''].filter(Boolean).join('\n');
  };
  if (still) { R.classList.add('open', 'clear'); q('.dq-pola').classList.remove('off'); finish(); return; } // vừa tải lại trang: hiện thẳng kết quả
  ctx.sfx.whoosh();
  [3, 2, 1].forEach((n, i) => later(700 + i * 1000, () => { count(n); ctx.sfx.gong(); R.style.setProperty('--sh', 1 + i * 0.9); }));
  later(3700, () => {
    cnt.textContent = ''; R.classList.add('open'); q('.dq-pola').classList.remove('off');
    ctx.sfx.bigCombo(); ctx.fx.burstAt({ x: innerWidth / 2, y: innerHeight * 0.45 }, ['✨', '⭐', '🎀'], 12);
  });
  later(5200, () => { R.classList.add('clear'); });
  later(6300, () => { from.textContent = 'Món quà này là của…'; ctx.sfx.diceShake(); });
  later(8100, () => {
    finish();
    ctx.sfx.win(); const p = q('.dq-stage').getBoundingClientRect(); ctx.fx.burstAt({ x: p.left + p.width / 2, y: p.top + p.height * 0.35 }, ['🎉', '🧧', '⭐', '💖'], mine || given ? 20 : 10);
  });
}
function renderNext(s, ctx) {
  if (!reveal) return;
  const box = reveal.querySelector('.dq-next'), d = s.dq;
  if (d.phase !== 'show') { box.innerHTML = ''; box.dataset.k = ''; return; }
  const k = 'show' + d.turn; if (box.dataset.k === k) return;
  box.dataset.k = k; box.innerHTML = '';
  const end = d.turn + 1 >= d.total, cur = E(s, d.cur);
  if (ctx.isHost() || cur.owner === ctx.playerId()) { box.appendChild(btn('big mint', end ? '🧧 Xem tổng kết' : 'Người tiếp theo ▶', () => { ctx.sfx.pop(); ctx.socket.emit('act', { a: 'next' }); }));
    if (!cur.bot) box.appendChild(btn('soft', '🔄 Trúng quà mình? Bóc lại', () => { if (confirm(`Trả món này lại và để ${cur.name} bóc món khác?`)) { ctx.sfx.pop(); ctx.socket.emit('act', { a: 'redo' }); } })); }
  else box.innerHTML = `<small>${end ? 'Sắp xem tổng kết' : 'Sắp tới người tiếp theo'}…</small>`;
}

// ---------- Vẽ ----------
function build(board) {
  board.innerHTML = `<div class="dq-top"></div><div class="dq-wrap">${TREE}<div class="dq-boxes"></div></div><div class="dq-end hidden"></div>`;
  return { board, top: board.querySelector('.dq-top'), wrap: board.querySelector('.dq-wrap'), boxes: board.querySelector('.dq-boxes'), end: board.querySelector('.dq-end'), pick: board.querySelector('.dq-pick') };
}

export function render(s, prev, ctx) {
  const board = ctx.$('#board'), d = s.dq;
  if (!d) return;
  board.className = 'dicebet doiqua' + (d.phase === 'end' ? ' fin' : '');
  if (!ui || !board.contains(ui.wrap)) ui = build(board);
  const was = last && last.dq; last = s;
  if (d.phase === 'hang' && was && was.phase !== 'hang') { pics.clear(); asked.clear(); }
  if (pend && d.entries.some((e) => e.id === pend.id && e.v === pend.v)) { clearInterval(pend.t); pend = null; ctx.sfx.bigCombo(); ctx.toast('Quà đã lên cây 🌸'); }
  const me = ctx.playerId(), host = ctx.isHost(), cur = d.cur ? E(s, d.cur) : null, myTurn = !!cur && cur.owner === me;
  const hang = d.phase === 'hang', end = d.phase === 'end';

  // Cây mai hay cây đào: chủ phòng chọn lúc đang treo quà
  ui.wrap.dataset.tree = d.tree; ui.pick.classList.toggle('hidden', !hang);
  ui.pick.querySelectorAll('button').forEach((b) => { const on = b.dataset.tree === d.tree; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = () => { if (!host) { ctx.sfx.tick(); return ctx.toast('Chủ phòng 👑 chọn cây nha'); } if (on) return ctx.toast(d.tree === 'mai' ? 'Đang dùng cây mai rồi' : 'Đang dùng cây đào rồi'); ctx.sfx.bigCombo(); ctx.socket.emit('act', { a: 'tree', tree: b.dataset.tree }); }; });

  // Vào sau hoặc rớt mạng: xin ảnh những món đã mở
  d.boxes.forEach((b, i) => {
    if (!b || !b.gift || pics.has(b.gift)) return;
    const n = asked.get(b.gift) || { c: 0, at: 0 };
    if (n.c < 4 && Date.now() - n.at > 4000) { asked.set(b.gift, { c: n.c + 1, at: Date.now() }); setTimeout(() => ctx.socket.emit('act', { a: 'img', id: b.gift }), i * 350); }
  });

  // Màn mở lì xì
  if (d.phase !== 'open' && d.phase !== 'show') { if (reveal) closeReveal(); }
  else {
    const b = d.boxes[d.aim];
    if (d.phase === 'show' && b && b.gift && (!reveal || reveal.dataset.gift !== b.gift || (reveal.dataset.nopic && pics.has(b.gift)))) {
      const p = pics.get(b.gift);
      startReveal({ box: d.aim, by: b.by, gift: b.gift, ...(p || {}) }, s, ctx, true);
      if (!p) reveal.dataset.nopic = 1;
    }
    renderNext(s, ctx);
  }
  if (!hang && sheet) { sheet.remove(); sheet = null; }
  if (d.phase === 'shuffle' && (!was || was.phase !== 'shuffle')) { ctx.sfx.train(); ctx.bigText('🧧 Xáo lì xì!', true); }

  // Tiêu đề + hàng người chơi
  const left = d.total - d.boxes.filter(Boolean).length, w = hang ? waitingOf(s) : [];
  const title = hang ? (d.entries.length ? (w.length ? `Đã treo ${d.entries.length} món, chờ thêm ${w.length} người` : `Đủ rồi! ${d.entries.length} món quà đang chờ mở`) : 'Mỗi người treo 1 món quà lên cây nha')
    : end ? 'Quà đã về tay cả nhà' : d.phase === 'shuffle' ? 'Đang xáo các bao lì xì…' : d.phase === 'spin' ? 'Ai sẽ mở tiếp theo?' : `Lượt ${d.turn + 1}/${d.total}, còn ${left} bao`;
  const pn = d.entries.length + w.length;
  const top = `<b class="tt">${title}</b>${end ? '' : `<div class="dq-ppl${pn > 12 ? ' tiny' : pn > 9 && innerWidth < 410 ? ' two' : pn > 7 ? ' slim' : ''}" style="--n:${Math.ceil(pn / 2)}">${strip(s)}</div>`}`;
  if (ui.top.dataset.k !== top) { ui.top.dataset.k = top; ui.top.innerHTML = top; }

  // Tổng kết
  ui.wrap.classList.toggle('hidden', end); ui.end.classList.toggle('hidden', !end);
  if (end) {
    ui.end.innerHTML = ''; ui.end.classList.toggle('four', d.boxes.length > (innerHeight < 740 ? 6 : 9));
    d.boxes.forEach((b) => {
      if (!b) return;
      const c = document.createElement('button'); c.type = 'button';
      const g = E(s, b.gift), r = E(s, b.by);
      c.className = 'dq-res' + (r.owner === me ? ' me' : '');
      c.innerHTML = `<span class="ph">${picHTML(pics.get(b.gift))}</span><span class="tx"><small>${esc(g.name)} tặng</small><b>${esc(r.name)}</b></span>`;
      c.onclick = () => openBig(s, b.gift, b.by);
      ui.end.appendChild(c);
    });
  } else {
    // Hộp quà trên cây
    const n = hang ? d.entries.length : d.boxes.length, { out, size, high, many } = spots(n);
    ui.boxes.style.setProperty('--sz', size + '%'); ui.boxes.style.setProperty('--sh', high + 'cqh');
    ui.boxes.className = 'dq-boxes ' + d.phase + (d.phase === 'pick' && myTurn ? ' mine' : '') + (many ? ' many' : '');
    while (ui.boxes.children.length > n) ui.boxes.lastChild.remove();
    while (ui.boxes.children.length < n) { const b = document.createElement('button'); b.type = 'button'; b.className = 'dq-box in'; ui.boxes.appendChild(b); }
    [...ui.boxes.children].forEach((el, i) => {
      const bx = hang ? null : d.boxes[i], opened = bx && bx.gift, e = hang ? d.entries[i] : null;
      el.style.left = out[i][0] + '%'; el.style.top = out[i][1] + '%'; el.style.setProperty('--d', (i * 0.37 % 2) + 's');
      const key = opened ? 'o' + bx.gift + pics.has(bx.gift) : hang ? 'h' + e.id + e.name : 'b' + i;
      if (el.dataset.k !== key) {
        el.dataset.k = key;
        el.innerHTML = opened ? `<span class="ph">${picHTML(pics.get(bx.gift))}</span><em></em>` : `${boxImg(i)}<em></em>`;
        el.querySelector('em').textContent = opened ? E(s, bx.by).name : hang ? e.name : i + 1;
      }
      el.setAttribute('aria-label', opened ? 'Bao đã mở' : hang ? 'Quà của ' + e.name : 'Bao số ' + (i + 1));
      el.classList.toggle('opened', !!opened);
      el.classList.toggle('aim', !opened && d.aim === i && (d.phase === 'pick' || d.phase === 'open'));
      el.onclick = () => {
        if (opened) { ctx.sfx.pop(); return openBig(s, bx.gift, bx.by); }
        if (hang) { ctx.sfx.tick(); return ctx.toast(e.owner === me ? 'Quà của bạn đang được giữ kín 🤫' : `Quà của ${e.name}, bí mật tới lúc mở nha 🤫`); }
        if (d.phase !== 'pick') return ctx.toast('Chờ gọi tên người mở lì xì nha');
        if (!myTurn) return ctx.toast(`Đang là lượt của ${cur.name}, chờ tới lượt bạn nha`);
        if (d.aim === i) { ctx.sfx.pop(); ctx.socket.emit('act', { a: 'open', box: i }); }
        else { ctx.sfx.select(); ctx.socket.emit('act', { a: 'aim', box: i }); }
      };
    });
  }

  // Gọi tên người mở: tên chạy như vòng quay rồi dừng
  if (d.phase === 'spin' && spinKey !== 't' + d.turn) {
    spinKey = 't' + d.turn; clearInterval(spinT);
    const opened = new Set(d.boxes.filter(Boolean).map((b) => b.by)), pool = d.entries.filter((e) => !opened.has(e.id));
    let k = 0; const t0 = Date.now(), dur = pool.length > 1 ? 2500 : 300;
    const step = () => {
      const done = Date.now() - t0 > dur, who = done ? cur : pool[k++ % pool.length];
      if (!last || last.dq.phase !== 'spin') return;
      ctx.banner((done ? '🎉 ' : '🥁 ') + who.name, done);
      if (done) { ctx.sfx.win(); ctx.bigText(myTurn ? 'Tới lượt bạn!' : who.name, true); return; }
      ctx.sfx.tick(); spinT = setTimeout(step, 70 + ((Date.now() - t0) / dur) ** 2 * 330);
    };
    step();
  }
  if (hang) spinKey = '';

  // Nút + dòng nhắc
  const box = ctx.$('#stageMine'); box.innerHTML = '';
  const row = document.createElement('div'); row.className = 'dq-act';
  if (hang) {
    const my = d.entries.filter((e) => e.owner === me);
    if (my.length) {
      const l = document.createElement('div'); l.className = 'dq-mine';
      my.forEach((e) => {
        const c = document.createElement('span');
        c.innerHTML = `${mineThumb.has(e.id) ? `<img alt="" src="${mineThumb.get(e.id)}">` : '🎁'}<b>${esc(e.name)}</b>`;
        const re = btn('', '📷', () => { ctx.sfx.pop(); openSheet(s, ctx, e); }); re.setAttribute('aria-label', 'Chụp lại quà của ' + e.name);
        const rm = btn('', '✕', () => { if (confirm(`Gỡ quà của ${e.name} xuống?`)) ctx.socket.emit('act', { a: 'unhang', id: e.id }); }); rm.setAttribute('aria-label', 'Gỡ quà của ' + e.name);
        c.append(re, rm); l.appendChild(c);
      });
      box.appendChild(l);
    }
    if (pend) ctx.banner('📤 Đang treo quà lên cây…', false);
    else ctx.banner(!my.length ? '📷 Chụp món quà của bạn để treo lên cây' : host ? 'Đủ người rồi thì bấm bắt đầu nha' : '✅ Xong! Chờ chủ phòng 👑 bắt đầu', !my.length);
    const start = btn('big pink', `🧧 Bắt đầu mở lì xì (${d.entries.length})`, () => {
      if (d.entries.length < 2) return ctx.toast('Cần ít nhất 2 món quà trên cây nha');
      const w = waitingOf(s);
      if (w.length && !confirm(`${w.map((p) => p.name).join(', ')} chưa treo quà nên sẽ không được mở lì xì. Vẫn bắt đầu?`)) return;
      ctx.sfx.pop(); ctx.socket.emit('start');
    });
    if (!my.length) { row.appendChild(btn('big pink dq-cam', '📷 Chụp quà của mình', () => { ctx.sfx.pop(); openSheet(s, ctx); })); if (host && d.entries.length > 1) row.appendChild(start); }
    else if (host) row.appendChild(start);
    const sub = document.createElement('div'); sub.className = 'dq-sub';
    if (my.length) sub.appendChild(btn('soft', '➕ Người chung máy', () => { ctx.sfx.pop(); const full = my.length >= PER_PERSON ? `Mỗi máy treo tối đa ${PER_PERSON} món` : d.entries.length >= MAX_GIFTS ? `Cây chỉ treo được ${MAX_GIFTS} món thôi` : ''; if (full) return ctx.toast(full); openSheet(s, ctx, null, true); }));
    sub.appendChild(btn('soft', '🔗 Mời vào phòng', () => ctx.$('#copyCode').click()));
    if (host) sub.appendChild(d.entries.some((e) => e.bot)
      ? btn('soft', '🤖 Gỡ bot', () => d.entries.filter((e) => e.bot).forEach((e) => ctx.socket.emit('act', { a: 'unhang', id: e.id })))
      : btn('soft', '🤖 Bot thử', () => { ctx.sfx.pop(); for (let i = 0; i < 3; i++) ctx.socket.emit('addBot', {}); }));
    box.append(row, sub);
  } else if (d.phase === 'pick') {
    if (myTurn) {
      const many = d.entries.filter((e) => e.owner === me).length > 1;
      ctx.banner(d.aim < 0 ? `✨ ${many ? `Mời ${cur.name}` : 'Tới lượt bạn'}, chọn 1 bao lì xì trên cây` : `Mở bao số ${d.aim + 1} chứ?`, true);
      if (d.aim >= 0) row.appendChild(btn('big pink', `🧧 Mở bao số ${d.aim + 1}`, () => { ctx.sfx.pop(); ctx.socket.emit('act', { a: 'open', box: d.aim }); }));
    } else {
      ctx.banner(d.aim < 0 ? `👀 ${cur.name} đang chọn bao lì xì…` : `😳 ${cur.name} đang nhắm bao số ${d.aim + 1}…`, false);
      if (host && !cur.bot) row.appendChild(btn('soft', `🙋 Chọn giúp ${cur.name}`, () => { ctx.sfx.pop(); ctx.socket.emit('act', { a: 'help' }); }));
    }
    box.appendChild(row);
  } else if (end) {
    ctx.banner('🌸 Chúc cả nhà năm mới an lành!', false);
    if (host) {
      row.append(btn('pink', '📷 Vòng mới', () => { if (confirm('Dọn cây để mọi người treo quà mới?')) ctx.socket.emit('act', { a: 'again' }); }),
        btn('soft', '🎲 Bốc lại quà cũ', () => { if (confirm('Bỏ kết quả này và bốc lại từ đầu?')) ctx.socket.emit('act', { a: 'again', keep: true }); }));
      box.appendChild(row);
    }
  } else if (d.phase !== 'spin') ctx.banner('', false);
}

export function onEvent(ev, ctx) {
  if (ev.kind !== 'dq') return;
  if (ev.what === 'open' || ev.what === 'img') pics.set(ev.gift, { ...(pics.get(ev.gift) || {}), img: ev.img, emoji: ev.emoji, ...(ev.hint ? { hint: ev.hint } : {}) });
  if (ev.what === 'open' && last) startReveal(ev, last, ctx);
  if (ev.what === 'img') ctx.rerender();
  if (ev.what === 'hang') ctx.sfx.pop();
  if (ev.what === 'redo' && last) { ctx.sfx.whoosh(); ctx.toast(`🔄 ${E(last, ev.by).name} trả quà lên cây, bóc lại nha`); }
  if (ev.what === 'no' && pend && pend.id === ev.id) { clearInterval(pend.t); mineThumb.delete(pend.id); pend = null; ctx.rerender(); }
  if (ev.what === 'end') { ctx.sfx.fanfare(); ctx.confetti(); }
}
