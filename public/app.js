import { createScene, THEMES } from './scene3d.js';
import {
  RANKS, SUITS, rankOf, suitOf, getCombo, canBeat, allPlays, sortHand, TWO, cardLabel,
  finishViolation, settleDebts, smartGroups, GROUP_LABEL, SMART_VARIANT, TURN_CHOICES, CLOCK_VALUES, UNIT_CHOICES, UNIT_LABELS, PTS3_CHOICES, STAKE_CHOICES,
} from './shared/rules.js';
import { createNet } from './net.js';
import * as audio from './audio.js';
import * as fx from './fx.js';
import { openShop, refreshShop, equipped } from './shopui.js';
import * as Quests from './quests.js';
import { BASE_AVATARS, BASE_ACCS, BASE_EMOTES, ITEMS, SKIN_SLOTS, TITLE, TITLE_FX, titleHTML } from './shop.js';
import { avaHTML } from './ava.js';
import { cardArt, cutePiece } from './art.js';
import { paintMap, clearMap, pickMap, season, nextFest, mapUrl, MAPS_OF } from './maps.js';
import * as uiXiDach from './ui/xidach.js';
import * as uiBaiCao from './ui/baicao.js';
import * as uiCaNgua from './ui/cangua.js';
import * as uiTyPhu from './ui/typhu.js';
import * as uiLoTo from './ui/loto.js';
import * as uiPoker from './ui/poker.js';
import * as uiCaro from './ui/caro.js';
import * as uiDiceBet from './ui/dicebet.js';
import * as uiSpin from './ui/spin.js';
import * as uiDoiQua from './ui/doiqua.js';
import * as uiDuoiHinh from './ui/duoihinh.js';
import * as uiDuaThu from './ui/duathu.js';
import * as uiNoiTu from './ui/noitu.js';
import * as uiHippo from './ui/hippo.js';
import * as uiChess from './ui/chess.js';
import * as uiXiangqi from './ui/xiangqi.js';
import * as uiChess4 from './ui/chess4.js';
import * as uiSnake from './ui/snake.js';
import * as uiMoba from './ui/moba.js';
import * as uiFps from './ui/fps.js';
import * as uiBanCa from './ui/banca.js';
import * as uiFold from './ui/fold.js';
import * as uiOanQuan from './ui/oanquan.js';
import * as uiDomino from './ui/domino.js';
import * as uiTrieuPhu from './ui/trieuphu.js';
import * as uiBida from './ui/bida.js';
import * as uiKeoCo from './ui/keoco.js';
import * as uiCaSau from './ui/casau.js';
import { MAPS as HIPPO_MAPS, mapStars as hippoStars } from './game/hippo.js';

const GAMES = {
  tienlen: { icon: '🃏', name: 'Tiến Lên', desc: 'Miền Nam · 2–4 người', ui: null },
  xidach: { icon: '🂡', name: 'Xì Dách', desc: 'Nhà cái xoay vòng · 2–4 người', ui: uiXiDach },
  baicao: { icon: '🎴', name: 'Bài Cào', desc: '3 cây · nặn bài · 2–4 người', ui: uiBaiCao },
  cangua: { icon: '🐴', name: 'Cá Ngựa', desc: 'Gieo xúc xắc · 2–4 người', ui: uiCaNgua },
  typhu: { icon: '🏙️', name: 'Tỷ Phú', desc: 'Bản đồ Việt Nam · 2–4 người', ui: uiTyPhu },
  loto: { icon: '🎪', name: 'Lô Tô', desc: 'Sân khấu hội chợ · tới 10 người', ui: uiLoTo },
  poker: { icon: '♠️', name: 'Poker', desc: "Texas Hold'em · 2–4 người", ui: uiPoker },
  caro: { icon: '⭕', name: 'Cờ Caro', desc: '5 quân liền · 2 người', ui: uiCaro },
  baucua: { icon: '🦀', name: 'Bầu Cua', desc: 'Tôm cá nai gà · tới 6 người', ui: uiDiceBet },
  taixiu: { icon: '🎲', name: 'Tài Xỉu', desc: 'Lắc 3 hột · tới 6 người', ui: uiDiceBet },
  doiqua: { icon: '🧧', name: 'Đổi Quà Tết', desc: 'Chụp quà, treo bao lì xì lên cây mai cây đào · tới 20 người', ui: uiDoiQua },
  spin: { icon: '🎡', name: 'Vòng Quay', desc: 'Thử thách vui · tới 10 người', ui: uiSpin },
  duoihinh: { icon: '🧩', name: 'Đuổi Hình Bắt Chữ', desc: 'Nhìn emoji đoán chữ · tới 10 người', ui: uiDuoiHinh },
  duathu: { icon: '🏇', name: 'Đua Thú', desc: 'Chọn thú chạy đua · tới 8 người', ui: uiDuaThu },
  noitu: { icon: '🔤', name: 'Nối Từ', desc: 'Nối chữ cuối · 3 mạng · tới 8 người', ui: uiNoiTu },
  chess: { icon: '♟️', name: 'Cờ Vua', desc: 'Luật đầy đủ · 2 người', ui: uiChess },
  chess4: { icon: '♟️', name: 'Cờ Vua 4 Người', desc: 'Bàn chữ thập · 4 màu · thiếu thì có bot', ui: uiChess4 },
  xiangqi: { icon: '🀄', name: 'Cờ Tướng', desc: 'Đỏ – Đen · sông Hán · 2 người', ui: uiXiangqi },
  banca: { icon: '🐠', name: 'Bắn Cá Đại Dương', desc: 'Cả nhà chung một vùng biển, bắn cá kiếm xu, sắm súng xịn · tới 4 người', ui: uiBanCa },
  moba: { icon: '⚔️', name: 'Đấu Trường Pum', desc: 'Đấu đội tới 3 với 3, hoặc 1v1v1 ba nhà ba góc. 10 tướng: đi lính, nấp bụi, tung chiêu, phá trụ', ui: uiMoba },
  fps: { icon: '🔫', name: 'Biệt Đội Pum', desc: 'Bắn súng góc nhìn thứ nhất. Sinh tử nhặt súng, Đấu đội, Đặt C4, Đấu đơn và Zombie tới 16 người, 10 sân để chọn, kho đồ nhiều món, thiếu người có bot', ui: uiFps },
  snake: { icon: '🐍', name: 'Rắn Săn Mồi', desc: 'Ăn trái cây & xu dài ra · tới 6 người', ui: uiSnake },
  fold: { icon: '📐', name: 'Gấp Hình Đua', desc: 'Gấp giấy khớp hình đích · đua tới 8 người', ui: uiFold },
  oanquan: { icon: '🥣', name: 'Ô Ăn Quan', desc: 'Trò dân gian · 2 người', ui: uiOanQuan },
  domino: { icon: '🁣', name: 'Domino', desc: 'Nối quân cùng chấm · 2–4 người', ui: uiDomino },
  trieuphu: { icon: '💰', name: 'Ai Là Triệu Phú', desc: 'Ghế nóng 15 câu · cả nhà làm khán giả', ui: uiTrieuPhu },
  bida: { icon: '🎱', name: 'Bi-a Lỗ', desc: 'Đấu đơn hoặc đấu đội · 2–4 người', ui: uiBida },
  keoco: { icon: '🪢', name: 'Kéo Co Trí Tuệ', desc: 'Giải toán nhanh để kéo mạnh · 2–8 người', ui: uiKeoCo },
  casau: { icon: '🐊', name: 'Cá Sấu Cắn Tay', desc: 'Bấm nút né bẫy · bài kỹ năng · 2–5 người', ui: uiCaSau },
  hippo: { icon: '🐷', name: 'Phao Heo', desc: 'Cùng xì hơi đẩy phao · 8 hành trình dài · 2–4 người', ui: uiHippo },
};

const $ = (s) => document.querySelector(s);
// Số có dấu chấm ngăn cách hàng nghìn: 125760 -> 125.760
const fmtN = (n) => (Math.round(Number(n) * 100) / 100).toLocaleString('vi-VN');
const AVATARS = BASE_AVATARS;
const PREM_AVATARS = ITEMS.filter((x) => x.cat === 'avatar');
const PREM_ACCS = ITEMS.filter((x) => x.cat === 'acc');
const ownedIds = () => (store.get('shop', { owned: [] }).owned || []);
const EMOTES = BASE_EMOTES;
const MEDALS = ['🥇', '🥈', '🥉', '🥔'];
const RANK_TXT = ['Nhất', 'Nhì', 'Ba', 'Bét'];

