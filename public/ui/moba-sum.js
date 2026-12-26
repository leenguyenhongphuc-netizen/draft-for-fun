// 📊 Bảng tổng kết sau trận Đấu Trường Pum: hai đội, KDA, sát thương, đỡ đòn, hồi máu, vàng, đồ. Chạm một người để xem kỹ.
import { HEROES, TEAMS } from '../game/moba.js';
import { ITEMS } from '../game/moba-items.js';
import { SPELLS, RUNES } from '../game/moba-bonus.js';

const IMG = './img/moba/', pic = (n) => `${IMG}${n}.webp`;
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v) => Math.round(v).toLocaleString('vi-VN'), k1 = (v) => (v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + 'k' : String(Math.round(v)));
/** Món đồ đã giúp được gì trong ván, theo sổ ghi của trận */
const HELP = { kiem: (v) => `Nhát chém lớn thêm ${num(v)} sát thương`, dien: (v) => `Giật sét ${num(v)} sát thương`, gang: (v) => `Làm chậm tướng địch ${num(v)} lần`, nanh: (v) => `Hút về ${num(v)} máu`, ot: (v) => `Xuyên giáp thêm ${num(v)} sát thương`, gay: (v) => `Sao nổ ${num(v)} sát thương`, sach: (v) => `Rút ngắn ${num(v)} giây chờ chiêu`, giap: (v) => `Phản lại ${num(v)} sát thương`, lua: (v) => `Đốt ${num(v)} sát thương`, tim: (v) => `Tự hồi ${num(v)} máu`, rua: (v) => `Chắn được ${num(v)} sát thương`, giay: (v) => `Chạy thêm được ${num(v)} bước`, bua: (v) => `Giáp nứt giúp đánh thêm ${num(v)} sát thương`, kem: (v) => `Đóng băng chân địch ${num(v)} lần`, tieu: (v) => `Làm địch hắt xì ${num(v)} lần, hồi máu kém đi` };

