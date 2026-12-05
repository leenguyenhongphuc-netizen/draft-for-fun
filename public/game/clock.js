// Đồng hồ cờ (kiểu đời thường): mỗi người một quỹ giờ, mỗi nước đi được cộng thêm giây bù.
// clock = 'off' (cũ: mỗi nước có hạn) hoặc 'phút+giây', vd '5+3'.
export const CLOCKS = { '1+0': [60, 0], '3+2': [180, 2], '5+0': [300, 0], '10+0': [600, 0], '10+5': [600, 5], '15+10': [900, 10] };
export const CLOCK_CHOICES = ['off', ...Object.keys(CLOCKS)];

/** Gọi khi bắt đầu ván. */
export function clockInit(room) {
  const c = CLOCKS[room.settings.clock];
  room.g.clk = c ? [c[0] * 1000, c[0] * 1000] : null;
  room.g.inc = c ? c[1] * 1000 : 0;
}

/** Bắt đầu lượt của seat `s`: đặt hạn và hẹn giờ. Trả về true nếu đang dùng đồng hồ. */
export function clockTurn(room, s, onFlag) {
  const g = room.g;
  if (!g.clk) return false;
  const left = Math.max(0, g.clk[s]);
  g.turnAt = Date.now();
  g.deadline = g.turnAt + left;
  room.setTimer('turn', left + 60, () => onFlag(s));
  return true;
}

/** Người đi xong nước: trừ giờ đã dùng, cộng giây bù. */
export function clockMoved(room, s) {
  const g = room.g;
  if (!g.clk || !g.turnAt) return;
  g.clk[s] = Math.max(0, g.clk[s] - (Date.now() - g.turnAt)) + g.inc;
}

/** Số liệu gửi cho client: giờ còn lại của từng seat tính tới thời điểm này. */
export function clockView(room, turn) {
  const g = room.g;
  if (!g.clk) return null;
  const ms = [...g.clk];
  if (room.state === 'playing' && turn != null && g.turnAt) ms[turn] = Math.max(0, g.deadline - Date.now());
  return { ms, inc: g.inc, turn: room.state === 'playing' ? turn : null };
}