// ---------- Lưu tạm trên máy ----------
const LS = (() => { try { return new URLSearchParams(location.search).has('local') ? sessionStorage : localStorage; } catch { return null; } })();
const store = {
  get(k, d) { try { const v = LS.getItem('tlc:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { LS.setItem('tlc:' + k, JSON.stringify(v)); } catch { /* bỏ qua */ } },
};
let playerId = store.get('id', null);
if (!playerId) { playerId = 'p-' + Math.random().toString(36).slice(2, 12); store.set('id', playerId); }
let myName = store.get('name', '');
let myAvatar = store.get('avatar', AVATARS[Math.floor(Math.random() * AVATARS.length)]);
let muted = store.get('muted', false);
let pickedGame = store.get('game', 'tienlen');
let sortMode = store.get('sortMode', 'smart');

// ---------- 3D ----------
const scene3d = createScene($('#bg3d'));

// ---------- Âm thanh ----------
let musicOn = store.get('music', true);
audio.setSfx(!muted);
audio.setMusic(musicOn);
// iPhone chỉ cho phát tiếng sau lần chạm đầu tiên
// iPhone chỉ mở khoá âm thanh khi nhấc tay (touchend / click) -> nghe ở nhiều sự kiện cho chắc
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((ev) => window.addEventListener(ev, () => audio.unlock(), { passive: true, capture: true }));
// Nếu âm thanh vẫn bị khoá (vd quay lại từ app khác) thì nhắc chạm màn hình
setInterval(() => {
  const want = musicOn || !muted;
  $('#soundHint').classList.toggle('hidden', !want || audio.isRunning() || document.hidden);
}, 1500);
const sfx = audio.sfx;

// ---------- Socket ----------
const socket = createNet(playerId);
let state = null;
let clockOffset = 0;
let selected = new Set();
let handOrder = [];
let hintIdx = -1;
let lastTurnWasMine = false;
let resultShownFor = null;
let reviewing = false; // đang xem lại bàn sau ván
let urlRoom = new URLSearchParams(location.search).get('room');
const LOCAL = new URLSearchParams(location.search).has('local');
const pageUrl = (code) => location.pathname + (code || LOCAL ? '?' : '') + (code ? 'room=' + code : '') + (code && LOCAL ? '&' : '') + (LOCAL ? 'local=1' : '');

let lixiPrompted = false;
let myCoins = 1000;
function syncCoins(coins) {
  myCoins = coins;
  $('#myCoins').textContent = fmtN(coins);
  if (document.querySelector('.shop-modal')) refreshShop();
  $('#lixiBtn').classList.toggle('hidden', coins >= 500);
  // Dưới 500 xu: vòng quay lì xì tự bật lên (một lần mỗi lần mở game)
  if (coins < 500 && !lixiPrompted && !state) { lixiPrompted = true; setTimeout(() => openLixi(), 700); }
}
socket.on('lixi', ({ amount, coins }) => spinLixi(amount, coins));
socket.on('welcome', ({ coins }) => {
  syncCoins(coins);
  if (urlRoom && !state) { const code = urlRoom; urlRoom = null; socket.emit('joinRoom', { code }); } // link mời chỉ dùng 1 lần, kẻo thoát ra lại bị kéo vào
});
// 🎁 Quà Giáng Sinh: hộp quà mở ra xu (xu đã vào ví từ trước, đây chỉ là màn báo)
let giftNow = null;
socket.on('eventGift', (g) => { giftNow = g; setTimeout(showGift, 500); });
function showGift() {
  if (!giftNow || $('#game').classList.contains('hidden') === false) { if (giftNow) { toast(`🎅 Quà Noel: +🪙 ${fmtN(giftNow.amount)}!`); giftNow = null; } return; }
  if (!$('#stepProfile').classList.contains('hidden')) return;   // chờ đặt tên xong mới mở
  const g = giftNow; giftNow = null;
  const m = document.createElement('div'); m.className = 'modal gift-pop';
  m.innerHTML = `<div class="modal-card gp-card"><div class="gp-rays"></div><div class="gp-box">🎁</div><div class="gp-in hidden"><div class="gp-hat">🎅</div><div class="gp-t">Giáng Sinh vui vẻ!</div><div class="gp-n">0</div><div class="gp-s">xu đã vào ví của bạn. Cảm ơn bạn đã chơi cùng nhà Pum 💕</div><button class="btn big pink gp-shop">🛍️ Đi sắm đồ Noel</button><button class="btn soft gp-x">Để sau</button></div><div class="gp-hint">Chạm vào hộp quà để mở</div></div>`;
  document.body.appendChild(m);
  let opened = false;
  const open = () => {
    if (opened) return; opened = true;
    m.querySelector('.gp-box').classList.add('open'); m.querySelector('.gp-hint').remove(); sfx.win(); confetti();
    setTimeout(() => { m.querySelector('.gp-box').remove(); m.querySelector('.gp-in').classList.remove('hidden');
      const n = m.querySelector('.gp-n'), t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 1100); n.textContent = '+' + fmtN(Math.round(g.amount * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(step); else sfx.coin(); }; requestAnimationFrame(step); }, 420);
  };
  m.querySelector('.gp-card').onclick = open;
  m.querySelector('.gp-x').onclick = () => m.remove();
  m.querySelector('.gp-shop').onclick = () => { m.remove(); openShopUI('home'); };
  renderEvent();
}
socket.on('rooms', renderRooms);
socket.on('toast', toast);
socket.on('left', () => { document.body.dataset.back = equipped(store).back || ''; setTimeout(() => socket.emit('coins'), 300); state = null; curGame = null; resetStage(); showLobby(); history.replaceState(null, '', pageUrl()); });
// Lỗi bất ngờ: hiện ra cho dễ chụp màn hình báo lại
const showErr = (m) => { try { toast('⚠️ Lỗi: ' + String(m).slice(0, 140)); } catch { /* */ } };
window.addEventListener('error', (e) => showErr(`${e.message} @${(e.filename || '').split('/').pop()}:${e.lineno}`));
window.addEventListener('unhandledrejection', (e) => showErr((e.reason && (e.reason.stack || e.reason.message)) || e.reason));
socket.on('state', (s) => {
  const prev = state;
  state = s; window.__tlc = s;
  clockOffset = s.now - Date.now();
  if (!prev) showGame();
  onState(prev, s);
  updateSpec(s);
});

// 👀 Người xem: thanh nhỏ báo đang xem + nút xin vào chơi
function updateSpec(s) {
  let bar = document.getElementById('specBar');
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'specBar'; bar.className = 'spec-bar hidden';
    bar.innerHTML = '<span class="sp-txt"></span><button class="btn pink sp-sit">🪑 Vào chơi</button>';
    bar.querySelector('.sp-sit').onclick = () => { socket.emit('sit'); sfx.pop(); };
    document.body.appendChild(bar);
  }
  const n = (s.watchers || []).length;
  document.body.classList.toggle('spectating', !!s.spectator);
  bar.classList.toggle('hidden', !s.spectator && !n);
  bar.classList.toggle('is-spec', !!s.spectator);
  bar.querySelector('.sp-txt').textContent = s.spectator ? `👀 Bạn đang xem · ${n} người xem` : `👀 ${n} người đang xem`;
  bar.title = (s.watchers || []).map((w) => w.avatar + ' ' + w.name).join(', ');
}
socket.on("event", onEvent);
window.__tlcEvent = (ev) => onEvent(ev); // dùng để thử hiệu ứng

function randomName() {
  const n = ['Mochi', 'Bánh Bao', 'Kẹo Dẻo', 'Trà Sữa', 'Bông Gòn', 'Su Kem', 'Bắp Rang'][Math.floor(Math.random() * 7)];
  myName = n; store.set('name', n); $('#nameInput').value = n;
  return n;
}

// ---------- Sảnh 3 bước ----------
const ACCS = BASE_ACCS;
let myAcc = store.get('acc', '');
const profile = () => ({ name: myName, avatar: myAvatar, acc: myAcc, cos: equipped(store) });
const syncProfile = () => socket.emit('profile', profile());

const HOWTO = {
  tienlen: ['Bài từ nhỏ tới lớn: 3 → … → A → 2. Chất ♠ < ♣ < ♦ < ♥.', 'Đánh cùng loại, cùng số lá và lớn hơn. Bỏ lượt thì chờ vòng mới.', 'Chặt heo bằng 3 đôi thông / tứ quý; tới trắng; cóng; thối heo.', 'Chủ phòng chỉnh thêm luật (cấm về heo…) trong ⚙️ Luật.'],
  xidach: ['Xì bàn > Xì dách > Ngũ linh > điểm. Quá 21 là quắc (bí mật, không ai biết).', 'Người chơi đủ 16 nút, nhà cái đủ 15 nút mới được dằn.', 'Tới lượt nhà cái: được xét bài từng người (lật bài người đó, so thắng thua ngay) rồi vẫn rút thêm được trước khi xét người kế. Đủ 15 nút mới được xét.', 'Nhà cái xoay vòng mỗi ván.'],
  baicao: ['Mỗi người 3 lá, chạm từng lá để nặn.', 'Điểm = hàng đơn vị của tổng (10/J/Q/K = 0). Ba tây lớn nhất.', 'Người cao nhất ăn hết.'],
  cangua: ['Gieo 1 hoặc 6 thì ra quân, ra 1 hoặc 6 được gieo thêm.', 'Đi trúng ngựa đối thủ thì đá về chuồng.', 'Vào đích phải đúng số. Ai về đủ 4 ngựa trước thắng.'],
  typhu: ['Gieo 2 xúc xắc, mua tỉnh thành, xây nhà, thu tiền thuê.', 'Đủ cặp tỉnh cùng màu thì tiền thuê gấp đôi. Gieo đôi đi thêm.', 'Hết 15 vòng ai giàu nhất thắng, hết tiền là phá sản.'],
  poker: ['Mỗi ván mỗi người cầm 100 chip, mù 1/2. Nhận 2 lá tẩy + 5 lá chung.', 'Bỏ bài, Xem, Theo, Tố hoặc All-in. Ai còn bài mạnh nhất (5 lá tốt nhất) ăn pot.', 'Mạnh dần: mậu thầu < đôi < thú < sám < sảnh < thùng < cù lũ < tứ quý < thùng phá sảnh. 10 chip = 1 phần.'],
  baucua: ['Nhà cái xoay vòng mỗi ván. Chọn chip 1/2/5 rồi chạm con muốn đặt (cược tối đa bằng số xu đang có; 1 phần = 10 xu).', 'Nhà cái lắc 3 hột rồi mở bát. Mỗi hột ra đúng con mình đặt thì ăn 1 lần tiền cược, không ra thì mất.'],
  taixiu: ['Nhà cái xoay vòng mỗi ván. Đặt TÀI (tổng 11–17) hoặc XỈU (tổng 4–10), ăn 1:1.', 'Ra bộ ba (3 hột giống nhau) thì nhà cái ăn hết.'],
  chess: ['2 người, quân trắng đi trước (đổi bên mỗi ván). Chạm quân để thấy các ô đi được rồi chạm ô đích.', 'Có đủ luật: nhập thành, bắt tốt qua đường, tốt đi tới cuối thì phong cấp (chọn Hậu/Xe/Tượng/Mã).', 'Chiếu hết là thắng. Cứ đi qua đi lại: lặp thế 3 lần hoặc 50 nước không ăn quân thì bên nhiều quân hơn trên bàn thắng (bằng quân mới hoà). Hoà khi hết nước đi hoặc không đủ quân. Có nút đầu hàng.'],
  chess4: ['Bàn chữ thập 14×14, tối đa 4 người, mỗi người một màu (Đỏ · Xanh · Vàng · Lục). Chơi 1–3 người thì tự thêm bot cho đủ 4.', 'Quân đi như cờ vua thường; tốt tiến về phía đối diện, tới hàng thứ 11 thì phong Hậu. Không nhập thành, không bắt tốt qua đường.', 'Ăn được Vua của ai thì người đó bị loại (quân biến mất). Còn một người là thắng. Quá 80 nước không ai ăn quân thì tính theo quân còn lại. Nhớ giữ Vua an toàn, không có luật chiếu bắt buộc!', 'Chủ phòng bật “2 chọi 2” trong ⚙️ Luật: Đỏ + Vàng (đối diện) đấu Xanh + Lục, không ăn quân đồng đội, mất cả hai Vua là đội thua (+1 / −1 phần mỗi người).'],
  xiangqi: ['2 người, Đỏ đi trước (đổi bên mỗi ván). Chạm quân để thấy các điểm đi được rồi chạm điểm đến.', 'Tướng và Sĩ ở trong cung · Tượng không qua sông, bị cản mắt tượng · Mã bị cản chân mã · Pháo ăn quân phải nhảy qua đúng 1 quân · Tốt qua sông mới đi ngang.', 'Hai Tướng không được đối mặt nhau. Chiếu bí hoặc hết nước đi là thua. Có nút đầu hàng.'],
  fold: ['Mỗi vòng có một tờ giấy và một hình đích. Kéo hai đầu nếp gấp (đường nét đứt) để phần giấy được gấp sang khớp với hình đích.', 'Phần giấy nhỏ hơn bên nếp gấp sẽ lật qua. Thanh % cho biết độ khớp; 100% là xong vòng.', 'Ai khớp trước trong vòng được điểm cao hơn. 5 vòng, ai nhiều điểm nhất (rồi nhanh nhất) thắng. Tối đa 8 người cùng đua.'],
  banca: ['1 đến 4 người chung một vùng biển, vào ra lúc nào cũng được, thiếu người thì mời bot. Chạm hoặc giữ vào màn hình để bắn. Cầm điện thoại dọc: bạn ở dưới, người khác ở phía trên, bên trái và bên phải.', 'Mỗi viên đạn trừ thẳng xu theo mức đạn (dấu − và + cạnh súng). Súng càng xịn, đạn càng lớn thì cá gục càng nhanh. Hạ được cá thì nhận xu theo mức đạn, cá càng to càng nhiều. Cá gục nhanh hơn thì mỗi con cho ít lần tiền đạn hơn, nên súng nào cũng công bằng. Con bị ngắm trúng chịu phần lớn sức đạn, cá dính lưới chịu ít hơn. Đạn trượt vì cá đã bị người khác hạ thì trả lại xu.', '🎯 Khoá cá: đạn đuổi đúng con đã chọn. ❄️ Đóng băng: cả đàn đứng yên 5 giây. ⚡ Siêu Pháo: bắn đủ 70 viên thì được một phát miễn phí. Trùm xuất hiện thì cùng bắn, ai góp nhiều nhận nhiều.', 'Bấm 🛍️ Nâng cấp để mua súng, vệt đạn và phụ kiện bằng xu. Xu trong game là xu ảo để chơi vui, không đổi ra tiền.'],
  fps: ['Zombie tối đa 16 người, Sinh tử, Đấu đội và Đặt C4 10 người, Đấu đơn 8 người, thiếu thì bot vào thay. Phòng đông thì để bạn có mạng và máy khoẻ nhất làm chủ phòng. Cầm điện thoại ngang. Có Sinh tử, Đấu đội, Đặt C4, Đấu đơn và Zombie.', 'Sinh tử: chơi ở Ngã Tư Bốn Mùa, đường rộng, bốn khối nhà Xuân Hạ Thu Đông không leo được. Vào hiệp ai cũng chỉ có dao, súng nằm sẵn trên đường, bản đồ nhỏ có chấm vàng chỉ chỗ. Chạy ngang là nhặt. Gần nhà đủ súng cho cả đội, súng mạnh hơn nằm ở vòng ngoài và giữa ngã tư. Giáp và lựu đạn cất hết cho công bằng. Mỗi hiệp một mạng, hạ hết đội kia là thắng hiệp. Hết giờ thì đội còn đông hơn thắng, bằng nhau thì xem máu, vẫn bằng thì hoà.', 'Muốn chung đội với bạn bè: ở phòng chờ, một người chạm vào ô đội của người kia hoặc bấm Đổi đội. Chỗ trống bot sẽ lấp, nên chọn từ 2v2 trở lên.', 'Đấu đội: bị hạ thì 3 giây sau sống lại, đội nào đủ số mạng trước thì thắng. Mang súng của mình vào trận.', 'Chủ phòng chọn sân ở phòng chờ. Đấu đội, C4, Đấu đơn có phố Ngã Tư, Đài Phát Sóng, Phố Đèn Lồng (hẻm phố cổ, năm cửa sang nhau) và Ga Tàu Pum (các làn chạy dọc theo tàu, chui được qua toa). Zombie có Nông Trại, Trường Học, Công Viên Đêm, Bến Cảng Pum (rộng nhất) và Bệnh Viện Gấu Bông. Chọn Ngẫu nhiên thì mỗi ván một sân.', 'Ngón trái kéo để đi, ngón phải kéo để xoay. Giữ nút bắn rồi kéo vẫn xoay được. Đứng yên hoặc cúi thì đạn chụm, trúng đầu đau hơn hẳn. Người là vật cản nên không đi xuyên qua nhau được, đứng chặn cửa hay che cho bạn đều được.', 'Phòng chờ có ba cửa hàng: Nhân vật, Vũ khí, Trang bị. Mỗi món được thử miễn phí 1 ván trước khi mua. Nhân vật chỉ khác hình dáng, ai cũng 100 máu và không có kỹ năng riêng.', 'Trang bị gồm giáp thân và giáp đầu (dùng ở Đấu đội, Đặt C4, Đấu đơn), giáp zombie (dùng ở Zombie khi còn là người) và đồ mặc khi hoá zombie. Món nào cũng có được có mất. Cận chiến đánh xuyên giáp, luật chỉ dao thì cất hết giáp.', 'Hết đạn thì nhặt súng: ai bị hạ cũng rơi khẩu đang cầm, nằm dưới đất 40 giây. Chạy ngang là tự nhặt nếu ô súng đó đang trống, còn đang có súng thì bấm nút Đổi hiện ra, khẩu cũ nằm lại. Trùng loại súng thì được thêm đạn. Bấm Vứt súng để bỏ khẩu đang cầm. Hồi sinh hoặc sang hiệp mới thì có lại đủ súng của mình.', 'Balo đựng 3 loại lựu đạn, mỗi mạng mỗi loại 1 quả: nổ, choáng, khói, băng, thêm Pháo Hoa Tết và Bão Tuyết của bộ VIP. Giữ nút để xem đường bay, thả tay là ném.', 'Đặt C4: mỗi hiệp mỗi người một mạng. Đầu hiệp có bảng lớn báo bạn ở đội nào, đi đặt hay bảo vệ; trong hiệp thì dải nhỏ dưới tỉ số nhắc việc cần làm. Đội đặt có một bạn mang C4, tới vòng vàng ở điểm A hoặc B rồi bấm nút C4, đứng yên hơn 3 giây là đặt xong, 30 giây sau nổ. Bạn mang C4 bị hạ thì C4 rơi ra, đồng đội chạy tới là nhặt. Trên đầu bạn ấy có hình C4 viền vàng, bản đồ nhỏ có chấm cam C4; chỉ đội đặt thấy.', 'Ai đang đặt hoặc gỡ thì trên đầu và dưới đất có vòng tiến độ sáng (cam là đặt, xanh là gỡ), kèm tiếng gõ; đứng gần hoặc nhìn thấy là biết để chặn. Đội giữ canh hai điểm. C4 đã đặt thì lại sát rồi bấm Gỡ, đứng yên 6 giây. Hạ hết đội kia cũng thắng hiệp, nhưng C4 đã đặt thì vẫn phải gỡ. Gần giữa trận hai đội đổi phe. Bị hạ thì xem đồng đội chơi, chạm màn hình để đổi người.', 'Zombie: đầu hiệp có 14 giây chạy tìm chỗ thủ, sau đó vài người bất kỳ hoá zombie ngay tại chỗ đang đứng (tới 5 người chơi: 1 zombie, 6 đến 8: 2, 9 đến 11: 3, 12 đến 14: 4, 16 người: 5) và một người thành Hero cầm Pháo Sầu Riêng. Bị zombie cào một cái là lây, riêng Hero có nhiều máu. Còn người trụ được tới hết giờ thì phe người thắng hiệp.', 'Bắn zombie thì nó lùi lại. Bị bắn dồn thì zombie lùi ít dần, lây được ai thì hồi máu và khoẻ thêm. Zombie chạy nhanh hơn người. Trên điện thoại, zombie tới sát người là tự cào và gặp rào thấp thì tự nhảy qua, tắt tự cào trong Điều khiển. Zombie bị hạ thì 3 giây sau sống lại với đầy máu, không yếu đi. Hộp tiếp tế màu xanh cho đầy đạn và lựu đạn, zombie nhặt thì hồi máu.', 'Sân zombie nào cũng có từ 7 tới 9 chốt thủ trên cao: nóc nhà, tháp bậc xoắn, chòi cây, núi thùng, và chốt phải nhảy qua nhiều ô rời nhau mới tới. Lên chốt thường mất 5 tới 7 cú nhảy, ở Bệnh Viện là 4 tới 6. Mỗi chốt chỉ có một đường lên, mặt sàn viền vàng, bậc đầu có mũi tên vàng. Zombie cũng phải nhảy đúng đường đó từng con một, nên cứ canh bậc cuối mà bắn: trúng đạn lúc đang nhảy là nó rơi xuống làm lại. Đứng dưới đất nhảy lên cào không tới, nhưng đã leo tới bậc cuối là cào được. Đang thay đạn hay hết đạn mà zombie áp sát thì cứ bấm Bắn: bạn đạp nó văng ra. Một mình khó giữ, nên lên chung 2 đến 4 người và thay đạn lệch nhau. Bị tràn lên thì nhảy xuống chạy sang chốt khác. Bản đồ nhỏ có ô vàng là chốt.', 'Nhà dưới đất để chạy vòng và đánh lạc hướng, ở lâu trong đó dễ bị vây. Hộp tiếp tế nằm dưới sân, hết đạn phải xuống lấy. Bệnh Viện có cả sân thượng lớn, chốt nằm trên đó nữa.', 'Bộ VIP ở cửa hàng Vũ khí: Sao Băng, Sấm Sét, Hoa Đào, Rồng Ớt, Cầu Vồng, Pha Lê, Kiếm Kẹo Que, Pháo Hoa Tết, Bão Tuyết. So với món thường cùng loại thì đau hơn, thay đạn nhanh hơn hẳn, đánh zombie khoẻ hơn và đạn có hiệu ứng riêng. Bot không được dùng. Sinh tử và luật chỉ dao, chỉ bắn tỉa không có đồ VIP.', 'Zombie có nút Phóng Tới để nhảy lên chỗ cao, và mang được vuốt với đồ mặc đã chọn ở cửa hàng Trang bị.', 'Đổi đồ khi vừa bị hạ hoặc trong bảng ⚙️. Đấu đội, Đấu đơn thì có từ lần hồi sinh sau, đặt C4 và Zombie thì có từ hiệp sau.'],
  moba: ['Tối đa 6 người. Chọn 1 với 1, 2 với 2, 3 với 3 hoặc 1v1v1, thiếu người thì bot đánh thay. Muốn chung đội thì bấm Đổi đội. Cầm điện thoại ngang.', 'Trước trận chọn 2 phép bổ trợ và bảng ngọc cho tướng, hoặc để nguyên bộ gợi ý. Đứng trong bụi cỏ thì địch không thấy. Ra đòn, hoặc địch lại gần thì bị lộ.', 'Ngón trái kéo để đi. Bên phải: giữ ⚔️ để đánh, ba nút chiêu bấm là tự ngắm, kéo để ngắm hướng rồi thả.', 'Đứng gần lính địch bị hạ để lên cấp, tự kết liễu thì được nhiều hơn. Chiêu 2 mở ở cấp 2, chiêu lớn ở cấp 4.', 'Đi cùng lính để phá 2 trụ rồi tới nhà chính. Đứng một mình dưới trụ thì bị trụ bắn rất đau.', 'Anh đào 🍒 ở hai đầu sông giúp hồi máu. Bấm “Về nhà” rồi đứng yên 4 giây để hồi đầy.', '1v1v1: ba người ba nhà ở ba góc, mỗi nhà một trụ và nhà chính. Cứ hai đợt lính lại có một nhà bị hai nhà kia cùng dồn lính vào, vòng đỏ trên bản đồ nhỏ báo nhà nào. Nhà chính sập là bị loại, nhà cuối cùng còn đứng thắng và ăn của hai nhà kia.'],
  snake: ['Mọi người cùng một sân, rắn tự chạy. Vuốt màn hình hoặc bấm mũi tên (phím mũi tên / WASD trên máy tính) để đổi hướng.', 'Ăn trái cây 🍎 (+10) và đồng xu 🪙 (+30) để dài ra. Đụng tường hoặc đụng thân rắn là chết. Rắn chết thì thân biến thành xu rải ra sân!', 'Còn một con sống hoặc hết 150 giây thì xong ván, ai nhiều điểm nhất thắng.'],
  caro: ['2 người, ✕ đi trước (đổi lượt mỗi ván).', 'Ai có 5 quân liên tiếp ngang, dọc hoặc chéo là thắng.', 'Luật Việt Nam: bị chặn cả 2 đầu thì không tính (chủ phòng tắt được trong ⚙️ Luật).'],
  doiqua: ['Mọi người vào cùng phòng. Mỗi người chụp món quà của mình rồi gói vào bao lì xì treo lên cây, không ai thấy ảnh trước khi mở. Chủ phòng chọn cây mai hoặc cây đào.', 'Ai không có điện thoại thì treo chung máy người khác (bấm “Thêm người chung máy”).', 'Chủ phòng bấm bắt đầu: máy gọi tên ngẫu nhiên từng người lên chọn bao lì xì. Không bao giờ mở trúng quà của chính mình.', 'Người bận tay thì chủ phòng bấm chọn giúp. Mở hết bao sẽ có bảng ai tặng ai.'],
  spin: ['Lần lượt từng người bấm quay. Trúng ô nào làm thử thách ô đó: hát, nhảy, gây cười, bắt chước, chúc Tết, đố vui, nâng ly…', 'Làm xong được 1 ⭐, chịu thua thì bị phạt nhẹ cho vui. Ô 🍀 May mắn luôn được sao.', 'Thử thách vui vẻ cho cả nhà, không tính xu. Chủ phòng dừng lúc nào cũng được.'],
  duoihinh: ['Mỗi ván 10 câu, nhìn emoji đoán ra chữ (thành ngữ, món ăn, ngày Tết, địa danh…).', 'Gõ đáp án, không dấu cũng được. Cứ 10 giây lộ thêm vài chữ cái gợi ý.', 'Đoán đúng càng sớm càng nhiều điểm (5 · 4 · 3 · 2 · 1), đoán trước khi có gợi ý +1. Chỉ tính điểm cho vui.'],
  oanquan: ['2 người, mỗi người 5 ô dân ở phía mình, 2 ô quan ở hai đầu (1 quan = 10 dân).', 'Chạm 1 ô dân của mình rồi chọn rải trái hoặc phải: bốc hết dân rải từng viên. Rải xong gặp ô dân thì bốc rải tiếp, gặp ô quan thì dừng, gặp ô trống rồi ô có dân thì ĂN.', 'Hết dân thì vay 5 dân đã ăn. Hết 2 quan là xong ván, ai nhiều điểm hơn thắng.'],
  domino: ['Mỗi người được chia quân, ai có đôi lớn nhất đánh trước.', 'Nối quân vào đầu trái hoặc phải sao cho số chấm khớp. Không có quân nối được thì bốc từ kho, kho hết thì bỏ lượt.', 'Hết quân trước là thắng. Bàn bí thì ai còn ít chấm nhất thắng.'],
  bida: ['Bi-a lỗ 8 bi: chơi đơn (1 đấu 1) hoặc đội (2 đấu 2, thiếu người thì thêm bot). Bi 1–7 là trơn, 9–15 là sọc, bi 8 là bi đen.', 'Kéo ngón trên bàn để ngắm (đường trắng là hướng bi cái, đường vàng là hướng bi bị đánh), chỉnh thanh lực rồi bấm Bắn. Cú đầu tiên bỏ được bi nào thì nhóm đó là của bạn.', 'Bỏ được bi nhóm mình thì đánh tiếp. Phạm lỗi (bi cái xuống lỗ, không chạm bi, chạm sai nhóm) thì đối thủ được cầm bi cái đặt chỗ nào cũng được. Hết bi nhóm mình thì bỏ bi 8 để thắng, bỏ bi 8 sớm là thua.'],
  casau: ['Mỗi người có 2 bàn tay. Lần lượt đưa tay vào miệng cá sấu và bấm 1 trong 24 nút. Có vài nút BẪY ẩn: bấm trúng là bị cắn mất 1 tay (hết 2 tay thì thành hồn ma 👻).', 'Nút an toàn bấm xong bị lấy đi nên bẫy ngày càng dễ trúng (xem thanh Nguy hiểm). Sau mỗi cú cắn, miệng cá sấu xếp lại và có thêm bẫy.', 'Bài kỹ năng: 🔍 Soi bẫy · 🧯 Gỡ bẫy · 🎯 Chỉ định người bấm thay (dùng ở lượt mình); 🪤 Thêm bẫy · 😱 Hù doạ (dùng lúc người khác đang bấm, hồn ma cũng dùng được). Người sống sót cuối cùng thắng.'],
  keoco: ['Hai đội Đỏ – Xanh kéo co bằng trí tuệ: mỗi vòng cả phòng cùng một câu hỏi (toán nhanh hoặc câu hỏi kiến thức).', 'Trả lời đúng càng nhanh thì kéo càng mạnh, sai hoặc không kịp thì không kéo được. Sức kéo của đội tính trung bình mỗi người nên đội ít người vẫn công bằng.', 'Dây kéo tới vạch của đội nào thì đội đó thắng, hết 12 vòng thì đội đang lợi thế thắng.'],
  trieuphu: ['Từng người lần lượt ngồi ghế nóng trả lời 15 câu hỏi từ dễ đến khó, cả phòng là khán giả.', 'Thang tiền 200.000đ → 150.000.000đ, có 2 mốc an toàn ở câu 5 (2 triệu) và câu 10 (22 triệu). Trả lời sai thì rớt về mốc gần nhất, hoặc bấm “Dừng cuộc chơi” để giữ số tiền đang có.', '4 quyền trợ giúp, mỗi quyền dùng 1 lần: 50:50 · Gọi người thân (một bạn trong phòng) · Hỏi khán giả (cả phòng bình chọn) · Tư vấn tại chỗ. Tiền thưởng đổi ra xu thật: 20.000đ = 1 xu (câu 5 = 100 xu, câu 10 = 1.100 xu, câu 15 = 7.500 xu). Không ai bị trừ xu.'],
  hippo: ['Cả đội heo ngồi chung MỘT chiếc phao. Bấm 💨 XÌ HƠI: heo thổi ra ngoài, phao bị đẩy về phía ngược lại và còn QUAY TRÒN vì xì lệch.', 'Phao quay thì hướng đẩy của từng heo đổi theo: mũi tên trên nút XÌ cho biết phao sẽ trôi hướng nào. Cả đội phải canh nhau mới lái được!', 'Mỗi hành trình ghép nhiều vùng (sông, rừng tre, hồ sen, biển, sa mạc, xứ kẹo, núi tuyết, núi lửa, đầm lầy, thác) thành MỘT chặng dài, vùng sau khó hơn. Thắng thì mở hành trình kế tiếp. Chủ phòng chọn trong ⚙️ Luật.'],
  noitu: ['Lần lượt nói một từ 2 chữ. Chữ đầu của từ mới phải trùng chữ cuối của từ trước (con cá → cá vàng → vàng bạc…).', 'Mỗi người có 3 mạng ❤️. Sai luật, hết 20 giây hoặc bỏ cuộc thì mất 1 mạng.', 'Người cuối cùng còn mạng là thắng. Từ không được lặp lại.'],
  duathu: ['Mỗi người chọn 1 con thú (mỗi con 1 người), rồi cả đàn chạy 2 vòng quanh trường đua.', 'Chia thưởng đều: nửa số người có thú về trước mỗi người +1 phần, nửa về sau mỗi người −1 phần (lẻ người thì người ở giữa hoà).', 'Có tăng tốc 💨, thỏ ngủ quên 💤, rùa nước rút… nhưng ai cũng có cơ hội như nhau.'],
  loto: ['Sân khấu xổ liên tục: mở bán vé → xổ số → có người KINH.', 'Mỗi vòng mua tối đa 3 vé. Hàng nào đủ 5 số là KINH!', 'Vào phòng lúc nào cũng được, chờ vòng sau mua vé.'],
};

// ---------- Cảnh riêng từng game ----------
// Game bài dùng phòng 3D (tự đổi phòng ngẫu nhiên mỗi ván); Cá Ngựa, Tỷ Phú, Lô Tô có cảnh riêng.
const SCENE_OF = { banca: 'dicebet', moba: 'dicebet', fps: 'dicebet', doiqua: 'dicebet', tienlen: 'room', xidach: 'room', baicao: 'room', cangua: 'ludo', typhu: 'typhu', loto: 'loto', poker: 'room', caro: 'caro', chess: 'caro', chess4: 'caro', xiangqi: 'caro', oanquan: 'caro', domino: 'caro', bida: 'caro', keoco: 'dicebet', casau: 'dicebet', trieuphu: 'dicebet', fold: 'dicebet', snake: 'dicebet', baucua: 'dicebet', taixiu: 'dicebet', spin: 'dicebet', duoihinh: 'dicebet', duathu: 'dicebet', noitu: 'dicebet', hippo: 'dicebet' };
let curScene = null, curGame = null;
const d = (e, l, t, size = 38, cls = 'float', delay = 0) => `<span class="decor ${cls}" style="left:${l};top:${t};font-size:${size}px;animation-delay:${delay}s">${e}</span>`;
const lights = (n, colors) => `<div class="lights">${Array.from({ length: n }, (_, i) => `<i style="--c:${colors[i % colors.length]};--d:${(i % 3) * 0.4}s"></i>`).join('')}</div>`;
const SCENE_DECOR = {
  // Hội chợ đêm: dây đèn, đèn lồng, đu quay (Lô Tô có sân khấu riêng)
  loto: lights(18, ['#ffd54f', '#ff8a80', '#80d8ff', '#b9f6ca']) + d('🏮', '2%', '10%', 40, 'bob') + d('🏮', '89%', '10%', 40, 'bob', 1)
    + d('🎡', '-2%', '86%', 70, 'float') + d('🎠', '84%', '87%', 56, 'float', 1) + d('🎈', '92%', '50%', 34, 'float', .4) + d('🎈', '1%', '46%', 30, 'float', 1.3),
};
let curMap = null;
function setScene(sc) {
  if (sc === curScene) return;
  curScene = sc; curMap = null;
  document.body.dataset.scene = sc;
  scene3d.setActive(sc === 'room');
  const bg = $('#sceneBg');
  clearMap(bg);
  bg.className = 'scene-' + sc;
  bg.innerHTML = SCENE_DECOR[sc] || '';
}
/** 🗺️ Bản đồ nền: mỗi trò một bộ, đổi theo ván (phòng 3D và Lô Tô giữ cảnh riêng) */
function setMap(game, key, forced) {
  if (curScene === 'room' || curScene === 'loto') return;
  curMap = pickMap(game, key, forced);
  paintMap($('#sceneBg'), curMap, curScene === 'caro');
}
window.addEventListener('resize', () => { if (curMap) paintMap($('#sceneBg'), curMap, curScene === 'caro'); });
function resetStage() {
  const b = $('#board'); b.innerHTML = ''; b.className = 'hidden';
  $('#stageMine').innerHTML = ''; $('#stageCenter').innerHTML = ''; $('#diceTray').innerHTML = '';
  $('#pileCards').innerHTML = ''; $('#pileCards').dataset.key = ''; $('#pileLabel').textContent = '';
  $('#hand').innerHTML = '';
  Object.values(GAMES).forEach((g) => g.ui && g.ui.reset && g.ui.reset());
}

function showStep(id) {
  ['stepProfile', 'stepHub', 'stepGame'].forEach((x) => $('#' + x).classList.toggle('hidden', x !== id));
  $('#lobby').scrollTop = 0;
  if (id === 'stepHub') { renderMeChip(); setTimeout(showGift, 350); }
  if (id === 'stepGame') { renderGameHero(); socket.emit('listRooms'); }
}

function renderHero() {
  $('#heroEmoji').textContent = myAvatar;
  $('#heroAcc').textContent = myAcc;
}
function renderMeChip() {
  const c = $('#meChip');
  c.querySelector('.e').textContent = myAvatar;
  c.querySelector('.a').textContent = myAcc;
  c.querySelector('.n').textContent = myName || 'Bạn';
  let tt = c.querySelector('.me-title');
  if (!tt) { tt = document.createElement('span'); tt.className = 'me-title'; c.querySelector('.who').appendChild(tt); }
  tt.innerHTML = titleHTML(equipped(store).title || '');
  const L = Quests.levelOf(Quests.statsOf(store).xp);
  $('#myLevel').innerHTML = `<b>Cấp ${L.lv}</b><i><u style="width:${Math.round(L.have / L.need * 100)}%"></u></i>`;
  renderEvent(); renderRecent();
}
// 🎆 Dải sự kiện ở sảnh: đếm ngược năm mới, Tết và phòng đổi quà
let festT = null, festAt = 0;
function renderEvent() {
  const b = $('#eventBan'), c = $('#festBan'), ss = season(); if (!b) return;
  b.classList.toggle('hidden', !ss); c.classList.toggle('hidden', !ss); clearInterval(festT); if (!ss) return;
  b.innerHTML = '<span class="ev-ic"><img alt="" src="/img/tet/bao0.webp"></span><span><b>Đổi Quà Tết</b><small>Chụp quà, treo lên cây mai hoặc cây đào rồi cùng mở lì xì bất ngờ</small></span><i>›</i>';
  b.classList.add('tet'); b.onclick = () => openGame('doiqua');
  const draw = () => {
    if (!$('#game').classList.contains('hidden')) return;
    const now = Date.now(), F = nextFest(now), s = Math.max(0, Math.floor((F.at - now) / 1000)), d = Math.floor(s / 86400), p = (n) => String(n).padStart(2, '0'), vn = new Date(now + 7 * 3600e3), m = vn.getUTCMonth(), k = vn.getUTCDate(), first = m === 0 && k <= 3;
    if (festAt && F.at !== festAt) { confetti(); sfx.fanfare(); toast('🎆 Chúc mừng năm mới cả nhà!'); setMap('lobby', k, equipped(store).map); } festAt = F.at;
    c.innerHTML = `<b>${first ? `🎆 Chúc mừng năm mới ${vn.getUTCFullYear()}!` : `${ss === 'tet' ? '🌸' : '🎆'} Đếm ngược tới ${F.name}`}</b><span>${first ? `Còn ${d} ngày nữa là ${F.name}` : `${d ? `<u>${d}</u> ngày ` : ''}<u>${p(Math.floor(s / 3600) % 24)}</u>:<u>${p(Math.floor(s / 60) % 60)}</u>:<u>${p(s % 60)}</u>`}</span>`;
  };
  draw(); festT = setInterval(draw, 1000);
}
function renderRecent() {
  const box = $('#hubRecent'), list = store.get('recent', []).filter((k) => GAMES[k]).slice(0, 5);
  box.classList.toggle('hidden', list.length < 2);
  box.innerHTML = '<span class="hr-t">Vừa chơi</span>';
  list.forEach((k) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<i>${GAMES[k].icon}</i>${GAMES[k].name}`; b.onclick = () => openGame(k); box.appendChild(b); });
}
function openGame(k) { pickedGame = k; store.set('game', k); sfx.pop(); showStep('stepGame'); }
/** ⚡ Vào phòng đang chờ có người; không có thì mở phòng mới kèm bot */
function quickPlay(k) {
  syncProfile(); sfx.pop();
  const r = lastRooms.find((x) => (!k || (x.game || 'tienlen') === k) && x.state !== 'playing');
  if (r) { toast(`Vào phòng ${r.name} 🎉`); socket.emit('joinRoom', { code: r.code }); return; }
  const g = k || pickedGame; pickedGame = g; store.set('game', g);
  socket.emit('createRoom', { game: g, name: '', isPublic: true, bots: g === 'doiqua' ? 0 : 3 });
}

function renderGameHero() {
  const g = GAMES[pickedGame];
  $('#roomBots').closest('label').classList.toggle('hidden', pickedGame === 'doiqua');
  { const list = MAPS_OF[pickedGame], room = SCENE_OF[pickedGame] === 'room' || pickedGame === 'loto';
    const id = room ? 'hoicho' : list ? list[0] : 'laudai';
    $('#gameHero').style.setProperty('--map', mapUrl(id, 400, 760)); }
  $('#gameHero').innerHTML = `<span class="gh-icon">${g.icon}</span><div><div class="gh-name">${g.name}</div><div class="gh-desc">${g.desc}</div></div>`;
  $('#gameHero').dataset.game = pickedGame;
  $('#createBtn').textContent = pickedGame === 'loto' ? 'Mở sân khấu Lô Tô 🎪' : `Tạo phòng ${g.name} 🎉`;
  $('#botsLabel').textContent = pickedGame === 'loto' ? 'Mời sẵn vài bot làm khán giả' : 'Thêm sẵn 3 bot để chơi ngay';
  $('#howtoBody').innerHTML = '<ul>' + HOWTO[pickedGame].map((t) => `<li>${t.replace(/</g, '&lt;')}</li>`).join('') + '</ul>';
  $('#learnBtn').classList.toggle('hidden', pickedGame !== 'chess');
  renderRooms(lastRooms);
}
setTimeout(() => { const b = document.getElementById('learnBtn'); if (b) b.onclick = () => import('./learn.js').then((m) => m.openLearn({ sfx })); }, 0);

let lastRooms = [];
// Chọn nhân vật / phụ kiện: đồ thường + đồ hiếm (chưa mua thì có ổ khoá, chạm để mở cửa hàng)
function renderPickers() {
  const own = ownedIds();
  const grid = $('#avatarGrid'); grid.innerHTML = '';
  const add = (box, val, label, locked, onPick, sel, shopTab) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.className = (sel ? 'sel' : '') + (locked ? ' locked' : '');
    b.onclick = () => { if (locked) return openShopUI(shopTab); onPick(val); sfx.pop(); };
    box.appendChild(b);
  };
  const pickAva = (a) => { myAvatar = a; store.set('avatar', a); renderPickers(); renderHero(); renderMeChip(); syncProfile(); };
  const pickAcc = (a) => { myAcc = a; store.set('acc', a); renderPickers(); renderHero(); renderMeChip(); syncProfile(); };
  AVATARS.forEach((a) => add(grid, a, a, false, pickAva, a === myAvatar));
  PREM_AVATARS.forEach((x) => add(grid, x.key, x.key, !own.includes(x.id), pickAva, x.key === myAvatar, 'avatar'));
  const ag = $('#accGrid'); ag.innerHTML = '';
  ACCS.forEach((a) => add(ag, a, a || '🚫', false, pickAcc, a === myAcc));
  PREM_ACCS.forEach((x) => add(ag, x.key, x.key, !own.includes(x.id), pickAcc, x.key === myAcc, 'acc'));
}
// Chọn người để ném emoji đã mua
function openThrow(emoji) {
  if (!state) return;
  document.querySelector('.throw-pick')?.remove();
  const others = state.seats.map((p, s) => [p, s]).filter(([p, s]) => p && s !== state.mySeat);
  if (!others.length) return toast('Chưa có ai để ném nha 😆');
  const box = document.createElement('div');
  box.className = 'throw-pick';
  box.innerHTML = `<div class="thp-title">Ném ${emoji} vào ai?</div><div class="thp-list"></div><button class="thp-x">Thôi</button>`;
  const list = box.querySelector('.thp-list');
  if (others.length > 1) {
    const all = document.createElement('button');
    all.className = 'thp-p thp-all';
    all.innerHTML = '<span class="thp-av">🎯</span><b>Ném hết</b>';
    all.onclick = () => { socket.emit('emote', { emoji, all: true, throw: true }); box.remove(); sfx.pop(); };
    list.appendChild(all);
  }
  others.forEach(([p, s]) => {
    const b = document.createElement('button');
    b.className = 'thp-p';
    b.innerHTML = `<span class="thp-av">${avaHTML(p.avatar, p.acc)}</span><b></b>`;
    b.querySelector('b').textContent = p.name;
    b.onclick = () => { socket.emit('emote', { emoji, target: s, throw: true }); box.remove(); sfx.pop(); };
    list.appendChild(b);
  });
  box.querySelector('.thp-x').onclick = () => box.remove();
  box.onclick = (e) => { if (e.target === box) box.remove(); };
  document.body.appendChild(box);
}
function renderEmoteBar() {
  const bar = $('#emoteBar'); bar.innerHTML = '';
  const own = ownedIds();
  let lastEmo = 0;
  EMOTES.forEach((e) => {
    const b = document.createElement('button');
    b.textContent = e;
    b.onclick = () => { if (Date.now() - lastEmo < 700) return; lastEmo = Date.now(); socket.emit('emote', { emoji: e }); };
    bar.appendChild(b);
  });
  // Emoji đã mua: bấm để NÉM vào một người trong phòng (khác với emoji thường)
  ITEMS.filter((x) => x.cat === 'emote' && own.includes(x.id)).forEach((x) => {
    const b = document.createElement('button');
    b.textContent = x.key;
    b.className = 'prem';
    b.title = `${x.name} · chạm rồi chọn người để ném`;
    b.onclick = () => openThrow(x.key);
    bar.appendChild(b);
  });
  bar.classList.toggle('many', EMOTES.length + ITEMS.filter((x) => x.cat === 'emote' && own.includes(x.id)).length > 9);
}
// 🎯 Ghi nhận ván vừa xong cho nhiệm vụ ngày; hiện chấm đỏ trên nút Cửa hàng khi có quà chờ nhận
function recordMyGame(s) {
  try {
    if (s.mySeat < 0) return;
    const row = (s.results || []).find((r) => r.seat === s.mySeat);
    if (!row) return;
    const won = row.rank === 1 && (s.seats.filter(Boolean).length > 1 || row.delta > 0) && row.badge !== '😢';
    const gk = s.game || 'tienlen';
    const up = Quests.recordStats(store, { game: gk, won }).up;
    store.set('recent', [gk, ...store.get('recent', []).filter((k) => k !== gk)].slice(0, 6));
    if (up) { const prize = up * 500; socket.emit('refund', { amount: prize }); setTimeout(() => { bigText(`Lên cấp ${up}! ⭐`, true); toast(`Thưởng lên cấp +🪙 ${fmtN(prize)}`); sfx.win(); }, 2600); }
    Quests.recordGame(store, { game: gk, won }); shopDot();
  } catch { /* nhiệm vụ không được làm hỏng ván chơi */ }
}
function shopDot() {
  let n = 0;
  try { n = Quests.pendingCount(store); } catch { /* bỏ qua */ }
  ['shopBtn', 'shopBtn2'].forEach((id) => { const el = document.getElementById(id); if (el) { el.classList.toggle('dot', n > 0); el.dataset.n = n || ''; } });
}
setTimeout(shopDot, 600);
const syncFace = () => { document.body.dataset.face = equipped(store).face || ''; };
syncFace();
function openShopUI(tab) {
  openShop({
    store, socket, sfx, toast, THEMES, confetti: () => confetti(),
    getCoins: () => myCoins, state: () => state, playerId: () => playerId,
    getAvatar: () => myAvatar, getAcc: () => myAcc,
    setAvatar: (a) => { myAvatar = a; store.set('avatar', a); },
    setAcc: (a) => { myAcc = a; store.set('acc', a); },
    onChange: () => {
      document.body.dataset.back = equipped(store).back || '';
      shopDot(); syncFace();
      renderPickers(); renderHero(); renderMeChip(); renderEmoteBar(); syncProfile();
      if (state) renderSeats();
      if (!state) setMap('lobby', new Date().getDate(), equipped(store).map);
    },
    previewWin: (k) => fx.winFx(k, myName || 'Bạn'), previewTitle: (k) => fx.titleEnter(titleHTML(k), myName || 'Bạn', TITLE_FX[k] || ['✨']), cardEl,
  }, tab);
}
$('#shopBtn').onclick = () => openShopUI();
$('#shopBtn2').onclick = () => openShopUI();

function initLobby() {
  $('#nameInput').value = myName;
  renderHero();
  renderPickers();
  $('#toHubBtn').onclick = () => {
    myName = $('#nameInput').value.trim().slice(0, 16) || randomName();
    store.set('name', myName); store.set('profileDone', true);
    syncProfile(); sfx.pop();
    showStep('stepHub');
  };
  $('#nameInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#toHubBtn').click(); });
  $('#lixiBtn').onclick = () => openLixi();
  $('#quickBtn').onclick = () => quickPlay();
  document.querySelectorAll('[data-pf]').forEach((b) => { b.onclick = () => {
    document.querySelectorAll('[data-pf]').forEach((x) => x.classList.toggle('sel', x === b));
    $('#avatarGrid').classList.toggle('hidden', b.dataset.pf !== 'ava'); $('#accGrid').classList.toggle('hidden', b.dataset.pf !== 'acc'); sfx.select();
  }; });
  $('#editProfile').onclick = () => { showStep('stepProfile'); sfx.pop(); };

  const gp = $('#gamePick');
  const CATS = [
    ['🧧 Tiệc Tết', ['doiqua']],
    ['🃏 Đánh bài', ['tienlen', 'xidach', 'baicao']],
    ['♟️ Cờ', ['chess', 'chess4', 'xiangqi', 'caro']],
    ['🏠 Bàn chơi gia đình', ['cangua', 'typhu', 'loto', 'oanquan', 'domino', 'spin']],
    ['🎱 Thể thao & dân gian', ['bida', 'keoco']],
    ['🎲 May rủi', ['poker', 'baucua', 'taixiu', 'casau']],
    ['🧠 Đố vui', ['duoihinh', 'noitu', 'trieuphu']],
    ['🎮 Hành động', ['banca', 'moba', 'hippo', 'snake', 'fold', 'duathu', 'fps']],
  ];
  const placed = new Set(CATS.flatMap((c) => c[1]));
  const rest = Object.keys(GAMES).filter((k) => !placed.has(k));
  if (rest.length) CATS.push(['✨ Khác', rest]);
  // Hai trò nổi bật có tranh riêng
  const feat = $('#hubFeat');
  [['tienlen', 'hoicho', 'Bộ bài mới J Q K siêu cưng', '<span class="ft-cards"></span>'], ['chess', 'laudai', 'Quân cờ dễ thương, học cùng kiện tướng', '<span class="ft-chess"></span>']].forEach(([k, m, txt, art]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'feat'; b.dataset.game = k;
    b.style.backgroundImage = mapUrl(m, 400, 560);
    b.innerHTML = `${art}<span class="ft-t"><b>${GAMES[k].name}</b><small>${txt}</small></span>`;
    b.onclick = () => openGame(k);
    feat.appendChild(b);
  });
  [40, 34, 49].forEach((id) => feat.querySelector('.ft-cards').appendChild(cardEl(id)));
  feat.querySelector('.ft-chess').innerHTML = ['N', 'K', 'Q'].map((t, i) => `<svg viewBox="0 0 100 100"><g fill="${i === 1 ? '#fff4e6' : i ? '#ffc4d8' : '#7a62b8'}" stroke="${i ? '#7a5470' : '#1d1238'}" stroke-width="2.6" stroke-linejoin="round">${cutePiece(t, i === 0)}</g></svg>`).join('');
  // Lọc theo nhóm
  const tabs = $('#hubTabs');
  const pickTab = (i) => {
    [...tabs.children].forEach((x, j) => x.classList.toggle('sel', j === i));
    gp.querySelectorAll('[data-sec]').forEach((x) => x.classList.toggle('hidden', i > 0 && +x.dataset.sec !== i - 1));
  };
  ['🎮 Tất cả', ...CATS.map((c) => c[0])].forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { pickTab(i); sfx.select(); }; tabs.appendChild(b); });
  CATS.forEach(([title, keys], ci) => {
    const sec = document.createElement('div'); sec.dataset.sec = ci;
    const h = document.createElement('div'); h.className = 'hub-cat'; h.textContent = title; sec.appendChild(h);
    const grid = document.createElement('div'); grid.className = 'hub-grid'; grid.dataset.cat = ci % 7;
    keys.filter((k) => GAMES[k]).forEach((k) => {
      const g = GAMES[k];
      const b = document.createElement('button');
      b.className = 'game-card';
      b.dataset.game = k;
      b.innerHTML = `<span class="g-icon">${g.icon}</span><span class="g-name">${g.name}</span><span class="g-desc">${g.desc.split('·').pop().trim()}</span>`;
      b.onclick = () => openGame(k);
      grid.appendChild(b);
    });
    sec.appendChild(grid);
    gp.appendChild(sec);
  });
  pickTab(0);
  $('#backHub').onclick = () => { showStep('stepHub'); sfx.pop(); };
  $('#createBtn').onclick = () => {
    toast('Đang tạo phòng… ⏳');
    syncProfile();
    socket.emit('createRoom', { game: pickedGame, name: $('#roomName').value, isPublic: $('#roomPublic').checked, bots: $('#roomBots').checked && pickedGame !== 'doiqua' ? 3 : 0 });
  };
  $('#joinBtn').onclick = async () => { syncProfile(); const v = $('#codeInput').value.trim(); if (v.length > 4) { const n = await Quests.redeem(store, v); if (typeof n === 'string') return toast(n); $('#codeInput').value = ''; socket.emit('refund', { amount: n }); sfx.win(); confetti(); toast(`🎁 Đã nạp 🪙 ${fmtN(n)} vào ví của bạn!`); return; } socket.emit('joinRoom', { code: $('#codeInput').value }); };
  $('#codeInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#joinBtn').click(); });
  $('#refreshRooms').onclick = () => { socket.emit('listRooms'); sfx.pop(); };
}

function renderRooms(list) {
  lastRooms = list || [];
  // Số phòng đang mở trên từng thẻ game ở sảnh
  document.querySelectorAll('.game-card').forEach((c) => {
    const n = lastRooms.filter((r) => (r.game || 'tienlen') === c.dataset.game).length;
    let b = c.querySelector('.g-rooms');
    if (!b) { b = document.createElement('span'); b.className = 'g-rooms'; c.appendChild(b); }
    b.textContent = n ? `🟢 ${n} phòng` : '';
  });
  const el = $('#roomList');
  if (!el) return;
  el.innerHTML = '';
  const mine = lastRooms.filter((r) => (r.game || 'tienlen') === pickedGame);
  if (!mine.length) { el.innerHTML = `<div class="empty">Chưa có phòng ${GAMES[pickedGame].name} nào… tạo một phòng đi! 🌷</div>`; return; }
  mine.forEach((r) => {
    const b = document.createElement('button');
    b.className = 'room-item';
    b.innerHTML = `<span class="ri-theme">${GAMES[pickedGame].icon}</span><span class="ri-name"></span><span class="ri-meta">${r.players} người<br>${r.state === 'playing' ? 'đang chơi' : 'đang chờ'}</span><span class="ri-watch" role="button">👀 Xem</span>`;
    b.querySelector('.ri-name').textContent = r.name;
    b.onclick = (e) => { syncProfile(); socket.emit('joinRoom', { code: r.code, watch: !!e.target.closest('.ri-watch') }); };
    el.appendChild(b);
  });
}

function showLobby() {
  $('#lobby').classList.remove('hidden');
  $('#game').classList.add('hidden');
  $('#resultModal').classList.add('hidden');
  document.body.dataset.scene = 'lobby';
  setScene('lobby');
  scene3d.setMode('lobby');   // dọn ghế, cảnh 3D tắt khi ở sảnh
  setMap('lobby', new Date().getDate(), equipped(store).map);
  audio.setTheme({ noel: 'christmas', namoi: 'tet', tet: 'tet' }[season()] || 'candy');
  showStep(store.get('profileDone', false) && myName ? (store.get('game', null) && document.body.dataset.wasInGame ? 'stepGame' : 'stepHub') : 'stepProfile');
  socket.emit('listRooms');
}

function showGame() {
  $('#lobby').classList.add('hidden');
  $('#game').classList.remove('hidden');
  document.body.dataset.wasInGame = '1';
  scene3d.setMode('game');
  $('#chatLog').innerHTML = '';
  sysChat('Chào mừng tới phòng! Chúc bạn may mắn 🍀');
}

// ---------- Hiển thị lá bài ----------
function cardEl(id) {
  if (id == null || id < 0) { const b = document.createElement('div'); b.className = 'card back'; return b; }
  const r = rankOf(id), s = suitOf(id);
  const d = document.createElement('div');
  const art = cardArt(RANKS[r]);
  d.className = 'card ' + (art ? 'art ' : r === 11 ? 'ace ' : '') + (s >= 2 ? 'red' : 'black') + (r === TWO ? ' two' : '') + (r >= 8 && r <= 10 ? ' face' : '');
  const mid = SUITS[s];
  d.innerHTML = `<div class="tl">${RANKS[r]}<small>${SUITS[s]}</small></div><div class="mid">${art || mid}</div>`;
  d.dataset.id = id;
  return d;
}

// ---------- Trạng thái phòng ----------
const relPos = (seat) => (state.mySeat < 0 ? seat % 4 : (((seat - state.mySeat) % 4) + 4) % 4);

// Đồ của chủ phòng áp dụng cho cả phòng (mặt bài, bàn cờ, skin game…)
function hostCos() {
  const s = state; if (!s) return equipped(store);
  const h = s.seats.find((x) => x && x.id === s.hostId);
  return (h && h.cos) || {};
}
function onState(prev, s) {
  { const hc = hostCos(); document.body.dataset.back = hc.back || ''; SKIN_SLOTS.forEach((x) => { document.body.dataset[x.id] = hc[x.id] || ''; }); }
  $('#roomTitle').textContent = s.name;
  $('#roomCode').textContent = s.code;
  const gameKey = s.game || 'tienlen';
  if (gameKey !== curGame) { curGame = gameKey; resetStage(); }
  setScene(SCENE_OF[gameKey]);
  setMap(gameKey, s.code + s.theme, hostCos().map);
  if (SCENE_OF[gameKey] === 'room') { scene3d.setTheme(s.theme); audio.setTheme(s.theme); }
  else if (gameKey === 'banca') audio.setTheme('ocean');
  else audio.setTheme({ cangua: 'garden', typhu: 'rainbow', loto: 'tet', caro: 'cafe', dicebet: 'tet' }[SCENE_OF[gameKey]] || { cangua: 'garden', typhu: 'rainbow', loto: 'tet', caro: 'cafe' }[gameKey]);
  if (new URLSearchParams(location.search).get('room') !== s.code) history.replaceState(null, '', pageUrl(s.code));

  const me = s.seats[s.mySeat];
  if (me && !s.settings?.debt) $('#myCoins').textContent = fmtN(me.coins);

  // Bài trên tay: giữ thứ tự người chơi tự xếp
  const hand = s.hand || [];
  const set = new Set(hand);
  const kept = handOrder.filter((c) => set.has(c));
  const added = hand.filter((c) => !kept.includes(c));
  handOrder = SMART_VARIANT[sortMode] || added.length > 3 ? sortHand(hand, sortMode) : [...kept, ...sortHand(added, sortMode)];
  selected = new Set([...selected].filter((c) => set.has(c)));
  if (!prev || prev.state !== 'playing' || (prev.lastPlay && !s.lastPlay)) hintIdx = -1;

  const G = GAMES[s.game || 'tienlen'] || GAMES.tienlen;
  $('#gameChip').textContent = `${G.icon} ${G.name}`;
  document.body.dataset.game = s.game || 'tienlen';
  renderSeats();
  titleEntrances(s);
  if (SCENE_OF[gameKey] === 'room') { const b = $('#board'); if (b.className !== 'hidden') { b.innerHTML = ''; b.className = 'hidden'; } }
  if (G.ui) {
    $('#hand').innerHTML = '';
    $('#pileCards').innerHTML = ''; $('#pileCards').dataset.key = ''; $('#pileLabel').textContent = '';
    renderControls();
    G.ui.render(s, prev && prev.game === s.game ? prev : null, uiCtx);
  } else {
    $('#stageMine').innerHTML = ''; $('#stageCenter').innerHTML = ''; $('#board').classList.add('hidden');
    renderHand(prev && prev.state !== 'playing' && s.state === 'playing');
    renderPile();
    renderControls();
  }

  const mine = s.state === 'playing' && s.turn === s.mySeat;
  if (mine && !lastTurnWasMine) sfx.turn();
  lastTurnWasMine = mine;

  if (s.state === 'ended' && s.results && resultShownFor !== s.results) {
    resultShownFor = s.results;
    recordMyGame(s);
    setTimeout(() => showResults(s.results), 900);
  }
  if (s.state !== 'ended') { $('#resultModal').classList.add('hidden'); resultShownFor = null; }
}

// ✨ Người có danh hiệu vào phòng: cả phòng thấy màn ra mắt. Mình vào sau cũng xem lần lượt danh hiệu của người đã có mặt.
let enterRoom = '', enterSeen = new Set(), enterQ = [], enterBusy = false;
function titleEntrances(s) {
  if (s.code !== enterRoom) { enterRoom = s.code; enterSeen = new Set(); enterQ = []; }
  s.seats.forEach((p) => {
    const t = p && p.cos && TITLE(p.cos.title || '');
    if (!t) return;
    const key = p.id + ':' + t.key;
    if (enterSeen.has(key)) return;
    enterSeen.add(key);
    enterQ.push({ key: t.key, name: p.name });
  });
  enterQ = enterQ.slice(0, 5);
  if (!enterBusy) nextEntrance();
}
function nextEntrance() {
  const e = enterQ.shift();
  if (!e) { enterBusy = false; return; }
  enterBusy = true;
  fx.titleEnter(titleHTML(e.key), e.name, TITLE_FX[e.key] || ['✨']);
  sfx.bigCombo();
  setTimeout(nextEntrance, 2300);
}

function renderRoster(s, isHost, max) {
  const r = $('#waitRoster');
  if (!r) return;
  r.innerHTML = '';
  for (let i = 0; i < max; i++) {
    const p = s.seats[i];
    const c = document.createElement('div');
    if (!p && max > 6 && i !== s.seats.findIndex((x) => !x)) continue; // phòng đông: chỉ hiện 1 ô thêm bot
    if (!p) {
      c.className = 'wr empty';
      c.innerHTML = '<div class="wr-ava">＋</div><div class="wr-nm"></div>';
      c.querySelector('.wr-nm').textContent = isHost ? 'Thêm bot' : 'Trống';
      if (isHost) { c.classList.add('click'); c.onclick = () => socket.emit('addBot', { seat: i }); }
    } else {
      c.className = 'wr' + (p.id === playerId ? ' me' : '') + (p.connected === false ? ' off' : '');
      c.innerHTML = `<div class="wr-ava">${p.isBot ? '🤖' : avaHTML(p.avatar, p.acc)}</div><div class="wr-nm"></div>${p.id === s.hostId ? '<span class="wr-host">👑</span>' : ''}`;
      c.querySelector('.wr-nm').textContent = p.name + (p.id === playerId ? ' (bạn)' : '');
      if (isHost && p.id !== playerId) {
        const k = document.createElement('button');
        k.className = 'wr-kick'; k.textContent = '✕'; k.title = 'Mời ra';
        k.onclick = (e) => { e.stopPropagation(); socket.emit('removeSeat', { seat: i }); };
        c.appendChild(k);
      }
    }
    r.appendChild(c);
  }
}

function renderSeats() {
  const s = state;
  const wrap = $('#seats');
  wrap.innerHTML = '';
  $('#meTag').innerHTML = '';
  const isHost = s.hostId === playerId;
  const scenePlayers = [null, null, null, null];
  s.seats.forEach((p, seat) => {
    if (seat >= 4 && seat !== s.mySeat) return; // Lô tô có thể tới 10 người: chỉ hiện trong dãy khán giả
    const pos = seat === s.mySeat ? 0 : relPos(seat);
    const el = document.createElement('div');
    el.className = 'seat';
    el.dataset.pos = pos;
    el.dataset.seat = seat;
    if (!p) {
      if (s.state === 'playing') return;
      const b = document.createElement('button');
      b.className = 'seat-empty' + (isHost ? '' : ' noclick');
      b.textContent = isHost ? '＋ Thêm bot' : 'Ghế trống';
      if (isHost) b.onclick = () => socket.emit('addBot', { seat });
      el.appendChild(b);
      wrap.appendChild(el);
      return;
    }
    const active = s.state === 'playing' && s.turn === seat;
    el.classList.toggle('active', active);
    el.classList.toggle('off', !p.connected);
    el.classList.toggle('me', pos === 0);
    const tag = document.createElement('div');
    tag.className = 'tag';
    const status = statusOf(p);
    tag.innerHTML = `
      ${pos === 0 ? `<div class="ava">${avaHTML(p.avatar, p.acc)}</div>` : ''}
      <div><div class="nm"></div>${s.settings && s.settings.debt
        ? `<div class="cn ${p.debt > 0 ? 'debt-pos' : p.debt < 0 ? 'debt-neg' : ''}">📒 ${fmtAmt(p.debt)}</div>`
        : `<div class="cn">🪙 ${fmtN(p.coins)}</div>`}
      ${status ? `<div class="status ${status.cls}">${status.text}</div>` : ''}</div>
      ${p.cardCount != null && pos !== 0 && p.cardCount > 0 ? `<div class="count">${p.cardCount}</div>` : ''}
      ${p.id === s.hostId ? '<div class="host" title="Chủ phòng">👑</div>' : ''}
      ${active ? '<div class="timer"></div>' : ''}`;
    tag.querySelector('.nm').textContent = (p.isBot ? '🤖 ' : '') + p.name + (pos === 0 ? ' (bạn)' : '');
    if (p.cos && TITLE(p.cos.title || '')) tag.querySelector('.nm').insertAdjacentHTML('afterend', `<div class="ttl-row">${titleHTML(p.cos.title)}</div>`);
    if (isHost && pos !== 0 && s.state !== 'playing') {
      const k = document.createElement('button');
      k.className = 'kick'; k.textContent = '✕'; k.title = 'Mời ra';
      k.onclick = () => socket.emit('removeSeat', { seat });
      tag.appendChild(k);
    }
    el.appendChild(tag);
    // Hết ván: lật bài còn lại của đối thủ
    const row = s.state === 'ended' && s.results && pos !== 0 && !p.show ? s.results.find((r) => r.seat === seat) : null;
    if (p.show && p.show.length && pos !== 0) {
      const rv = miniCards(p.show, false);
      rv.classList.add('reveal');
      el.appendChild(rv);
    } else if (row && row.cardsLeft.length) {
      const rv = miniCards(row.cardsLeft);
      rv.classList.add('reveal');
      const t = document.createElement('div'); t.className = 'reveal-title'; t.textContent = `Còn ${row.cardsLeft.length} lá`;
      rv.prepend(t);
      el.appendChild(rv);
    }
    (pos === 0 ? $('#meTag') : wrap).appendChild(el);
    scenePlayers[pos] = { avatar: p.avatar, acc: p.acc, active, passed: p.passed, rank: p.rank };
  });
  scene3d.setSeats(s.game === 'loto' ? [null, null, null, null] : scenePlayers.slice(0, 4));
}

function statusOf(p) {
  if (p.status) return p.status;
  if (p.cong) return { cls: 'bad', text: '🥶 Cóng · bét' };
  if (p.bad) return { cls: 'bad', text: '🐷 về heo · bét' };
  if (p.rank) return { cls: 'r' + Math.min(4, p.rank), text: MEDALS[p.rank - 1] + ' ' + RANK_TXT[p.rank - 1] + (p.outWith ? ' · ' + p.outWith.name : '') };
  if (!p.connected) return { cls: 'pass', text: '💤 mất mạng' };
  if (p.passed) return { cls: 'pass', text: '🙅 bỏ lượt' };
  if (state.state === 'playing' && !p.inGame) return { cls: 'wait', text: 'chờ ván sau' };
  return null;
}

// Đặt nhãn người chơi theo vị trí nhân vật 3D
const placeCache = new WeakMap();
function place(el, x, y) {
  const prev = placeCache.get(el);
  if (prev && Math.abs(prev[0] - x) < 0.5 && Math.abs(prev[1] - y) < 0.5) return;
  placeCache.set(el, [x, y]);
  el.style.left = x + 'px';
  el.style.top = y + 'px';
}
let lastTick = 0;
scene3d.onFrame = () => {
  if (!state) return;
  const seats = $('#seats').children;
  const list = Array.from(seats), widths = list.map((el) => el.offsetWidth || 120);   // đọc hết trước, ghi sau (tránh reflow từng ghế)
  list.forEach((el, i) => {
    const p = scene3d.seatScreen(+el.dataset.pos);
    const hw = Math.min(window.innerWidth / 2 - 4, widths[i] / 2 + 6);
    place(el, Math.max(hw, Math.min(window.innerWidth - hw, p.x)), Math.max(window.innerWidth < 560 ? 136 : 84, Math.min(window.innerHeight - 220, p.y)));
  });
  const c = scene3d.tableScreen();
  place($('#centerPile'), c.x, c.y);
  place($('#stageCenter'), c.x, c.y);
  const G = GAMES[state.game || 'tienlen'];
  if (G && G.ui && G.ui.tick) G.ui.tick(state, uiCtx);
  // Thanh thời gian + tiếng tích tắc khi sắp hết giờ
  if (state.state === 'playing' && state.deadline) {
    const left = Math.max(0, state.deadline - (Date.now() + clockOffset));
    const t = document.querySelector('.seat.active .timer');
    if (t) t.style.transform = `scaleX(${left / (state.turnMs || 25000)})`;
    const mine = state.turn === state.mySeat;
    const sec = Math.ceil(left / 1000);
    document.body.classList.toggle('hurry', mine && sec <= 6 && left > 0);
    if (mine && sec <= 5 && sec > 0 && sec !== lastTick) { lastTick = sec; sfx.tick(); }
  } else document.body.classList.remove('hurry');
};

// Bài trên tay. Điện thoại dọc: xếp 2 hàng để lá bài to, dễ chạm.
function renderHand(deal) {
  const el = $('#hand');
  el.innerHTML = '';
  const n = handOrder.length;
  const W = Math.min(window.innerWidth - 16, 980);
  const twoRows = n > 7 && window.innerWidth < 640;
  const perRow = twoRows ? Math.ceil(n / 2) : n;
  // Lá bài to nhất có thể mà vẫn vừa

  // Xếp theo bộ: đánh dấu lá đầu mỗi bộ để chừa khoảng trống + ghi nhãn
  const groupStart = new Map();
  handGroups = SMART_VARIANT[sortMode] ? smartGroups(handOrder, SMART_VARIANT[sortMode]) : [];
  handGroups.forEach((g, gi) => groupStart.set(g.cards[0], { label: GROUP_LABEL[g.type] + (g.type === 'straight' ? ' ' + g.cards.length : ''), gi }));
  let rows = twoRows ? [handOrder.slice(0, perRow), handOrder.slice(perRow)] : [handOrder];
  // 2 hàng: chia theo ranh giới bộ, không cắt một bộ ra 2 hàng
  if (twoRows && handGroups.length > 1) {
    let best = null;
    for (let cut = 1; cut < handGroups.length; cut++) {
      const top = handGroups.slice(0, cut).reduce((a, g) => a + g.cards.length, 0);
      if (Math.max(top, n - top) > 9) continue; // mỗi hàng tối đa 9 lá
      const diff = Math.abs(top - (n - top));
      if (!best || diff < best.diff) best = { cut, diff };
    }
    if (best) rows = [handGroups.slice(0, best.cut).flatMap((g) => g.cards), handGroups.slice(best.cut).flatMap((g) => g.cards)];
    else if (n <= 9) rows = [handOrder]; // ít bài: để 1 hàng còn hơn cắt ngang một bộ
  }
  const multi = rows.length > 1;
  const longest = Math.max(...rows.map((r) => r.length));
  const cw = Math.max(40, Math.min(multi ? 64 : 76, W / (multi ? Math.max(4, longest * 0.72) : Math.max(5, n * 0.58))));
  el.style.setProperty('--hcw', cw + 'px');
  el.classList.toggle('two-rows', multi);
  let k = 0;
  rows.forEach((row) => {
    const r = document.createElement('div');
    r.className = 'hand-row';
    const m = row.length;
    // Khoảng trống giữa các bộ cũng tính vào chiều rộng để không tràn màn hình
    const gap = cw * 0.22;
    const gaps = row.filter((id, i) => i > 0 && groupStart.has(id)).length * gap;
    const overlap = m > 1 ? Math.max(0, Math.min(cw * 0.45, (m * cw + gaps - W) / (m - 1))) : 0;
    row.forEach((id, i) => {
      const c = cardEl(id);
      if (selected.has(id)) c.classList.add('sel');
      if (deal) {
        c.classList.add('deal'); c.style.animationDelay = (k++) * 0.035 + 's';
        c.addEventListener('animationend', () => { c.classList.remove('deal'); c.style.animationDelay = ''; }, { once: true });
      }
      const gs = groupStart.get(id);
      if (i > 0) c.style.marginLeft = (gs ? -overlap + gap : -overlap) + 'px';
      if (gs) {
        c.classList.add('gs');
        const tag = document.createElement('span');
        tag.className = 'grp-tag t-' + handGroups[gs.gi].type; tag.textContent = gs.label; tag.dataset.gi = gs.gi;
        tag.title = 'Chạm để chọn cả bộ';
        c.appendChild(tag);
      }
      r.appendChild(c);
    });
    el.appendChild(r);
  });
}

// Chạm / kéo để chọn bài: một bộ xử lý cho cả tay bài (không giật, không cuộn trang)
let drag = null;
let handGroups = [];
const cardAt = (x, y) => { const t = document.elementFromPoint(x, y); return t && t.closest('#hand .card'); };
$('#hand').addEventListener('pointerdown', (e) => {
  // Chạm nhãn bộ (Sảnh, Đôi thông…) -> chọn / bỏ chọn cả bộ
  const tag = e.target.closest('.grp-tag');
  if (tag) {
    e.preventDefault();
    const g = handGroups[+tag.dataset.gi];
    if (!g) return;
    const allSel = g.cards.every((id) => selected.has(id));
    if (!allSel) selected.clear();
    g.cards.forEach((id) => (allSel ? selected.delete(id) : selected.add(id)));
    document.querySelectorAll('#hand .card').forEach((el) => el.classList.toggle('sel', selected.has(+el.dataset.id)));
    (allSel ? sfx.deselect : sfx.select)();
    renderControls();
    return;
  }
  const c = e.target.closest('.card');
  if (!c) return;
  e.preventDefault();
  const id = +c.dataset.id;
  const on = !selected.has(id);
  drag = { on, seen: new Set([id]), id: e.pointerId };
  toggle(id, on, c);
});
$('#hand').addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const c = cardAt(e.clientX, e.clientY);
  if (!c) return;
  const id = +c.dataset.id;
  if (drag.seen.has(id)) return;
  drag.seen.add(id);
  toggle(id, drag.on, c);
});
['pointerup', 'pointercancel'].forEach((ev) => window.addEventListener(ev, () => (drag = null)));
$('#hand').addEventListener('contextmenu', (e) => e.preventDefault());

let controlsQueued = false;
function toggle(id, on, el) {
  if (on) selected.add(id); else selected.delete(id);
  el.classList.toggle('sel', on);
  (on ? sfx.select : sfx.deselect)();
  if (navigator.vibrate) navigator.vibrate(8);
  if (!controlsQueued) { controlsQueued = true; requestAnimationFrame(() => { controlsQueued = false; renderControls(); }); }
}

function renderPile() {
  const s = state;
  const pile = $('#pileCards');
  const key = s.lastPlay ? s.lastPlay.cards.join(',') + '@' + s.lastPlay.seat : '';
  if (pile.dataset.key === key) return;
  pile.dataset.key = key;
  pile.innerHTML = '';
  $('#pileLabel').textContent = '';
  if (!s.lastPlay) return;
  const who = s.seats[s.lastPlay.seat];
  $('#pileLabel').textContent = `${who ? who.avatar + ' ' + who.name : ''} · ${s.lastPlay.name}`;
  // Bay từ chỗ người đánh vào giữa bàn
  const pos = relPos(s.lastPlay.seat);
  const from = pos === 0 ? { x: window.innerWidth / 2, y: window.innerHeight - 120 } : scene3d.seatScreen(pos);
  const to = scene3d.tableScreen();
  s.lastPlay.cards.forEach((id, i) => {
    const c = cardEl(id);
    const rot = (i - (s.lastPlay.cards.length - 1) / 2) * 4;
    pile.appendChild(c);
    if (c.animate) {
      c.animate([
        { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(0.5) rotate(${rot - 90}deg)`, opacity: 0.3 },
        { transform: `translate(0, -14px) scale(1.12) rotate(${rot}deg)`, opacity: 1, offset: 0.75 },
        { transform: `rotate(${rot}deg)`, opacity: 1 },
      ], { duration: 380, delay: i * 35, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
    }
    c.style.transform = `rotate(${rot}deg)`;
  });
}

