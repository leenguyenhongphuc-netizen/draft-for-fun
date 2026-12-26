// Vẽ bảng hiệu, áp phích của sân bắn súng: node signs.cjs <ra.png> (lưới 4x4 ô, 2048x1024). Chữ dùng phông Baloo 2 của trang.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2048, height: 1024 } }); const font = fs.readFileSync(process.argv[3]).toString('base64');
  const C = [['CÀ PHÊ PUM', '#7a4a34', '#fff1d8', '☕'], ['TIỆM ĐỒ CHƠI', '#ff6f91', '#fff', '🧸'], ['BÁNH MÌ NÓNG', '#e58b2c', '#fff6df', '🥖'], ['TIỆM HOA', '#5fae78', '#fffbe9', '🌷'],
    ['ĐỘI XANH', '#3f8cff', '#fff', '🚩'], ['ĐỘI ĐỎ', '#ff5a6e', '#fff', '🚩'], ['KEM MÁT LẠNH', '#49c1c9', '#fff', '🍦'], ['NGÃ TƯ NHÀ PUM', '#6a5fb8', '#fff', '🐷'],
    ['Hôm nay có trà đào', '#38474f', '#fdf3d7', '🍑'], ['Mỗi ngày một quả cà rốt', '#ffd766', '#7a4a1e', '🥕'], ['Dưa hấu: đừng ném lung tung!', '#ff8fa8', '#fff', '🍉'], ['Tìm mèo lạc', '#fff3dc', '#7a4a34', '🐱'],
    ['HẺM SAU', '#5d6fae', '#fff', '➡️'], ['SÂN THƯỢNG', '#d2678b', '#fff', '⬆️'], ['TẠP HOÁ', '#8c6fd1', '#fff', '🧃'], ['HIỆU SÁCH', '#c9794a', '#fff7e6', '📚']];
  await p.setContent(`<style>@font-face{font-family:B;src:url(data:font/ttf;base64,${font});font-weight:400 800}*{box-sizing:border-box}body{margin:0;display:grid;grid-template:repeat(4,256px)/repeat(4,512px);font:800 58px/1.05 B}div{display:flex;align-items:center;justify-content:center;gap:14px;text-align:center;padding:16px 26px;border:14px solid rgba(255,255,255,.55);background-image:linear-gradient(rgba(255,255,255,.16),rgba(0,0,0,.1))}i{font:normal 84px "Noto Color Emoji"}.s{font-size:47px}</style>` + C.map(([t, c, f, e]) => `<div class="${t.length > 13 ? 's' : ''}" style="background-color:${c};color:${f}"><i>${e}</i><span>${t}</span></div>`).join(''));
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[2] }); await b.close();
})();