export function sumPage(g, o) {
  const el = document.createElement('div'); el.className = 'mb-sum'; const mine = g.rows.findIndex((r) => r.seat === o.seat), my = g.rows[mine], won = my ? my.team === g.win : null; let see = mine >= 0 ? mine : Math.max(0, g.mvp);
  const mx = (f) => Math.max(1, ...g.rows.map(f)), M = { dh: mx((r) => r.dh), tk: mx((r) => r.tk), hl: mx((r) => r.hl + r.sd), g: mx((r) => r.g), cs: mx((r) => r.cs) };
  const bar = (v, m, c) => `<td class="n ${v === m && v > 1 ? 'top' : ''}"><b>${k1(v)}</b><i style="--w:${Math.round((v / m) * 100)}%;--c:${c}"></i></td>`;
  const row = (r, i) => `<tr data-i="${i}" class="${i === mine ? 'me' : ''} ${i === see ? 'on' : ''}"><td class="w"><span class="p"><img src="${IMG}hero_${r.hero}.webp" alt=""><em>${r.lv}</em></span><span><b>${i === mine ? 'Bạn' : r.bot ? HEROES[r.hero].name : esc(r.name)}</b><small>${i === g.mvp ? '⭐ Hay nhất trận' : r.bot ? 'Bot' : HEROES[r.hero].name}</small></span></td><td class="kda"><b>${r.k} / ${r.d} / ${r.as}</b></td>${bar(r.dh, M.dh, '#ff8a5c')}${bar(r.tk, M.tk, '#6fa8ff')}${bar(r.hl + r.sd, M.hl, '#5fd08a')}<td class="n ${r.cs === M.cs && r.cs ? 'top' : ''}"><b>${r.cs}</b></td><td class="n ${r.g === M.g ? 'top' : ''}"><b>${k1(r.g)}</b></td><td class="its">${r.items.map(([n, l]) => `<span><img src="${pic('it_' + ITEMS[n].id)}" alt="${ITEMS[n].name}"><em>${l}</em></span>`).join('')}</td></tr>`;
  const three = !!g.ffa, best = g.rows.map((r, i) => i).sort((a, b) => (g.rank?.[a] || 9) - (g.rank?.[b] || 9));
  const table = (t, n = 0) => `<table class="t${t}"><thead><tr><th>${three ? `${['🏆', '🥈', '🥉'][n]} ${TEAMS[t].replace('Đội', 'Nhà')}` : `${TEAMS[t]} ${g.win === t ? '🏆' : ''}`}</th><th>Hạ / Bị hạ / Giúp</th><th>Sát thương</th><th>Đỡ đòn</th><th>Hồi, chắn</th><th>Lính</th><th>Vàng</th><th>Trang bị</th></tr></thead><tbody>${g.rows.map((r, i) => (r.team === t ? row(r, i) : '')).join('')}</tbody></table>`;
  const detail = () => {
    const r = g.rows[see], S = r.src, all = Math.max(1, S.reduce((a, b) => a + b, 0)), N = [['Đánh thường', '#ffb35c'], ['Chiêu', '#b79bff'], ['Trang bị', '#5fd0ff'], ['Ngọc, phép', '#ff8fb6']], first = my ? my.team : 0;
    return `<div class="mb-sd"><div class="mb-sdh"><img src="${IMG}hero_${r.hero}.webp" alt=""><div><b>${see === mine ? 'Bạn' : r.bot ? 'Bot' : esc(r.name)}, ${HEROES[r.hero].name}</b><small>${r.team === first ? '' : 'Đối thủ. '}Hạ liên tiếp nhiều nhất ${r.best}${r.multi > 1 ? `, có ${['Double', 'Triple', 'Quadra', 'Penta', 'Hexa'][Math.min(r.multi, 6) - 2]} Kill` : ''}. Đánh trụ ${num(r.db)}, đánh lính ${num(r.dm)}</small></div><span>${(r.sp || []).map((n) => `<img src="${pic('sp_' + SPELLS[n].id)}" alt="${SPELLS[n].name}">`).join('')}${r.ru ? `<img src="${pic('ru_' + RUNES[r.ru[0]].id)}" alt="${RUNES[r.ru[0]].name}">` : ''}</span></div>
      <h4>Sát thương lên tướng: ${num(r.dh)}</h4><div class="mb-stack">${S.map((v, i) => (v ? `<i style="flex:${v};--c:${N[i][1]}"></i>` : '')).join('') || '<i style="flex:1;--c:#e6d6e2"></i>'}</div><div class="mb-leg">${N.map(([n, c], i) => `<span><i style="--c:${c}"></i>${n} ${Math.round((S[i] / all) * 100)}%</span>`).join('')}</div>
      <h4>Trang bị đã giúp gì</h4>${r.items.length ? r.items.map(([n, l]) => { const I = ITEMS[n]; return `<p><img src="${pic('it_' + I.id)}" alt=""><span><b>${I.name}</b> bậc ${l}<br>${HELP[I.id](r.it[I.id] || 0)}</span></p>`; }).join('') : '<p>Chưa mua món nào</p>'}</div>`;
  };
  const draw = () => {
    const y = el.querySelector('.mb-sb2')?.scrollTop || 0, m = Math.floor(g.t / 60), s = String(g.t % 60).padStart(2, '0');
    el.innerHTML = `<div class="mb-sh2 ${won === false ? 'lose' : ''}"><h2>${won == null ? `${TEAMS[g.win]} thắng` : won ? 'Chiến thắng!' : three ? `Về hạng ${g.rank[mine]}` : 'Thua mất rồi'}</h2><span class="sc">${g.kills.map((k, t) => `<b class="${'bry'[t]}">${k}</b>`).join(' : ')}</span><span>${m}:${s}</span>${o.delta ? `<span class="xu">${o.delta > 0 ? '+' : ''}${o.delta} xu</span>` : ''}<div>${o.host ? '<button class="btn pink" data-x="again">Đấu tiếp ⚔️</button>' : ''}<button class="btn soft" data-x="close">Về phòng chờ</button></div></div>
      <div class="mb-sb2"><div class="mb-tabs2">${three ? best.map((i, n) => table(g.rows[i].team, n)).join('') : [0, 1].map((t) => table(my ? (t ? 1 - my.team : my.team) : t)).join('')}</div>${detail()}</div>`; el.querySelector('.mb-sb2').scrollTop = y;
  };
  el.onclick = (e) => { const x = e.target.closest('[data-x]'), r = e.target.closest('[data-i]'); if (x) { o.sfx?.pop?.(); return x.dataset.x === 'again' ? o.again() : o.close(); } if (r) { see = +r.dataset.i; o.sfx?.select?.(); draw(); } };
  draw(); return el;
}
