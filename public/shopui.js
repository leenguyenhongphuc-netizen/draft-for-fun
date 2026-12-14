// Giao diện 🛍️ Cửa hàng: các gian hàng, mua / dùng đồ, mở hộp quà, tặng xu.
import { CATS, ITEMS, ITEM, BOX_PRICE, SKIN_SLOTS, roomItems, titleHTML } from './shop.js';
import * as Q from './quests.js';
import { avaHTML } from './ava.js';
import { fmtN } from './fmt.js';
import { PATHS, BASE } from './ui/chess.js';

let ctx = null;
let tab = 'daily';
let modal = null;

const data = () => ctx.store.get('shop', { owned: [], eq: {} });
const save = (d) => { ctx.store.set('shop', d); ctx.onChange(); };
export const owned = (store, id) => store.get('shop', { owned: [] }).owned.includes(id);
export const equipped = (store) => store.get('shop', { eq: {} }).eq || {};

function allItems() { return [...ITEMS, ...roomItems(ctx.THEMES)]; }
function itemsOf(cat) { return allItems().filter((x) => x.cat === cat); }

function isUsing(x) {
  const eq = data().eq || {};
  if (x.cat === 'avatar') return ctx.getAvatar() === x.key;
  if (x.cat === 'acc') return ctx.getAcc() === x.key;
  if (x.cat === 'emote') return true;
  if (x.cat === 'skin') return eq[x.slot] === x.key;
  return eq[x.cat] === x.key;
}
function use(x, on = true) {
  const d = data();
  d.eq ||= {};
  if (x.cat === 'avatar') ctx.setAvatar(on ? x.key : '🐱');
  else if (x.cat === 'acc') ctx.setAcc(on ? x.key : '');
  else if (x.cat === 'skin') { if (on) d.eq[x.slot] = x.key; else delete d.eq[x.slot]; }
  else if (x.cat !== 'emote') { if (on) d.eq[x.cat] = x.key; else delete d.eq[x.cat]; }
  save(d);
}

function buy(x, after) {
  if (data().owned.includes(x.id)) return;
  ctx.socket.emit('spend', {
    amount: x.price,
    cb: (ok) => {
      if (!ok) return;
      const d = data(); d.owned.push(x.id); save(d);
      ctx.sfx.coin(); ctx.toast(`Đã mua ${x.icon} ${x.name} 🎉`);
      if (x.cat !== 'emote') use(x, true);
      if (after) after(); else render();
    },
  });
}

// Xem trước skin Cờ Vua bằng quân và bàn thật (màu khớp với style.css)
const PIECE_COL = {
  '': [['#fffdf7', '#efdcb8', '#c5a064'], ['#7a6666', '#3b2e2e', '#140d0d']],
  'cp-gold': [['#fff6c9', '#f3c84a', '#a87408'], ['#e3e7ee', '#98a0ad', '#4a515c']],
  'cp-sakura': [['#fff5f9', '#ffc4d8', '#e07a9f'], ['#9a7bd0', '#5d3f93', '#2b1757']],
  'cp-jade': [['#f2fff8', '#9fe3bf', '#3fa57a'], ['#6f7a85', '#2d343c', '#0c1014']],
};
const BOARD_COL = {
  '': ['#e9cfa0', '#8b5e3c', '#4a2f1d'],
  'cb-marble': ['#f7f7fa', '#7b8496', '#3a4152'],
  'cb-candy': ['#fff4f8', '#ff9fbc', '#f58bb0'],
  'cb-jade': ['#f2fbef', '#5fae8a', '#2f6e55'],
  'cb-neon': ['#2a2f63', '#14173a', '#1b1e4a'],
};
function skinPreview(x) {
  if (x.slot === 'chesspieces') {
    const [w, b] = PIECE_COL[x.key] || PIECE_COL[''], id = 'sp' + x.key.replace(/\W/g, '');
    const grad = (n, c) => `<linearGradient id="${id}${n}" gradientUnits="userSpaceOnUse" x1="22" y1="0" x2="78" y2="0"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`;
    const pc = (t, n, st, dx) => `<g transform="translate(${dx} 0)" fill="url(#${id}${n})" stroke="${st}" stroke-width="2.4" stroke-linejoin="round">${PATHS[t]}${BASE}</g>`;
    return `<span class="si-ic sk-prev"><svg viewBox="0 0 200 100" width="104" height="52" aria-hidden="true"><defs>${grad('w', w)}${grad('b', b)}</defs>${pc('K', 'w', '#6a4722', 0)}${pc('N', 'b', '#000', 100)}</svg></span>`;
  }
  if (x.slot === 'chessboard') {
    const [lt, dk, fr] = BOARD_COL[x.key] || BOARD_COL[''];
    const sq = Array.from({ length: 8 }, (_, i) => `<rect x="${(i % 4) * 14}" y="${(i >> 2) * 14}" width="14" height="14" fill="${(i + (i >> 2)) % 2 ? dk : lt}"/>`).join('');
    return `<span class="si-ic sk-prev"><svg viewBox="0 0 64 36" width="96" height="54" aria-hidden="true"><rect width="64" height="36" rx="5" fill="${fr}"/><g transform="translate(4 4)">${sq}</g></svg></span>`;
  }
  return null;
}

