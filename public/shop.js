// 🛍️ Cửa hàng nhà Pum: chỉ đồ trang trí cho vui, không món nào giúp thắng bài.
// Mỗi món: { id, cat, icon, name, price, rare? }. Đồ đã mua lưu trên máy (localStorage).

import { MAPS } from './maps.js';

export const BASE_AVATARS = ['🐱', '🐶', '🐰', '🐼', '🦊', '🐸', '🐷', '🐹', '🐨', '🐯', '🐻', '🐧', '💕', '🌷'];
export const BASE_ACCS = ['', '🎀', '🎩', '👑', '🕶️', '🌸', '🧢', '🎧', '🧣', '⭐'];
export const BASE_EMOTES = ['😂', '😭', '😡', '🥰', '👍', '🔥', '🐷', '🎉', '😎'];

export const CATS = [
  { id: 'home', icon: '✨', name: 'Nổi bật' },
  { id: 'daily', icon: '📅', name: 'Điểm danh' },
  { id: 'achv', icon: '🏆', name: 'Thành tích' },
  { id: 'skin', icon: '🎨', name: 'Skin game' },
  { id: 'map', icon: '🗺️', name: 'Bản đồ' },
  { id: 'face', icon: '🃏', name: 'Mặt lá bài' },
  { id: 'back', icon: '🎴', name: 'Mặt sau bài' },
  { id: 'avatar', icon: '🐾', name: 'Nhân vật' },
  { id: 'acc', icon: '🎀', name: 'Phụ kiện' },
  { id: 'emote', icon: '💬', name: 'Emoji' },
  { id: 'room', icon: '🏠', name: 'Phòng riêng' },
  { id: 'win', icon: '✨', name: 'Hiệu ứng thắng' },
  { id: 'title', icon: '🏷️', name: 'Danh hiệu' },
  { id: 'box', icon: '🎁', name: 'Hộp quà' },
  { id: 'gift', icon: '🧧', name: 'Tặng xu' },
];

const it = (cat, id, icon, name, price, rare = false) => ({ cat, id: `${cat}:${id}`, key: id, icon, name, price, rare });

