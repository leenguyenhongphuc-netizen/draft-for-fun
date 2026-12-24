// Hiệu ứng lớn trên màn hình: sét đánh, heo chạy, heo tông nhau, tàu đôi thông, con dấu tứ quý.
// Tất cả là DOM + CSS animation để nhẹ cho điện thoại.

const layer = () => document.getElementById('fx');
const W = () => window.innerWidth;
const H = () => window.innerHeight;

function el(cls, html = '', style = {}) {
  const d = document.createElement('div');
  d.className = cls;
  if (html) d.innerHTML = html;
  Object.assign(d.style, style);
  layer().appendChild(d);
  return d;
}
const later = (ms, fn) => setTimeout(fn, ms);
const kill = (d, ms) => later(ms, () => d.remove());

// ---------- Sét đánh ----------
function boltPath(x0, y0, x1, y1, jag) {
  const pts = [[x0, y0]];
  const n = 9;
  for (let i = 1; i < n; i++) {
    const k = i / n;
    pts.push([x0 + (x1 - x0) * k + (Math.random() - 0.5) * jag, y0 + (y1 - y0) * k + (Math.random() - 0.5) * jag * 0.3]);
  }
  pts.push([x1, y1]);
  return pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
}

export function lightning(target, bolts = 1) {
  const dark = el('fx-dark');
  kill(dark, 1100);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'fx-bolts');
  svg.setAttribute('viewBox', `0 0 ${W()} ${H()}`);
  for (let b = 0; b < bolts; b++) {
    const x0 = target.x + (Math.random() - 0.5) * W() * 0.7;
    const pts = boltPath(x0, -20, target.x + (Math.random() - 0.5) * 30, target.y, 70);
    for (const [w, c] of [[14, 'rgba(255,230,120,.45)'], [6, '#fff59d'], [2.5, '#ffffff']]) {
      const pl = document.createElementNS(NS, 'polyline');
      pl.setAttribute('points', pts);
      pl.setAttribute('fill', 'none');
      pl.setAttribute('stroke', c);
      pl.setAttribute('stroke-width', w);
      pl.setAttribute('stroke-linejoin', 'round');
      pl.style.animationDelay = b * 0.12 + 's';
      svg.appendChild(pl);
    }
    // nhánh phụ
    const mid = pts.split(' ')[4].split(',').map(Number);
    const br = document.createElementNS(NS, 'polyline');
    br.setAttribute('points', boltPath(mid[0], mid[1], mid[0] + (Math.random() - 0.5) * 160, mid[1] + 80 + Math.random() * 80, 40));
    br.setAttribute('fill', 'none'); br.setAttribute('stroke', '#fff59d'); br.setAttribute('stroke-width', 2);
    br.style.animationDelay = b * 0.12 + 's';
    svg.appendChild(br);
  }
  layer().appendChild(svg);
  kill(svg, 900);
  // Tia lửa tại chỗ bị đánh
  later(120, () => {
    const boom = el('fx-boom', '', { left: target.x + 'px', top: target.y + 'px' });
    kill(boom, 700);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const sp = el('fx-spark', ['⚡', '✨', '💥'][i % 3], { left: target.x + 'px', top: target.y + 'px' });
      sp.style.setProperty('--dx', Math.cos(a) * (60 + Math.random() * 50) + 'px');
      sp.style.setProperty('--dy', Math.sin(a) * (60 + Math.random() * 50) + 'px');
      kill(sp, 900);
    }
  });
}

// Heo bị sét đánh hoá heo quay 🍖
export function roastPig(target) {
  const pig = el('fx-roast', '<span>🐷</span>', { left: target.x + 'px', top: target.y + 'px' });
  later(450, () => { pig.innerHTML = '<span>🍖</span><b>Heo quay!</b>'; pig.classList.add('done'); });
  kill(pig, 2000);
  for (let i = 0; i < 3; i++) {
    const smoke = el('fx-smoke', '💨', { left: target.x + (i - 1) * 22 + 'px', top: target.y + 'px', animationDelay: 0.45 + i * 0.1 + 's' });
    kill(smoke, 1800);
  }
}

// ---------- Heo chạy ngang màn hình ----------
export function pigRun(count = 1, y = H() * 0.42) {
  for (let i = 0; i < count; i++) {
    const rtl = i % 2 === 1;
    const run = el('fx-run' + (rtl ? ' rtl' : ''), '<span class="bob">🐷</span>', { top: y + i * 46 + 'px', animationDelay: i * 0.18 + 's' });
    kill(run, 2200);
    for (let k = 0; k < 6; k++) {
      later(i * 180 + k * 220, () => {
        const r = run.getBoundingClientRect();
        if (!r.width) return;
        const d = el('fx-dust', '💨', { left: (rtl ? r.right : r.left) + 'px', top: r.top + r.height * 0.6 + 'px' });
        if (rtl) d.style.transform = 'scaleX(-1)';
        kill(d, 700);
      });
    }
  }
  const t = el('fx-label pig', 'Ụt ịt! 🐽', { top: y - 60 + 'px' });
  kill(t, 1500);
}

// ---------- Heo đè heo: hai con tông nhau ----------
export function pigBump(center) {
  const y = center.y - 20;
  const a = el('fx-bump left', '<span>🐷</span>', { top: y + 'px' });
  const b = el('fx-bump right', '<span>🐷</span>', { top: y + 'px' });
  kill(a, 1600); kill(b, 1600);
  later(480, () => {
    const pow = el('fx-pow', 'BỐP!', { left: center.x + 'px', top: y + 'px' });
    kill(pow, 1100);
    for (let i = 0; i < 8; i++) {
      const s = el('fx-spark', ['⭐', '💫', '✨'][i % 3], { left: center.x + 'px', top: y + 'px' });
      const ang = (i / 8) * Math.PI * 2;
      s.style.setProperty('--dx', Math.cos(ang) * 80 + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * 60 + 'px');
      kill(s, 900);
    }
  });
}