function backPreview(key) { return `<div class="card back shop-back" data-preview data-back="${key}"></div>`; }

function card(x) {
  const has = data().owned.includes(x.id);
  const using = has && isUsing(x);
  const d = document.createElement('div');
  d.className = 'shop-item' + (has ? ' has' : '') + (using && x.cat !== 'emote' ? ' using' : '') + (x.rare ? ' rare' : '');
  const icon = x.cat === 'back' ? backPreview(x.key) : (x.cat === 'skin' && skinPreview(x)) ? skinPreview(x) : x.cat === 'acc' ? `<span class="si-ic">${avaHTML(ctx.getAvatar(), x.key)}</span>` : `<span class="si-ic">${x.icon}</span>`;
  d.innerHTML = `${x.rare ? '<span class="si-rare">✨ Hiếm</span>' : ''}${icon}<b class="si-name"></b><button class="btn si-btn"></button>`;
  if (x.cat === 'title') { d.querySelector('.si-ic').remove(); d.querySelector('.si-name').innerHTML = titleHTML(x.key); d.querySelector('.si-name').classList.add('si-title'); }
  else d.querySelector('.si-name').textContent = x.name;
  const b = d.querySelector('.si-btn');
  if (!has) { b.textContent = `🪙 ${fmtN(x.price)}`; b.classList.add('pink'); b.disabled = ctx.getCoins() < x.price; b.onclick = () => buy(x); }
  else if (x.cat === 'emote') { b.textContent = '✅ Đã có'; b.classList.add('soft'); b.disabled = true; }
  else if (using) { b.textContent = '✔️ Đang dùng'; b.title = 'Chạm để bỏ dùng'; b.classList.add('mint'); b.onclick = () => { use(x, false); ctx.sfx.deselect(); render(); }; }
  else { b.textContent = 'Dùng'; b.classList.add('soft'); b.onclick = () => { use(x, true); ctx.sfx.pop(); render(); }; }
  return d;
}

function pay(amount, msg) {
  ctx.socket.emit('refund', { amount });
  ctx.sfx.coin(); ctx.confetti(); ctx.toast(`${msg} +🪙 ${fmtN(amount)}`);
  ctx.onChange();
  render();
}

function renderDaily(body) {
  const st = Q.dailyState(ctx.store);
  const days = Q.STREAK.map((a, i) => {
    const done = st.can ? i < st.next : i <= st.today;
    const now = st.can && i === st.next;
    return `<div class="dy ${done ? 'done' : ''} ${now ? 'now' : ''}"><small>Ngày ${i + 1}</small><b>${i === 6 ? '🎁' : '🪙'}</b><span>${fmtN(a)}</span>${done ? '<i>✓</i>' : ''}</div>`;
  }).join('');
  const q = Q.questState(ctx.store);
  const rows = q.list.map((it) => {
    const d = Q.questDef(it.id), ok = it.have >= d.need;
    return `<div class="qrow ${it.claimed ? 'got' : ok ? 'ok' : ''}"><span class="qi">${d.icon}</span><div class="qt"><b>${d.name}</b><div class="qbar"><i style="width:${Math.min(100, it.have / d.need * 100)}%"></i></div><small>${Math.min(it.have, d.need)}/${d.need}</small></div><button class="btn ${it.claimed ? 'soft' : 'pink'}" data-q="${it.id}" ${it.claimed || !ok ? 'disabled' : ''}>${it.claimed ? '✅ Đã nhận' : `🪙 ${d.reward}`}</button></div>`;
  }).join('');
  const all = q.list.every((x) => x.claimed);
  body.innerHTML = `<div class="shop-sub">📅 Điểm danh mỗi ngày (chuỗi ${st.total} ngày)</div>
    <div class="dy-row">${days}</div>
    <button class="btn pink dy-go" ${st.can ? '' : 'disabled'}>${st.can ? `Điểm danh nhận 🪙 ${fmtN(Q.STREAK[st.next])}` : '✅ Hôm nay đã điểm danh rồi, mai quay lại nha'}</button>
    <div class="shop-sub">🎯 Nhiệm vụ hôm nay</div>${rows}
    <button class="btn ${q.bonus ? 'soft' : 'pink'} q-bonus" ${all && !q.bonus ? '' : 'disabled'}>${q.bonus ? '✅ Đã nhận quà hoàn thành' : `🎁 Xong cả 3 nhiệm vụ: +🪙 ${Q.BONUS}`}</button>
    <div class="shop-hint">Nhiệm vụ làm mới mỗi ngày. Bỏ lỡ 1 ngày thì chuỗi điểm danh về ngày 1.</div>`;
  body.querySelector('.dy-go').onclick = () => { const r = Q.claimCheckin(ctx.store); if (r) pay(r.amount, `Điểm danh ngày ${r.day + 1}!`); };
  body.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => { const a = Q.claimQuest(ctx.store, b.dataset.q); if (a) pay(a, 'Xong nhiệm vụ!'); }; });
  body.querySelector('.q-bonus').onclick = () => { const a = Q.claimBonus(ctx.store); if (a) pay(a, 'Hoàn thành cả 3!'); };
}