function renderControls() {
  const s = state;
  if (!s) return;
  const playing = s.state === 'playing';
  const inGame = s.mySeat >= 0 && s.seats[s.mySeat] && s.seats[s.mySeat].inGame;
  const mine = playing && s.turn === s.mySeat;
  const isHost = s.hostId === playerId;

  const isTL = (s.game || 'tienlen') === 'tienlen';
  $('#actions').classList.toggle('hidden', !isTL || !playing || !inGame || !handOrder.length);
  const prev = s.lastPlay ? getCombo(s.lastPlay.cards) : null;
  const combo = getCombo([...selected]);
  const rule = mine && combo && canBeat(prev, combo) ? ruleProblem(combo) : null;
  $('#playBtn').disabled = !mine || !combo || !canBeat(prev, combo) || (rule && !rule.forced);
  $('#passBtn').disabled = !mine || !s.lastPlay;
  $('#hintBtn').disabled = !mine;
  // Đã chọn bài thì nút "Xếp" đổi thành "Bỏ chọn"
  $('#sortBtn').classList.toggle('hidden', selected.size > 0);
  $('#clearSelBtn').classList.toggle('hidden', selected.size === 0);

  $('#handArea').classList.toggle('turn-on', mine && isTL);
  const banner = $('#turnBanner');
  if (isTL) banner.classList.toggle('mine', mine);
  if (!isTL) { /* banner do giao diện từng game tự đặt */ }
  else if (!playing) banner.textContent = '';
  else if (!inGame) banner.textContent = '👀 Bạn sẽ vào chơi ở ván sau';
  else if (s.seats[s.mySeat].rank) banner.textContent = `🎉 Bạn về ${RANK_TXT[s.seats[s.mySeat].rank - 1]}! Ngồi xem nha`;
  else if (mine && rule) banner.textContent = rule.forced ? '😱 Hết đường, đành về heo → bị xếp bét' : '🚫 ' + rule.msg;
  else if (mine) banner.textContent = s.lastPlay ? (selected.size && combo && !canBeat(prev, combo) ? '😅 Bộ này chưa đè được' : '✨ Tới lượt bạn!') : (s.startCard != null && s.settings?.mustStart3 && handOrder.includes(s.startCard) ? `✨ Ván đầu: đánh kèm ${cardLabel(s.startCard)} nha` : '✨ Bạn được đánh tự do!');
  else {
    const t = s.seats[s.turn];
    banner.textContent = t ? `⏳ Chờ ${t.avatar} ${t.name}…` : '';
  }

  $('#ledgerBtn').classList.toggle('hidden', !s.ledger);
  if (!$('#rulesModal').classList.contains('hidden')) renderRules();
  if (!$('#ledgerModal').classList.contains('hidden')) renderLedger();
  if (s.state !== 'ended') reviewing = false;
  const showReview = s.state === 'ended' && reviewing && $('#resultModal').classList.contains('hidden');
  $('#reviewBar').classList.toggle('hidden', !showReview);
  if (showReview) {
    $('#reviewAgain').classList.toggle('hidden', !isHost);
    $('#reviewWait').classList.toggle('hidden', isHost);
  }
  const waiting = s.state === 'waiting' || (s.state === 'ended' && !reviewing && $('#resultModal').classList.contains('hidden'));
  $('#waitPanel').classList.toggle('hidden', !waiting || s.game === 'doiqua'); // Đổi Quà có màn chuẩn bị riêng
  $('#closeResult').textContent = ['moba', 'fps'].includes(s.game) ? '📊 Bảng tổng kết' : '👀 Xem ván'; $('#lob3dBtn').classList.toggle('hidden', !['moba', 'fps'].includes(s.game));
  if (waiting) {
    const count = s.seats.filter(Boolean).length;
    const max = s.maxSeats || 4;
    const isLoto = s.game === 'loto';
    const solo = { loto: 1, spin: 1, duoihinh: 1, duathu: 1, noitu: 1, trieuphu: 1, chess4: 1, moba: 1, banca: 1, fps: 1 }[s.game] || 2;
    $('#waitTitle').textContent = s.state === 'ended' ? 'Làm thêm ván nữa không? 🃏' : isLoto ? `🎪 Sân khấu lô tô (${count}/${max} khán giả)` : count < 2 ? 'Đang chờ người chơi…' : `Đã có ${count}/${max} người 🎈`;
    $('#waitSub').textContent = isLoto ? (isHost ? 'Bấm mở sân khấu là xổ liên tục, ai vào cũng mua vé được!' : 'Chờ chủ phòng 👑 mở sân khấu nha…') : isHost ? (count < max ? 'Gửi mã phòng cho bạn bè hoặc thêm bot nhé!' : 'Đủ người rồi, bắt đầu thôi!') : 'Chờ chủ phòng 👑 bắt đầu nha…';
    renderRoster(s, isHost, max);
    renderRuleChips();
    $('#startBtn').classList.toggle('hidden', !isHost);
    $('#addBotBtn').classList.toggle('hidden', !isHost || count >= max);
    $('#startBtn').disabled = count < solo;
    $('#startBtn').textContent = s.game === 'banca' ? 'Lặn xuống biển 🐠' : s.game === 'moba' ? 'Vào đấu trường ⚔️' : s.game === 'fps' ? 'Vào trận 🔫' : s.game === 'fold' ? 'Xuất phát gấp giấy 📐' : isLoto ? 'Mở sân khấu 🎪' : s.game === 'spin' ? 'Bắt đầu quay 🎡' : s.game === 'duathu' ? 'Vào trường đua 🏇' : s.game === 'trieuphu' ? 'Vào ghế nóng 💰' : s.game === 'bida' ? 'Xếp bi 🎱' : s.game === 'keoco' ? 'Vào sân kéo co 🪢' : s.game === 'casau' ? 'Đưa tay vào miệng cá sấu 🐊' : s.game === 'oanquan' ? 'Bắt đầu 🥣' : s.game === 'domino' ? 'Chia quân 🁣' : s.game === 'noitu' ? 'Bắt đầu nối từ 🔤' : s.game === 'snake' ? 'Thả rắn! 🐍' : s.game === 'hippo' ? 'Xuất phát! 🐷' : s.game === 'duoihinh' ? 'Bắt đầu đoán 🧩' : s.game === 'chess' ? 'Bắt đầu ♟️' : s.game === 'chess4' ? 'Vào bàn 4 người ♟️' : s.game === 'xiangqi' ? 'Bắt đầu 🀄' : s.game === 'caro' ? 'Bắt đầu ⭕' : 'Bắt đầu 🃏';
  }
}

