// Chụp ảnh chọn sân từ chính game: node thumbs.cjs <thư mục ra png> [sân...] (cần máy chủ thử ở localhost:3000)
const { chromium } = require('playwright');
const V = { nga: [-4.9, 3, 5.6, -0.7, -0.08], trai: [-14, 4, 10, -0.8, -0.06], dai: [-26, 5.2, 9.5, -0.42, 0.02], hoc: [13, 3.6, 5.2, -2.62, 0.02], vien: [9, 2.2, 6.4, -2.25, 0.14], pho: [-14.5, 5, 6.4, -0.5, 0.0], ga: [-9, 5, 6.6, -0.55, -0.12], mua: [-13, 6, 0.6, 0.05, -0.12], gau: [-3.4, 1.7, 5.4, -2.45, 0.1], keo: [-15, 6.5, 12, -0.6, -0.12], ruong: [-20, 7, 14, -0.6, -0.12], bay: [-24, 5, 4, -0.55, -0.1], mo: [-24, 9, 16, -0.45, -0.24], bien: [-10.6, 4, -13, 1.15, -0.14], deo: [-26, 7.5, 2, -0.35, -0.02], me: [-20, 8, 15, -0.72, -0.2] };
// vật chạy cho vào ảnh: [hình, xoay, x, y, z]
const XE = { mo: [['tau', 0, -10, 0, 7]], bien: [['thuyen', Math.PI / 2, -5.5, -0.05, -3]], deo: [['cab', 0, -14, 5.25, -8], ['cab', 0, 6, 5.25, 9]] };
(async () => {
  const [, , out, ...ids] = process.argv, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } }); await p.goto('http://localhost:3000/?local=1');
  await p.evaluate(async () => { document.body.innerHTML = ''; const S = await import('./ui/fps3d.js'); window.st = await S.stage(() => {}); document.body.append(st.renderer.domElement); Object.assign(st.renderer.domElement.style, { position: 'fixed', inset: 0 }); st.size(960, 540, 1); });
  for (const id of ids.length ? ids : Object.keys(V)) { await p.evaluate(async ([id, v, xe]) => { if (st.map !== id) await st.area(id); st.fx.n = st.hx.n = 0; st.movers(xe.map(([k, yaw, ...c]) => ({ d: { k, yaw }, c }))); st.view(...v, 0); st.fov(62); st.draw(3, false); await new Promise((r) => requestAnimationFrame(r)); st.draw(3, false); }, [id, V[id], XE[id] || []]); await p.screenshot({ path: `${out}/map_${id}.png` }); }
  await b.close();
})();