function renderBox(body) {
  const left = allItems().filter((x) => !data().owned.includes(x.id));
  body.innerHTML = `<div class="box-wrap"><div class="box-gift">🎁</div><div class="box-sub">Mở ra ngẫu nhiên 1 món chưa có trong cửa hàng (món đắt, món hiếm khó ra hơn).<br>Còn <b>${left.length}</b> món để sưu tầm.</div><button class="btn big pink box-go">Mở hộp · 🪙 ${fmtN(BOX_PRICE)}</button><div class="box-out"></div></div>`;
  const go = body.querySelector('.box-go');
  go.disabled = ctx.getCoins() < BOX_PRICE || !left.length;
  if (!left.length) go.textContent = '🎉 Bạn đã sưu tầm đủ hết rồi!';
  go.onclick = () => {
    go.disabled = true;
    ctx.socket.emit('spend', {
      amount: BOX_PRICE,
      cb: (ok) => {
        if (!ok) { go.disabled = false; return; }
        const gift = body.querySelector('.box-gift');
        gift.classList.add('shaking');
        [0, 250, 500, 750].forEach((t) => setTimeout(() => ctx.sfx.diceShake(), t));
        // Món rẻ dễ ra hơn, món hiếm khó ra
        const w = left.map((x) => (x.rare ? 0.35 : 1) / Math.sqrt(x.price));
        let r = Math.random() * w.reduce((a, b) => a + b, 0);
        let pick = left[left.length - 1];
        for (let i = 0; i < left.length; i++) { r -= w[i]; if (r <= 0) { pick = left[i]; break; } }
        setTimeout(() => {
          gift.classList.remove('shaking'); gift.textContent = '🎊';
          const d = data(); d.owned.push(pick.id); save(d);
          const out = body.querySelector('.box-out');
          out.innerHTML = `<div class="box-won ${pick.rare ? 'rare' : ''}"><span class="si-ic">${pick.cat === 'back' ? backPreview(pick.key) : pick.icon}</span><div><b></b><small>${CATS.find((c) => c.id === pick.cat).name} · trị giá 🪙 ${fmtN(pick.price)}</small></div></div>`;
          out.querySelector('b').textContent = (pick.rare ? '✨ ' : '') + pick.name;
          ctx.sfx.win(); ctx.confetti();
          setTimeout(() => { gift.textContent = '🎁'; go.disabled = ctx.getCoins() < BOX_PRICE; go.textContent = `Mở tiếp · 🪙 ${fmtN(BOX_PRICE)}`; }, 900);
        }, 1100);
      },
    });
  };
}