// ---------- Hành động ----------
$('#playBtn').onclick = () => {
  if (!selected.size) return;
  sfx.pop();
  socket.emit('play', { cards: [...selected] });
  selected.clear();
  hintIdx = -1;
};
$('#passBtn').onclick = () => { socket.emit('pass'); selected.clear(); renderHand(); renderControls(); };
$('#clearSelBtn').onclick = () => {
  selected.clear(); hintIdx = -1;
  document.querySelectorAll('#hand .card.sel').forEach((c) => c.classList.remove('sel'));
  sfx.deselect(); renderControls();
};
$('#sortBtn').onclick = () => {
  // Đổi vòng các kiểu xếp, bỏ qua kiểu cho ra y hệt cách đang xếp
  const ORDER = ['smart', 'smart-straight', 'smart-pair', 'rank', 'suit'];
  const sig = (m) => sortHand(handOrder, m).join(',') + '|' + (SMART_VARIANT[m] ? smartGroups(handOrder, SMART_VARIANT[m]).map((g) => g.cards.length).join('-') : m);
  const cur = sig(sortMode);
  let i = ORDER.indexOf(sortMode);
  for (let k = 0; k < ORDER.length; k++) {
    i = (i + 1) % ORDER.length;
    if (sig(ORDER[i]) !== cur) break;
  }
  sortMode = ORDER[i];
  store.set('sortMode', sortMode);
  handOrder = sortHand(handOrder, sortMode);
  renderHand(); sfx.deal();
  toast({ smart: '🧩 Gom bộ: ít rác nhất', 'smart-straight': '🧩 Gom bộ: ưu tiên sảnh', 'smart-pair': '🧩 Gom bộ: ưu tiên đôi, sám', rank: '🔢 Xếp theo số', suit: '♠️ Xếp theo chất' }[sortMode]);
};
$('#hintBtn').onclick = () => {
  const prev = state.lastPlay ? getCombo(state.lastPlay.cards) : null;
  const plays = allPlays(handOrder, prev).filter((c) => !ruleProblem(c)).sort((a, b) => (a.cards.length === b.cards.length ? a.top - b.top : prev ? a.top - b.top : b.cards.length - a.cards.length));
  if (!plays.length) { toast('Không có bộ nào đè được, bỏ lượt thôi 🥲'); return; }
  hintIdx = (hintIdx + 1) % plays.length;
  selected = new Set(plays[hintIdx].cards);
  renderHand(); renderControls();
};
// Bấm vào nút đang mờ thì giải thích lý do (đỡ bối rối)
$('#actions').addEventListener('pointerdown', (e) => {
  // nút bị tắt không nhận chạm (pointer-events: none) nên tự tìm nút dưới ngón tay
  const b = [...$('#actions').querySelectorAll('button')].find((x) => { const r = x.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
  if (!b || !b.disabled || !state) return;
  const mine = state.turn === state.mySeat;
  let why = '';
  if (!mine) why = 'Chưa tới lượt bạn nha ⏳';
  else if (b.id === 'playBtn') {
    const combo = getCombo([...selected]);
    const prev = state.lastPlay ? getCombo(state.lastPlay.cards) : null;
    const rule = combo && canBeat(prev, combo) ? ruleProblem(combo) : null;
    const picked = [...selected].sort((a, b) => a - b).map(cardLabel).join(' ');
    why = !selected.size ? 'Chạm vào lá bài để chọn trước nha 👆' : !combo ? `${picked} chưa thành bộ 🤔 Chạm nhãn bộ để chọn nhanh` : rule ? rule.msg : `${picked} chưa đè được 😅`;
  } else if (b.id === 'passBtn') why = 'Bạn đang được đánh tự do, phải đánh 1 bộ nha';
  if (why) { toast(why); sfx.error(); }
});
$('#startBtn').onclick = () => socket.emit('start');
$('#againBtn').onclick = () => { reviewing = false; $('#resultModal').classList.add('hidden'); if (state.hostId === playerId) socket.emit('start'); else renderControls(); };
$('#closeResult').onclick = () => { const G = GAMES[state.game]; if (G?.ui?.review) return G.ui.review(state, uiCtx); reviewing = true; $('#resultModal').classList.add('hidden'); renderControls(); };
$('#reopenResult').onclick = () => { $('#resultModal').classList.remove('hidden'); renderControls(); };
$('#reviewAgain').onclick = () => { reviewing = false; socket.emit('start'); };
$('#lob3dBtn').onclick = () => GAMES[state.game]?.ui?.show?.(state, uiCtx);
$('#addBotBtn').onclick = () => socket.emit('addBot', {});
$('#leaveBtn').onclick = () => {
  if (state && state.state === 'playing' && state.seats[state.mySeat]?.inGame && !confirm('Đang chơi dở, rời phòng thì bot sẽ đánh thay bạn. Rời nhé?')) return;
  socket.emit('leaveRoom');
};
$('#copyCode').onclick = async () => {
  const link = location.origin + pageUrl(state.code);
  try { await navigator.clipboard.writeText(link); toast('Đã sao chép link mời 💌'); }
  catch { prompt('Gửi link này cho bạn bè:', link); }
};
function syncSoundBtns() {
  document.querySelectorAll('.music-btn').forEach((b) => { b.classList.toggle('off', !musicOn); b.title = musicOn ? 'Tắt nhạc' : 'Bật nhạc'; });
  document.querySelectorAll('.sfx-btn').forEach((b) => { b.textContent = muted ? '🔇' : '🔊'; b.title = muted ? 'Bật tiếng' : 'Tắt tiếng'; });
}
document.querySelectorAll('.music-btn').forEach((b) => (b.onclick = () => { musicOn = !musicOn; store.set('music', musicOn); audio.unlock(); audio.setMusic(musicOn); syncSoundBtns(); toast(musicOn ? 'Bật nhạc game 🎵' : 'Tắt nhạc game · giờ mở YouTube / Spotify nghe cùng được rồi 🎧'); }));
document.querySelectorAll('.sfx-btn').forEach((b) => (b.onclick = () => { muted = !muted; store.set('muted', muted); audio.setSfx(!muted); syncSoundBtns(); sfx.pop(); }));
syncSoundBtns();
$('#chatToggle').onclick = () => { $('#chatBox').classList.toggle('hidden'); if (!$('#chatBox').classList.contains('hidden')) $('#chatInput').focus(); };
$('#chatForm').onsubmit = (e) => {
  e.preventDefault();
  const t = $('#chatInput').value.trim();
  if (t) socket.emit('chat', { text: t });
  $('#chatInput').value = '';
};
renderEmoteBar();
document.addEventListener('keydown', (e) => {
  if (!state || document.activeElement.tagName === 'INPUT' || state.game === 'hippo') return;
  if (e.key === 'Enter' && !$('#playBtn').disabled) $('#playBtn').click();
  if (e.key === ' ' && !$('#passBtn').disabled) { e.preventDefault(); $('#passBtn').click(); }
  if (e.key === 'h') $('#hintBtn').click();
});
let resizeT = null;
window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => state && renderHand(), 150); });