// ---------- Đôi thông: đoàn tàu chở bài ----------
export function train(pairs = 3) {
  const cars = Array.from({ length: pairs }, () => '<i>🃏🃏</i>').join('');
  const tr = el('fx-train', `<span class="engine">🚂</span>${cars}<span class="puff">💨</span>`, { top: H() * 0.36 + 'px' });
  kill(tr, 2600);
  const t = el('fx-label train', `${pairs} ĐÔI THÔNG! 🚂`, { top: H() * 0.28 + 'px' });
  kill(t, 1800);
}

// ---------- Tứ quý: 4 lá đập xuống + con dấu ----------
export function quadSlam(center, cardEls = []) {
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  corners.forEach(([sx, sy], i) => {
    const c = el('fx-slam-card', cardEls[i] ? '' : '🂠', { left: center.x + 'px', top: center.y + 'px' });
    if (cardEls[i]) c.appendChild(cardEls[i]);
    c.style.setProperty('--sx', sx * W() * 0.6 + 'px');
    c.style.setProperty('--sy', sy * H() * 0.5 + 'px');
    c.style.setProperty('--r', (sx * sy * 25) + 'deg');
    c.style.animationDelay = i * 0.12 + 's';
    kill(c, 1500);
  });
  later(560, () => {
    const ring = el('fx-ring', '', { left: center.x + 'px', top: center.y + 'px' });
    const ring2 = el('fx-ring', '', { left: center.x + 'px', top: center.y + 'px', animationDelay: '0.12s' });
    kill(ring, 900); kill(ring2, 1000);
    const st = el('fx-stamp', 'TỨ QUÝ!', { left: center.x + 'px', top: center.y - 90 + 'px' });
    kill(st, 1700);
  });
}

// ---------- Chặt chồng: chữ lửa ----------
export function chainText(n) {
  const t = el('fx-chain', `CHẶT CHỒNG ×${n}! 🔥`);
  kill(t, 1900);
  for (let i = 0; i < 14; i++) {
    const f = el('fx-fire', '🔥', { left: Math.random() * W() + 'px', animationDelay: Math.random() * 0.4 + 's' });
    kill(f, 1800);
  }
}

// ---------- Hạt bung ra tại một điểm (dùng cho cảnh không có 3D) ----------
export function burstAt(pt, emojis = ['✨', '⭐'], n = 12) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const r = 70 + Math.random() * 90;
    const sp = el('fx-spark big', emojis[i % emojis.length], { left: pt.x + 'px', top: pt.y + 'px' });
    sp.style.setProperty('--dx', Math.cos(a) * r + 'px');
    sp.style.setProperty('--dy', Math.sin(a) * r - 40 + 'px');
    kill(sp, 950);
  }
}