// Skin riêng từng game (chỉ mình thấy trên máy mình): slot = chỗ gắn skin
const sk = (slot, key, icon, name, price, rare = false) => ({ cat: 'skin', id: `skin:${key}`, key, slot, icon, name, price, rare });
export const SKIN_SLOTS = [
  { id: 'chessboard', icon: '♟️', name: 'Bàn Cờ Vua' },
  { id: 'chesspieces', icon: '♞', name: 'Quân Cờ Vua' },
  { id: 'oqboard', icon: '🥣', name: 'Bàn Ô Ăn Quan' },
  { id: 'dmtable', icon: '🁣', name: 'Mặt bàn Domino' },
  { id: 'xqboard', icon: '🀄', name: 'Bàn Cờ Tướng' },
  { id: 'crpaper', icon: '⭕', name: 'Giấy Cờ Caro' },
  { id: 'bdcloth', icon: '🎱', name: 'Nỉ bàn Bi-a' },
  { id: 'dbmat', icon: '🦀', name: 'Chiếu Bầu Cua · Tài Xỉu' },
];
export const SKINS = [
  sk('chessboard', 'cb-marble', '🏛️', 'Đá cẩm thạch', 6000),
  sk('chessboard', 'cb-candy', '🍬', 'Bàn kẹo ngọt', 4000),
  sk('chessboard', 'cb-jade', '🍀', 'Ngọc bích', 5000),
  sk('chessboard', 'cb-neon', '🌃', 'Neon đêm', 8000, true),
  sk('chesspieces', 'cp-gold', '🥇', 'Vàng & Bạc', 10000, true),
  sk('chesspieces', 'cp-sakura', '🌸', 'Hoa anh đào', 5000),
  sk('chesspieces', 'cp-jade', '💚', 'Ngọc & Hắc diện', 6000),
  sk('oqboard', 'oq-stone', '🪨', 'Bàn đá', 3000),
  sk('oqboard', 'oq-bamboo', '🎋', 'Bàn tre xanh', 3000),
  sk('oqboard', 'oq-lacquer', '🏮', 'Sơn mài đỏ', 5000, true),
  sk('dmtable', 'dm-red', '🎰', 'Nỉ đỏ sòng bài', 3000),
  sk('dmtable', 'dm-blue', '🌊', 'Nỉ xanh biển', 3000),
  sk('dmtable', 'dm-purple', '🔮', 'Nỉ tím mộng mơ', 3000),
  // Bản cập nhật Noel
  sk('chessboard', 'cb-noel', '🎄', 'Đêm Noel', 12000),
  sk('chessboard', 'cb-ocean', '🐠', 'Lòng đại dương', 9000),
  sk('chessboard', 'cb-galaxy', '🌌', 'Dải ngân hà', 45000, true),
  sk('chessboard', 'cb-gold', '👑', 'Hoàng gia dát vàng', 60000, true),
  sk('chesspieces', 'cp-noel', '🎅', 'Tuyết & Áo Noel', 15000),
  sk('chesspieces', 'cp-candy', '🍓', 'Kẹo dâu & Socola', 9000),
  sk('chesspieces', 'cp-crystal', '💎', 'Pha lê hồng & lam', 40000, true),
  sk('oqboard', 'oq-snow', '❄️', 'Bàn tuyết', 6000),
  sk('oqboard', 'oq-sakura', '🌸', 'Bàn anh đào', 6000),
  sk('dmtable', 'dm-noel', '🎄', 'Nỉ Giáng Sinh', 6000),
  sk('xqboard', 'xq-jade', '🍀', 'Ngọc bích', 6000),
  sk('xqboard', 'xq-lacquer', '🏮', 'Sơn mài đỏ', 9000),
  sk('xqboard', 'xq-ink', '🖌️', 'Tranh thuỷ mặc', 9000),
  sk('xqboard', 'xq-gold', '🐉', 'Long vàng', 45000, true),
  sk('crpaper', 'cr-board', '🖍️', 'Bảng phấn', 4000),
  sk('crpaper', 'cr-sakura', '🌸', 'Giấy anh đào', 4000),
  sk('crpaper', 'cr-night', '🌙', 'Đêm trăng', 6000),
  sk('bdcloth', 'bd-blue', '🌊', 'Nỉ xanh biển', 4000),
  sk('bdcloth', 'bd-pink', '🐷', 'Nỉ hồng heo', 5000),
  sk('bdcloth', 'bd-wine', '🍷', 'Nỉ đỏ rượu vang', 6000),
  sk('bdcloth', 'bd-galaxy', '🌌', 'Nỉ ngân hà', 25000, true),
  sk('dbmat', 'db-jade', '🍀', 'Chiếu ngọc', 4000),
  sk('dbmat', 'db-candy', '🍬', 'Chiếu kẹo ngọt', 4000),
  sk('dbmat', 'db-gold', '👑', 'Chiếu vàng ròng', 30000, true),
];
/** 🎄 Đồ thuộc bộ sưu tập Giáng Sinh (hiện ở gian Nổi bật) */
export const NOEL_SET = ['skin:cb-noel', 'skin:cp-noel', 'skin:dm-noel', 'skin:oq-snow', 'map:noel', 'face:noel', 'back:noel', 'back:snow', 'avatar:🎅', 'avatar:🤶', 'avatar:⛄', 'avatar:🦌', 'acc:🎄', 'acc:🔔', 'acc:🎁', 'emote:🎄', 'emote:⛄', 'win:snow', 'win:santa', 'title:noel', 'title:trieu'];
/** 🧧 Đồ hợp không khí năm mới và Tết */
export const TET_SET = ['map:namoi', 'map:tet', 'back:mai', 'back:caro', 'back:dragon', 'skin:oq-lacquer', 'skin:xq-lacquer', 'skin:xq-gold', 'avatar:🐲', 'face:gold', 'skin:db-gold', 'skin:cb-gold'];
const MAP_PRICE = { namoi: 8000, tet: 6000, noel: 5000, neon: 15000, vutru: 15000, laudai: 12000, daibien: 12000 };

