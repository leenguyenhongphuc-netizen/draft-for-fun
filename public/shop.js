// 🛍️ Cửa hàng nhà Pum: chỉ đồ trang trí cho vui, không món nào giúp thắng bài.
// Mỗi món: { id, cat, icon, name, price, rare? }. Đồ đã mua lưu trên máy (localStorage).

export const BASE_AVATARS = ['🐱', '🐶', '🐰', '🐼', '🦊', '🐸', '🐷', '🐹', '🐨', '🐯', '🐻', '🐧', '💕', '🌷'];
export const BASE_ACCS = ['', '🎀', '🎩', '👑', '🕶️', '🌸', '🧢', '🎧', '🧣', '⭐'];
export const BASE_EMOTES = ['😂', '😭', '😡', '🥰', '👍', '🔥', '🐷', '🎉', '😎'];

export const CATS = [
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

export const ITEMS = [
  // Mặt sau lá bài
  it('back', 'mai', '🌼', 'Hoa mai Tết', 2000),
  it('back', 'heo', '🐷', 'Heo hồng', 3000),
  it('back', 'galaxy', '🌌', 'Dải ngân hà', 5000),
  it('back', 'caro', '🧧', 'Ca-rô lì xì', 3000),
  it('back', 'matcha', '🍵', 'Trà xanh', 2500),
  it('back', 'gold', '👑', 'Mạ vàng', 10000, true),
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
  // Emoji đặc biệt
  it('emote', '💸', '💸', 'Mưa tiền', 5000),
  it('emote', '🧨', '🧨', 'Pháo nổ', 3000),
  it('emote', '🐉', '🐉', 'Rồng bay', 15000, true),
  it('emote', '👑', '👑', 'Đăng quang', 8000),
  it('emote', '💯', '💯', 'Điểm tuyệt đối', 3000),
  it('emote', '🌹', '🌹', 'Tặng hoa', 4000),
  it('emote', '🤡', '🤡', 'Chú hề', 3000),
  it('emote', '💤', '💤', 'Buồn ngủ', 2000),
  // Hiệu ứng thắng
  it('win', 'fireworks', '🎆', 'Pháo hoa vàng', 10000),
  it('win', 'lixi', '🧧', 'Mưa lì xì', 15000),
  it('win', 'goldpig', '🐷', 'Heo vàng chạy quanh', 25000, true),
  it('win', 'rainbow', '🌈', 'Cầu vồng kim tuyến', 20000),
  it('win', 'dragon', '🐉', 'Rồng vàng bay qua', 50000, true),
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
];

export const BOX_PRICE = 2000;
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

/** Giá phòng riêng theo theme (phòng "sang" đắt hơn) */
export function roomItems(themes) {
  const pricey = { castle: 30000, disco: 20000, space: 25000, gaming: 20000, christmas: 15000, tet: 15000, halloween: 15000, pirate: 20000, dino: 20000 };
  return Object.entries(themes).map(([k, t]) => ({ cat: 'room', id: 'room:' + k, key: k, icon: (t.label || '🏠').split(' ')[0], name: (t.label || k).split(' ').slice(1).join(' '), price: pricey[k] || 8000 }));
}

/** Làm sạch đồ đang dùng của 1 người (từ máy khác gửi lên) */
export function cleanCos(c = {}) {
  const out = {};
  if (ITEM['back:' + c.back]) out.back = c.back;
  if (ITEM['title:' + c.title]) out.title = c.title;
  if (ITEM['win:' + c.win]) out.win = c.win;
  if (typeof c.room === 'string' && /^[a-z]{2,16}$/.test(c.room)) out.room = c.room;
  return out;
}