// ---------- Thả emoji: mỗi emoji một kiểu hiệu ứng riêng ----------
const rnd = (a, b) => a + Math.random() * (b - a);
let K = 1; // phóng to hiệu ứng theo cỡ màn hình
function fly(txt, pt, frames, opt = {}) {
  const d = el('fx-emo' + (opt.cls ? ' ' + opt.cls : ''), txt, { left: pt.x + 'px', top: pt.y + 'px', fontSize: (opt.size || 28) * K + 'px' });
  const a = d.animate(frames, { duration: opt.dur || 1200, delay: opt.delay || 0, easing: opt.ease || 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
  a.onfinish = () => d.remove();
  return d;
}
const T = (x, y, s = 1, r = 0) => `translate(-50%,-50%) translate(${x * K}px, ${y * K}px) scale(${s}) rotate(${r}deg)`;

export function emote(emoji, pt) {
  K = Math.max(1.2, Math.min(1.8, Math.min(W(), H() * 1.3) / 420));
  // Ghế ở sát mép trên thì hạ điểm bắt đầu xuống cho hiệu ứng không trôi ra ngoài màn hình
  pt = { x: Math.max(90, Math.min(W() - 90, pt.x)), y: Math.max(170 * K, Math.min(H() - 80, pt.y)) };
  // Emoji chính: nảy to ra rồi bay lên
  fly(emoji, pt, [
    { transform: T(0, 0, 0.2), opacity: 0 },
    { transform: T(0, -30, 2.4, -8), opacity: 1, offset: 0.18 },
    { transform: T(0, -40, 2.0, 6), opacity: 1, offset: 0.32 },
    { transform: T(0, -46, 2.2, -4), opacity: 1, offset: 0.6 },
    { transform: T(0, -90, 1.5, 0), opacity: 0 },
  ], { size: 36, dur: 1800, cls: 'main' });
  // Vòng sáng
  fly('', pt, [{ transform: T(0, -30, 0.2), opacity: 0.9 }, { transform: T(0, -30, 3.2), opacity: 0 }], { cls: 'ring', dur: 700 });
  const many = (n, make) => { for (let i = 0; i < n; i++) make(i); };
  switch (emoji) {
    case '😂':
      many(6, (i) => fly(['HA', 'HA', 'HÍ', 'HAHA', 'KAKA', 'HÌ'][i], pt, [{ transform: T(0, -20, 0.4), opacity: 0 }, { transform: T(rnd(-110, 110), rnd(-150, -60), 1.1, rnd(-20, 20)), opacity: 1, offset: 0.4 }, { transform: T(rnd(-140, 140), rnd(-200, -120), 1, rnd(-30, 30)), opacity: 0 }], { cls: 'word', size: 20, dur: 1300, delay: i * 90 }));
      many(8, (i) => fly('💧', pt, [{ transform: T((i % 2 ? 1 : -1) * 22, -40, 0.5), opacity: 1 }, { transform: T((i % 2 ? 1 : -1) * rnd(60, 130), rnd(-80, 10), 0.9), opacity: 0 }], { size: 16, dur: 800, delay: 200 + i * 80, ease: 'ease-out' }));
      break;
    case '😭':
      fly('🌧️', pt, [{ transform: T(0, -120, 0.3), opacity: 0 }, { transform: T(0, -120, 1.6), opacity: 1, offset: 0.2 }, { transform: T(0, -120, 1.6), opacity: 1, offset: 0.8 }, { transform: T(0, -130, 1.2), opacity: 0 }], { size: 34, dur: 1900 });
      many(16, (i) => fly('💧', pt, [{ transform: T(rnd(-45, 45), -95, 0.6), opacity: 0 }, { transform: T(rnd(-45, 45), -70, 0.8), opacity: 1, offset: 0.15 }, { transform: T(rnd(-60, 60), 70, 0.9), opacity: 0 }], { size: 16, dur: 900, delay: 250 + i * 70, ease: 'ease-in' }));
      break;
    case '😡':
      layer().animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-6px,3px)' }, { transform: 'translate(6px,-3px)' }, { transform: 'translate(0,0)' }], { duration: 300, iterations: 2 });
      many(6, (i) => fly(i % 2 ? '💢' : '💨', pt, [{ transform: T(0, -40, 0.4), opacity: 0 }, { transform: T((i % 2 ? 1 : -1) * rnd(60, 110), rnd(-110, -40), 1.3, rnd(-30, 30)), opacity: 1, offset: 0.5 }, { transform: T((i % 2 ? 1 : -1) * rnd(90, 150), rnd(-160, -80), 1.6), opacity: 0 }], { size: 26, dur: 1000, delay: i * 110 }));
      el('fx-flash red').animate([{ opacity: 0 }, { opacity: 0.35 }, { opacity: 0 }], { duration: 500 }).onfinish = function () { this.effect.target.remove(); };
      break;
    case '🥰':
      many(14, (i) => { const x = rnd(-90, 90); fly(['💕', '💖', '💗', '💓', '💘'][i % 5], pt, [{ transform: T(x * 0.2, -20, 0.3), opacity: 0 }, { transform: T(x * 0.6 + 15, -60, 1, -10), opacity: 1, offset: 0.35 }, { transform: T(x - 15, -115, 1.1, 10), opacity: 1, offset: 0.7 }, { transform: T(x, -165, 0.9), opacity: 0 }], { size: rnd(18, 30), dur: 1800, delay: i * 90, ease: 'ease-out' }); });
      break;
    case '👍':
      fly('+1', pt, [{ transform: T(30, -60, 0.4), opacity: 0 }, { transform: T(50, -110, 1.4), opacity: 1, offset: 0.4 }, { transform: T(60, -160, 1.2), opacity: 0 }], { cls: 'word big', size: 26, dur: 1200, delay: 150 });
      many(12, (i) => { const a = (i / 12) * Math.PI * 2; fly(i % 2 ? '✨' : '⭐', pt, [{ transform: T(0, -40, 0.3), opacity: 1 }, { transform: T(Math.cos(a) * 110, Math.sin(a) * 110 - 40, 1, 180), opacity: 0 }], { size: 20, dur: 900, delay: 120 }); });
      break;
    case '🔥':
      el('fx-flash orange').animate([{ opacity: 0 }, { opacity: 0.25 }, { opacity: 0 }], { duration: 700 }).onfinish = function () { this.effect.target.remove(); };
      many(16, (i) => fly('🔥', pt, [{ transform: T(rnd(-40, 40), 10, 0.4), opacity: 0 }, { transform: T(rnd(-60, 60), rnd(-110, -60), rnd(1, 1.6)), opacity: 1, offset: 0.4 }, { transform: T(rnd(-80, 80), rnd(-230, -160), 0.6), opacity: 0 }], { size: 26, dur: 1100, delay: i * 50, ease: 'ease-out' }));
      break;
    case '🐷':
      fly('Ụt ịt! 🐽', pt, [{ transform: T(0, -70, 0.3), opacity: 0 }, { transform: T(0, -120, 1.2), opacity: 1, offset: 0.3 }, { transform: T(0, -150, 1.1), opacity: 0 }], { cls: 'word', size: 20, dur: 1400, delay: 200 });
      many(5, (i) => fly('🐷', pt, [{ transform: T(-160, 40, 0.8), opacity: 0 }, { transform: T(-100, 0, 0.9), opacity: 1, offset: 0.1 }, { transform: T(0, -40, 1, 0), opacity: 1, offset: 0.5 }, { transform: T(100, 0, 0.9), opacity: 1, offset: 0.9 }, { transform: T(160, 40, 0.8), opacity: 0 }], { size: 22, dur: 1400, delay: i * 160, ease: 'linear' }));
      break;
    case '🎉':
      many(22, (i) => { const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05); const r = rnd(90, 200); fly(['🎊', '🎉', '✨', '🟡', '🔴', '🔵', '🟢'][i % 7], pt, [{ transform: T(0, -30, 0.3), opacity: 1 }, { transform: T(Math.cos(a) * r, Math.sin(a) * r - 30, 1, rnd(-180, 180)), opacity: 1, offset: 0.55 }, { transform: T(Math.cos(a) * r * 1.2, Math.sin(a) * r + 90, 0.8, rnd(-360, 360)), opacity: 0 }], { size: i % 7 > 2 ? 10 : 20, dur: 1500, ease: 'cubic-bezier(.1,.7,.4,1)' }); });
      break;
    case '😎':
      fly('🕶️', pt, [{ transform: T(0, -260, 1) , opacity: 0 }, { transform: T(0, -40, 1.3), opacity: 1, offset: 0.4 }, { transform: T(0, -40, 1.3), opacity: 1, offset: 0.8 }, { transform: T(0, -60, 1), opacity: 0 }], { size: 30, dur: 1500, ease: 'cubic-bezier(.3,1.4,.5,1)' });
      fly('NGẦU', pt, [{ transform: T(0, -110, 0.3), opacity: 0 }, { transform: T(0, -120, 1.3), opacity: 1, offset: 0.5 }, { transform: T(0, -140, 1.2), opacity: 0 }], { cls: 'word big', size: 22, dur: 1500, delay: 400 });
      many(6, (i) => fly('✨', pt, [{ transform: T(rnd(-60, 60), rnd(-90, -10), 0), opacity: 0 }, { transform: T(rnd(-60, 60), rnd(-90, -10), 1.3, 90), opacity: 1 }, { transform: T(rnd(-60, 60), rnd(-90, -10), 0, 180), opacity: 0 }], { size: 20, dur: 700, delay: 500 + i * 100 }));
      break;
    case '💸':
      many(18, (i) => fly(i % 3 ? '💸' : '🪙', { x: pt.x + rnd(-160, 160), y: pt.y - 220 }, [{ transform: T(0, 0, 0.6, rnd(-30, 30)), opacity: 0 }, { transform: T(rnd(-20, 20), 60, 1, rnd(-40, 40)), opacity: 1, offset: 0.2 }, { transform: T(rnd(-40, 40), 330, 1, rnd(-90, 90)), opacity: 0 }], { size: 24, dur: 1500, delay: i * 70, ease: 'ease-in' }));
      break;
    case '🧨':
      fly('💥', pt, [{ transform: T(0, -40, 0.2), opacity: 0 }, { transform: T(0, -40, 3), opacity: 1, offset: 0.3 }, { transform: T(0, -40, 3.6), opacity: 0 }], { size: 40, dur: 800, delay: 500 });
      many(16, (i) => { const a = (i / 16) * Math.PI * 2; fly(['✨', '🔴', '🟡'][i % 3], pt, [{ transform: T(0, -40, 0.3), opacity: 1 }, { transform: T(Math.cos(a) * 150, Math.sin(a) * 150 - 40, 1), opacity: 0 }], { size: 16, dur: 800, delay: 550 }); });
      setTimeout(() => layer().animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-8px,4px)' }, { transform: 'translate(8px,-4px)' }, { transform: 'translate(0,0)' }], { duration: 250, iterations: 2 }), 550);
      break;
    case '🐉':
      fly('🐉', { x: -80, y: pt.y - 60 }, [{ transform: T(0, 0, 2.4) }, { transform: T(W() / 2 / K, -60, 2.8, -8), offset: 0.5 }, { transform: T(W() / K + 160, 0, 2.4) }], { size: 40, dur: 2200, ease: 'ease-in-out' });
      many(14, (i) => fly(['✨', '☁️', '🔥'][i % 3], { x: (W() * i) / 14, y: pt.y - 50 + rnd(-30, 30) }, [{ transform: T(0, 0, 0), opacity: 0 }, { transform: T(0, -20, 1.2), opacity: 1 }, { transform: T(0, -60, 0.5), opacity: 0 }], { size: 22, dur: 900, delay: (2200 * i) / 14 }));
      break;
    case '👑':
      fly('👑', pt, [{ transform: T(0, -260, 1.4, -20), opacity: 0 }, { transform: T(0, -70, 2.2, 0), opacity: 1, offset: 0.45 }, { transform: T(0, -80, 2.4), opacity: 1, offset: 0.8 }, { transform: T(0, -100, 1.6), opacity: 0 }], { size: 30, dur: 1800, ease: 'cubic-bezier(.3,1.4,.5,1)' });
      many(10, (i) => { const a = (i / 10) * Math.PI * 2; fly('✨', pt, [{ transform: T(0, -70, 0.2), opacity: 0 }, { transform: T(Math.cos(a) * 90, Math.sin(a) * 60 - 70, 1.2), opacity: 1 }, { transform: T(Math.cos(a) * 120, Math.sin(a) * 80 - 70, 0), opacity: 0 }], { size: 20, dur: 1000, delay: 700 }); });
      break;
    case '🌹':
      many(12, (i) => fly(i % 2 ? '🌹' : '🌸', { x: pt.x + rnd(-120, 120), y: pt.y - 200 }, [{ transform: T(0, 0, 0.6, 0), opacity: 0 }, { transform: T(rnd(-30, 30), 120, 1, 120), opacity: 1, offset: 0.4 }, { transform: T(rnd(-60, 60), 260, 0.9, 260), opacity: 0 }], { size: 22, dur: 1700, delay: i * 90, ease: 'ease-in-out' }));
      break;
    case '💤':
      many(5, (i) => fly(['z', 'Z', 'z', 'Z', '💤'][i], pt, [{ transform: T(10, -40, 0.4), opacity: 0 }, { transform: T(30 + i * 12, -90 - i * 20, 1 + i * 0.15, 10), opacity: 1, offset: 0.5 }, { transform: T(40 + i * 16, -140 - i * 26, 1.2), opacity: 0 }], { cls: 'word', size: 22, dur: 1500, delay: i * 220 }));
      break;
    case '🎂':
      fly('HAPPY BIRTHDAY', pt, [{ transform: T(0, -110, 0.3), opacity: 0 }, { transform: T(0, -120, 1.1), opacity: 1, offset: 0.3 }, { transform: T(0, -140, 1), opacity: 0 }], { cls: 'word big', size: 18, dur: 1800, delay: 200 });
      many(14, (i) => { const a = rnd(-Math.PI, 0); fly(['🎈', '🎉', '🕯️', '🎁'][i % 4], pt, [{ transform: T(0, -30, 0.3), opacity: 1 }, { transform: T(Math.cos(a) * 140, Math.sin(a) * 140 - 30, 1), opacity: 0 }], { size: 22, dur: 1300, delay: 150 + i * 40 }); });
      break;
    case '🥶':
      many(16, (i) => fly(i % 2 ? '❄️' : '🧊', { x: pt.x + rnd(-130, 130), y: pt.y - 200 }, [{ transform: T(0, 0, 0.5, 0), opacity: 0 }, { transform: T(rnd(-20, 20), 120, 1, 90), opacity: 1, offset: 0.5 }, { transform: T(rnd(-40, 40), 230, 0.8, 200), opacity: 0 }], { size: 20, dur: 1600, delay: i * 70, ease: 'ease-in' }));
      el('fx-flash ice').animate([{ opacity: 0 }, { opacity: 0.35 }, { opacity: 0 }], { duration: 900 }).onfinish = function () { this.effect.target.remove(); };
      break;
    case '🤯':
      fly('💥', pt, [{ transform: T(0, -60, 0.3), opacity: 0 }, { transform: T(0, -60, 2.6), opacity: 1, offset: 0.35 }, { transform: T(0, -60, 3.2), opacity: 0 }], { size: 36, dur: 900, delay: 300 });
      many(12, (i) => { const a = (i / 12) * Math.PI * 2; fly(['🧠', '💫', '⭐'][i % 3], pt, [{ transform: T(0, -60, 0.3), opacity: 1 }, { transform: T(Math.cos(a) * 130, Math.sin(a) * 130 - 60, 1, 200), opacity: 0 }], { size: 20, dur: 1000, delay: 350 }); });
      break;
    case '🍀':
      many(12, (i) => { const x = rnd(-100, 100); fly(i % 3 ? '🍀' : '✨', pt, [{ transform: T(x * 0.2, -20, 0.3, 0), opacity: 0 }, { transform: T(x, -110, 1, 180), opacity: 1, offset: 0.5 }, { transform: T(x * 1.2, -170, 0.8, 360), opacity: 0 }], { size: 22, dur: 1600, delay: i * 90 }); });
      break;
    case '🎵':
      many(10, (i) => { const x = (i % 2 ? 1 : -1) * rnd(20, 110); fly(['🎵', '🎶', '🎤'][i % 3], pt, [{ transform: T(0, -30, 0.3), opacity: 0 }, { transform: T(x * 0.5, -80, 1, -15), opacity: 1, offset: 0.4 }, { transform: T(x, -150, 1, 15), opacity: 0 }], { size: 22, dur: 1500, delay: i * 120, ease: 'ease-out' }); });
      break;
    case '🙏':
      fly('', pt, [{ transform: T(0, -40, 0.4), opacity: 0 }, { transform: T(0, -40, 2.6), opacity: 0.8, offset: 0.4 }, { transform: T(0, -40, 3.4), opacity: 0 }], { cls: 'ring gold-ring', dur: 1300 });
      fly('Năn nỉ mà 🥺', pt, [{ transform: T(0, -100, 0.3), opacity: 0 }, { transform: T(0, -110, 1.1), opacity: 1, offset: 0.3 }, { transform: T(0, -130, 1), opacity: 0 }], { cls: 'word', size: 18, dur: 1600, delay: 200 });
      break;
    case '🌈':
      fly('🌈', pt, [{ transform: T(0, -60, 0.2), opacity: 0 }, { transform: T(0, -70, 3.4), opacity: 1, offset: 0.35 }, { transform: T(0, -80, 3.6), opacity: 0 }], { size: 36, dur: 1800 });
      many(10, (i) => fly(['✨', '💖', '⭐'][i % 3], pt, [{ transform: T(rnd(-120, 120), rnd(-150, -40), 0), opacity: 0 }, { transform: T(rnd(-120, 120), rnd(-150, -40), 1.2, 90), opacity: 1 }, { transform: T(rnd(-120, 120), rnd(-150, -40), 0, 180), opacity: 0 }], { size: 18, dur: 900, delay: 300 + i * 80 }));
      break;
    default:
      many(8, (i) => { const a = (i / 8) * Math.PI * 2; fly(emoji, pt, [{ transform: T(0, -30, 0.3), opacity: 1 }, { transform: T(Math.cos(a) * 90, Math.sin(a) * 90 - 30, 0.8), opacity: 0 }], { size: 18, dur: 900 }); });
  }
}

