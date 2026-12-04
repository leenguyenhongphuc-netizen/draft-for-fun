// Hiệu ứng dùng chung cho Cờ Vua / Cờ Tướng: nổ khi ăn quân, rung bàn, chữ CHIẾU! hiện giữa bàn.
const GLYPHS = { capture: ['💥', '✨', '⭐', '💢'], mate: ['💥', '🔥', '⭐', '✨', '🎆'], check: ['⚡', '❗', '✨'] };

/** Nổ tung tại (x%, y%) của layer: một vòng sóng + các hạt bay ra */
export function burst(layer, x, y, kind = 'capture', power = 1) {
  if (!layer) return;
  const wrap = document.createElement('div');
  wrap.className = 'fx-burst ' + kind;
  wrap.style.left = x + '%'; wrap.style.top = y + '%';
  const ring = document.createElement('i'); ring.className = 'fx-ring'; wrap.appendChild(ring);
  const n = Math.round((kind === 'mate' ? 14 : 8) * power);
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
  const f = document.createElement('div'); f.className = 'fx-flash' + (mate ? ' mate' : '');
  const b = document.createElement('div'); b.className = 'fx-banner' + (mate ? ' mate' : ''); b.textContent = text;
  host.appendChild(f); host.appendChild(b);
  setTimeout(() => { f.remove(); b.remove(); }, mate ? 1700 : 1200);
}