// ---------- Sự kiện ----------
function seatEl(seat) {
  return document.querySelector(`.seat[data-seat="${seat}"] .tag`);
}
function bubble(seat, text, emo = false) {
  const tag = seatEl(seat);
  if (!tag || !tag.offsetParent) return false;
  const b = document.createElement('div');
  b.className = 'bubble' + (emo ? ' emo' : '');
  // Người có danh hiệu: bong bóng chat cùng màu & viền chạy của danh hiệu
  const tk = state && state.seats[seat] && state.seats[seat].cos && state.seats[seat].cos.title;
  const tt = tk && TITLE(tk);
  if (tt && !emo) { b.classList.add('ttl-bub', 't-' + tt.key); const ic = document.createElement('span'); ic.className = 'bub-ic'; ic.textContent = tt.icon; b.appendChild(ic); b.appendChild(document.createTextNode(text)); }
  else b.textContent = text;
  tag.parentElement.appendChild(b);
  // Không để bong bóng tràn ra ngoài màn hình: sát mép trên thì hiện bên dưới, sát mép trái/phải thì đẩy vào trong
  const fit = () => {
    // Đo theo kích thước thật (lúc này bong bóng đang thu nhỏ vì hiệu ứng nảy)
    const w = b.offsetWidth, h = b.offsetHeight;
    const t = tag.getBoundingClientRect();
    const cx = t.left + t.width / 2;
    if (t.top - h - 12 < 56) b.classList.add('below');
    const pad = 8;
    let sx = 0;
    if (cx - w / 2 < pad) sx = pad - (cx - w / 2);
    else if (cx + w / 2 > innerWidth - pad) sx = innerWidth - pad - (cx + w / 2);
    if (sx) b.style.setProperty('--sx', sx + 'px');
  };
  fit();
  const seatBox = tag.parentElement;
  seatBox.classList.add('talking');
  setTimeout(() => { b.remove(); if (!seatBox.querySelector('.bubble')) seatBox.classList.remove('talking'); }, emo ? 1800 : Math.min(5000, 2600 + text.length * 40));
  return true;
}
// Vị trí trên màn hình của 1 người (để thả emoji): ghế của họ, của mình thì giữa dưới, cảnh 2D thì giữa trên
function seatPoint(seat) {
  const tag = seatEl(seat);
  if (tag && tag.offsetParent) { const r = tag.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  if (state && seat === state.mySeat) return { x: innerWidth / 2, y: innerHeight - 170 };
  return { x: innerWidth / 2, y: innerHeight * 0.32 };
}
const THROW_SFX = { '💸': () => sfx.coin(), '🧨': () => sfx.thunder(1), '🐉': () => sfx.bigCombo(), '👑': () => sfx.win(), '💯': () => sfx.pop(), '🌹': () => sfx.select(), '🤡': () => sfx.pig(), '💤': () => sfx.pass(), '🎂': () => sfx.win(), '🥶': () => sfx.thunder(0.4), '🤯': () => sfx.thunder(0.8), '🍀': () => sfx.coin(), '🎵': () => sfx.select(), '🙏': () => sfx.pass(), '🌈': () => sfx.bigCombo() };
const EMO_SFX = { '😂': () => sfx.select(), '😭': () => sfx.lose(), '😡': () => sfx.thunder(0.5), '🥰': () => sfx.coin(), '👍': () => sfx.pop(), '🔥': () => sfx.bigCombo(), '🐷': () => sfx.pig(), '🎉': () => sfx.win(), '😎': () => sfx.select() };
function nameOf(seat) { const p = state && state.seats[seat]; return p ? p.avatar + ' ' + p.name : 'Ai đó'; }

function onEvent(ev) {
  if (!state) return;
  const G = GAMES[state.game || 'tienlen'];
  if (G && G.ui && G.ui.onEvent && G.ui.onEvent(ev, uiCtx) === true) return; // game tự lo sự kiện này
  const pos = relPos(ev.seat ?? 0);
  switch (ev.kind) {
    case 'deal':
      sfx.deal(); handOrder = []; selected.clear();
      bigText('Chia bài! 🃏');
      scene3d.burst(['🃏', '✨'], 10, 0.7);
      break;
    case 'play': {
      const n = ev.cards.length;
      const isPig = ev.name === 'Heo' || ev.name === 'Đôi heo';
      const prevPig = ev.prev === 'Heo' || ev.prev === 'Đôi heo';
      const isSeq = ev.type === 'pairseq';
      const isQuad = ev.type === 'quad';
      const bigStraight = ev.type === 'straight' && ev.len >= 6;
      const table = scene3d.tableScreen();
      if (ev.chop) {
        // ⚡ Chặt: trời tối, sét đánh vào người bị chặt, heo quay
        const vpos = relPos(ev.victim);
        const target = vpos === 0 ? { x: window.innerWidth / 2, y: window.innerHeight - 260 } : scene3d.seatScreen(vpos);
        const chain = ev.chain || 1;
        if (isQuad) fx.quadSlam(table, ev.cards.map(cardEl));
        else if (isSeq) fx.train(ev.len);
        setTimeout(() => {
          fx.lightning(target, 1 + chain);
          sfx.thunder(Math.min(1.5, 0.8 + chain * 0.3));
          scene3d.flashLights(0xfff3a0, 0.8);
          scene3d.zap(vpos);
          shake();
          if (prevPig) { setTimeout(() => sfx.pig(), 300); fx.roastPig(target); }
          if (chain >= 2) { fx.chainText(chain); scene3d.burst(['🔥', '💥', '⚡'], 26, 1.5); }
          else scene3d.burst(['⚡', '💥', '⭐', '🐷'], 22, 1.3);
        }, isQuad ? 650 : isSeq ? 500 : 0);
        sysChat(`${nameOf(ev.seat)} chặt ${nameOf(ev.victim)} bằng ${ev.name} 🔪` + (chain >= 2 ? ` (chặt chồng ×${chain}!)` : '') + (ev.chopParts ? ` (+${fmtAmt(ev.chopParts * ev.unit.mult, ev.unit.label, false)})` : ''));
        bubble(ev.victim, '😱');
        if (ev.chopParts) {
          const amt = ev.chopParts * ev.unit.mult;
          setTimeout(() => { floatAmt(ev.seat, '+' + fmtAmt(amt, ev.unit.label, false), true); floatAmt(ev.victim, '−' + fmtAmt(amt, ev.unit.label, false), false); sfx.coin(); }, 1300);
        }
      } else if (isPig && prevPig) {
        // 🐷💥🐷 Đè heo lên heo
        sfx.play(n); fx.pigBump(table); sfx.pigRun(2); setTimeout(() => sfx.bump(), 480);
        setTimeout(() => shake(), 480);
        bubble(ev.seat, 'Đè heo! 🐷');
      } else if (isPig) {
        // 🐷 Heo chạy ngang màn hình
        sfx.play(n); fx.pigRun(n, table.y - 40); sfx.pigRun(n);
        bubble(ev.seat, ev.name + '! 🐷');
        scene3d.burst(['🐷', '💗'], 10, 0.9);
      } else if (isQuad) {
        // 💣 Tứ quý: 4 lá đập xuống + con dấu
        fx.quadSlam(table, ev.cards.map(cardEl)); sfx.stamp();
        setTimeout(() => { shake(); scene3d.flashLights(0xffd45e, 0.5); scene3d.burst(['💥', '⭐', '🌟'], 20, 1.2); }, 560);
      } else if (isSeq) {
        // 🚂 Đôi thông: đoàn tàu chở bài
        sfx.play(n); fx.train(ev.len); sfx.train();
        scene3d.burst(['🃏', '✨'], 14, 1);
      } else {
        sfx.play(n);
        if (bigStraight) { sfx.bigCombo(); comboText(ev.name); scene3d.burst(['✨', '⭐', '🌟'], 16, 1); }
      }
      scene3d.hop(pos, 1);
      break;
    }
    case 'pass':
      sfx.pass(); bubble(ev.seat, 'Bỏ lượt 🙅');
      break;
    case 'newRound':
      sfx.newRound();
      if (ev.seat === state.mySeat) toast('Vòng mới — bạn được đánh tự do ✨');
      break;
    case 'out':
      if (ev.bad) {
        sysChat(`${nameOf(ev.seat)} về bằng heo 🐷 → bị xếp bét!`);
        bigText('Về heo chót! Bét 😭');
        sfx.lose(); scene3d.burst(['🐷', '💦'], 12, 0.8);
        break;
      }
      { const ow = ev.outWith; sysChat(`${nameOf(ev.seat)} về ${RANK_TXT[ev.rank - 1]} ${MEDALS[ev.rank - 1]}${ow ? ' bằng ' + ow.name + ' (' + ow.cards.map(cardLabel).join(' ') + ')' : ''}`); }
      if (ev.seat !== state.mySeat && ev.outWith) toast(`${nameOf(ev.seat)} về ${RANK_TXT[ev.rank - 1]} bằng ${ev.outWith.name} ${ev.outWith.cards.map(cardLabel).join(' ')}`);
      if (ev.seat === state.mySeat) { sfx.win(); bigText(`Về ${RANK_TXT[ev.rank - 1]}! ${MEDALS[ev.rank - 1]}`, true); if (ev.rank === 1) confetti(); }
      if (ev.rank === 1) scene3d.burst(['🏆', '⭐', '🎉', '💖'], 20, 1.1);
      scene3d.hop(pos, 1.4);
      break;
    case 'cong':
      ev.seats.forEach((s) => { bubble(s, '🥶 Cóng!'); scene3d.hop(relPos(s), 0.8); });
      sysChat(`${ev.seats.map(nameOf).join(', ')} bị cóng (chưa đánh lá nào) 🥶`);
      bigText(ev.seats.includes(state.mySeat) ? 'Bạn bị CÓNG! 🥶' : `${ev.seats.map(nameOf).join(', ')} bị CÓNG! 🥶`, true);
      sfx.lose(); shake();
      break;
    case 'instant':
      bigText(`TỚI TRẮNG! ${ev.label} 🎆`, true);
      sfx.win(); shake(); scene3d.burst(['🎆', '🌟', '💰', '🎉'], 30, 1.4);
      sysChat(`${nameOf(ev.seat)} tới trắng với ${ev.label}!`);
      confetti();
      break;
    case 'end': {
      // ✨ Hiệu ứng thắng đã mua của người về nhất
      const top = [...ev.results].sort((a, b) => (a.rank ?? 9) - (b.rank ?? 9) || b.delta - a.delta)[0];
      const wp = top && state.seats[top.seat];
      if (wp && wp.cos && wp.cos.win && top.delta >= 0) setTimeout(() => fx.winFx(wp.cos.win, wp.name), 400);
      const meRow = ev.results.find((r) => r.seat === state.mySeat);
      if (meRow) (meRow.rank === 1 ? sfx.win : meRow.delta < 0 ? sfx.lose : sfx.play)();
      break;
    }
    case 'chat': {
      const line = document.createElement('div');
      line.innerHTML = '<b></b> <span></span>';
      line.querySelector('b').textContent = ev.name + ':';
      const lt = state.seats[ev.seat] && state.seats[ev.seat].cos && TITLE(state.seats[ev.seat].cos.title || '');
      if (lt) { line.querySelector('b').classList.add('ttl-name'); line.querySelector('b').style.color = getComputedStyle(document.documentElement).getPropertyValue('--pink-d') || ''; line.querySelector('b').textContent = `${lt.icon} ${ev.name}:`; }
      line.querySelector('span').textContent = ev.text;
      $('#chatLog').appendChild(line);
      $('#chatLog').scrollTop = 1e9;
      line.classList.toggle('bot-line', !!ev.bot);
      // Cảnh không có ghế (Bầu Cua, Lô Tô…): hiện câu nói như thông báo nhỏ
      if (ev.seat < 0) toast(`${ev.name}: ${ev.text}`);
      else if (!bubble(ev.seat, ev.text) && ev.seat !== state.mySeat) toast(`${nameOf(ev.seat)}: ${ev.text}`);
      sfx.pop();
      break;
    }
    case 'gift':
      if (ev.to === state.mySeat) { bigText('Được tặng xu! 🧧', true); confetti(); sfx.win(); }
      fx.emote('🧧', seatPoint(ev.to));
      break;
    case 'emote': {
      // Ném emoji đã mua: bay vào người nhận rồi có hiệu ứng riêng
      if (ev.throw && ev.target != null && state.seats[ev.target]) {
        const targets = ev.targets && ev.targets.length ? ev.targets : [ev.target];
        targets.forEach((tg, k) => {
          if (tg == null || !state.seats[tg]) return;
          setTimeout(() => fx.throwEmo(ev.emoji, seatPoint(ev.seat), seatPoint(tg)), k * 160);
        });
        (THROW_SFX[ev.emoji] || (() => sfx.bigCombo()))();
        if (targets.includes(state.mySeat)) toast(`${nameOf(ev.seat)} vừa ném ${ev.emoji} vào bạn!`);
        break;
      }
      const name = state.seats[ev.seat] ? state.seats[ev.seat].name : '';
      fx.emote(ev.emoji, seatPoint(ev.seat));
      if (name && ev.seat !== state.mySeat && !seatEl(ev.seat)?.offsetParent) toast(`${name} ${ev.emoji}`);
      (EMO_SFX[ev.emoji] || sfx.pop)();
      scene3d.hop(pos, 0.6);
      break;
    }
  }
}

function showResults(rows) {
  const box = $('#resultRows');
  box.innerHTML = '';
  const meRow = rows.find((r) => r.seat === state.mySeat);
  $('#resultTitle').textContent = meRow ? (meRow.rank === 1 ? 'Bạn thắng rồi! 🎉' : meRow.delta >= 0 ? 'Cũng không tệ nha 😊' : 'Ván sau gỡ nha 🥺') : 'Kết thúc ván!';
  rows.forEach((r, i) => {
    const p = state.seats[r.seat];
    const d = document.createElement('div');
    d.className = 'rrow';
    d.style.animationDelay = i * 0.1 + 's';
    d.innerHTML = `<span class="medal">${r.badge || (r.bad ? '🐷' : MEDALS[r.rank - 1])}</span><span class="who"><span class="nmx"></span><span class="note"></span></span><span class="delta ${r.delta >= 0 ? 'plus' : 'minus'}">${r.delta >= 0 ? '+' : ''}${r.delta} 🪙</span>`;
    d.querySelector('.nmx').textContent = p ? `${p.avatar} ${p.name}${r.seat === state.mySeat ? ' (bạn)' : ''}` : 'Người chơi';
    d.querySelector('.note').textContent = r.note || (r.cardsLeft.length ? `còn ${r.cardsLeft.length} lá` : '');
    if (r.outWith) {
      const o = document.createElement('div');
      o.className = 'out-with';
      o.innerHTML = `<span>🏁 Về bằng ${r.outWith.name}:</span>`;
      o.appendChild(miniCards(r.outWith.cards));
      d.querySelector('.who').appendChild(o);
    }
    if (r.cardsLeft.length && r.seat !== state.mySeat) d.querySelector('.who').appendChild(miniCards(r.cardsLeft));
    box.appendChild(d);
    countUp(d.querySelector('.delta'), r.delta, 300 + i * 120, unitLabel());
  });
  $('#debtNote').classList.toggle('hidden', !state.settings?.debt);
  $('#againBtn').textContent = state.hostId === playerId ? 'Ván mới 🔁' : 'Đóng';
  $('#resultModal').classList.remove('hidden');
  if (meRow && meRow.rank === 1) confetti();
  renderControls();
}

// ---------- Luật phòng ----------
function unitLabel() { return state && state.settings && state.settings.debt ? state.settings.unitLabel : 'xu'; }
function fmtAmt(v, label = state?.settings?.unitLabel || 'điểm', sign = true) {
  const n = Math.round(v * 100) / 100;
  const sg = sign && n > 0 ? '+' : '';
  return label === 'k' ? `${sg}${fmtN(n)}k` : `${sg}${fmtN(n)} ${label}`;
}
// Bộ bài có phạm luật phòng không? {msg, forced}
function ruleProblem(combo) {
  const s = state;
  if (!s || !s.settings) return null;
  if (s.settings.mustStart3 && s.startCard != null && handOrder.includes(s.startCard) && !combo.cards.includes(s.startCard)) {
    return { msg: `Ván đầu phải đánh kèm ${cardLabel(s.startCard)} nha` };
  }
  const v = finishViolation(handOrder.length, combo, s.settings);
  if (!v) return null;
  // Được đánh tự do mà không còn nước nào hợp luật -> buộc phải về (bị xếp bét)
  const forced = !s.lastPlay && !allPlays(handOrder, null).some((c) => !finishViolation(handOrder.length, c, s.settings));
  return { msg: v, forced };
}

const GAME_RULE_TEXT = {
  xidach: 'Xì bàn > Xì dách > Ngũ linh > điểm. Quá 21 là quắc. Người chơi đủ 16, nhà cái đủ 15 mới được dằn. Thắng thường +1 phần, thắng bằng xì bàn / xì dách / ngũ linh +2 phần. Nhà cái được xét bài từng người (đủ 15 nút) và còn rút thêm được sau mỗi lần xét. Nhà cái xoay vòng mỗi ván.',
  baicao: 'Mỗi người 3 lá, điểm = hàng đơn vị của tổng (10/J/Q/K = 0). Ba tây (3 lá J/Q/K) lớn nhất. Ai cao nhất ăn: mỗi người thua trả 1 phần.',
  poker: "Texas Hold'em: 2 lá tẩy + 5 lá chung, mỗi ván 100 chip, mù 1/2, chia pot phụ khi all-in. Lời/lỗ: 10 chip = 1 phần.",
  baucua: 'Nhà cái xoay vòng. Mỗi hột ra đúng con đã đặt ăn 1 lần tiền cược (ra 2 hột ăn gấp 2…), không ra thì mất. Cược tối đa bằng số xu đang có.',
  taixiu: 'Nhà cái xoay vòng. Tài 11–17, Xỉu 4–10, ăn 1:1. Bộ ba thì nhà cái ăn hết. Cược tối đa bằng số xu đang có.',
  duoihinh: 'Nhìn emoji đoán chữ, 10 câu mỗi ván. Đúng càng sớm càng nhiều điểm. Chỉ tính điểm cho vui, không tính xu.',
  oanquan: 'Ô Ăn Quan: rải dân, ăn quan, ai nhiều điểm hơn thắng +1 phần, thua −1 phần, hoà 0. Hết giờ nghĩ thì máy tự đi.',
  domino: 'Domino: nối quân cùng chấm, hết quân trước thắng; bàn bí thì ai còn ít chấm nhất thắng. Xếp hạng chia phần như Tiến Lên.',
  bida: 'Bi-a lỗ 8 bi: đấu đơn hoặc đội, thắng +1 phần, thua −1 phần. Hết giờ ngắm thì máy tự đánh thay.',
  casau: 'Cá Sấu Cắn Tay: bấm nút né bẫy, bị cắn mất tay, người sống sót cuối cùng thắng. Xếp hạng chia điểm như Rắn Săn Mồi (nhất nhiều phần, bét mất nhiều).',
  keoco: 'Kéo Co Trí Tuệ: hai đội, trả lời đúng + nhanh thì kéo mạnh, thắng +1 phần, thua −1 phần.',
  trieuphu: 'Ai Là Triệu Phú: ngồi ghế nóng trả lời 15 câu, mốc an toàn câu 5 và câu 10, được dừng cuộc chơi, 4 quyền trợ giúp. Tiền thưởng đổi ra xu thật: 20.000đ = 1 xu (câu 5 = 100 xu, câu 10 = 1.100 xu, câu 15 = 7.500 xu). Không ai bị trừ xu.',
  hippo: 'Cả đội heo cùng xì hơi đưa phao đi hết các hành trình dài, thắng hoặc thua chung. Chỉ để vui, không tính xu.',
  noitu: 'Nối từ theo chữ cuối (2, 3 hoặc 4 chữ, chủ phòng chọn). Mỗi chữ phải đúng chính tả (từ lạ thì cả phòng bỏ phiếu). Mỗi người 3 mạng, sai luật, hết giờ hoặc bỏ cuộc thì mất mạng. Người cuối còn mạng thắng. Chỉ tính cho vui.',
  duathu: 'Mỗi người chọn 1 thú. Xếp hạng theo thứ tự về đích: nửa trên mỗi người +1 phần, nửa dưới mỗi người −1 phần (vd 8 người: 4 người đầu ăn của 4 người sau). Lẻ người thì người ở giữa hoà.',
  doiqua: 'Đổi quà ngẫu nhiên, không ai nhận lại quà của mình. Chỉ để vui, không tính xu.',
  spin: 'Lần lượt quay, làm thử thách được ⭐. Chỉ để vui, không tính xu.',
  caro: 'Bàn 15×15, 5 quân liên tiếp thắng (+1 phần), thua −1 phần, hoà 0.',
  chess4: 'Cờ vua 4 người: ăn Vua ai thì người đó bị loại, còn một người thắng. Thứ hạng chia điểm như game 4 người (+3 / +1 / −1 / −3 phần). Thiếu người tự thêm bot. Thời gian nghĩ mỗi nước gấp 2 lần mức đã chọn.',
  chess: 'Cờ vua luật đầy đủ. Chiếu hết thắng +1 phần, thua −1 phần, hoà 0. Thời gian nghĩ mỗi nước gấp 3 lần mức đã chọn.',
  xiangqi: 'Cờ tướng luật chuẩn. Chiếu bí hoặc hết nước đi là thua: +1 phần / −1 phần, hoà 0. Thời gian nghĩ mỗi nước gấp 3 lần mức đã chọn.',
  banca: 'Bắn Cá Đại Dương: mỗi viên đạn trừ xu theo mức đã chọn, hạ cá thì nhận xu. Chơi liên tục, vào ra lúc nào cũng được. Xu ảo, chỉ để vui.',
  fps: 'Biệt Đội Pum: Sinh tử và Đấu đội thì mỗi người đội thắng +1, đội thua −1 phần. Đấu đơn thì người nhất ăn của mỗi người còn lại 1 phần. Đặt C4: đội nào thắng đủ số hiệp trước thì mỗi người +1, đội kia −1 phần. Zombie: nửa trên bảng điểm +1, nửa dưới −1 phần.',
  moba: 'Đấu Trường Pum: phá nhà chính của đối thủ là thắng. Mỗi người đội thắng +1, đội thua −1 phần.',
  snake: 'Rắn săn mồi: ăn trái cây và xu để dài ra, né tường và thân rắn. Xếp hạng theo thứ tự (còn sống, điểm) — 2 người +1/−1, 3 người +2/0/−2, 4 người +3/+1/−1/−3.',
  cangua: 'Gieo 1 hoặc 6 thì ra quân, ra 1 hoặc 6 được gieo thêm. Đi trúng ngựa đối thủ thì đá về chuồng. Vào đích phải đúng số. Ai về đủ 4 ngựa trước thắng.',
};
const RULES = [
  { key: 'noTwoLast', name: '🐷 Cấm về heo chót', desc: 'Lá cuối cùng không được là heo (2). Hết đường mà phải về heo thì bị xếp bét.' },
  { key: 'noBombLast', name: '💣 Cấm về bằng hàng', desc: 'Không được về bằng tứ quý hoặc đôi thông.' },
  { key: 'mustStart3', name: '♠️ Ván đầu đánh 3♠', desc: 'Nước đầu tiên của ván đầu phải có lá nhỏ nhất (thường là 3♠).' },
  { key: 'chopPay', name: '🔪 Chặt tính tiền', desc: 'Bị chặt phải trả: heo đen 1 phần, heo đỏ 2, 3 đôi thông 3, tứ quý 4. Chặt chồng cộng dồn.' },
  { key: 'penalty', name: '😵 Thối heo, thối hàng', desc: 'Người về bét còn heo / hàng trong tay phải trả thêm cho người nhất.' },
  { key: 'cong', name: '🥶 Cóng', desc: 'Về bét mà chưa đánh được lá nào thì thua gấp đôi.' },
  { key: 'instantWin', name: '🎆 Tới trắng', desc: 'Tứ quý heo, sảnh rồng, 6 đôi, 5 đôi thông là thắng luôn.' },
];

function renderRuleChips() {
  const st = state.settings;
  if (!st) return;
  const chips = [];
  if (st.debt) chips.push(['📒 Ghi sổ · 1 phần = ' + fmtAmt(st.unit, st.unitLabel, false), true]);
  if ((state.game || 'tienlen') === 'tienlen') RULES.forEach((r) => { if (st[r.key]) chips.push([r.name, false]); });
  if (st.scoring === 'cards' && (state.game || 'tienlen') === 'tienlen') chips.push(['🃏 Đếm lá', true]);
  if (state.game === 'hippo') { const m = HIPPO_MAPS[st.hippoMap || 0]; chips.push([`${m.icon} ${m.name}`, true]); }
  if (state.game === 'casau') chips.push([st.cs3d !== false ? '🎮 Cá sấu 3D' : '🐊 Bàn 2D', true]);
  if (state.game === 'chess') chips.push([st.ch3d ? '🎮 Bàn 3D' : '♟️ Bàn 2D', true]);
  if (state.game === 'chess4') chips.push([st.c4Team ? '🤝 2 chọi 2' : '⚔️ Mỗi người một mình', true]);
  if (state.game === 'keoco') chips.push([{ mix: '🧮 Toán + kiến thức', math: '🧮 Chỉ toán', quiz: '🧠 Chỉ kiến thức' }[st.kcMode || 'mix'], true]);
  if (state.game === 'noitu') chips.push([(st.ntLen ? st.ntLen + ' chữ' : '2–4 chữ'), true]);
  if ((st.stake || 1) > 1) chips.push(['💰 Cược ×' + st.stake, true]);
  if (['chess', 'xiangqi'].includes(state.game) && st.clock && st.clock !== 'off') chips.push(['⏱ Đồng hồ ' + st.clock, true]);
  else if (!['banca', 'moba', 'fps', 'snake', 'fold', 'trieuphu', 'keoco', 'bida'].includes(state.game)) chips.push(['⏱ ' + st.turnSec * (['chess', 'xiangqi'].includes(state.game) ? 3 : ['oanquan', 'chess4'].includes(state.game) ? 2 : 1) + 's', false]);
  const el = $('#rulesChips');
  el.innerHTML = '';
  chips.forEach(([t, hot]) => { const sp = document.createElement('span'); sp.textContent = t; if (hot) sp.className = 'hot'; el.appendChild(sp); });
}

function setRule(patch) { socket.emit('setSettings', { settings: patch }); sfx.pop(); }

function renderRules() {
  const st = state.settings;
  const canEdit = state.hostId === playerId && state.state !== 'playing';
  $('#rulesNote').textContent = state.hostId !== playerId ? 'Chỉ chủ phòng 👑 mới chỉnh được luật' : state.state === 'playing' ? 'Hết ván này rồi chỉnh luật nha' : 'Chạm để bật / tắt';
  const list = $('#rulesList');
  list.innerHTML = '';
  const sw = (key, checked) => {
    const l = document.createElement('label'); l.className = 'switch';
    l.innerHTML = '<input type="checkbox"><span></span>';
    const i = l.querySelector('input'); i.checked = checked; i.disabled = !canEdit;
    i.onchange = () => setRule({ [key]: i.checked });
    return l;
  };
  const seg = (vals, cur, fmt, onPick) => {
    const d = document.createElement('div'); d.className = 'seg';
    vals.forEach((v) => { const b = document.createElement('button'); b.textContent = fmt(v); b.className = v === cur ? 'sel' : ''; b.disabled = !canEdit; b.onclick = () => onPick(v); d.appendChild(b); });
    return d;
  };
  const row = (name, desc, control, cls = '') => {
    const r = document.createElement('div'); r.className = 'rule ' + cls;
    r.innerHTML = '<div class="r-text"><div class="r-name"></div><div class="r-desc"></div></div>';
    r.querySelector('.r-name').textContent = name; r.querySelector('.r-desc').textContent = desc;
    r.appendChild(control); list.appendChild(r);
    return r;
  };
  if (!['doiqua', 'spin', 'duoihinh', 'noitu', 'hippo', 'trieuphu'].includes(state.game)) row('📒 Chế độ ghi sổ', 'Chơi cho vui: không trừ xu, ghi lại điểm thắng thua qua các ván, cuối buổi xem tổng kết.', sw('debt', st.debt), 'debt');
  if (st.debt && !['doiqua', 'spin', 'duoihinh', 'noitu', 'hippo', 'trieuphu'].includes(state.game)) {
    row('Mỗi phần =', 'Tiến Lên 4 người: nhất +3 phần, nhì +1, ba −1, bét −3.', seg(UNIT_CHOICES, st.unit, (v) => v, (v) => setRule({ unit: v })));
    row('Đơn vị', '"k" = nghìn đồng, hoặc chỉ tính điểm.', seg(UNIT_LABELS, st.unitLabel, (v) => v, (v) => setRule({ unitLabel: v })));
  }
  if (!['doiqua', 'spin', 'duoihinh', 'noitu', 'hippo', 'trieuphu'].includes(state.game)) row('💰 Mức cược', `Nhân tiền thắng thua: 1 phần = ${(st.debt ? st.unit : 10) * (st.stake || 1)} ${st.debt ? st.unitLabel : 'xu'}.`, seg(STAKE_CHOICES, st.stake || 1, (v) => '×' + v, (v) => setRule({ stake: v })));
  if ((state.game || 'tienlen') === 'tienlen') RULES.forEach((r) => row(r.name, r.desc, sw(r.key, st[r.key])));
  else row(`${GAMES[state.game].icon} Luật ${GAMES[state.game].name}`, GAME_RULE_TEXT[state.game], document.createElement('span'));
  if (state.game === 'keoco') row('🧮 Loại câu hỏi', 'Toán nhanh (cộng, trừ, nhân, chia tăng dần độ khó), câu hỏi kiến thức, hoặc trộn cả hai.', seg(['mix', 'math', 'quiz'], st.kcMode || 'mix', (v) => ({ mix: 'Trộn', math: 'Toán', quiz: 'Kiến thức' }[v]), (v) => setRule({ kcMode: v })));
  if (state.game === 'noitu') row('🔤 Số chữ mỗi từ', 'Chọn trước khi bắt đầu: từ 2 chữ (dễ), 3 chữ, 4 chữ (khó) hoặc tự do 2–4 chữ. Từng chữ phải đúng chính tả.', seg([2, 3, 4, 0], st.ntLen ?? 2, (v) => (v ? v + ' chữ' : 'Tự do'), (v) => setRule({ ntLen: v })));
  if (state.game === 'casau') row('🎮 Miệng cá sấu 3D', 'Bật: cá sấu 3D trong đầm lầy, bàn tay thò vào bấm phím, hàm sập xuống khi trúng bẫy. Tắt: bàn 2D gọn nhẹ cho máy yếu. Chọn lúc tạo phòng, cả phòng cùng thấy.', sw('cs3d', st.cs3d !== false));
  if (state.game === 'chess') row('🎮 Bàn 3D (đảo thần tiên)', 'Bật: bàn cờ 3D với quân Thiên thần và Quỷ dung nham, kéo để xoay. Tắt: bàn 2D gọn nhẹ. Chọn lúc tạo phòng, cả phòng cùng thấy.', sw('ch3d', st.ch3d === true));
  if (state.game === 'chess4') row('🤝 Chơi đội 2 chọi 2', 'Bật: Đỏ + Vàng (ngồi đối diện) đấu Xanh + Lục. Không ăn quân đồng đội; Vua một người bị ăn thì người đó bị loại, đồng đội vẫn chơi tiếp. Mất cả hai Vua là đội thua. Tắt: mỗi người một mình.', sw('c4Team', st.c4Team === true));
  if (state.game === 'noitu') row('📖 Luật chặt', 'Tắt (mặc định): từ không có trong từ điển thì cả phòng bỏ phiếu duyệt (đúng/sai chính tả). Bật: từ ngoài từ điển bị loại luôn.', sw('ntStrict', st.ntStrict === true));
  row('🤖 Bot nói đùa', 'Bot khiêu khích, khoe, ăn vạ, tỏ vẻ tội nghiệp trong lúc chơi cho vui.', sw('botTalk', st.botTalk !== false));
  if (state.game === 'hippo') {
    const pr = store.get('hippoJ', { cleared: 0 });
    const r = row('🗺️ Chọn hành trình', `Đã phá ${pr.cleared || 0}/${HIPPO_MAPS.length} hành trình. Thắng hành trình nào thì mở hành trình kế tiếp, thắng xong tự sang hành trình sau.`, document.createElement('span'), 'rule-stack');
    const grid = document.createElement('div'); grid.className = 'hp-maps';
    HIPPO_MAPS.forEach((m, k) => {
      const locked = k > (pr.cleared || 0);
      const b = document.createElement('button');
      b.className = 'hp-mapbtn' + (k === (st.hippoMap || 0) ? ' sel' : '') + (locked ? ' locked' : '');
      b.innerHTML = `<b>${locked ? '🔒' : m.icon} ${k + 1}. ${m.name}</b><small>${'★'.repeat(hippoStars(m))}${'☆'.repeat(5 - hippoStars(m))} · ${m.zones.length} vùng</small>`;
      b.disabled = !canEdit || locked;
      b.onclick = () => setRule({ hippoMap: k });
      grid.appendChild(b);
    });
    r.appendChild(grid);
  }
  if (['chess', 'xiangqi'].includes(state.game)) row('⏱ Đồng hồ cờ', st.clock && st.clock !== 'off' ? `Mỗi người ${st.clock.split('+')[0]} phút, mỗi nước đi được cộng ${st.clock.split('+')[1]} giây. Hết giờ là thua.` : 'Không dùng đồng hồ: mỗi nước có hạn suy nghĩ, quá hạn bot đi giúp. Chọn "phút+giây" để chơi như đời thường.', seg(CLOCK_VALUES, st.clock || 'off', (v) => (v === 'off' ? 'Tắt' : v), (v) => setRule({ clock: v })), 'rule-stack');
  if (state.game === 'caro') row('🚧 Chặn 2 đầu không tính', 'Hàng 5 quân bị quân đối thủ chặn cả 2 đầu thì không thắng (luật Việt Nam).', sw('caroBlock', st.caroBlock));
  if ((state.game || 'tienlen') === 'tienlen') {
    const lbl = (v) => v.split(',').map((x, i) => ['Nhất ', 'Nhì ', 'Bét '][i] + (+x > 0 ? '+' : '') + x).join(' · ');
    const cm = row('🧮 Cách tính tiền', st.scoring === 'cards'
      ? 'Đếm lá: có người về nhất là dừng ván ngay, ai còn bao nhiêu lá trả người nhất bấy nhiêu phần (cóng 13 lá ×2). Luật chặt, thối heo vẫn tính thêm.'
      : 'Theo hạng: nhất +3 · nhì +1 · ba −1 · bét −3 (bàn 4 người).', seg(['rank', 'cards'], st.scoring || 'rank', (v) => (v === 'cards' ? '🃏 Đếm lá' : '🏅 Theo hạng'), (v) => setRule({ scoring: v })));
    cm.classList.add('rule-stack');
    if (st.scoring !== 'cards') {
      const r3 = row('👥 Chơi 3 người tính sao?', 'Bàn 3 người: về nhì có được phần không. Bàn 4 người luôn là +3 / +1 / −1 / −3.', seg(PTS3_CHOICES, st.pts3, lbl, (v) => setRule({ pts3: v })));
      r3.classList.add('rule-stack');
    }
  }
  if ((state.game || 'tienlen') === 'tienlen') row('🤖 Tốc độ bot ra bài', 'Chậm ~2–3 giây · Vừa ~1–2 giây · Nhanh ~1 giây. Sau khi chặt heo bot chờ thêm cho xem hết hiệu ứng.', seg(['slow', 'normal', 'fast'], st.botSpeed || 'normal', (v) => ({ slow: '🐢 Chậm', normal: '🚶 Vừa', fast: '🐇 Nhanh' }[v]), (v) => setRule({ botSpeed: v })));
  if (!['banca', 'moba', 'fps', 'snake', 'fold'].includes(state.game) && !(['chess', 'xiangqi'].includes(state.game) && st.clock && st.clock !== 'off')) row('⏱ Thời gian mỗi lượt', ['chess', 'xiangqi'].includes(state.game) ? 'Thời gian nghĩ mỗi nước = số này × 3. Hết giờ máy sẽ đi giúp.' : state.game === 'chess4' ? 'Thời gian nghĩ mỗi nước = số này × 2. Hết giờ máy sẽ đi giúp.' : 'Hết giờ sẽ tự bỏ lượt (hoặc đánh lá nhỏ nhất).', seg(TURN_CHOICES, st.turnSec, (v) => v + 's', (v) => setRule({ turnSec: v })));
}

function renderLedger() {
  const L = state.ledger || { players: {}, games: [] };
  const label = state.settings?.unitLabel || 'điểm';
  const players = Object.entries(L.players).map(([id, p]) => ({ id, ...p })).sort((a, b) => b.total - a.total);
  $('#ledgerSub').textContent = L.games.length ? `${L.games.length} ván đã ghi${state.settings?.debt ? '' : ' (đang tắt ghi sổ)'}` : 'Chưa có ván nào được ghi. Bật "Chế độ ghi sổ" trong ⚙️ Luật nha!';
  const tot = $('#ledgerTotals'); tot.innerHTML = '';
  players.forEach((p, i) => {
    const r = document.createElement('div');
    r.className = 'lrow' + (p.id === playerId ? ' me' : '');
    r.innerHTML = `<span>${i === 0 && p.total > 0 ? '👑' : p.avatar}</span><span class="l-name"></span><span class="l-amt ${p.total > 0 ? 'delta plus' : p.total < 0 ? 'delta minus' : ''}">${fmtAmt(p.total, label)}</span>`;
    r.querySelector('.l-name').innerHTML = '<span></span><div class="l-sub"></div>';
    r.querySelector('.l-name span').textContent = (p.isBot ? '🤖 ' : '') + p.name + (p.id === playerId ? ' (bạn)' : '');
    r.querySelector('.l-sub').textContent = `${p.games} ván · nhất ${p.wins}`;
    tot.appendChild(r);
  });
  const plan = settleDebts(Object.fromEntries(players.map((p) => [p.id, p.total])));
  const st = $('#ledgerSettle'); st.innerHTML = '';
  if (!plan.length) st.innerHTML = '<div class="settle">Huề cả làng, không ai phải đưa ai 🥳</div>';
  plan.forEach((x) => {
    const d = document.createElement('div'); d.className = 'settle';
    const a = L.players[x.from], b = L.players[x.to];
    d.innerHTML = '<span class="f"></span> đưa <span class="t"></span> <b></b>';
    d.querySelector('.f').textContent = `${a.avatar} ${a.name}`;
    d.querySelector('.t').textContent = `${b.avatar} ${b.name}`;
    d.querySelector('b').textContent = fmtAmt(x.amount, label, false);
    st.appendChild(d);
  });
  const gl = $('#ledgerGames'); gl.innerHTML = '';
  L.games.slice(0, 15).forEach((g, i) => {
    const d = document.createElement('div'); d.className = 'lgame';
    const t = document.createElement('span'); t.className = 't';
    t.textContent = `Ván ${L.games.length - i} · ${new Date(g.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`;
    d.appendChild(t);
    g.rows.forEach((r) => {
      const p = L.players[r.id]; const sp = document.createElement('span');
      sp.textContent = `${p ? p.avatar : ''} ${r.delta > 0 ? '+' : ''}${fmtN(r.delta)}`;
      sp.className = r.delta > 0 ? 'delta plus' : r.delta < 0 ? 'delta minus' : '';
      d.appendChild(sp);
    });
    gl.appendChild(d);
  });
  $('#clearLedger').classList.toggle('hidden', state.hostId !== playerId || !L.games.length);
}

function ledgerText() {
  const L = state.ledger; const label = state.settings?.unitLabel || 'điểm';
  const players = Object.entries(L.players).map(([id, p]) => ({ id, ...p })).sort((a, b) => b.total - a.total);
  const lines = [`📒 Sổ ghi Game nhà Pum — phòng ${state.code} (${L.games.length} ván)`, ''];
  players.forEach((p) => lines.push(`${p.avatar} ${p.name}: ${fmtAmt(p.total, label)}`));
  const plan = settleDebts(Object.fromEntries(players.map((p) => [p.id, p.total])));
  if (plan.length) { lines.push('', '💸 Tổng kết:'); plan.forEach((x) => lines.push(`• ${L.players[x.from].name} → ${L.players[x.to].name}: ${fmtAmt(x.amount, label, false)}`)); }
  return lines.join('\n');
}

function openModal(id) { $(id).classList.remove('hidden'); sfx.pop(); }
$('#rulesBtn').onclick = () => { renderRules(); openModal('#rulesModal'); };
$('#rulesChips').onclick = () => { renderRules(); openModal('#rulesModal'); };
$('#closeRules').onclick = () => $('#rulesModal').classList.add('hidden');
$('#ledgerBtn').onclick = () => { renderLedger(); openModal('#ledgerModal'); };
$('#openLedgerFromResult').onclick = () => { renderLedger(); openModal('#ledgerModal'); };
$('#closeLedger').onclick = () => $('#ledgerModal').classList.add('hidden');
$('#clearLedger').onclick = () => { if (confirm('Xoá hết sổ ghi của phòng này? (Không lấy lại được)')) socket.emit('clearLedger'); };
$('#copyLedger').onclick = async () => {
  const t = ledgerText();
  try { await navigator.clipboard.writeText(t); toast('Đã sao chép sổ ghi 📋 dán vào Zalo/Messenger nha'); } catch { prompt('Sao chép sổ ghi:', t); }
};
document.querySelectorAll('.modal').forEach((m) => m.addEventListener('pointerdown', (e) => { if (e.target === m && m.id !== 'resultModal') m.classList.add('hidden'); }));

function miniCards(ids, sort = true) {
  const d = document.createElement('div');
  d.className = 'mini-cards';
  (sort ? [...ids].sort((a, b) => a - b) : ids).forEach((id) => d.appendChild(cardEl(id)));
  return d;
}

function floatAmt(seat, text, plus) {
  const pos = relPos(seat);
  const p = pos === 0 ? { x: window.innerWidth / 2, y: window.innerHeight - 200 } : scene3d.seatScreen(pos);
  const d = document.createElement('div');
  d.className = 'float-amt ' + (plus ? 'plus' : 'minus');
  d.textContent = text;
  d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
  $('#fx').appendChild(d);
  setTimeout(() => d.remove(), 1700);
}

// ---------- Ngữ cảnh cho giao diện từng game ----------
const uiCtx = {
  get fast() { return socket.fast; },
  $, cardEl, sfx, fx, scene3d, toast, bigText: (t, g) => bigText(t, g), confetti: () => confetti(), shake: () => shake(),
  sysChat: (t) => sysChat(t), bubble: (s, t) => bubble(s, t),
  get socket() { return socket; },
  nameOf: (seat) => nameOf(seat),
  hostCos: () => hostCos(),
  isHost: () => !!state && state.hostId === playerId,
  syncProfile: () => syncProfile(),
  mySeat: () => (state ? state.mySeat : -1),
  store,
  hopSeat: (seat, p) => { if (state) scene3d.hop(relPos(seat), p); },
  now: () => Date.now() + clockOffset,
  burst: (pt, emojis, n) => fx.burstAt(pt, emojis, n),
  center: () => { const r = $('#board').getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 }; },
  rerender: () => { if (!state) return; const G2 = GAMES[state.game || 'tienlen']; if (G2 && G2.ui) G2.ui.render(state, null, uiCtx); },
  banner(text, mine, html = false) { const b = $('#turnBanner'); if (html) b.innerHTML = text; else b.textContent = text; b.classList.toggle('mine', !!mine); },
  playerId: () => playerId, getCoins: () => myCoins,
  rerenderRoom: () => { const G2 = GAMES[state?.game]; G2?.ui?.hide?.(); renderControls(); },
};