// ---------- ✨ Hiệu ứng thắng (mua ở cửa hàng) ----------
export function winFx(kind, name = '') {
  K = Math.max(1, Math.min(1.6, Math.min(W(), H() * 1.3) / 480));
  const c = { x: W() / 2, y: H() * 0.42 };
  if (name) fly(`👑 ${name}`, c, [{ transform: T(0, -120, 0.3), opacity: 0 }, { transform: T(0, -140, 1.2), opacity: 1, offset: 0.2 }, { transform: T(0, -150, 1.2), opacity: 1, offset: 0.85 }, { transform: T(0, -170, 1), opacity: 0 }], { cls: 'word big', size: 26, dur: 3200 });
  const many = (n, make) => { for (let i = 0; i < n; i++) make(i); };
  if (kind === 'fireworks') {
    many(6, (k) => { const o = { x: rnd(W() * 0.15, W() * 0.85), y: rnd(H() * 0.15, H() * 0.5) }; many(14, (i) => { const a = (i / 14) * Math.PI * 2; fly(['✨', '🟡', '🌟'][i % 3], o, [{ transform: T(0, 0, 0.2), opacity: 1 }, { transform: T(Math.cos(a) * 110, Math.sin(a) * 110, 1), opacity: 1, offset: 0.6 }, { transform: T(Math.cos(a) * 130, Math.sin(a) * 130 + 40, 0.4), opacity: 0 }], { size: 18, dur: 1200, delay: k * 380 }); }); });
  } else if (kind === 'lixi') {
    many(40, (i) => fly(i % 4 ? '🧧' : '🪙', { x: rnd(0, W()), y: -40 }, [{ transform: T(0, 0, 1, rnd(-40, 40)) }, { transform: T(rnd(-60, 60) / K, (H() + 80) / K, 1, rnd(-180, 180)) }], { size: 30, dur: rnd(1800, 2600), delay: i * 60, ease: 'ease-in' }));
  } else if (kind === 'goldpig') {
    many(8, (i) => fly('🐷', c, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => { const a = (k / 8) * Math.PI * 2 + i * 0.78; return { transform: T(Math.cos(a) * 170, Math.sin(a) * 110, 1.4, 0) }; }), { cls: 'gold', size: 30, dur: 2600, delay: i * 90, ease: 'linear' }));
    many(16, (i) => fly('🪙', c, [{ transform: T(0, 0, 0.3), opacity: 1 }, { transform: T(rnd(-200, 200), rnd(-200, 120), 1, 360), opacity: 0 }], { size: 22, dur: 1200, delay: 600 + i * 60 }));
  } else if (kind === 'rainbow') {
    fly('🌈', c, [{ transform: T(0, -20, 0.2), opacity: 0 }, { transform: T(0, -40, 5), opacity: 1, offset: 0.35 }, { transform: T(0, -40, 5.4), opacity: 1, offset: 0.8 }, { transform: T(0, -60, 5), opacity: 0 }], { size: 40, dur: 2800 });
    many(30, (i) => fly(['✨', '⭐', '💖', '💫'][i % 4], { x: rnd(0, W()), y: rnd(H() * 0.1, H() * 0.7) }, [{ transform: T(0, 0, 0, 0), opacity: 0 }, { transform: T(0, -10, 1.3, 90), opacity: 1 }, { transform: T(0, -30, 0, 180), opacity: 0 }], { size: 20, dur: 900, delay: 300 + i * 70 }));
  } else if (kind === 'stars') {
    many(14, (i) => fly('🌠', { x: rnd(W() * 0.3, W() * 1.1), y: rnd(-40, H() * 0.3) }, [{ transform: T(0, 0, 1.2), opacity: 0 }, { transform: T(-60, 50, 1.4), opacity: 1, offset: 0.2 }, { transform: T(-360 / K, 300 / K, 1), opacity: 0 }], { size: 30, dur: 1400, delay: i * 160, ease: 'ease-in' }));
  } else if (kind === 'confetti') {
    many(50, (i) => { const side = i % 2 ? 1 : -1; fly(['🎊', '🎉', '🟡', '🔴', '🔵', '🟢', '🟣'][i % 7], { x: side > 0 ? W() - 10 : 10, y: H() * 0.8 }, [{ transform: T(0, 0, 0.6), opacity: 1 }, { transform: T(-side * rnd(80, W() * 0.55) / K, -rnd(H() * 0.35, H() * 0.7) / K, 1, rnd(-360, 360)), opacity: 1, offset: 0.55 }, { transform: T(-side * rnd(120, W() * 0.7) / K, -rnd(0, H() * 0.2) / K, 0.8, rnd(-720, 720)), opacity: 0 }], { size: i % 7 > 1 ? 12 : 24, dur: 2200, delay: (i % 10) * 40, ease: 'cubic-bezier(.1,.7,.4,1)' }); });
  } else if (kind === 'hearts') {
    many(36, (i) => fly(['💖', '💕', '💗', '💘', '💓'][i % 5], { x: rnd(0, W()), y: -40 }, [{ transform: T(0, 0, 1, 0) }, { transform: T(rnd(-40, 40) / K, (H() * 0.5) / K, 1.1, rnd(-30, 30)), offset: 0.5 }, { transform: T(rnd(-60, 60) / K, (H() + 60) / K, 1, rnd(-30, 30)) }], { size: rnd(20, 34), dur: rnd(2000, 2800), delay: i * 60, ease: 'linear' }));
  } else if (kind === 'snow') {
    many(44, (i) => fly(['❄️', '❄️', '✨', '⛄'][i % 4], { x: rnd(-40, W()), y: -40 }, [{ transform: T(0, 0, 1, 0) }, { transform: T(rnd(40, 200) / K, (H() + 80) / K, 1, rnd(180, 540)) }], { size: rnd(16, 32), dur: rnd(2000, 3000), delay: i * 45, ease: 'linear' }));
  } else if (kind === 'santa') {
    ['🦌', '🦌', '🦌', '🛷', '🎅'].forEach((e, i) => fly(e, { x: W() + 60 + i * 46 * K, y: H() * 0.34 - (i === 4 ? 26 * K : 0) }, [{ transform: T(0, 30, 1.5) }, { transform: T(-(W() * 0.55 + 60) / K, -60, 1.7, -4), offset: 0.5 }, { transform: T(-(W() + 420) / K, 10, 1.5) }], { size: 36, dur: 3200, ease: 'ease-in-out' }));
    many(26, (i) => fly(['🎁', '🪙', '✨'][i % 3], { x: W() - (W() * i) / 26, y: H() * 0.36 }, [{ transform: T(0, 0, 0.3), opacity: 0 }, { transform: T(rnd(-20, 20), 40, 1.1, rnd(-60, 60)), opacity: 1, offset: 0.25 }, { transform: T(rnd(-40, 40), 330, 1, rnd(-240, 240)), opacity: 0 }], { size: 26, dur: 1700, delay: 400 + i * 80, ease: 'ease-in' }));
  } else if (kind === 'dragon') {
    fly('🐉', { x: -120, y: H() * 0.35 }, [{ transform: T(0, 0, 3) }, { transform: T((W() / 2 + 120) / K, -60, 3.6, -6), offset: 0.5 }, { transform: T((W() + 260) / K, 0, 3) }], { cls: 'gold', size: 44, dur: 2800, ease: 'ease-in-out' });
    many(24, (i) => fly(['🪙', '✨', '🔥'][i % 3], { x: (W() * i) / 24, y: H() * 0.35 + rnd(-40, 40) }, [{ transform: T(0, 0, 0), opacity: 0 }, { transform: T(0, 30, 1.3), opacity: 1 }, { transform: T(0, 160, 0.6), opacity: 0 }], { size: 22, dur: 1200, delay: (2800 * i) / 24 }));
  }
}

