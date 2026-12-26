// Giao diện 🛍️ Cửa hàng: các gian hàng, mua / dùng đồ, mở hộp quà, tặng xu.
import { CATS, ITEMS, ITEM, BOX_PRICE, BOX_MAX, SKIN_SLOTS, NOEL_SET, TET_SET, DEAL_OFF, dailyDeals, roomItems, titleHTML } from './shop.js';
import { MAPS, mapUrl, season } from './maps.js';
import { cutePiece } from './art.js';
import * as Q from './quests.js';
import { avaHTML } from './ava.js';
import { fmtN } from './fmt.js';
import { PATHS, BASE } from './ui/chess.js';

let ctx = null;
let tab = 'home';
let modal = null;

const data = () => ctx.store.get('shop', { owned: [], eq: {} });
const save = (d) => { ctx.store.set('shop', d); ctx.onChange(); };
export const owned = (store, id) => store.get('shop', { owned: [] }).owned.includes(id);
export const equipped = (store) => store.get('shop', { eq: {} }).eq || {};

const has = (x) => !x.price || data().owned.includes(x.id);
const deals = () => dailyDeals(Q.dayKey());
/** Giá hiện tại (món giảm giá trong ngày -30%) */
const priceOf = (x) => (deals().some((d) => d.id === x.id) ? Math.round(x.price * (1 - DEAL_OFF) / 100) * 100 : x.price);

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
  if (has(x)) return;
  const price = priceOf(x);
  if (ctx.getCoins() < price) { ctx.toast(`Còn thiếu 🪙 ${fmtN(price - ctx.getCoins())} nữa nha`); ctx.sfx.error(); return; }
  ctx.socket.emit('spend', {
    amount: price,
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
  'cp-noel': [['#ffffff', '#e3f0ff', '#a9c6ea'], ['#ff7b7b', '#d23b48', '#7d1424']],
  'cp-candy': [['#fff0f5', '#ffb3cb', '#f0719a'], ['#a9785a', '#6b412c', '#3a2015']],
  'cp-crystal': [['#ffffff', '#ffd0ea', '#e08cc8'], ['#c9f1ff', '#5fb4ea', '#2566a8']],
};
const BOARD_COL = {
  '': ['#e9cfa0', '#8b5e3c', '#4a2f1d'],
  'cb-marble': ['#f7f7fa', '#7b8496', '#3a4152'],
  'cb-candy': ['#fff4f8', '#ff9fbc', '#f58bb0'],
  'cb-jade': ['#f2fbef', '#5fae8a', '#2f6e55'],
  'cb-neon': ['#2a2f63', '#14173a', '#1b1e4a'],
  'cb-noel': ['#fdfdff', '#c94f5a', '#2f7d5b'], 'cb-ocean': ['#e2f8ff', '#4fb0d6', '#1f6fa6'], 'cb-galaxy': ['#8f86d8', '#3b2f86', '#1a1446'], 'cb-gold': ['#fff6d2', '#d9a531', '#8a5a10'],
};
// Màu xem trước các mặt bàn khác: [nền, viền, nét]
const FLAT = {
  'oq-stone': ['#c9ced6', '#7c838e'], 'oq-bamboo': ['#cfe3a3', '#5e9a5c'], 'oq-lacquer': ['#f2c47a', '#a51f2d'], 'oq-snow': ['#f2f8ff', '#9fc0e8'], 'oq-sakura': ['#ffe3ec', '#f08bad'],
  'dm-red': ['#b8283a', '#6d3b1c'], 'dm-blue': ['#2f7fc2', '#6d3b1c'], 'dm-purple': ['#8a4fc2', '#6d3b1c'], 'dm-noel': ['#1f7a52', '#c23b45'],
  'xq-jade': ['#d5efd8', '#2f7a5b'], 'xq-lacquer': ['#c23540', '#f0c04a'], 'xq-ink': ['#f7f5ee', '#4b4a48'], 'xq-gold': ['#ffe08a', '#a86f0c'],
  'cr-board': ['#2f5d4e', '#a8764a'], 'cr-sakura': ['#fff1f6', '#f7a8c2'], 'cr-night': ['#232a63', '#5a66c2'],
  'bd-blue': ['#2272b8', '#6d3b1c'], 'bd-pink': ['#f285ab', '#8a4a68'], 'bd-wine': ['#8d2140', '#4b2416'], 'bd-galaxy': ['#35256f', '#1a1240'],
  'db-jade': ['#d9f5e3', '#2f9a6d'], 'db-candy': ['#ffe3ef', '#ff8fb5'], 'db-gold': ['#fff0b5', '#d39a1c'],
};
const FLAT_IN = {
  oqboard: (c) => [0, 1, 2, 3, 4].map((i) => `<circle cx="${26 + i * 11}" cy="19" r="4.500" fill="#fff6" stroke="${c[1]}"/><circle cx="${26 + i * 11}" cy="35" r="4.500" fill="#fff6" stroke="${c[1]}"/>`).join('') + `<ellipse cx="13" cy="27" rx="5" ry="12" fill="#fff6" stroke="${c[1]}"/><ellipse cx="83" cy="27" rx="5" ry="12" fill="#fff6" stroke="${c[1]}"/>`,
  dmtable: () => '<g fill="#fffdf5" stroke="#3b2a14"><rect x="26" y="20" width="22" height="13" rx="3"/><rect x="50" y="20" width="22" height="13" rx="3"/></g><g fill="#2f2540"><circle cx="31.500" cy="26.500" r="1.800"/><circle cx="42" cy="24" r="1.600"/><circle cx="42" cy="29" r="1.600"/><circle cx="56" cy="24" r="1.600"/><circle cx="56" cy="29" r="1.600"/><circle cx="66" cy="26.500" r="1.800"/></g>',
  xqboard: (c) => `<g stroke="${c[1]}" stroke-width="1.200">${[12, 24, 36, 48, 60, 72, 84].map((x) => `<path d="M${x} 9V22M${x} 32V45"/>`).join('')}<path d="M10 9H86M10 22H86M10 32H86M10 45H86"/></g><circle cx="36" cy="22" r="7" fill="#fff6df" stroke="#c62828" stroke-width="1.500"/><circle cx="60" cy="32" r="7" fill="#fff6df" stroke="#222" stroke-width="1.500"/>`,
  crpaper: (c) => `<g stroke="${c[1]}" stroke-width=".8" opacity=".7">${[18, 30, 42, 54, 66, 78].map((x) => `<path d="M${x} 6V48"/>`).join('')}<path d="M8 15H88M8 27H88M8 39H88"/></g><text x="42" y="31" font-size="14" font-weight="800" fill="#ff5f8f" text-anchor="middle">✕</text><text x="58" y="31" font-size="14" font-weight="800" fill="#4f9dff" text-anchor="middle">◯</text>`,
  bdcloth: () => '<g fill="#222"><circle cx="7" cy="7" r="4"/><circle cx="89" cy="7" r="4"/><circle cx="7" cy="47" r="4"/><circle cx="89" cy="47" r="4"/></g><circle cx="30" cy="27" r="5" fill="#fff"/><circle cx="60" cy="24" r="5" fill="#ffd54f"/><circle cx="68" cy="33" r="5" fill="#e53935"/>',
  dbmat: (c) => `<g fill="#fff9" stroke="${c[1]}" stroke-width="1.500"><rect x="10" y="9" width="23" height="36" rx="5"/><rect x="37" y="9" width="23" height="36" rx="5"/><rect x="64" y="9" width="23" height="36" rx="5"/></g><g font-size="15" text-anchor="middle"><text x="21" y="33">🦀</text><text x="48" y="33">🐟</text><text x="75" y="33">🦐</text></g>`,
};
function skinPreview(x) {
  if (x.slot === 'chesspieces') {
    const cute = ctx.store.get('chpc', 'cute') !== 'classic';
    const [w, b] = PIECE_COL[x.key] || PIECE_COL[''], id = 'sp' + x.key.replace(/\W/g, '');
    const grad = (n, c) => `<linearGradient id="${id}${n}" gradientUnits="userSpaceOnUse" x1="22" y1="0" x2="78" y2="0"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`;
    const pc = (t, n, st, dx) => `<g transform="translate(${dx} 0)" fill="url(#${id}${n})" stroke="${st}" stroke-width="2.4" stroke-linejoin="round">${cute ? cutePiece(t, n === 'b') : PATHS[t] + BASE}</g>`;
    return `<span class="si-ic sk-prev"><svg viewBox="0 0 200 100" width="104" height="52" aria-hidden="true"><defs>${grad('w', w)}${grad('b', b)}</defs>${pc('K', 'w', '#7a5470', 0)}${pc('N', 'b', '#1d1238', 100)}</svg></span>`;
  }
  if (x.slot === 'chessboard') {
    const [lt, dk, fr] = BOARD_COL[x.key] || BOARD_COL[''];
    const sq = Array.from({ length: 8 }, (_, i) => `<rect x="${(i % 4) * 14}" y="${(i >> 2) * 14}" width="14" height="14" fill="${(i + (i >> 2)) % 2 ? dk : lt}"/>`).join('');
    return `<span class="si-ic sk-prev"><svg viewBox="0 0 64 36" width="96" height="54" aria-hidden="true"><rect width="64" height="36" rx="5" fill="${fr}"/><g transform="translate(4 4)">${sq}</g></svg></span>`;
  }
  const c = FLAT[x.key];
  if (c) return `<span class="si-ic sk-prev"><svg viewBox="0 0 96 54" width="96" height="54" aria-hidden="true"><rect x="1.500" y="1.500" width="93" height="51" rx="8" fill="${c[0]}" stroke="${c[1]}" stroke-width="4"/>${FLAT_IN[x.slot](c)}</svg></span>`;
  return null;
}

function backPreview(key) { return `<div class="card back shop-back" data-preview data-back="${key}"></div>`; }

function facePreview(key) { return `<span class="face-prev" data-face="${key}">${[40, 34].map((id) => ctx.cardEl(id).outerHTML).join('')}</span>`; }
/** Hình minh hoạ món đồ (dùng chung cho thẻ, xem thử, hộp quà) */
function art(x) {
  if (x.cat === 'back') return backPreview(x.key);
  if (x.cat === 'face') return facePreview(x.key);
  if (x.cat === 'map') return `<span class="map-prev" style='background-image:${mapUrl(x.key, 400, 520)}'></span>`;
  if (x.cat === 'title') return `<span class="si-title">${titleHTML(x.key)}</span>`;
  if (x.cat === 'acc') return `<span class="si-ic">${avaHTML(ctx.getAvatar(), x.key)}</span>`;
  return (x.cat === 'skin' && skinPreview(x)) || `<span class="si-ic">${x.icon}</span>`;
}

function buyBtn(b, x, after) {
  const own = has(x), using = own && isUsing(x), price = priceOf(x), poor = ctx.getCoins() < price;
  b.className = 'btn si-btn'; b.onclick = null; b.disabled = false; b.title = '';
  if (!own) { b.innerHTML = `${price < x.price ? `<s>${fmtN(x.price)}</s> ` : ''}🪙 ${fmtN(price)}`; b.classList.add(poor ? 'poor' : 'pink'); b.onclick = (e) => { e.stopPropagation(); buy(x, after); }; }
  else if (x.cat === 'emote') { b.textContent = '✅ Đã có'; b.classList.add('soft'); b.disabled = true; }
  else if (using) { b.textContent = '✔ Đang dùng'; b.title = 'Chạm để bỏ dùng'; b.classList.add('mint'); b.onclick = (e) => { e.stopPropagation(); use(x, false); ctx.sfx.deselect(); (after || render)(); }; }
  else { b.textContent = 'Dùng'; b.classList.add('soft'); b.onclick = (e) => { e.stopPropagation(); use(x, true); ctx.sfx.pop(); (after || render)(); }; }
}

function card(x) {
  const own = has(x), using = own && isUsing(x), off = !own && priceOf(x) < x.price;
  const d = document.createElement('div');
  d.className = 'shop-item c-' + x.cat + (own ? ' has' : '') + (using && x.cat !== 'emote' ? ' using' : '') + (x.rare ? ' rare' : '');
  d.innerHTML = `${off ? '<span class="si-rare off">−30%</span>' : x.rare ? '<span class="si-rare">✨ Hiếm</span>' : ''}<div class="si-art">${art(x)}</div>${x.cat === 'title' ? '' : '<b class="si-name"></b>'}<button class="btn si-btn"></button>`;
  const nm = d.querySelector('.si-name'); if (nm) nm.textContent = x.name;
  buyBtn(d.querySelector('.si-btn'), x);
  d.onclick = () => openPreview(x);
  return d;
}

// 👀 Xem thử món đồ trước khi mua
const PV_NOTE = { map: 'Dùng cho mọi phòng 2D bạn làm chủ, cả phòng cùng thấy. Không chọn thì bản đồ tự đổi mỗi ván.', face: 'Mặt trước lá bài, chỉ bạn thấy.', back: 'Mặt sau lá bài trong phòng bạn làm chủ.', avatar: 'Nhân vật ai cũng thấy.', acc: 'Đeo trên nhân vật của bạn.', emote: 'Chạm để ném vào người khác trong phòng.', room: 'Phòng 3D cho game bài khi bạn làm chủ phòng.', win: 'Nổ ra cho cả bàn xem khi bạn về nhất.', title: 'Hiện cạnh tên bạn, có màn ra mắt khi vào phòng.', skin: 'Đổi giao diện bàn chơi trong phòng bạn làm chủ.' };
function openPreview(x) {
  document.querySelector('.pv-sheet')?.remove();
  ctx.sfx.select();
  const p = document.createElement('div'); p.className = 'sheet pv-sheet';
  p.innerHTML = `<div class="sheet-card"><button class="mini x" type="button">✕</button><div class="pv-art c-${x.cat}">${art(x)}</div><b class="pv-name"></b><small class="pv-cat"></small><p></p><div class="pv-act"><button class="btn si-btn"></button></div></div>`;
  p.querySelector('.pv-name').textContent = (x.rare ? '✨ ' : '') + x.name;
  p.querySelector('.pv-cat').textContent = CATS.find((c) => c.id === x.cat).name;
  p.querySelector('p').textContent = PV_NOTE[x.cat] || '';
  const act = p.querySelector('.pv-act');
  if (x.cat === 'win' || x.cat === 'title') {
    const t = document.createElement('button'); t.className = 'btn soft'; t.textContent = '▶ Xem thử';
    t.onclick = () => { p.classList.add('peek'); (x.cat === 'win' ? ctx.previewWin : ctx.previewTitle)(x.key); setTimeout(() => p.classList.remove('peek'), 3000); };
    act.prepend(t);
  }
  const redo = () => { buyBtn(act.querySelector('.si-btn'), x, redo); render(); };
  buyBtn(act.querySelector('.si-btn'), x, redo);
  p.onclick = (e) => { if (e.target === p || e.target.closest('.x')) p.remove(); };
  document.body.appendChild(p);
}

function section(body, title, items, cls = '') {
  const t = document.createElement('div'); t.className = 'shop-sub'; t.innerHTML = title; body.appendChild(t);
  const g = document.createElement('div'); g.className = 'shop-grid ' + cls; items.forEach((x) => g.appendChild(card(x))); body.appendChild(g);
}
function renderHome(body) {
  const ss = season(), xmas = ss === 'noel', pickSet = (L) => L.map((id) => ITEM[id]).filter(Boolean), xm = pickSet(xmas ? NOEL_SET : TET_SET), got = xm.filter(has).length;
  const total = allItems(), n = total.filter(has).length;
  const hero = document.createElement('div'); hero.className = 'sh-hero';
  hero.style.backgroundImage = mapUrl(ss || 'keo', 620, 560);
  if (ss === 'namoi') hero.style.backgroundPosition = '50% 14%';
  hero.innerHTML = `<div><b>${{ noel: 'Bộ sưu tập Giáng Sinh', namoi: 'Sắm đồ đón năm mới', tet: 'Phiên chợ Tết nhà Pum' }[ss] || 'Cửa hàng nhà Pum'}</b><small>Đã có ${got}/${xm.length} món ${xmas ? 'Noel' : 'Tết'} · ${n}/${total.length} món cả tiệm</small></div>`;
  body.appendChild(hero);
  section(body, '⚡ Giảm 30% hôm nay <small>đổi mới mỗi ngày</small>', deals());
  section(body, xmas ? '🎄 Đồ Giáng Sinh' : '🧧 Đồ năm mới và Tết', xm);
  if (!xmas) section(body, '🎄 Đồ Giáng Sinh', pickSet(NOEL_SET));
}
function renderAchv(body) {
  const s = Q.statsOf(ctx.store), L = Q.levelOf(s.xp);
  body.innerHTML = `<div class="ac-top"><div class="ac-lv"><small>Cấp</small><b>${L.lv}</b></div><div class="ac-r"><div class="qbar"><i style="width:${L.have / L.need * 100}%"></i></div><small>${L.have}/${L.need} điểm tới cấp ${L.lv + 1} · thắng +50, chơi +20</small><div class="ac-st"><span><b>${s.games}</b>ván</span><span><b>${s.wins}</b>thắng</span><span><b>${s.games ? Math.round(s.wins / s.games * 100) : 0}%</b>tỉ lệ</span><span><b>${s.best}</b>chuỗi</span></div></div></div>`
    + Q.achvState(ctx.store).sort((a, b) => a.got - b.got || (b.have >= b.need) - (a.have >= a.need)).map((a) => `<div class="qrow ${a.got ? 'got' : a.have >= a.need ? 'ok' : ''}"><span class="qi">${a.icon}</span><div class="qt"><b>${a.name}</b><div class="qbar"><i style="width:${a.have / a.need * 100}%"></i></div><small>${a.have}/${a.need}</small></div><button class="btn ${a.got ? 'soft' : 'pink'}" data-a="${a.id}" ${a.got || a.have < a.need ? 'disabled' : ''}>${a.got ? '✅ Đã nhận' : `🪙 ${fmtN(a.reward)}`}</button></div>`).join('')
    + '<div class="shop-hint">Thành tích tính từ bản cập nhật Giáng Sinh, lưu trên máy này.</div>';
  body.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { const v = Q.claimAchv(ctx.store, b.dataset.a); if (v) pay(v, 'Đạt thành tích!'); }; });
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
  const left = allItems().filter((x) => !has(x) && x.price <= BOX_MAX);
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
          out.innerHTML = `<div class="box-won ${pick.rare ? 'rare' : ''}"><span class="bw-art">${art(pick)}</span><div><b></b><small>${CATS.find((c) => c.id === pick.cat).name} · trị giá 🪙 ${fmtN(pick.price)}</small></div></div>`;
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
  modal.querySelector('.shop-coins').textContent = `🪙 ${fmtN(ctx.getCoins())}`;
  const tabs = modal.querySelector('.shop-tabs'), sx = tabs.scrollLeft;
  tabs.innerHTML = '';
  CATS.forEach((c) => {
    const b = document.createElement('button');
    b.className = c.id === tab ? 'sel' : '';
    b.dataset.tab = c.id;
    const list = itemsOf(c.id);
    b.innerHTML = `<i>${c.icon}</i><span>${c.name}</span>${list.length ? `<small>${list.filter(has).length}/${list.length}</small>` : ''}`;
    b.onclick = () => { tab = c.id; ctx.sfx.select(); render(); };
    tabs.appendChild(b);
  });
  const body = modal.querySelector('.shop-body'), same = body.dataset.tab === tab, sy = body.scrollTop;
  body.dataset.tab = tab;
  tabs.scrollLeft = sx;
  if (!same) { const on = tabs.querySelector('.sel'); if (on) tabs.scrollLeft = on.offsetLeft - tabs.clientWidth / 2 + on.offsetWidth / 2; }
  body.innerHTML = '';
  fill(body);
  body.scrollTop = same ? sy : 0;
}
function fill(body) {
  if (tab === 'home') return renderHome(body);
  if (tab === 'achv') return renderAchv(body);
  if (tab === 'daily') return renderDaily(body);
  if (tab === 'box') return renderBox(body);
  if (tab === 'gift') return renderGift(body);
  const hint = { map: 'Bản đồ nền cho các trò 2D. Có 1 bản đồ thì mọi phòng bạn làm chủ dùng bản đồ đó.', face: 'Mặt trước lá bài, chỉ bạn thấy. Bộ mặc định “Nhà Pum” có sẵn.', back: 'Mặt sau lá bài bạn nhìn thấy khi chơi (bài úp, bài của đối thủ).', avatar: 'Nhân vật hiếm, ai cũng thấy trong phòng.', acc: 'Phụ kiện đeo trên nhân vật.', emote: 'Mua xong là có thêm nút emoji riêng, mỗi cái một hiệu ứng.', room: 'Khi bạn làm chủ phòng, mỗi ván sẽ dùng phòng này thay vì đổi ngẫu nhiên.', win: 'Hiệu ứng nổ ra cho cả bàn xem mỗi khi bạn về nhất.', title: 'Danh hiệu hiện dưới tên bạn.' }[tab];
  const h = document.createElement('div'); h.className = 'shop-hint'; h.textContent = hint; body.appendChild(h);
  const grid = document.createElement('div'); grid.className = 'shop-grid' + (tab === 'title' ? ' wide' : '') + ' g-' + tab;
  if (tab === 'skin') {
    h.textContent = 'Skin áp dụng cho phòng bạn làm chủ. Chạm món để xem thử, chạm “Đang dùng” để về mặc định.';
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

function close() { document.querySelector('.pv-sheet')?.remove(); if (modal) { modal.remove(); modal = null; } }

export function openShop(c, startTab) {
  ctx = c;
  if (startTab) tab = startTab;
  close();
  modal = document.createElement('div');
  modal.className = 'modal shop-modal';
  modal.innerHTML = `<div class="modal-card shop-card"><div class="shop-head"><div class="modal-title">Tiệm nhà Pum</div><span class="shop-coins"></span><button class="mini shop-x">✕</button></div><div class="shop-awn"></div><div class="shop-tabs"></div><div class="shop-body"></div></div>`;
  modal.querySelector('.shop-x').onclick = () => { close(); ctx.sfx.pop(); };
  modal.onclick = (e) => { if (e.target === modal) close(); };
  document.body.appendChild(modal);
  render();
}
export function refreshShop() { render(); }
export { ITEM };