export const ITEMS = [
  ...SKINS,
  // Bản đồ: dùng cho mọi phòng mình làm chủ (không chọn thì tự đổi mỗi ván)
  ...Object.entries(MAPS).map(([k, m]) => it('map', k, m.name.split(' ')[0], m.name.split(' ').slice(1).join(' '), MAP_PRICE[k] || 8000)),
  // Mặt trước lá bài (chỉ mình thấy)
  it('face', 'classic', '♠️', 'Cổ điển', 0),
  it('face', 'sakura', '🌸', 'Anh đào', 8000),
  it('face', 'noel', '🎄', 'Giáng Sinh', 12000),
  it('face', 'night', '🌙', 'Đêm huyền ảo', 20000),
  it('face', 'gold', '👑', 'Hoàng gia', 50000, true),
  it('back', 'noel', '🎄', 'Cây thông Noel', 8000),
  it('back', 'snow', '❄️', 'Bông tuyết', 6000),
  it('back', 'panda', '🐼', 'Gấu trúc', 5000),
  it('back', 'rainbow', '🌈', 'Cầu vồng', 7000),
  it('back', 'royal', '💜', 'Tím hoàng tộc', 40000, true),
  it('avatar', '🎅', '🎅', 'Ông già Noel', 15000),
  it('avatar', '🤶', '🤶', 'Bà già Noel', 15000),
  it('avatar', '⛄', '⛄', 'Người tuyết', 10000),
  it('avatar', '🦌', '🦌', 'Tuần lộc', 12000),
  it('avatar', '🧸', '🧸', 'Gấu bông', 9000),
  it('avatar', '🐥', '🐥', 'Vịt con', 6000),
  it('avatar', '🐬', '🐬', 'Cá heo', 8000),
  it('avatar', '👸', '👸', 'Công chúa', 60000, true),
  it('avatar', '🤴', '🤴', 'Hoàng tử', 60000, true),
  it('acc', '🎄', '🎄', 'Cây thông mini', 6000),
  it('acc', '🔔', '🔔', 'Chuông vàng', 5000),
  it('acc', '🎁', '🎁', 'Hộp quà', 6000),
  it('acc', '🍓', '🍓', 'Dâu tây', 3000),
  it('acc', '🏆', '🏆', 'Cúp vô địch', 30000, true),
  it('emote', '🎄', '🎄', 'Tặng cây thông', 6000),
  it('emote', '⛄', '⛄', 'Ném người tuyết', 6000),
  it('emote', '🍅', '🍅', 'Ném cà chua', 4000),
  it('emote', '💋', '💋', 'Hôn gió', 5000),
  it('win', 'snow', '❄️', 'Bão tuyết lấp lánh', 20000),
  it('win', 'santa', '🛷', 'Xe tuần lộc phát quà', 80000, true),
  it('title', 'noel', '🎅', 'Ông Già Noel', 60000, true),
  it('title', 'kientuong', '♟️', 'Đại Kiện Tướng', 90000, true),
  it('title', 'pum', '🐷', 'Cục Cưng Nhà Pum', 200000, true),
  it('title', 'trieu', '💵', 'Triệu Phú Giáng Sinh', 500000, true),
  // Mặt sau lá bài
  it('back', 'mai', '🌼', 'Hoa mai Tết', 2000),
  it('back', 'heo', '🐷', 'Heo hồng', 3000),
  it('back', 'galaxy', '🌌', 'Dải ngân hà', 5000),
  it('back', 'caro', '🧧', 'Ca-rô lì xì', 3000),
  it('back', 'matcha', '🍵', 'Trà xanh', 2500),
  it('back', 'gold', '👑', 'Mạ vàng', 10000, true),
  it('back', 'sakura', '🌸', 'Anh đào hồng', 3000),
  it('back', 'ocean', '🌊', 'Sóng biển', 3000),
  it('back', 'candy', '🍬', 'Kẹo sọc', 2500),
  it('back', 'night', '🌙', 'Đêm trăng sao', 4000),
  it('back', 'neon', '🎮', 'Neon game thủ', 6000),
  it('back', 'dragon', '🐉', 'Vảy rồng đỏ', 12000, true),
  // Nhân vật hiếm
  it('avatar', '🦄', '🦄', 'Kỳ lân', 5000),
  it('avatar', '🐲', '🐲', 'Rồng con', 8000, true),
  it('avatar', '🦁', '🦁', 'Sư tử', 4000),
  it('avatar', '🐵', '🐵', 'Khỉ con', 2000),
  it('avatar', '🐮', '🐮', 'Bò sữa', 2000),
  it('avatar', '🐔', '🐔', 'Gà con', 1500),
  it('avatar', '🐙', '🐙', 'Bạch tuộc', 3000),
  it('avatar', '🦉', '🦉', 'Cú mèo', 3000),
  it('avatar', '🐳', '🐳', 'Cá voi', 4000),
  it('avatar', '🦖', '🦖', 'Khủng long', 6000),
  it('avatar', '🐝', '🐝', 'Ong mật', 2500),
  it('avatar', '🦩', '🦩', 'Hồng hạc', 5000),
  it('avatar', '🐺', '🐺', 'Sói xám', 4000),
  it('avatar', '🦝', '🦝', 'Gấu mèo', 3500),
  it('avatar', '🦦', '🦦', 'Rái cá', 3500),
  it('avatar', '🐿️', '🐿️', 'Sóc nâu', 2500),
  it('avatar', '🦥', '🦥', 'Con lười', 3000),
  it('avatar', '🐢', '🐢', 'Rùa con', 2000),
  it('avatar', '🦔', '🦔', 'Nhím xinh', 2500),
  it('avatar', '🐭', '🐭', 'Chuột nhắt', 1500),
  it('avatar', '🦚', '🦚', 'Chim công', 7000, true),
  // Phụ kiện hiếm
  it('acc', '🎓', '🎓', 'Mũ tốt nghiệp', 1500),
  it('acc', '🌺', '🌺', 'Hoa dâm bụt', 1000),
  it('acc', '🦋', '🦋', 'Bướm xinh', 1500),
  it('acc', '💎', '💎', 'Kim cương', 12000, true),
  it('acc', '🍀', '🍀', 'Cỏ may mắn', 3000),
  it('acc', '🌈', '🌈', 'Cầu vồng', 4000),
  it('acc', '🪄', '🪄', 'Đũa phép', 5000),
  it('acc', '🎃', '🎃', 'Bí ngô', 2000),
  it('acc', '🌙', '🌙', 'Trăng khuyết', 2500),
  it('acc', '🔥', '🔥', 'Ngọn lửa', 6000),
  it('acc', '🧧', '🧧', 'Bao lì xì', 3000),
  it('acc', '🎐', '🎐', 'Chuông gió', 4000),
  it('acc', '🌻', '🌻', 'Hướng dương', 1500),
  it('acc', '🍒', '🍒', 'Anh đào', 1500),
  it('acc', '🪶', '🪶', 'Lông vũ', 2500),
  it('acc', '🎈', '🎈', 'Bóng bay', 2000),
  it('acc', '🥇', '🥇', 'Huy chương vàng', 8000),
  it('acc', '🍭', '🍭', 'Kẹo mút', 1500),
  it('acc', '❄️', '❄️', 'Bông tuyết', 3000),
  it('acc', '🌟', '🌟', 'Sao lấp lánh', 6000),
  // Emoji đặc biệt
  it('emote', '💸', '💸', 'Mưa tiền', 5000),
  it('emote', '🧨', '🧨', 'Pháo nổ', 3000),
  it('emote', '🐉', '🐉', 'Rồng bay', 15000, true),
  it('emote', '👑', '👑', 'Đăng quang', 8000),
  it('emote', '💯', '💯', 'Điểm tuyệt đối', 3000),
  it('emote', '🌹', '🌹', 'Tặng hoa', 4000),
  it('emote', '🤡', '🤡', 'Chú hề', 3000),
  it('emote', '💤', '💤', 'Buồn ngủ', 2000),
  it('emote', '🎂', '🎂', 'Chúc mừng sinh nhật', 4000),
  it('emote', '🥶', '🥶', 'Lạnh cóng', 3000),
  it('emote', '🤯', '🤯', 'Nổ não', 4000),
  it('emote', '🍀', '🍀', 'Cầu may', 3000),
  it('emote', '🎵', '🎵', 'Hát hò', 3000),
  it('emote', '🙏', '🙏', 'Năn nỉ', 2500),
  it('emote', '🌈', '🌈', 'Cầu vồng', 5000),
  // Hiệu ứng thắng
  it('win', 'fireworks', '🎆', 'Pháo hoa vàng', 10000),
  it('win', 'lixi', '🧧', 'Mưa lì xì', 15000),
  it('win', 'goldpig', '🐷', 'Heo vàng chạy quanh', 25000, true),
  it('win', 'rainbow', '🌈', 'Cầu vồng kim tuyến', 20000),
  it('win', 'dragon', '🐉', 'Rồng vàng bay qua', 50000, true),
  it('win', 'stars', '🌠', 'Mưa sao băng', 18000),
  it('win', 'confetti', '🎊', 'Pháo giấy khổng lồ', 12000),
  it('win', 'hearts', '💖', 'Mưa trái tim', 12000),
  // Danh hiệu
  it('title', 'than', '🃏', 'Thần Bài', 50000, true),
  it('title', 'chatheo', '⚡', 'Vua Chặt Heo', 30000),
  it('title', 'daigia', '💰', 'Đại Gia Phố Núi', 100000, true),
  it('title', 'may', '🍀', 'Con Cưng May Mắn', 15000),
  it('title', 'hoc', '📚', 'Học Sinh Ngoan', 5000),
  it('title', 'meo', '🐱', 'Chúa Tể Loài Mèo', 10000),
  it('title', 'ngu', '😴', 'Ngủ Gật Bàn Bài', 5000),
  it('title', 'phuho', '👑', 'Phú Hộ Nhà Pum', 80000, true),
  it('title', 'tre', '🍼', 'Tay Mơ Dễ Thương', 2000),
  it('title', 'xidach', '🂡', 'Thánh Xì Dách', 20000),
  it('title', 'loto', '🎪', 'Ca Sĩ Lô Tô', 15000),
  it('title', 'duathu', '🏇', 'Nài Ngựa Huyền Thoại', 20000),
  it('title', 'rong', '🐉', 'Long Vương Sòng Bài', 120000, true),
  it('title', 'tien', '🧚', 'Tiên Nữ Giáng Trần', 40000),
  it('title', 'sieu', '🦸', 'Siêu Nhân Nhà Pum', 25000),
  it('title', 'bao', '🌪️', 'Bão Táp Bàn Bài', 30000),
  it('title', 'kem', '🍦', 'Ngọt Ngào Như Kem', 10000),
  it('title', 'ninja', '🥷', 'Ninja Ẩn Thân', 25000),
  it('title', 'sao', '⭐', 'Ngôi Sao Sáng Nhất', 35000),
  it('title', 'vip', '💎', 'VIP Kim Cương', 150000, true),
];