function renderGift(body) {
  const s = ctx.state();
  const others = s ? s.seats.filter((p) => p && !p.isBot && p.id !== ctx.playerId()) : [];
  if (!s || !others.length) { body.innerHTML = '<div class="shop-empty">🧧 Vào chung phòng với bạn bè rồi mở lại đây để tặng xu nha.</div>'; return; }
  let to = others[0].id, amt = 500;
  const draw = () => {
    body.innerHTML = `<div class="gift-wrap"><div class="gift-lbl">Tặng cho</div><div class="gift-who"></div><div class="gift-lbl">Số xu</div><div class="seg gift-amt"></div><input class="gift-in" type="number" inputmode="numeric" min="1" value="${amt}"><button class="btn big pink gift-go">🧧 Tặng ${fmtN(amt)} xu</button></div>`;
    const who = body.querySelector('.gift-who');
    others.forEach((p) => {
      const b = document.createElement('button');
      b.className = 'gift-p' + (p.id === to ? ' sel' : '');
      b.innerHTML = `<span>${avaHTML(p.avatar, p.acc)}</span><b></b>`;
      b.querySelector('b').textContent = p.name;
      b.onclick = () => { to = p.id; ctx.sfx.select(); draw(); };
      who.appendChild(b);
    });
    const seg = body.querySelector('.gift-amt');
    [100, 500, 1000, 5000, 10000].forEach((v) => { const b = document.createElement('button'); b.textContent = fmtN(v); b.className = v === amt ? 'sel' : ''; b.onclick = () => { amt = v; draw(); }; seg.appendChild(b); });
    const inp = body.querySelector('.gift-in');
    inp.onchange = () => { amt = Math.max(1, Math.floor(+inp.value || 1)); draw(); };
    const go = body.querySelector('.gift-go');
    go.disabled = ctx.getCoins() < amt;
    go.onclick = () => { ctx.socket.emit('gift', { to, amount: amt }); ctx.sfx.coin(); close(); };
  };
  draw();
}

function render() {
  if (!modal) return;
  modal.querySelector('.shop-coins').textContent = `🪙 ${fmtN(ctx.getCoins())} xu`;
  const tabs = modal.querySelector('.shop-tabs');
  tabs.innerHTML = '';
  CATS.forEach((c) => {
    const b = document.createElement('button');
    b.className = c.id === tab ? 'sel' : '';
    b.textContent = `${c.icon} ${c.name}`;
    b.onclick = () => { tab = c.id; ctx.sfx.select(); render(); };
    tabs.appendChild(b);
  });
  const body = modal.querySelector('.shop-body');
  body.innerHTML = '';
  if (tab === 'daily') return renderDaily(body);
  if (tab === 'box') return renderBox(body);
  if (tab === 'gift') return renderGift(body);
  const hint = { back: 'Mặt sau lá bài bạn nhìn thấy khi chơi (bài úp, bài của đối thủ).', avatar: 'Nhân vật hiếm, ai cũng thấy trong phòng.', acc: 'Phụ kiện đeo trên nhân vật.', emote: 'Mua xong là có thêm nút emoji riêng, mỗi cái một hiệu ứng.', room: 'Khi bạn làm chủ phòng, mỗi ván sẽ dùng phòng này thay vì đổi ngẫu nhiên.', win: 'Hiệu ứng nổ ra cho cả bàn xem mỗi khi bạn về nhất.', title: 'Danh hiệu hiện dưới tên bạn.' }[tab];
  const h = document.createElement('div'); h.className = 'shop-hint'; h.textContent = hint; body.appendChild(h);
  const grid = document.createElement('div'); grid.className = 'shop-grid' + (tab === 'title' ? ' wide' : '');
  if (tab === 'skin') {
    h.textContent = 'Skin chỉ đổi giao diện bàn chơi trên máy bạn, không ảnh hưởng ai. Chạm “Đang dùng” để về mặc định.';
    SKIN_SLOTS.forEach((sl) => {
      const t = document.createElement('div'); t.className = 'shop-sub'; t.textContent = `${sl.icon} ${sl.name}`; body.appendChild(t);
      const g = document.createElement('div'); g.className = 'shop-grid';
      itemsOf('skin').filter((x) => x.slot === sl.id).forEach((x) => g.appendChild(card(x)));
      body.appendChild(g);
    });
    return;
  }
  itemsOf(tab).forEach((x) => grid.appendChild(card(x)));
  body.appendChild(grid);
}

function close() { if (modal) { modal.remove(); modal = null; } }

export function openShop(c, startTab) {
  ctx = c;
  if (startTab) tab = startTab;
  close();
  modal = document.createElement('div');
  modal.className = 'modal shop-modal';
  modal.innerHTML = `<div class="modal-card shop-card"><div class="shop-head"><div class="modal-title">🛍️ Cửa hàng</div><span class="shop-coins"></span><button class="mini shop-x">✕</button></div><div class="shop-tabs"></div><div class="shop-body"></div></div>`;
  modal.querySelector('.shop-x').onclick = () => { close(); ctx.sfx.pop(); };
  modal.onclick = (e) => { if (e.target === modal) close(); };
  document.body.appendChild(modal);
  render();
}
export function refreshShop() { render(); }
export { ITEM };