// ---------- 🧧 Vòng quay lì xì ----------
const LIXI_SEGS = [100, 200, 300, 400, 500, 1000];
let lixiBusy = false;
function openLixi() {
  let m = $('#lixiModal');
  if (!m) {
    m = document.createElement('div');
    m.id = 'lixiModal';
    m.className = 'modal lixi-modal';
    const segs = LIXI_SEGS.map((v, i) => `<div class="lx-seg" style="--i:${i}"><span>${v}</span></div>`).join('');
    m.innerHTML = `<div class="modal-card lixi-card">
      <div class="lx-title">🧧 Lì xì may mắn 🧧</div>
      <div class="lx-sub">Hết xu rồi nè, quay một vòng lấy hên nha!</div>
      <div class="lx-wheel-wrap"><div class="lx-pointer">▼</div><div class="lx-wheel">${segs}</div><button class="lx-hub">QUAY</button></div>
      <div class="lx-result"></div>
      <div class="modal-actions"><button class="btn big pink lx-go">🎡 Quay ngay</button><button class="btn soft lx-close hidden">Nhận xu 💰</button></div>
    </div>`;
    document.body.appendChild(m);
    const go = () => { if (lixiBusy) return; lixiBusy = true; m.querySelector('.lx-go').disabled = true; audio.unlock(); sfx.diceShake(); socket.emit('lixi'); };
    m.querySelector('.lx-go').onclick = go;
    m.querySelector('.lx-hub').onclick = go;
    m.querySelector('.lx-close').onclick = () => { m.classList.add('hidden'); };
  }
  lixiBusy = false;
  const w = m.querySelector('.lx-wheel');
  w.style.transition = 'none'; w.style.transform = 'rotate(0deg)';
  m.querySelector('.lx-result').textContent = '';
  m.querySelector('.lx-go').disabled = false;
  m.querySelector('.lx-go').classList.remove('hidden');
  m.querySelector('.lx-close').classList.add('hidden');
  m.classList.remove('hidden');
}
function spinLixi(amount, coins) {
  const m = $('#lixiModal');
  if (!m) return;
  const w = m.querySelector('.lx-wheel');
  const idx = LIXI_SEGS.indexOf(amount);
  const seg = 360 / LIXI_SEGS.length;
  // Ô idx nằm ở góc idx*seg (tính từ đỉnh, theo chiều kim đồng hồ) -> quay ngược lại để đưa lên dưới mũi tên
  const target = 360 * 6 - idx * seg - seg / 2 + (Math.random() - 0.5) * seg * 0.6;
  void w.offsetWidth;
  w.style.transition = 'transform 4.2s cubic-bezier(.12,.6,.15,1)';
  w.style.transform = `rotate(${target}deg)`;
  let ticks = 0;
  const tick = setInterval(() => { sfx.tick(); if (++ticks > 22) clearInterval(tick); }, 170);
  setTimeout(() => {
    clearInterval(tick);
    m.querySelector('.lx-result').textContent = `+${amount} xu! ${amount >= 1000 ? 'Trúng lớn rồi 🎉🎉' : 'Năm mới phát tài 🧧'}`;
    m.querySelector('.lx-go').classList.add('hidden');
    m.querySelector('.lx-close').classList.remove('hidden');
    sfx.win(); confetti();
    syncCoins(coins);
    lixiBusy = false;
  }, 4300);
}