export const BOX_PRICE = 5000;
export const BOX_MAX = 100000;   // món đắt hơn mức này chỉ mua thẳng, không ra từ hộp
// Hạt bay theo từng danh hiệu (màn ra mắt khi vào phòng)
export const TITLE_FX = {
  than: ['🃏', '✨', '🌈'], chatheo: ['⚡', '🐷', '⚡'], daigia: ['💰', '🪙', '💸'], phuho: ['👑', '🧧', '🪙'], may: ['🍀', '✨', '🍀'],
  hoc: ['📚', '✏️', '⭐'], meo: ['🐱', '🐾', '💕'], ngu: ['💤', '😴', '🌙'], tre: ['🍼', '🧸', '💕'], xidach: ['🂡', '♠️', '♥️'],
  loto: ['🎪', '🎵', '🎶'], duathu: ['🏇', '💨', '🏁'], rong: ['🐉', '🔥', '✨'], tien: ['🧚', '✨', '🌸'], sieu: ['🦸', '💥', '⭐'],
  noel: ['🎅', '🎁', '❄️'], kientuong: ['♟️', '♞', '👑'], pum: ['🐷', '💖', '🌸'], trieu: ['💵', '🎄', '🪙'],
  bao: ['🌪️', '💨', '⚡'], kem: ['🍦', '🍧', '🍨'], ninja: ['🥷', '💨', '⭐'], sao: ['⭐', '🌟', '✨'], vip: ['💎', '✨', '💠'],
};
export const ITEM = Object.fromEntries(ITEMS.map((x) => [x.id, x]));
export const ALL_AVATARS = [...BASE_AVATARS, ...ITEMS.filter((x) => x.cat === 'avatar').map((x) => x.key)];
export const ALL_ACCS = [...BASE_ACCS, ...ITEMS.filter((x) => x.cat === 'acc').map((x) => x.key)];
export const ALL_EMOTES = [...BASE_EMOTES, ...ITEMS.filter((x) => x.cat === 'emote').map((x) => x.key)];
export const TITLE = (k) => ITEM['title:' + k];
/** Danh hiệu có hiệu ứng riêng (chuỗi HTML an toàn: chữ lấy từ danh mục cố định) */
export function titleHTML(k) {
  const t = TITLE(k);
  return t ? `<span class="ttl t-${t.key}"><i>${t.icon}</i><span>${t.name}</span></span>` : '';
}