// ---------- 🏷️ Màn ra mắt danh hiệu khi vào phòng ----------
export function titleEnter(html, name, parts = ['✨']) {
  K = Math.max(1, Math.min(1.5, Math.min(W(), H() * 1.3) / 480));
  const box = document.createElement('div');
  box.className = 'title-enter';
  box.innerHTML = `<div class="te-name"></div>${html}`;
  box.querySelector('.te-name').textContent = `✨ ${name} đã vào phòng`;
  document.body.appendChild(box);
  box.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.12)', opacity: 1, offset: 0.15 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.85 }, { transform: 'translate(-50%,-80%) scale(.9)', opacity: 0 }], { duration: 2600, easing: 'ease-out', fill: 'forwards' }).onfinish = () => box.remove();
  const c = { x: W() / 2, y: H() * 0.3 };
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    fly(parts[i % parts.length], c, [{ transform: T(0, 0, 0.3), opacity: 0 }, { transform: T(Math.cos(a) * 60, Math.sin(a) * 40, 0.8), opacity: 1, offset: 0.2 }, { transform: T(Math.cos(a) * 170, Math.sin(a) * 110 + 40, 1.1, rnd(-90, 90)), opacity: 0 }], { size: 22, dur: 1500, delay: 150 + (i % 6) * 40 });
  }
}

