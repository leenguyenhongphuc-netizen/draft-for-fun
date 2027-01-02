// In khối của một sân cho level.py: node scripts/fps3d/khoi.mjs <tên sân> > boxes.json
const P = await import('../../public/game/fps-map.js'), { MAPS } = await import('../../public/game/fps-san.js'), { THU } = await import('../../public/game/fps-thu.js');
const id = process.argv[2]; P.useMap(id); const M = MAPS[id];
console.log(JSON.stringify({ b: P.BOXES, size: [P.XM, P.ZM], nen: M.nen || null, dem: M.dem || 0, thu: THU[id] || null }));
