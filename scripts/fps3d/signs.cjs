// Vẽ bảng hiệu, áp phích của sân bắn súng: node signs.cjs <ra.png> (lưới 4x4 ô, 2048x1024), thêm 2 hoặc 3 ở cuối để vẽ tờ signs2, signs3 cho các sân sau. Chữ dùng phông Baloo 2 của trang.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2048, height: 1024 } }); const font = fs.readFileSync(process.argv[3]).toString('base64');
  const C2 = [['ĐÀI PHÁT SÓNG PUM', '#38a9a8', '#fff', '📡'], ['ĐANG PHÁT SÓNG', '#e8413c', '#fff', '🔴'], ['PHÒNG THU', '#8c6fd1', '#fff', '🎙️'], ['PHÒNG MÁY', '#ffc24d', '#5a3a10', '⚡'],
    ['SÂN CHẢO', '#5b9bf0', '#fff', '🛰️'], ['TRƯỜNG HỌC PUM', '#e0563f', '#fff6df', '🏫'], ['LỚP 1A', '#3f9d7a', '#fff', '✏️'], ['PHÒNG THÍ NGHIỆM', '#5f7fd8', '#fff', '🧪'],
    ['NHÀ ĂN', '#ff9a45', '#fff', '🍜'], ['NHÀ THỂ THAO', '#4aa3d8', '#fff', '🏀'], ['1 + 1 = 2 củ cà rốt', '#2f5d4c', '#fdf3d7', '🥕'], ['RẠP XIẾC PUM', '#e8413c', '#ffe9a8', '🎪'],
    ['NHÀ GƯƠNG', '#5a4fc0', '#d8f4ff', '🪞'], ['LÂU ĐÀI KẸO', '#ff7fb0', '#fff', '🏰'], ['QUẦY VÉ', '#ffc24d', '#6a2f3c', '🎟️'], ['KẸO NGỌT', '#38b6ab', '#fff', '🍭']];
  const C3 = [['GÁC TRỐNG', '#b8402f', '#ffe9a8', '🥁'], ['TRÀ SEN', '#3f8f74', '#fff6df', '🪷'], ['LỤA TƠ TẰM', '#c2408a', '#fff', '🧵'], ['ĐÈN LỒNG', '#ffb52e', '#6a2412', '🏮'],
    ['BÁNH BAO NÓNG', '#e8604c', '#fff', '🥟'], ['PHỐ CỔ PUM', '#8a4a2a', '#ffe9b8', '🏯'], ['GA TÀU PUM', '#2f6fc0', '#fff', '🚂'], ['PHÒNG VÉ', '#ffc24d', '#5a3a10', '🎫'],
    ['PHÒNG CHỜ', '#38a9a8', '#fff', '⏰'], ['HÀNH LÝ', '#e58b2c', '#fff', '🧳'], ['BỆNH VIỆN GẤU BÔNG', '#ff7fa8', '#fff', '🧸'], ['PHÒNG MỔ', '#4aa3d8', '#fff', '🩺'],
    ['X-QUANG', '#6a5fb8', '#fff', '🦴'], ['KHO THUỐC', '#3f9d7a', '#fff', '💊'], ['KHO GẤU', '#c9794a', '#fff7e6', '🐻'], ['PHÒNG CHƠI', '#ffd34d', '#7a4a1e', '🎈']];
  const C1 = [['CÀ PHÊ PUM', '#7a4a34', '#fff1d8', '☕'], ['TIỆM ĐỒ CHƠI', '#ff6f91', '#fff', '🧸'], ['BÁNH MÌ NÓNG', '#e58b2c', '#fff6df', '🥖'], ['TIỆM HOA', '#5fae78', '#fffbe9', '🌷'],
    ['ĐỘI XANH', '#3f8cff', '#fff', '🚩'], ['ĐỘI ĐỎ', '#ff5a6e', '#fff', '🚩'], ['KEM MÁT LẠNH', '#49c1c9', '#fff', '🍦'], ['NGÃ TƯ NHÀ PUM', '#6a5fb8', '#fff', '🐷'],
    ['Hôm nay có trà đào', '#38474f', '#fdf3d7', '🍑'], ['Mỗi ngày một quả cà rốt', '#ffd766', '#7a4a1e', '🥕'], ['Dưa hấu: đừng ném lung tung!', '#ff8fa8', '#fff', '🍉'], ['Tìm mèo lạc', '#fff3dc', '#7a4a34', '🐱'],
    ['HẺM SAU', '#5d6fae', '#fff', '➡️'], ['SÂN THƯỢNG', '#d2678b', '#fff', '⬆️'], ['TẠP HOÁ', '#8c6fd1', '#fff', '🧃'], ['HIỆU SÁCH', '#c9794a', '#fff7e6', '📚']];
  await p.setContent(`<style>@font-face{font-family:B;src:url(data:font/ttf;base64,${font});font-weight:400 800}*{box-sizing:border-box}body{margin:0;display:grid;grid-template:repeat(4,256px)/repeat(4,512px);font:800 58px/1.05 B}div{display:flex;align-items:center;justify-content:center;gap:14px;text-align:center;padding:16px 26px;border:14px solid rgba(255,255,255,.55);background-image:linear-gradient(rgba(255,255,255,.16),rgba(0,0,0,.1))}i{font:normal 84px "Noto Color Emoji"}.s{font-size:47px}</style>` + ({ 2: C2, 3: C3 }[process.argv[4]] || C1).map(([t, c, f, e]) => `<div class="${t.length > 13 ? 's' : ''}" style="background-color:${c};color:${f}"><i>${e}</i><span>${t}</span></div>`).join(''));
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[2] }); await b.close();
})();