// ---------- 🎯 Ném emoji đã mua vào người khác: bay theo cung rồi có hiệu ứng riêng tại chỗ trúng ----------
// Toạ độ tuyệt đối trên màn hình (không dùng pt + offset như fly()).
function flyAbs(txt, frames, opt = {}) {
  const d = el('fx-emo' + (opt.cls ? ' ' + opt.cls : ''), txt, { left: '0px', top: '0px', fontSize: (opt.size || 28) * K + 'px' });
  const a = d.animate(frames, { duration: opt.dur || 1000, delay: opt.delay || 0, easing: opt.ease || 'linear', fill: 'both' });
  a.onfinish = () => d.remove();
  return d;
}
const at = (x, y, s = 1, r = 0) => `translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
/** Quỹ đạo parabol từ a tới b */
function arc(a, b, h, spin = 0, s0 = 1, s1 = 1, n = 18) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t - 4 * h * t * (1 - t);
    return { transform: at(x, y, s0 + (s1 - s0) * t, spin * t), opacity: i === n ? 0 : 1 };
  });
}
const sparksAt = (c, list, n, spread, size, dur, delay = 0) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.3, r = spread * (0.6 + Math.random() * 0.6);
    flyAbs(list[i % list.length], [{ transform: at(c.x, c.y, 0.3), opacity: 1 }, { transform: at(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, 1, 200), opacity: 0 }], { size, dur, delay });
  }
};
const shake = (ms = 320, amp = 8) => layer().animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-amp}px,${amp / 2}px)` }, { transform: `translate(${amp}px,${-amp / 2}px)` }, { transform: 'translate(0,0)' }], { duration: ms, iterations: 2 });

