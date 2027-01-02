// Chụp ảnh bìa các nhân vật zombie từ đúng mô hình trong game: node zicons.cjs <địa chỉ web> <thư mục ra>
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 400, height: 400 } }); p.on('pageerror', (e) => console.log(e.message)); await p.goto(process.argv[2] + '/?local=1');
  const d = await p.evaluate(async () => {
    const T = await import('three'), { stage } = await import('/ui/fps3d.js'), { ZCH } = await import('/game/fps.js'), s = await stage(), r = s.renderer, out = {};
    const H = { pum: 'heo', yta: 'meo', huy: 'gau', khoi: 'coc', hat: 'vit' };
    for (const k in ZCH) { const sc = new T.Scene(), u = s.unit(H[k], 2, [0.9, 1, 0.5], ['', ZCH[k].ar?.[1] || '', ZCH[k].ar?.[0] || '']); u.mat.uniforms.zo.value = 1; u.mat.uniforms.sun.value.set(0.5, 0.6, 0.7); u.gun('zc'); sc.add(u.g); u.g.position.set(0, 0, 0); u.g.rotation.y = -0.4; const top = k === 'khoi' ? 2.3 : k === 'huy' ? 2.2 : 1.95, h = top - 0.5, c = new T.OrthographicCamera(-h / 2, h / 2, h / 2, -h / 2, 0.1, 20); c.position.set(0, 0.5 + h / 2, 6); r.setPixelRatio(1); r.setSize(320, 320, false); r.setClearColor(0, 0); r.clear(); r.render(sc, c); const q = document.createElement('canvas'); q.width = q.height = 160; const g = q.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(r.domElement, 0, 0, 160, 160); out[k] = q.toDataURL('image/webp', 0.9); }
    return out;
  });
  for (const k in d) fs.writeFileSync(`${process.argv[3]}/w_${k}.webp`, Buffer.from(d[k].split(',')[1], 'base64')); await b.close();
})();
