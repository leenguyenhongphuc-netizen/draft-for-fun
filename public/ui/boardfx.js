// Hiệu ứng dùng chung cho Cờ Vua / Cờ Tướng: nổ khi ăn quân, rung bàn, chữ CHIẾU! hiện giữa bàn.
const GLYPHS = { capture: ['💥', '✨', '⭐', '💢'], mate: ['💥', '🔥', '⭐', '✨', '🎆'], check: ['⚡', '❗', '✨'],
  queen: ['💔', '😭', '💧', '👑'], promo: ['✨', '🌟', '👑', '⭐', '🎉'], king: ['👑', '💥', '🔥', '⭐'], dust: ['💨', '✨'], castle: ['🏰', '✨'] };

/** Nổ tung tại (x%, y%) của layer: một vòng sóng + các hạt bay ra */
export function burst(layer, x, y, kind = 'capture', power = 1) {
  if (!layer) return;
  const wrap = document.createElement('div');
  wrap.className = 'fx-burst ' + kind;
  wrap.style.left = x + '%'; wrap.style.top = y + '%';
  const ring = document.createElement('i'); ring.className = 'fx-ring'; wrap.appendChild(ring);
  const n = Math.round((kind === 'mate' || kind === 'promo' || kind === 'king' ? 14 : 8) * power);
  const set = GLYPHS[kind] || GLYPHS.capture;
  for (let k = 0; k < n; k++) {
    const p = document.createElement('i'); p.className = 'fx-p';
    const a = (k / n) * Math.PI * 2 + Math.random() * 0.5, d = (55 + Math.random() * 70) * (kind === 'mate' ? 1.5 : 1);
    p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px');
    p.style.setProperty('--rot', (Math.random() * 360 - 180) + 'deg');
    p.textContent = set[k % set.length]; p.style.fontSize = (16 + Math.random() * 14) + 'px';
    wrap.appendChild(p);
  }
  layer.appendChild(wrap);
  setTimeout(() => wrap.remove(), 900);
}

/** Rung cả bàn */
export function shake(el, strong = false) {
  if (!el) return;
  const c = strong ? 'fx-shake2' : 'fx-shake';
  el.classList.remove('fx-shake', 'fx-shake2'); void el.offsetWidth; el.classList.add(c);
  setTimeout(() => el.classList.remove(c), strong ? 700 : 420);
}

/** Chữ lớn giữa bàn + đỏ loé toàn bàn */
export function banner(host, text, mate = false) {
  if (!host) return;
  const v = mate === true ? 'mate' : (mate || '');       // 'mate' | 'gold' | 'purple' | 'blue' | ''
  const long = v === 'mate' || v === 'gold' || v === 'purple';
  const f = document.createElement('div'); f.className = 'fx-flash ' + v;
  const b = document.createElement('div'); b.className = 'fx-banner ' + v; b.textContent = text;
  b.style.setProperty('--bd', String(Math.max(v === 'mate' ? 5.5 : v === 'blue' ? 8 : v ? 6.5 : 7, text.length * 0.78)));
  host.appendChild(f); host.appendChild(b);
  setTimeout(() => { f.remove(); b.remove(); }, long ? 1700 : 1200);
}

/** Vòng nhấp nháy quanh một ô (vd. Vua đang bị chiếu) */
export function ping(layer, x, y, color = 'red', ms = 1600) {
  if (!layer) return;
  const el = document.createElement('i'); el.className = 'fx-ping ' + color;
  el.style.left = x + '%'; el.style.top = y + '%';
  layer.appendChild(el); setTimeout(() => el.remove(), ms);
}

/** Cột sáng bắn lên từ một ô (phong cấp) */
export function pillar(layer, x, y, color = 'gold') {
  if (!layer) return;
  const el = document.createElement('i'); el.className = 'fx-pillar ' + color;
  el.style.left = x + '%'; el.style.top = y + '%';
  layer.appendChild(el); setTimeout(() => el.remove(), 1200);
}

/** Chữ/emoji bay lên rồi mờ dần */
export function floaty(layer, x, y, text, color = '') {
  if (!layer) return;
  const el = document.createElement('i'); el.className = 'fx-float ' + color; el.textContent = text;
  el.style.left = Math.max(22, Math.min(78, x)) + '%'; el.style.top = Math.max(10, Math.min(92, y)) + '%';
  el.style.setProperty('--fd', String(Math.max(14, text.length * 1.1)));
  layer.appendChild(el); setTimeout(() => el.remove(), 1300);
}

/** Viền đỏ/vàng chớp quanh cả bàn */
export function vignette(host, color = 'red') {
  if (!host) return;
  const el = document.createElement('div'); el.className = 'fx-vig ' + color;
  host.appendChild(el); setTimeout(() => el.remove(), 1300);
}

/** Vệt từ ô đi tới ô đến (quân đi xa) */
export function trail(layer, x1, y1, x2, y2) {
  if (!layer) return;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  const el = document.createElement('i'); el.className = 'fx-trail';
  el.style.left = x1 + '%'; el.style.top = y1 + '%'; el.style.width = len + '%';
  el.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  layer.appendChild(el); setTimeout(() => el.remove(), 600);
}

// ---------- Đồng hồ cờ ----------
let clkTimer = null, clkSnap = null;
const fmtClk = (ms) => {
  const t = Math.ceil(ms / 1000), m = Math.floor(t / 60), s = t % 60;
  return ms < 10000 && ms > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
};
function paintClk() {
  if (!clkSnap || !clkSnap.root.isConnected) { clearInterval(clkTimer); clkTimer = null; return; }
  const d = Date.now() - clkSnap.rx, c = clkSnap.c;
  clkSnap.root.querySelectorAll('.clk').forEach((el) => {
    const k = Number(el.dataset.k);
    let ms = c.ms[k];
    if (c.turn === k) ms = Math.max(0, ms - d);
    el.textContent = '⏱ ' + fmtClk(ms);
    el.classList.toggle('run', c.turn === k);
    el.classList.toggle('low', ms < 15000);
  });
}
/** Gắn đồng hồ cho các phần tử .clk[data-k] trong root; s.clock = null thì tắt. */
export function setClock(s, root) {
  clkSnap = s.clock ? { c: s.clock, rx: Date.now(), root } : null;
  if (!clkSnap) { clearInterval(clkTimer); clkTimer = null; return; }
  paintClk();
  if (!clkTimer) clkTimer = setInterval(paintClk, 250);
}

/** Skin đang dùng của mình (cửa hàng › Skin game) — chỉ đổi giao diện trên máy mình */
export function skinOf(ctx, slot) {
  try { const c = ctx.hostCos ? ctx.hostCos() : {}; return c[slot] || ''; } catch { return ''; }
}

// ---------- Chạm mà không đi được: nói rõ lý do, viền xanh các quân đi được ----------
let flashTill = 0;
/** Gọi khi chạm vào ô không chọn được. own = quân của mình, checked = đang bị chiếu */
export function cantMove(ctx, { own, checked, king = 'Vua', redraw }) {
  if (!own && !checked) return;
  ctx.toast(checked ? `⚠️ ${king} đang bị chiếu! Chỉ đi được quân viền xanh` : 'Quân này đang không đi được, thử quân viền xanh nha');
  ctx.sfx.deselect && ctx.sfx.deselect();
  flashTill = performance.now() + 1800;
  redraw(); setTimeout(redraw, 1850);
}
/** Có nên viền xanh các quân đi được lúc này không */
export const showCan = (checked, sel) => sel < 0 && (checked || performance.now() < flashTill);