// ---------- Hiệu ứng ----------
function bigText(text, gold = false) {
  const d = document.createElement('div');
  d.className = 'big-text' + (gold ? ' gold' : '');
  d.textContent = text;
  $('#fx').appendChild(d);
  setTimeout(() => d.remove(), 1700);
}
function comboText(name) {
  const d = document.createElement('div');
  d.className = 'combo-text';
  d.textContent = name + '! ✨';
  $('#fx').appendChild(d);
  setTimeout(() => d.remove(), 1300);
}
function shake() {
  const g = $('#game');
  g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
  if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
}
function flash() {
  const d = document.createElement('div');
  d.className = 'flash';
  $('#fx').appendChild(d);
  setTimeout(() => d.remove(), 500);
}
function countUp(el, target, delay, label = 'xu') {
  const sign = target >= 0 ? '+' : '';
  const suffix = label === 'xu' ? ' 🪙' : label === 'k' ? 'k' : ' ' + label;
  el.textContent = sign + '0' + suffix;
  setTimeout(() => {
    const t0 = performance.now(), dur = 600;
    const stepFn = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = sign + fmtN(Math.round(target * k)) + suffix;
      if (k < 1) requestAnimationFrame(stepFn); else if (target > 0) sfx.coin();
    };
    requestAnimationFrame(stepFn);
  }, delay);
}
function confetti() {
  const pieces = ['🎉', '🎊', '💖', '⭐', '🌸', '🍬', '🐷'];
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.textContent = pieces[i % pieces.length];
    c.style.left = Math.random() * 100 + 'vw';
    c.style.animationDuration = 2 + Math.random() * 2 + 's';
    c.style.animationDelay = Math.random() * 0.8 + 's';
    $('#fx').appendChild(c);
    setTimeout(() => c.remove(), 5000);
  }
}
function toast(msg) {
  // Không hiện chồng nhiều thông báo giống nhau
  if ([...$('#toast').children].some((x) => x.textContent === msg)) return;
  const d = document.createElement('div');
  d.textContent = msg;
  $('#toast').appendChild(d);
  setTimeout(() => d.remove(), 2700);
}
function sysChat(text) {
  const d = document.createElement('div');
  d.className = 'sys';
  d.textContent = text;
  $('#chatLog').appendChild(d);
  $('#chatLog').scrollTop = 1e9;
}