const IMPACT = {
  '💸': (b) => { for (let i = 0; i < 22; i++) flyAbs(i % 3 ? '🪙' : '💸', [{ transform: at(b.x + rnd(-150, 150), b.y - 320, 0.8, rnd(-60, 60)), opacity: 1 }, { transform: at(b.x + rnd(-170, 170), b.y + 80, 1, rnd(-180, 180)), opacity: 0 }], { size: 22, dur: 1400, delay: i * 60, ease: 'ease-in' }); },
  '🧨': (b) => { flyAbs('💥', [{ transform: at(b.x, b.y, 0.2), opacity: 1 }, { transform: at(b.x, b.y, 3.2), opacity: 1, offset: 0.35 }, { transform: at(b.x, b.y, 3.6), opacity: 0 }], { size: 40, dur: 700 }); sparksAt(b, ['✨', '🔴', '🟡'], 18, 150, 16, 800, 80); shake(360, 10); el('fx-flash orange').animate([{ opacity: 0 }, { opacity: 0.45 }, { opacity: 0 }], { duration: 500 }).onfinish = function () { this.effect.target.remove(); }; },
  '🐉': (b) => { for (let i = 0; i < 12; i++) flyAbs(['🔥', '🔥', '💨', '✨'][i % 4], [{ transform: at(b.x - 40, b.y + 40, 0.3), opacity: 1 }, { transform: at(b.x + rnd(-130, 60), b.y + rnd(-110, 30), rnd(1, 1.7), rnd(-30, 30)), opacity: 1, offset: 0.5 }, { transform: at(b.x + rnd(-170, 80), b.y + rnd(-160, -20), 0.6), opacity: 0 }], { size: 26, dur: 1000, delay: i * 60 }); el('fx-flash orange').animate([{ opacity: 0 }, { opacity: 0.3 }, { opacity: 0 }], { duration: 700 }).onfinish = function () { this.effect.target.remove(); }; },
  '👑': (b) => { flyAbs('👑', [{ transform: at(b.x, b.y - 260, 1.4, -15), opacity: 0 }, { transform: at(b.x, b.y - 30, 1.8, 0), opacity: 1, offset: 0.4 }, { transform: at(b.x, b.y - 60, 1.8, 0), opacity: 1, offset: 0.55 }, { transform: at(b.x, b.y - 40, 1.7, 0), opacity: 1, offset: 0.7 }, { transform: at(b.x, b.y - 70, 1.5), opacity: 0 }], { size: 34, dur: 1500, ease: 'cubic-bezier(.3,1.3,.5,1)' }); sparksAt({ x: b.x, y: b.y - 60 }, ['✨', '⭐', '💛'], 14, 110, 18, 900, 500); flyAbs('👑 Đăng quang!', [{ transform: at(b.x, b.y - 130, 0.4), opacity: 0 }, { transform: at(b.x, b.y - 150, 1.1), opacity: 1, offset: 0.25 }, { transform: at(b.x, b.y - 160, 1.1), opacity: 0 }], { cls: 'word big', size: 18, dur: 1800, delay: 500 }); },
  '💯': (b) => { flyAbs('💯', [{ transform: at(b.x, b.y - 120, 3.2), opacity: 0 }, { transform: at(b.x, b.y - 40, 1), opacity: 1, offset: 0.2 }, { transform: at(b.x, b.y - 40, 1.1), opacity: 1, offset: 0.35 }, { transform: at(b.x, b.y - 40, 1.4), opacity: 0 }], { size: 40, dur: 1100, ease: 'ease-out' }); flyAbs('', [{ transform: at(b.x, b.y, 0.2), opacity: 0.9 }, { transform: at(b.x, b.y, 4), opacity: 0 }], { cls: 'ring', dur: 650, delay: 200 }); shake(300, 9); },
  '🌹': (b) => { for (let i = 0; i < 16; i++) flyAbs(i % 3 ? '🌹' : '🌸', [{ transform: at(b.x, b.y - 30, 0.5), opacity: 1 }, { transform: at(b.x + rnd(-130, 130), b.y + rnd(-120, 40), 1, rnd(-120, 120)), opacity: 1, offset: 0.4 }, { transform: at(b.x + rnd(-150, 150), b.y + rnd(80, 200), 0.9, rnd(-240, 240)), opacity: 0 }], { size: 24, dur: 1800, delay: i * 70, ease: 'ease-in-out' }); },
  '🤡': (b) => { flyAbs('📯 HÔNG! HÔNG!', [{ transform: at(b.x, b.y - 90, 0.3), opacity: 0 }, { transform: at(b.x, b.y - 110, 1.1), opacity: 1, offset: 0.3 }, { transform: at(b.x, b.y - 120, 1.1), opacity: 0 }], { cls: 'word big', size: 17, dur: 1500 }); for (let i = 0; i < 6; i++) flyAbs(i % 2 ? '🤡' : '🎈', [{ transform: at(b.x, b.y, 0.3), opacity: 1 }, { transform: at(b.x + (i - 2.5) * 50, b.y - 150 - i * 20, 1, rnd(-40, 40)), opacity: 0 }], { size: 22, dur: 1300, delay: i * 90 }); },
  '💤': (b) => { ['z', 'Z', 'z', '💤', 'Z'].forEach((t, i) => flyAbs(t, [{ transform: at(b.x + 10, b.y - 40, 0.4), opacity: 0 }, { transform: at(b.x + 20 + i * 14, b.y - 90 - i * 24, 1 + i * 0.15, 8), opacity: 1, offset: 0.5 }, { transform: at(b.x + 30 + i * 18, b.y - 150 - i * 30, 1.2), opacity: 0 }], { cls: 'word', size: 22, dur: 2000, delay: i * 250 })); },
  '🎂': (b) => { flyAbs('🎂 Sinh nhật vui! 🎉', [{ transform: at(b.x, b.y - 120, 0.3), opacity: 0 }, { transform: at(b.x, b.y - 140, 1.1), opacity: 1, offset: 0.3 }, { transform: at(b.x, b.y - 150, 1.1), opacity: 0 }], { cls: 'word big', size: 16, dur: 1800 }); for (let i = 0; i < 14; i++) { const a = rnd(-Math.PI, 0); flyAbs(i % 3 ? '🍰' : '🎉', [{ transform: at(b.x, b.y, 0.4), opacity: 1 }, { transform: at(b.x + Math.cos(a) * 120, b.y + Math.sin(a) * 120, 1, rnd(-180, 180)), opacity: 1, offset: 0.5 }, { transform: at(b.x + Math.cos(a) * 150, b.y + Math.sin(a) * 150 + 90, 0.8), opacity: 0 }], { size: 20, dur: 1400, delay: i * 40, ease: 'ease-in' }); } },
  '🥶': (b) => { for (let i = 0; i < 14; i++) flyAbs(i % 2 ? '❄️' : '🧊', [{ transform: at(b.x + rnd(-100, 100), b.y - 230, 0.6), opacity: 1 }, { transform: at(b.x + rnd(-20, 20), b.y, 1), opacity: 1, offset: 0.6 }, { transform: at(b.x, b.y + 40, 0.5), opacity: 0 }], { size: 22, dur: 1200, delay: i * 60, ease: 'ease-in' }); el('fx-flash ice').animate([{ opacity: 0 }, { opacity: 0.4 }, { opacity: 0 }], { duration: 900 }).onfinish = function () { this.effect.target.remove(); }; },
  '🤯': (b) => { flyAbs('💥', [{ transform: at(b.x, b.y, 0.2), opacity: 0 }, { transform: at(b.x, b.y, 2.8), opacity: 1, offset: 0.3 }, { transform: at(b.x, b.y, 3.2), opacity: 0 }], { size: 36, dur: 800 }); sparksAt(b, ['🧠', '💫', '⭐', '🤯'], 12, 140, 22, 1000, 150); shake(300, 9); },
  '🍀': (b) => { for (let i = 0; i < 14; i++) flyAbs(i % 4 ? '🍀' : '✨', [{ transform: at(b.x + rnd(-150, 150), b.y - 320, 0.7, rnd(-40, 40)), opacity: 1 }, { transform: at(b.x + rnd(-120, 120), b.y + 60, 1, rnd(-200, 200)), opacity: 0 }], { size: 22, dur: 1600, delay: i * 70, ease: 'ease-in' }); },
  '🎵': (b) => { for (let i = 0; i < 9; i++) flyAbs(['🎵', '🎶', '🎤'][i % 3], [{ transform: at(b.x + (i % 2 ? 30 : -30), b.y - 40, 0.3), opacity: 1 }, { transform: at(b.x + (i % 2 ? 1 : -1) * rnd(40, 110), b.y - 110 - i * 8, 1, rnd(-25, 25)), opacity: 1, offset: 0.5 }, { transform: at(b.x + (i % 2 ? 1 : -1) * rnd(70, 140), b.y - 190 - i * 12, 0.8), opacity: 0 }], { size: 24, dur: 1700, delay: i * 130, ease: 'ease-out' }); },
  '🙏': (b) => { flyAbs('Năn nỉ mà 🥺', [{ transform: at(b.x, b.y - 80, 0.4), opacity: 0 }, { transform: at(b.x, b.y - 100, 1.1), opacity: 1, offset: 0.3 }, { transform: at(b.x, b.y - 110, 1), opacity: 0 }], { cls: 'word', size: 18, dur: 1800 }); flyAbs('', [{ transform: at(b.x, b.y - 30, 0.3), opacity: 0.8 }, { transform: at(b.x, b.y - 30, 2.4), opacity: 0 }], { cls: 'ring gold-ring', dur: 1100 }); },
  '🌈': (b) => { for (let i = 0; i < 12; i++) { const a = Math.PI * (1 - i / 11); flyAbs(['✨', '💖', '⭐', '🟣', '🔵', '🟢', '🟡', '🟠'][i % 8], [{ transform: at(b.x + Math.cos(a) * 60, b.y + 40 - Math.sin(a) * 40, 0.2), opacity: 0 }, { transform: at(b.x + Math.cos(a) * 130, b.y + 40 - Math.sin(a) * 170, 1.1), opacity: 1, offset: 0.5 }, { transform: at(b.x + Math.cos(a) * 150, b.y + 40 - Math.sin(a) * 190, 0.6), opacity: 0 }], { size: 20, dur: 1800, delay: i * 60 }); } },
};
const THROW_DEFAULT = (b, e) => sparksAt(b, [e, '✨'], 12, 130, 22, 900);
/** Ném: emoji bay từ người gửi tới người nhận, chỗ trúng có hiệu ứng riêng */
export function throwEmo(emoji, a, b) {
  if (!a || !b) return;
  K = Math.max(1, Math.min(1.5, Math.min(W(), H() * 1.3) / 480));
  const h = Math.min(H() * 0.3, 260);
  const dur = 950;
  flyAbs(emoji, arc(a, b, h, 540, 1.1, 1.8), { size: 30, dur, ease: 'linear' });
  const hit = IMPACT[emoji] || ((p) => THROW_DEFAULT(p, emoji));
  setTimeout(() => hit(b), dur - 60);
}