/** Gắn danh hiệu (gọn: chỉ biểu tượng, chạm/giữ xem tên) ngay sau tên trong thanh người chơi */
export function ttlTag(nm, p) {
  const t = nm && p && p.cos && TITLE(p.cos.title || '');
  if (!t) return;
  const b = document.createElement('span');
  b.className = 'ttl-mini ttl t-' + t.key;
  b.title = t.name;
  b.innerHTML = `<i>${t.icon}</i>`;
  nm.after(b);
}

/** Giá phòng riêng theo theme (phòng "sang" đắt hơn) */
export function roomItems(themes) {
  const pricey = { castle: 30000, disco: 20000, space: 25000, gaming: 20000, christmas: 15000, tet: 15000, halloween: 15000, pirate: 20000, dino: 20000 };
  return Object.entries(themes).map(([k, t]) => ({ cat: 'room', id: 'room:' + k, key: k, icon: (t.label || '🏠').split(' ')[0], name: (t.label || k).split(' ').slice(1).join(' '), price: pricey[k] || 8000 }));
}

/** Làm sạch đồ đang dùng của 1 người (từ máy khác gửi lên) */
export function cleanCos(c = {}) {
  const out = {};
  if (ITEM['back:' + c.back]) out.back = c.back;
  if (ITEM['map:' + c.map]) out.map = c.map;
  if (ITEM['title:' + c.title]) out.title = c.title;
  if (ITEM['win:' + c.win]) out.win = c.win;
  for (const sl of SKIN_SLOTS) if (ITEM['skin:' + c[sl.id]]) out[sl.id] = c[sl.id];
  if (typeof c.chth === 'string' && /^[a-z]{0,12}$/.test(c.chth)) out.chth = c.chth;
  if (typeof c.room === 'string' && /^[a-z]{2,16}$/.test(c.room)) out.room = c.room;
  return out;
}

/** ⚡ 3 món giảm giá mỗi ngày (cả nhà giống nhau) */
export function dailyDeals(day) {
  let h = 2166136261; for (const c of day) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const pool = ITEMS.filter((x) => x.price >= 4000), out = [];
  while (out.length < 3) { h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; const x = pool[h % pool.length]; if (!out.includes(x)) out.push(x); h = (h + 7919) >>> 0; }
  return out;
}
export const DEAL_OFF = 0.3;