initLobby();
showLobby();

// ---------- Báo có bản mới ----------
const APP_VERSION = '20270102-1600';
document.querySelectorAll('.lobby-card').forEach((c) => { const v = document.createElement('div'); v.className = 'app-ver'; v.textContent = 'Phiên bản ' + APP_VERSION; c.appendChild(v); });
async function checkUpdate() {
  try {
    const r = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
    const { v } = await r.json();
    if (v && v !== APP_VERSION) {
      // Không đang chơi dở thì tự tải lại luôn cho khỏi dính bản cũ
      const idle = !state;   // chỉ tự tải lại khi đang ở sảnh; trong phòng thì hiện nút báo, không giật màn hình
      if (idle) { if (!sessionStorage.getItem('tlc:reloaded:' + v)) { sessionStorage.setItem('tlc:reloaded:' + v, '1'); location.reload(); return; } }
    }
    if (v && v !== APP_VERSION && !document.querySelector('.update-bar')) {
      const b = document.createElement('button');
      b.className = 'update-bar';
      b.textContent = state && state.hostId === playerId ? '🆕 Có bản mới · hết ván rồi chạm để tải lại (phòng vẫn giữ nguyên)' : '🆕 Có bản mới · chạm để tải lại';
      b.onclick = () => location.reload();
      document.body.appendChild(b);
    }
  } catch { /* không có mạng thì thôi */ }
}
setInterval(checkUpdate, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
setTimeout(checkUpdate, 1500);
document.body.dataset.back = equipped(store).back || '';
socket.emit('hello', { name: myName || randomName(), avatar: myAvatar, acc: myAcc, cos: equipped(store) });
