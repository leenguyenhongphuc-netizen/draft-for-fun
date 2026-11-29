// Số có dấu chấm ngăn cách hàng nghìn: 125760 -> 125.760
export const fmtN = (n) => (Math.round(Number(n) * 100) / 100).toLocaleString('vi-VN');
