import { test } from 'node:test';
import assert from 'node:assert/strict';
import { XiDachRoom, judge, scoreHand } from '../public/game/xidach.js';
import { BaiCaoRoom, judgeCao } from '../public/game/baicao.js';
import { CaNguaRoom, FINISH } from '../public/game/cangua.js';

const c = (r, s = 0) => r * 4 + s; // r: 0='3' … 7='10', 8=J, 9=Q, 10=K, 11=A, 12='2'
const hooks = () => ({ emitState() {}, emitEvent() {}, getCoins: () => 1000, addCoins() {} });

test('xì dách: tính điểm và phân loại', () => {
  assert.equal(judge([c(11), c(11, 1)]).kind, 'xiban');
  assert.equal(judge([c(11), c(9)]).kind, 'xidach');
  assert.equal(scoreHand([c(11), c(5)]), 19);           // A + 8 = 11 + 8
  assert.equal(scoreHand([c(11), c(5), c(7)]), 19);     // 3 lá: A = 1 -> 1+8+10
  assert.equal(scoreHand([c(11), c(0), c(1)]), 17);     // A=10 + 3 + 4
  assert.equal(judge([c(7), c(8), c(0)]).kind, 'quac'); // 10+10+3
  assert.equal(judge([c(12), c(12, 1), c(0), c(0, 1), c(1)]).kind, 'ngulinh'); // 2+2+3+3+4 = 14
});

test('bài cào: điểm', () => {
  assert.equal(judgeCao([c(8), c(9), c(10)]).kind, 'batay');
  assert.equal(judgeCao([c(11), c(12), c(6)]).power, 2); // A + 2 + 9 = 12 -> 2
  assert.equal(judgeCao([c(7), c(8), c(9)]).power, 0);
});

async function playOut(Room, rounds, step) {
  const r = new Room({ code: 'T', name: 't', theme: 'candy', isPublic: false, hooks: hooks() });
  for (let i = 0; i < 4; i++) r.addBot();
  for (let k = 0; k < rounds; k++) {
    assert.equal(r.start(), null);
    let guard = 0;
    while (r.state === 'playing' && guard++ < 5000) step(r);
    assert.equal(r.state, 'ended', 'ván phải kết thúc');
    const sum = r.results.reduce((a, x) => a + x.delta, 0);
    assert.ok(Math.abs(sum) < 0.01, 'tổng tiền một ván phải bằng 0, đang là ' + sum);
  }
  r.destroy();
  return r;
}

test('xì dách: bot chơi 50 ván, nhà cái xoay vòng', async () => {
  const dealers = new Set();
  await playOut(XiDachRoom, 50, (r) => { dealers.add(r.g.dealer); r.autoMove(r.g.turn); });
  assert.ok(dealers.size >= 3);
});

test('bài cào: bot chơi 50 ván', async () => {
  await playOut(BaiCaoRoom, 50, (r) => { r.showdown(); });
});

test('cá ngựa: bot chơi 5 ván tới khi có người về đủ 4 ngựa', async () => {
  const r = await playOut(CaNguaRoom, 5, (room) => {
    const g = room.g;
    if (g.phase === 'wait') { room.clearTimer('turn'); room.endTurn(g.dice === 6 || g.dice === 1); return; }
    room.autoMove(g.turn);
  });
  assert.ok(r.g.horses.some((hs) => hs.every((x) => x === FINISH)));
});

import { TyPhuRoom } from '../public/game/typhu.js';
import { LoToRoom, makeTicket, ticketKinh } from '../public/game/loto.js';
import { CELLS, cellXY } from '../public/game/typhu-map.js';

test('tỷ phú: bản đồ 28 ô, vị trí không trùng', () => {
  assert.equal(CELLS.length, 28);
  const seen = new Set(CELLS.map((_, i) => cellXY(i).join(',')));
  assert.equal(seen.size, 28);
});

test('tỷ phú: bot chơi 10 ván tới khi hết vòng hoặc phá sản', async () => {
  await playOut(TyPhuRoom, 10, (r) => {
    const g = r.g;
    if (g.phase === 'moving') { r.clearTimer('turn'); if (g.moveTarget != null) { r.completeMove(g.turn); r.clearTimer('turn'); } r.land(g.turn); return; }
    r.autoMove(g.turn);
  });
});

test('lô tô: vé đúng 3 hàng × 5 số, số đúng cột', () => {
  for (let k = 0; k < 200; k++) {
    const t = makeTicket();
    t.forEach((row) => {
      assert.equal(row.filter((n) => n != null).length, 5);
      row.forEach((n, c) => { if (n != null) { assert.ok(n >= (c === 0 ? 1 : c * 10) && n <= (c === 8 ? 90 : c * 10 + 9)); } });
    });
    const nums = t.flat().filter((n) => n != null);
    assert.equal(new Set(nums).size, 15);
  }
});

test('lô tô: một vòng có người kinh, tiền vé chia đúng (tổng bằng 0)', () => {
  const r = new LoToRoom({ code: 'L', name: 'l', theme: 'candy', isPublic: false, hooks: hooks() });
  try {
  for (let i = 0; i < 6; i++) r.addBot();
  assert.equal(r.seats.length, 10);
  r.start();
  for (let s = 0; s < 6; s++) { r.action(s, { a: 'buy' }); if (s % 2) r.action(s, { a: 'buy' }); }
  while (r.g.tickets[0].length < 3) assert.equal(r.action(0, { a: 'buy' }), null);
  assert.ok(r.action(0, { a: 'buy' }));          // vé thứ 4 bị từ chối
  r.startCalling();
  let guard = 0;
  while (r.g.phase === 'call' && guard++ < 95) { r.callNext(); if (r.g.claimAt) r.settle(); }
  assert.equal(r.g.phase, 'win');
  const called = new Set(r.g.called);
  assert.ok(r.g.winners.seats.length >= 1);
  r.g.winners.seats.forEach((s) => assert.ok(r.g.tickets[s].some((t) => ticketKinh(t, called))));
  const sum = r.g.winners.rows.reduce((a, x) => a + x.delta, 0);
  assert.ok(Math.abs(sum) < 0.01);
  } finally { r.destroy(); }
});

import { PokerRoom, bestHand, cmpHand } from '../public/game/poker.js';
import { CaroRoom, winLine, N as CN } from '../public/game/caro.js';

test('poker: so bài', () => {
  // c(r,s): r 0='3'…11='A',12='2'
  const royal = bestHand([c(7, 3), c(8, 3), c(9, 3), c(10, 3), c(11, 3), c(0, 0), c(1, 1)]);
  assert.equal(royal.score[0], 8);
  const wheel = bestHand([c(11, 0), c(12, 1), c(0, 2), c(1, 3), c(2, 0), c(9, 1), c(8, 2)]);
  assert.deepEqual(wheel.score, [4, 5]);
  const full = bestHand([c(5, 0), c(5, 1), c(5, 2), c(9, 0), c(9, 1), c(0, 3), c(2, 2)]);
  assert.equal(full.score[0], 6);
  const twoPair = bestHand([c(5, 0), c(5, 1), c(9, 2), c(9, 0), c(11, 1), c(0, 3), c(2, 2)]);
  assert.ok(cmpHand(full.score, twoPair.score) > 0);
});

test('poker: bot chơi 60 ván, tổng chip luôn bằng 0', async () => {
  await playOut(PokerRoom, 60, (r) => {
    const g = r.g;
    if (g.turn == null) { r.clearTimer('turn'); r.finishHand(); return; }
    r.botMove(g.turn);
  });
});

test('caro: 5 quân thắng, bị chặn 2 đầu thì không', () => {
  const b = new Array(CN * CN).fill(0);
  for (let x = 3; x < 8; x++) b[7 * CN + x] = 1;
  assert.ok(winLine(b, 5, 7, true));
  b[7 * CN + 2] = 2; b[7 * CN + 8] = 2;
  assert.equal(winLine(b, 5, 7, true), null);
  assert.ok(winLine(b, 5, 7, false));
});

test('caro: 2 bot đánh tới khi có kết quả', async () => {
  const r = new CaroRoom({ code: 'C', name: 'c', theme: 'candy', isPublic: false, hooks: hooks() });
  r.addBot(); r.addBot();
  assert.equal(r.seats.length, 2);
  for (let k = 0; k < 5; k++) {
    r.start();
    let guard = 0;
    while (r.state === 'playing' && guard++ < 300) r.botMove(r.g.turn);
    assert.equal(r.state, 'ended');
    assert.equal(r.results.reduce((a, x) => a + x.delta, 0), 0);
  }
  r.destroy();
});

import { BauCuaRoom, TaiXiuRoom, settle } from '../public/game/dicebet.js';

test('bầu cua / tài xỉu: tính tiền', () => {
  // xúc xắc 1..6 = nai, bầu, gà, cá, cua, tôm
  assert.equal(settle('baucua', { cua: 2 }, [5, 5, 1]), 4);   // ra 2 con cua -> ăn 2 lần
  assert.equal(settle('baucua', { tom: 3 }, [1, 2, 3]), -3);
  assert.equal(settle('baucua', { nai: 1, ga: 1 }, [1, 4, 4]), 0);
  assert.equal(settle('taixiu', { tai: 5 }, [6, 5, 1]), 5);   // 12 = tài
  assert.equal(settle('taixiu', { xiu: 2 }, [6, 5, 1]), -2);
  assert.equal(settle('taixiu', { tai: 3 }, [4, 4, 4]), -3);  // bộ ba: nhà cái ăn
});

for (const [name, R] of [['bầu cua', BauCuaRoom], ['tài xỉu', TaiXiuRoom]]) {
  test(`${name}: 6 bot, 20 ván, nhà cái xoay vòng, tổng bằng 0`, () => {
    const r = new R({ code: 'D', name: 'd', theme: 'candy', isPublic: false, hooks: hooks() });
    for (let i = 0; i < 6; i++) r.addBot();
    const dealers = new Set();
    for (let k = 0; k < 20; k++) {
      r.start();
      dealers.add(r.g.dealer);
      r.seats.forEach((p, s) => { if (s !== r.g.dealer) r.botBet(s); });
      if (r.g.phase === 'bet') r.shake();
      r.ready(); r.open(); r.clearTimer('fin');
      r.finish(r.pendingRows);
      assert.equal(r.state, 'ended');
      assert.ok(Math.abs(r.results.reduce((a, x) => a + x.delta, 0)) < 0.01);
    }
    assert.ok(dealers.size >= 5);
    r.destroy();
  });
}

test('bầu cua: cược tối đa theo xu đang có', () => {
  const coins = { me: 35 };
  const r = new BauCuaRoom({ code: 'X', name: 'x', theme: 'candy', isPublic: false, hooks: { ...hooks(), getCoins: (id) => coins[id] ?? 1000 } });
  r.join({ id: 'host', name: 'H', avatar: '🐱' }); r.join({ id: 'me', name: 'M', avatar: '🐶' });
  r.start(); r.destroy();
  const me = r.seatOf('me') === r.g.dealer ? r.seatOf('host') : r.seatOf('me');
  if (r.seats[me].id === 'me') {
    assert.equal(r.action(me, { a: 'bet', on: 'cua', amt: 2 }), null);
    assert.ok(r.action(me, { a: 'bet', on: 'cua', amt: 2 }));   // 35 xu = 3 phần, đã 2 -> thêm 2 bị chặn
    assert.equal(r.action(me, { a: 'bet', on: 'tom', amt: 1 }), null);
  }
  r.destroy();
});

import { SpinRoom, SEGMENTS } from '../public/game/spin.js';

test('vòng quay: lần lượt quay, làm xong được sao', () => {
  const r = new SpinRoom({ code: 'S', name: 's', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'host', name: 'H', avatar: '🐱' }); r.addBot(); r.addBot();
  assert.equal(r.start(), null);
  const order = [];
  for (let k = 0; k < 6; k++) {
    const s = r.g.turn; order.push(s);
    assert.ok(r.action((s + 1) % 3, { a: 'spin' }));       // chưa tới lượt
    assert.equal(r.action(s, { a: 'spin' }), null);
    assert.equal(r.g.phase, 'spinning');
    assert.ok(SEGMENTS[r.g.seg].list.includes(r.g.text));
    r.g.phase = 'task'; r.clearTimer('phase');
    r.action(s, { a: 'done' });
    assert.equal(r.g.stars[r.seats[s].id] >= 1, true);
  }
  assert.deepEqual(order, [0, 1, 2, 0, 1, 2]);
  r.destroy();
});


import { DuoiHinhRoom, PUZZLES, isRight, maskAnswer } from '../public/game/duoihinh.js';
import { DuaThuRoom, makeRace, progressAt, ANIMALS } from '../public/game/duathu.js';

test('đuổi hình bắt chữ: so đáp án không dấu, gợi ý, chấm điểm', () => {
  const p = ['🐟 ➡️ 🐉', 'cá chép hoá rồng', 'Thành ngữ'];
  assert.ok(isRight('Cá chép hóa rồng', p));
  assert.ok(isRight('ca chep hoa rong', p));
  assert.ok(!isRight('cá chép', p));
  assert.equal(maskAnswer('lì xì', 0, [0, 1, 3, 4]), '__ __');
  assert.ok(PUZZLES.every((x) => x[0] && x[1] && x[2]));
  assert.ok(PUZZLES.length >= 999, 'kho phải có ít nhất 999 câu, đang có ' + PUZZLES.length);
  assert.equal(new Set(PUZZLES.map((x) => x[1])).size, PUZZLES.length);
  const r = new DuoiHinhRoom({ code: 'D', name: 'd', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'host', name: 'H', avatar: '🐱' }); r.join({ id: 'b', name: 'B', avatar: '🐶' });
  r.start(); r.destroy();
  const ans = PUZZLES[r.g.list[0]][1];
  r.action(1, { a: 'guess', text: 'sai bét' });
  assert.equal(r.g.feed[0].ok, false);
  r.action(1, { a: 'guess', text: ans }); r.action(0, { a: 'guess', text: ans });
  assert.equal(r.g.score.b, 6); assert.equal(r.g.score.host, 5); // người đầu +5 (+1 chưa gợi ý), người sau +4 (+1)
  r.destroy();
  while (r.state === 'playing') { r.reveal(); r.destroy(); r.next(); r.destroy(); }
  assert.equal(r.state, 'ended');
  assert.equal(r.results[0].seat, 1);
});

test('đua thú: đường chạy hợp lệ, chọn thú, người có thú về trước ăn hũ', () => {
  const race = makeRace(ANIMALS.length);
  race.forEach((x) => { assert.equal(progressAt(x, 0), 0); assert.equal(progressAt(x, x.T), 1); assert.ok(progressAt(x, x.T / 2) > 0 && progressAt(x, x.T / 2) < 1); });
  for (let k = 0; k < 10; k++) {
    const r = new DuaThuRoom({ code: 'R', name: 'r', theme: 'candy', isPublic: false, hooks: hooks() });
    r.join({ id: 'host', name: 'H', avatar: '🐱' }); r.addBot(); r.addBot();
    r.start(); r.destroy();
    assert.equal(r.action(0, { a: 'pick', i: 3 }), null);
    assert.ok(r.action(1, { a: 'pick', i: 3 }));              // con này có người chọn rồi
    r.go(); r.destroy();
    assert.equal(Object.keys(r.g.pick).length, 3);
    r.settle();
    assert.equal(r.state, 'ended');
    const sum = r.results.reduce((a, x) => a + x.delta, 0);
    assert.ok(Math.abs(sum) < 0.01);
    const best = r.results.find((x) => x.rank === 1);
    const firstOwned = r.g.order.find((i) => Object.values(r.g.pick).includes(i));
    assert.equal(r.g.pick[best.seat], firstOwned);
    assert.equal(best.parts, 1);
    assert.deepEqual(r.results.map((x) => x.parts).sort(), [-1, 0, 1]);
  }
});


import { ITEMS, cleanCos, ALL_AVATARS, ALL_ACCS } from '../public/shop.js';
test('cửa hàng: mã món không trùng, làm sạch đồ đang dùng', () => {
  assert.equal(new Set(ITEMS.map((x) => x.id)).size, ITEMS.length);
  assert.ok(ITEMS.every((x) => (x.price > 0 || x.id === 'face:classic') && x.name && x.icon));
  assert.deepEqual(cleanCos({ back: 'gold', title: 'than', win: 'dragon', room: 'castle', hack: 1 }), { back: 'gold', title: 'than', win: 'dragon', room: 'castle' });
  assert.deepEqual(cleanCos({ back: 'xx', title: '<b>', room: 'A B' }), {});
  assert.ok(ALL_AVATARS.includes('🦄') && ALL_ACCS.includes('💎'));
});

import { NoiTuRoom, checkWord, norm, loadDict, canon } from '../public/game/noitu.js';
import { WORDS } from '../public/game/noitu-data.js';
test('nối từ: luật kiểm tra từ', () => {
  const used = new Set([norm('con cá')]);
  assert.equal(checkWord('cá vàng', 'cá', used), null);
  assert.ok(checkWord('ca vang', 'cá', used));                    // thiếu dấu: không được
  assert.ok(checkWord('cà phê', 'cá', used));                     // khác dấu: không được
  assert.ok(checkWord('bò vàng', 'cá', used));                    // sai chữ đầu
  assert.equal(checkWord('thư viện', 'thư', used), null);
  assert.ok(checkWord('thụ động', 'thư', used));                  // 'thụ' ≠ 'thư'
  assert.ok(checkWord('viện bảo', 'viên', used));                 // 'viện' ≠ 'viên'
  assert.ok(checkWord('con cá', 'con', used));                    // đã dùng
  assert.ok(checkWord('cá', 'cá', used));                         // thiếu chữ
  assert.ok(checkWord('cá vàng1', 'cá', used));                   // có số
  assert.ok(WORDS.length > 150);
});
test('nối từ: 4 bot chơi đến hết, còn đúng 1 người có mạng', () => {
  for (let k = 0; k < 15; k++) {
    const r = new NoiTuRoom({ code: 'N', name: 'n', theme: 'candy', isPublic: false, hooks: hooks() });
    r.join({ id: 'host', name: 'H', avatar: '🐱' }); r.addBot(); r.addBot(); r.addBot();
    assert.equal(r.start(), null);
    r.destroy();
    let guard = 0;
    while (r.state === 'playing' && guard++ < 500) {
      const g = r.g; const seat = g.turn;
      if (g.phase !== 'turn') break;
      r.botPlay(seat);
      if (r.state === 'playing' && r.g.turn === seat && r.g.phase === 'turn') r.lose(seat, 'test');
    }
    assert.equal(r.state, 'ended');
    assert.equal(r.results[0].rank, 1);
  }
});

test('nối từ: kiểm tra từ điển và số chữ theo luật phòng', async () => {
  await loadDict();
  const { WORDS: _w } = await import('../public/game/noitu-data.js');
  const D = (await import('../public/game/noitu.js')).__dict();
  const used = new Set();
  assert.equal(checkWord('điên khùng', 'điên', used, 2, D), null);
  assert.equal(checkWord('khùng điên', 'khùng', used, 2, D, false), null);   // luật thoáng: đúng chính tả là được
  assert.ok(checkWord('khùng điên', 'khùng', used, 2, D, true));      // mặc định: phải có trong từ điển
  assert.ok(checkWord('giặc đồ', 'giặc', used, 2, D, true));          // giặc đồ ≠ giặt đồ
  assert.ok(checkWord('đẽ con', 'đẽ', used, 2, D, true));
  assert.ok(checkWord('hước hát', 'hước', used, 2, D, true));
  assert.equal(checkWord('sóc trăng', 'sóc', used, 2, D, true), null);
  assert.ok(checkWord('sóc xyzq', 'sóc', used, 2, D, false));                // sai chính tả
  assert.equal(checkWord('sóc con', 'sóc', used, 2, D, false), null);
  assert.ok(checkWord('điên khùng khùng', 'điên', used, 2, D));       // sai số chữ
  assert.equal(checkWord('hồn lìa khỏi xác', 'hồn', used, 4, D), null);
  assert.ok(checkWord('hồn lìa khỏi xác', 'hồn', used, 3, D));
  assert.equal(checkWord('hồn lìa khỏi xác', 'hồn', used, 0, D), null);
  assert.equal(canon('hoà bình'), canon('hòa bình'));
  assert.equal(checkWord('hoả hoạn', 'hỏa', used, 2, D, true), null);     // kiểu bỏ dấu cũ/mới đều được
  assert.equal(checkWord('hỏa tốc', 'hoả', used, 2, D, true), null);
});
for (const len of [3, 4, 0]) {
  test(`nối từ: bot chơi luật ${len || 'tự do'} chữ`, async () => {
    await loadDict();
    const r = new NoiTuRoom({ code: 'N', name: 'n', theme: 'candy', isPublic: false, hooks: hooks() });
    r.join({ id: 'host', name: 'H', avatar: '🐱' }); r.addBot(); r.addBot();
    r.setSettings({ ntLen: len });
    assert.equal(r.start(), null);
    r.destroy();
    for (let i = 0; i < 30 && r.state === 'playing'; i++) {
      const seat = r.g.turn; r.botPlay(seat);
      if (r.state === 'playing' && r.g.turn === seat) r.lose(seat, 'test');
    }
    const used = r.g ? r.g.log.filter((l) => l.seat >= 0).map((l) => l.text.split(' ').length) : [];
    if (len) assert.ok(used.every((n) => n === len), JSON.stringify(used));
    r.destroy();
  });
}


import { HippoRoom, makeCourse, MAPS, BIOMES, blowAngle, seatAngle, countMs } from '../public/game/hippo.js';
test('phao heo: 8 hành trình dài ghép nhiều vùng, sông cố định theo hạt giống', () => {
  assert.equal(MAPS.length, 8);
  assert.equal(BIOMES.length, 10);
  assert.equal(MAPS[0].zones.length, 8);                       // hành trình đầu gộp đủ 8 vùng
  MAPS.forEach((m, k) => {
    const a = makeCourse(k, 42, 4), b = makeCourse(k, 42, 4);
    assert.deepEqual(a.obs, b.obs);
    assert.equal(a.px.length, a.total + 1);
    assert.equal(a.zones.length, m.zones.length);
    assert.equal(a.cps.length, m.zones.length - 1);            // mỗi ranh giới vùng một checkpoint
    assert.ok(a.obs.length >= 20 && a.L >= 1000 && a.time >= 300, `hành trình ${k} phải dài`);
    assert.ok(Math.abs(a.at(10).x - a.px[10]) < 1e-6);
  });
  // Vùng sau hẹp hơn vùng đầu, bề rộng đổi mượt ở ranh giới
  const c = makeCourse(0, 7, 4);
  assert.ok(c.half(c.zones[7].s0 + 40) < c.half(40));
  const bd = c.zones[0].s1;
  assert.ok(Math.abs(c.half(bd - 12) - c.half(bd + 12)) < c.half(bd - 12));
  // heo số 0 ngồi phía sau phao lúc xuất phát: xì thì phao đi tới (hướng đẩy ~ +x)
  const b0 = blowAngle(0, 4, 0);
  assert.ok(-Math.cos(b0) > 0.7);
  assert.ok(seatAngle(1, 4) !== seatAngle(0, 4));
  assert.ok(countMs(4) > countMs(2));                          // đủ thời gian cho từng heo nhảy lên phao
});
test('phao heo: bot cả đội đi hết hành trình, thắng thì tự sang hành trình kế', () => {
  let ok = 0; const N = 6;
  for (let k = 0; k < N; k++) {
    const r = new HippoRoom({ code: 'H', name: 'h', theme: 'candy', isPublic: false, hooks: hooks() });
    for (let i = 0; i < 3; i++) r.addBot();
    r.start(); r.destroy(); r.startLoop = () => {};
    r.g.phase = 'race';
    for (let s = 0; s < 16000 && r.state === 'playing'; s++) r.step(0.05);
    if (r.results && r.results[0].rank === 1) { ok++; assert.equal(r.settings.hippoMap, 1); }
    r.destroy();
  }
  assert.ok(ok >= 2, `bot về đích ${ok}/${N}`);
});
test('phao heo: hành trình cuối thắng thì không vượt quá', () => {
  const r = new HippoRoom({ code: 'H', name: 'h', theme: 'candy', isPublic: false, hooks: hooks() });
  for (let i = 0; i < 2; i++) r.addBot();
  r.settings = { ...r.settings, hippoMap: MAPS.length - 1 };
  r.start(); r.destroy(); r.startLoop = () => {};
  r.g.phase = 'race'; r.g.bots = {};
  r.g.si = r.g.course.L - 1;
  const R = r.g.raft, p = r.g.course.at(r.g.course.L + 1); R.x = p.x; R.y = p.y;
  r.step(0.05);
  assert.equal(r.results[0].rank, 1);
  assert.equal(r.settings.hippoMap, MAPS.length - 1);
  r.destroy();
});
test('phao heo: xì lệch tâm làm phao quay', () => {
  const r = new HippoRoom({ code: 'H', name: 'h', theme: 'candy', isPublic: false, hooks: hooks() });
  for (let i = 0; i < 4; i++) r.addBot();
  r.start(); r.destroy(); r.startLoop = () => {};
  r.g.bots = {}; r.g.phase = 'race';
  assert.equal(r.g.raft.om, 0);
  for (let k = 0; k < 20; k++) { r.puff(r.g.order[0]); r.step(0.05); }
  assert.ok(Math.abs(r.g.raft.om) > 0.2, 'phao phải quay');
  r.destroy();
});

import * as CH from '../public/game/chess.js';
import * as XQ from '../public/game/xiangqi.js';
import { SnakeRoom, COLS, cellOf } from '../public/game/snake.js';
const perft = (M, st, d) => (d === 0 ? 1 : M.legal(st).reduce((a, m) => a + perft(M, M.apply(st, m), d - 1), 0));
const fenSt = (f) => { const [pl, t, c, ep] = f.split(' '); const b = []; for (const ch of pl) { if (ch === '/') continue; if (ch >= '1' && ch <= '8') for (let k = 0; k < +ch; k++) b.push(''); else b.push(ch); } return { b, t, c: c === '-' ? '' : c, ep: ep === '-' ? -1 : 'abcdefgh'.indexOf(ep[0]) + (8 - +ep[1]) * 8, hm: 0, fm: 1 }; };
const sq = (n) => 'abcdefgh'.indexOf(n[0]) + (8 - +n[1]) * 8;

test('cờ vua: số nước đi chuẩn (perft) gồm nhập thành, bắt tốt qua đường, phong cấp', () => {
  assert.equal(perft(CH, CH.startState(), 3), 8902);
  assert.equal(perft(CH, fenSt('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -'), 2), 2039);
});
test('cờ vua: chiếu hết kiểu "cờ thủ" trong 4 nước và hoà do hết nước đi', () => {
  let st = CH.startState();
  for (const [a, b] of [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']]) {
    const m = CH.legal(st).find((x) => x.f === sq(a) && x.t === sq(b)); assert.ok(m, `${a}${b}`); st = CH.apply(st, m);
  }
  assert.equal(CH.status(st), 'mate');
  assert.equal(CH.status(fenSt('7k/5Q2/6K1/8/8/8/8/8 b - -')), 'stale');
  assert.equal(CH.status(fenSt('8/8/8/4k3/8/8/8/K7 w - -')), 'material');
});
test('cờ vua: bot đi được nước hợp lệ; phòng nhận nước đi và từ chối nước sai', () => {
  const mv = CH.botMove(CH.startState(), 60);
  assert.ok(CH.legal(CH.startState()).some((x) => x.f === mv.f && x.t === mv.t));
  const r = new CH.ChessRoom({ code: 'C', name: 'c', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'a', name: 'A', avatar: '🐱' }); r.addBot();
  assert.equal(r.start(), null); r.destroy();
  const white = r.g.white; assert.equal(r.turnSeat(), white);
  assert.ok(r.action(white, { a: 'move', from: sq('e2'), to: sq('e5') }));          // không hợp lệ
  assert.equal(r.action(white, { a: 'move', from: sq('e2'), to: sq('e4') }), null);
  assert.equal(r.turnSeat(), 1 - white);
  r.destroy();
});
test('cờ tướng: số nước đi chuẩn (perft), Tướng đối mặt là bị chiếu', () => {
  assert.equal(perft(XQ, XQ.startState(), 2), 1920);
  assert.equal(XQ.legal(XQ.startState()).length, 44);
  const b = new Array(90).fill(''); b[4] = 'k'; b[85] = 'K'; b[40] = 'P';       // hai tướng cùng cột, giữa có tốt đỏ
  assert.equal(XQ.inCheck({ b, t: 'r', hm: 0 }, true), false);
  b[40] = ''; assert.equal(XQ.inCheck({ b, t: 'r', hm: 0 }, true), true);
  // quân tốt không được đi lùi / ngang trước khi qua sông; Pháo cần ngòi
  const st = XQ.startState();
  const pm = XQ.legal(st).filter((m) => m.f === 6 * 9);
  assert.deepEqual(pm.map((m) => m.t), [5 * 9]);
  const cm = XQ.legal(st).filter((m) => m.f === 7 * 9 + 1 && st.b[m.t]);
  assert.deepEqual(cm.map((m) => m.t).sort(), [1].sort());                         // Pháo đỏ nhảy qua Mã ăn Mã đen ở cột 1
});
test('cờ tướng: bot và phòng chơi chạy được', () => {
  const m = XQ.botMove(XQ.startState(), 60); assert.ok(m);
  const r = new XQ.XiangqiRoom({ code: 'X', name: 'x', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'a', name: 'A', avatar: '🐱' }); r.addBot();
  assert.equal(r.start(), null); r.destroy();
  assert.ok(r.action(r.turnSeat(), { a: 'move', from: 0, to: 80 }));
  const mv = XQ.legal(r.g.st)[0];
  assert.equal(r.action(r.turnSeat(), { a: 'move', from: mv.f, to: mv.t }), null);
  r.destroy();
});
test('cờ tướng: lặp lại thế cờ 3 lần thì hoà (không chiếu), không chơi mãi', () => {
  const r = new XQ.XiangqiRoom({ code: 'X', name: 'x', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'a', name: 'A', avatar: '🐱' }); r.addBot();
  assert.equal(r.start(), null); r.destroy();
  const st = r.g.st;
  const redMv = XQ.legal(st).find((m) => m.f === 9 * 9 + 1);            // Mã đỏ ra
  assert.equal(r.action(r.turnSeat(), { a: 'move', from: redMv.f, to: redMv.t }), null); r.destroy();
  const blkMv = XQ.legal(r.g.st).find((m) => m.f === 1);               // Mã đen ra
  assert.equal(r.action(r.turnSeat(), { a: 'move', from: blkMv.f, to: blkMv.t }), null); r.destroy();
  for (let i = 0; i < 2 && r.state === 'playing'; i++) {
    for (const [f, t] of [[redMv.t, redMv.f], [blkMv.t, blkMv.f], [redMv.f, redMv.t], [blkMv.f, blkMv.t]]) {
      if (r.state !== 'playing') break;
      assert.equal(r.action(r.turnSeat(), { a: 'move', from: f, to: t }), null); r.destroy();
    }
  }
  assert.notEqual(r.state, 'playing', 'ván phải kết thúc khi lặp 3 lần');
  assert.ok(r.results.every((x) => x.rank === 1 || x.rank === 2) && /lặp lại/.test(JSON.stringify(r.results)));
  r.destroy();
});
test('rắn: ăn mồi thì dài ra, đụng tường thì chết, bot chơi hết ván', () => {
  const r = new SnakeRoom({ code: 'S', name: 's', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'a', name: 'A', avatar: '🐱' }); r.addBot();
  assert.equal(r.start(), null); r.destroy(); r.startLoop = () => {};
  r.g.phase = 'run';
  const me = r.g.sn[0]; r.g.bots = {};
  const head = me.body[0], hx = head % COLS, hy = (head / COLS) | 0;
  const ahead = cellOf(hx + [0, 1, 0, -1][me.dir], hy + [-1, 0, 1, 0][me.dir]);
  r.g.food = [{ i: ahead, k: 'coin' }]; const len = me.body.length;
  r.step();
  assert.equal(me.score, 30);
  for (let k = 0; k < 4; k++) r.step();
  assert.ok(me.alive ? me.body.length >= len + 3 : true);
  // đâm tường
  me.alive = true; me.body = [cellOf(0, 5), cellOf(1, 5), cellOf(2, 5)]; me.dir = 3; me.q = []; me.grow = 0;
  r.g.sn[1].alive = true;
  r.step();
  assert.equal(me.alive, false);
  r.destroy();
  const r2 = new SnakeRoom({ code: 'S', name: 's', theme: 'candy', isPublic: false, hooks: hooks() });
  for (let i = 0; i < 3; i++) r2.addBot();
  r2.start(); r2.destroy(); r2.startLoop = () => {}; r2.g.phase = 'run';
  for (let k = 0; k < 3000 && r2.state === 'playing'; k++) r2.step();
  assert.equal(r2.state, 'ended');
  assert.equal(r2.results.length, 3);
  assert.equal(r2.results.reduce((a, x) => a + x.parts, 0), 0);
});
test('cờ vua: đồng hồ trừ giờ, cộng giây bù, hết giờ là thua', async () => {
  const mk = async (Room, clock) => {
    const r = new Room({ code: 'K', name: 'k', theme: 'candy', isPublic: false, hooks: hooks() });
    r.join({ id: 'a', name: 'A', avatar: '🐱' }); r.addBot();
    assert.equal(r.setSettings({ clock }), null);
    assert.equal(r.start(), null);
    return r;
  };
  const r = await mk(CH.ChessRoom, '3+2');
  const w = r.turnSeat();
  assert.equal(r.g.clk[0], 180000);
  r.g.turnAt -= 5000;                                       // giả lập đã nghĩ 5 giây
  assert.equal(r.action(w, { a: 'move', from: sq('e2'), to: sq('e4') }), null);
  assert.ok(Math.abs(r.g.clk[w] - (180000 - 5000 + 2000)) < 300);   // trừ 5s, cộng 2s
  const v = r.viewFor('a');
  assert.equal(v.clock.ms.length, 2); assert.equal(v.clock.inc, 2000);
  r.destroy();
  const r2 = await mk(CH.ChessRoom, '1+0');
  const s = r2.turnSeat();
  r2.g.clk[s] = 5; r2.flag(s);                               // hết giờ
  assert.equal(r2.state, 'ended');
  r2.destroy();
  const r3 = await mk(CH.ChessRoom, 'off');
  assert.equal(r3.g.clk, null); r3.destroy();
});
test('xì dách: nhà cái xét từng người rồi rút thêm, xét hết thì chốt ván', () => {
  let r;
  do {   // bỏ qua ván nhà cái trúng xì dách ngay từ đầu
    r = new XiDachRoom({ code: 'X', name: 'x', theme: 'candy', isPublic: false, hooks: hooks() });
    r.join({ id: 'a', name: 'A', avatar: '🐱' }); r.addBot(); r.addBot();
    assert.equal(r.start(), null);
    if (r.state !== 'playing') r.destroy();
  } while (r.state !== 'playing');
  const g = r.g, d = g.dealer;
  // ép bài: người chơi đã dằn hết, tới lượt nhà cái với 17 điểm
  g.phase = 'dealer'; g.turn = d; g.idx = g.order.length;
  g.hands[d] = [c(5), c(4)]; // 8 + 7 = 15
  const others = [0, 1, 2].filter((x) => x !== d);
  g.hands[others[0]] = [c(7), c(0)];   // 13 điểm
  g.hands[others[1]] = [c(9), c(8)];   // 20 điểm
  g.revealed = [false, false, false, false]; g.settled = {}; g.stood = [true, true, true, true];
  assert.ok(r.action(others[0], { a: 'check', seat: others[1] }));              // người chơi không được xét
  assert.equal(r.action(d, { a: 'check', seat: others[0] }), null);              // 15 nút: xét được, thắng 13
  assert.equal(g.settled[others[0]].parts, -1);                                  // người chơi thua cái
  assert.equal(r.state, 'playing');
  assert.ok(r.action(d, { a: 'check', seat: others[0] }));                       // không xét lại người đã xét
  assert.equal(r.action(d, { a: 'hit' }), null);                                 // vẫn rút thêm được
  assert.equal(r.action(d, { a: 'check', seat: others[1] }) ?? null, null);      // xét người cuối là chốt ván
  assert.equal(r.state, 'ended');
  r.destroy();
});

import { OanQuanRoom, startState as oqStart, play as oqPlay, moves as oqMoves, botMove as oqBot } from '../public/game/oanquan.js';
import { DominoRoom, TILES as DM_TILES, sidesFor, place as dmPlace } from '../public/game/domino.js';
import { TrieuPhuRoom } from '../public/game/trieuphu.js';

test('ô ăn quan: bảo toàn dân + ván đấu bot kết thúc', () => {
  let st = oqStart();
  const total = (x) => x.n.reduce((a, b) => a + b, 0) + (x.q[0] + x.q[6]) * 10 + x.sc[0] + x.sc[1];
  assert.equal(total(st), 70);
  for (let k = 0, ended = false; k < 400 && !ended; k++) {
    const m = oqBot(st, 2);
    assert.ok(m, 'phải còn nước đi');
    const r = oqPlay(st, m.c, m.d, true);
    assert.ok(r.frames.length > 0);
    st = r.st; ended = r.ended;
    assert.equal(total(st), 70, 'tổng dân phải không đổi');
    if (k > 300) break;
  }
});
test('ô ăn quan: phòng chạy tới hết ván với 2 bot', () => {
  const r = new OanQuanRoom({ code: 'O', name: 'o', theme: 'candy', isPublic: false, hooks: hooks() });
  r.addBot(); r.addBot();
  assert.equal(r.start(), null);
  for (let i = 0; i < 400 && r.state === 'playing'; i++) { const s = r.g.st.turn; r.clearTimer('bot'); r.autoMove(s); }
  assert.equal(r.state, 'ended');
  r.destroy();
});
test('domino: nối quân đúng đầu', () => {
  const id = (a, b) => DM_TILES.findIndex((t) => t[0] === Math.min(a, b) && t[1] === Math.max(a, b));
  let ch = dmPlace([], id(6, 6), 'R');
  assert.deepEqual(sidesFor(ch, id(6, 2)), ['L', 'R']);
  assert.deepEqual(sidesFor(ch, id(1, 2)), []);
  ch = dmPlace(ch, id(6, 2), 'R');
  assert.equal(ch[ch.length - 1].b, 2);
  assert.deepEqual(sidesFor(ch, id(2, 3)), ['R']);
});
test('domino: 2–4 người, bot đánh hết ván', () => {
  for (const n of [2, 3, 4]) {
    const r = new DominoRoom({ code: 'D', name: 'd', theme: 'candy', isPublic: false, hooks: hooks() });
    for (let i = 0; i < n; i++) r.addBot();
    assert.equal(r.start(), null);
    let guard = 0;
    while (r.state === 'playing' && guard++ < 600) { r.clearTimer('bot'); r.clearTimer('pass'); r.autoMove(r.g.turn); }
    assert.equal(r.state, 'ended', n + ' người phải kết thúc');
    r.destroy();
  }
});
import { QUESTIONS as TPQ, PRIZES, fallbackOf, securedOf } from '../public/game/trieuphu.js';
test('triệu phú: kho câu hỏi đủ lớn, không trùng, đáp án hợp lệ', () => {
  const seen = new Set(); let n = 0;
  for (const lv of [1, 2, 3]) for (const q of TPQ[lv]) {
    n++;
    assert.equal(q.length, 5, q[0]);
    assert.equal(new Set(q.slice(1)).size, 4, 'đáp án trùng nhau: ' + q[0]);
    assert.ok(!seen.has(q[0]), 'câu trùng: ' + q[0]); seen.add(q[0]);
  }
  assert.ok(n >= 180, 'kho chỉ có ' + n);
});
test('triệu phú: thang tiền, mốc an toàn, dừng cuộc chơi, 4 quyền trợ giúp mỗi quyền một lần', () => {
  assert.equal(PRIZES.length, 15);
  assert.equal(PRIZES[4], 2000000); assert.equal(PRIZES[9], 22000000); assert.equal(PRIZES[14], 150000000);
  assert.equal(fallbackOf(3), 0); assert.equal(fallbackOf(5), 2000000); assert.equal(fallbackOf(12), 22000000);
  assert.equal(securedOf(0), 0); assert.equal(securedOf(7), PRIZES[6]);
  const r = new TrieuPhuRoom({ code: 'P', name: 'p', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'a', name: 'A', avatar: '🐱' });
  assert.equal(r.start(), null);
  r.clearTimer('phase'); r.loadQ();
  let v = r.viewFor('a');
  assert.equal(v.tp.hot, 0); assert.equal(v.tp.right, null, 'không lộ đáp án đúng');
  assert.equal(r.action(0, { a: 'f5' }), null);
  assert.ok(r.action(0, { a: 'f5' }), 'chỉ dùng 50:50 một lần');
  assert.equal(r.viewFor('a').tp.hidden.length, 2);
  assert.equal(r.action(0, { a: 'exp' }), null);
  assert.equal(r.viewFor('a').tp.help.exp.says.length, 3);
  assert.equal(r.action(0, { a: 'call' }), null);       // chỉ một người: người thân mô phỏng
  assert.ok(r.viewFor('a').tp.help.call.ans != null);
  assert.equal(r.action(0, { a: 'aud' }), null);        // không có khán giả thật: tự tính
  r.audDone();
  assert.equal(r.viewFor('a').tp.help.aud.pct.reduce((x, y) => x + y, 0), 100);
  r.destroy();
});
test('triệu phú: trả lời sai rớt về mốc, dừng cuộc chơi giữ tiền, thắng đủ 15 câu', () => {
  const play = (qi, how) => {
    const r = new TrieuPhuRoom({ code: 'P', name: 'p', theme: 'candy', isPublic: false, hooks: hooks() });
    r.join({ id: 'a', name: 'A', avatar: '🐱' });
    r.start(); r.clearTimer('phase'); r.g.run.qi = qi - 1; r.loadQ(); r.clearTimer('phase');
    if (how === 'stop') assert.equal(r.action(0, { a: 'stop' }), null);
    else { const run = r.g.run; const idx = how === 'wrong' ? [0, 1, 2, 3].find((i) => i !== run.right) : run.right; assert.equal(r.action(0, { a: 'pick', i: idx }), null); r.clearTimer('phase'); r.reveal(); r.clearTimer('phase'); r.afterReveal(); }
    r.clearTimer('phase');
    return r;
  };
  let r = play(7, 'wrong'); assert.equal(r.g.prize.a, PRIZES[4]); r.destroy();
  r = play(3, 'wrong'); assert.equal(r.g.prize.a, 0); r.destroy();
  r = play(12, 'stop'); assert.equal(r.g.prize.a, PRIZES[11]); r.destroy();
  r = play(14, 'right'); assert.equal(r.g.prize.a, PRIZES[14]); r.destroy();
});

import { BidaRoom } from '../public/game/bida.js';
import { rack, simulate, W, H } from '../public/game/bida-phys.js';
import { KeoCoRoom, mathQuestion } from '../public/game/keoco.js';
test('bi-a: xếp bi đủ 16 viên, mô phỏng cho cùng kết quả mọi lần chạy', () => {
  const b = rack();
  assert.equal(b.length, 16);
  assert.equal(b[8].id, 8);
  const shot = { dx: 1, dy: 0.03, power: 1 };
  const a = simulate(b, shot), c = simulate(b, shot);
  assert.equal(JSON.stringify(a.final), JSON.stringify(c.final));
  assert.ok(a.steps > 30 && a.steps < 1920);
  a.final.forEach((x) => { if (!x.p) assert.ok(x.x >= 0 && x.x <= W && x.y >= 0 && x.y <= H); });
});
test('bi-a: bot đấu bot (1v1 và 2v2) đánh tới khi ván kết thúc', () => {
  for (const n of [2, 4]) {
    const r = new BidaRoom({ code: 'B', name: 'b', theme: 'candy', isPublic: false, hooks: hooks() });
    r.join({ id: 'a', name: 'A', avatar: '🐱' });
    while (r.playerCount() < n) r.addBot();
    r.seats[0].isBot = true;
    assert.equal(r.start('a'), null);
    let guard = 0;
    while (r.state === 'playing' && guard++ < 500) { r.clearTimer('turn'); r.clearTimer('bot'); r.clearTimer('roll'); if (r.g.phase === 'roll') r.commit(); else r.autoPlay(false); }
    assert.equal(r.state, 'ended', n + ' người phải kết thúc');
    const w = r.results.filter((x) => x.rank === 1).length;
    assert.equal(w, n / 2, 'số người thắng = một đội');
    r.destroy();
  }
});
test('bi-a: không bắn khi chưa tới lượt, đặt bi cái ngoài vạch khai cuộc bị từ chối', () => {
  const r = new BidaRoom({ code: 'B', name: 'b', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'a', name: 'A', avatar: '🐱' }); r.join({ id: 'b', name: 'B', avatar: '🐶' });
  r.start('a');
  const t = r.g.turn, o = 1 - t;
  assert.ok(r.action(o, { a: 'shoot', dx: 1, dy: 0, power: 0.5 }), 'sai lượt');
  assert.ok(r.action(t, { a: 'place', x: W * 0.6, y: H / 2 }), 'khai cuộc chỉ đặt trong vạch');
  assert.equal(r.action(t, { a: 'place', x: W * 0.2, y: H / 2 }), null);
  assert.equal(r.action(t, { a: 'shoot', dx: 1, dy: 0, power: 0.5 }), null);
  assert.equal(r.viewFor('a').bd.phase, 'roll');
  r.destroy();
});
test('kéo co: câu toán hợp lệ, bot chơi hết ván, đội ít người vẫn công bằng', () => {
  for (let r = 0; r < 12; r++) for (let k = 0; k < 20; k++) { const m = mathQuestion(r); assert.ok(Number.isInteger(m.answer) && m.answer >= 0, m.text); }
  const room = new KeoCoRoom({ code: 'K', name: 'k', theme: 'candy', isPublic: false, hooks: hooks() });
  room.join({ id: 'a', name: 'A', avatar: '🐱' }); room.addBot(); room.addBot();
  room.seats[0].isBot = true;
  assert.equal(room.start('a'), null);
  let guard = 0;
  while (room.state === 'playing' && guard++ < 60) {
    room.clearTimer('phase'); Object.keys(room.g.side).forEach((s) => room.clearTimer('bot' + s));
    if (room.g.phase === 'q') { Object.keys(room.g.side).forEach((s) => room.answer(Number(s), room.g.q.right)); room.reveal(); } else room.afterReveal();
  }
  assert.equal(room.state, 'ended');
  assert.ok(room.results.some((x) => x.rank === 1));
  assert.equal(room.viewFor('a').kc.q.opts.length, 4);
  room.destroy();
});

import * as QS from '../public/quests.js';
test('điểm danh + nhiệm vụ: nhận quà một lần/ngày, nhiệm vụ tính tiến độ', () => {
  const mem = {}; const store = { get: (k, d) => mem[k] ?? d, set: (k, v) => { mem[k] = v; } };
  assert.equal(QS.claimCheckin(store).amount, QS.STREAK[0]);
  assert.equal(QS.claimCheckin(store), null);                       // cùng ngày không nhận lại
  mem.daily = { last: '2000-01-01', streak: 3 };                    // bỏ lỡ nhiều ngày → về ngày 1
  assert.equal(QS.claimCheckin(store).day, 0);
  const q = QS.questState(store);
  assert.equal(q.list.length, 3);
  for (let i = 0; i < 6; i++) for (const g of ['tienlen', 'chess', 'duoihinh', 'cangua', 'baucua', 'snake']) QS.recordGame(store, { game: g, won: true });
  q.list.forEach((it) => assert.ok(QS.claimQuest(store, it.id) > 0, it.id));
  assert.equal(QS.claimBonus(store), QS.BONUS);
  assert.equal(QS.claimBonus(store), 0);
});

test('xidach: khôi phục phòng lưu từ bản cũ (thiếu settled) không lỗi', () => {
  const r = new XiDachRoom({ code: 'TEST', name: 't', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'a', name: 'A', avatar: '🐷' }); r.addBot(); r.addBot();
  r.start('a');
  const snap = JSON.parse(JSON.stringify(r.serialize()));
  delete snap.g.settled;
  r.destroy();
  const r2 = XiDachRoom.restore(snap, hooks());
  assert.doesNotThrow(() => r2.viewFor('a'));
  r2.destroy();
});

test('nối từ: từ lạ được cả phòng bỏ phiếu duyệt', async () => {
  await loadDict();
  const r = new NoiTuRoom({ code: 'V', name: 'v', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'a', name: 'A', avatar: '🐱' }); r.join({ id: 'b', name: 'B', avatar: '🐶' });
  assert.equal(r.start('a'), null); r.destroy();
  const g = r.g; const seat = g.turn;
  g.need = 'giặt';
  assert.equal(r.action(seat, { a: 'word', text: 'giặt đồ' }), null);
  assert.equal(r.g.phase, 'vote');
  const other = r.seats.findIndex((p, k) => p && k !== seat);
  r.action(other, { a: 'vote', ok: true });
  assert.equal(r.g.phase, 'turn');
  assert.ok(r.g.used.includes('giat do'));
  // bị bác -> mất mạng
  const s2 = r.g.turn; r.g.need = 'giặc';
  assert.equal(r.action(s2, { a: 'word', text: 'giặc đồ' }), null);
  const o2 = r.seats.findIndex((p, k) => p && k !== s2);
  r.action(o2, { a: 'vote', ok: false });
  assert.equal(r.g.lives[s2], 2);
  r.destroy();
});

test('triệu phú: tiền thưởng được đổi ra xu thật cộng vào người chơi (không bị cân bằng về 0)', () => {
  const got = {};
  const h = { emitState() {}, emitEvent() {}, getCoins: () => 1000, addCoins: (id, d) => { got[id] = (got[id] || 0) + d; } };
  const r = new TrieuPhuRoom({ code: 'P', name: 'p', theme: 'candy', isPublic: false, hooks: h });
  r.join({ id: 'a', name: 'A', avatar: '🐱' });
  r.start(); r.clearTimer('phase'); r.g.run.qi = 11; r.loadQ(); r.clearTimer('phase');
  r.action(0, { a: 'stop' });
  r.clearTimer('phase');
  assert.ok(r.g.prize.a >= PRIZES[9]);
  r.end();
  assert.equal(got.a, r.g.prize.a / 20000);
  assert.ok(got.a > 0);
});

import { Chess4Room, initBoard, movesFrom, genAll, valid, idx as c4idx, N as C4N } from '../public/game/chess4.js';
test('cờ vua 4 người: xếp bàn chữ thập đủ 4 × 16 quân, không quân nào nằm trong góc cụt', () => {
  const b = initBoard();
  assert.equal(b.filter(Boolean).length, 64);
  b.forEach((c, i) => { if (c) assert.ok(valid(i % C4N, (i / C4N) | 0)); });
  for (let s = 0; s < 4; s++) { assert.equal(b.filter((c) => c && c.o === s && c.k === 'K').length, 1); assert.equal(b.filter((c) => c && c.o === s && c.k === 'P').length, 8); }
  // mỗi người có 20 nước đầu (16 tốt + 4 nước mã), như cờ vua thường
  for (let s = 0; s < 4; s++) assert.equal(genAll(b, s).length, 20, 'ghế ' + s);
  // tốt mỗi bên tiến về phía đối diện
  const red = b[c4idx(5, 12)]; assert.equal(red.k, 'P');
  assert.deepEqual(movesFrom(b, c4idx(5, 12)).sort((x, y) => x - y), [c4idx(5, 10), c4idx(5, 11)]);
  assert.ok(movesFrom(b, c4idx(1, 5)).includes(c4idx(3, 5)), 'tốt xanh đi sang phải');
});
test('cờ vua 4 người: 1 người chơi thì tự thêm 3 bot, bot đấu tới khi ván kết thúc và chia điểm cân bằng', () => {
  const got = {};
  const h = { emitState() {}, emitEvent() {}, getCoins: () => 1000, addCoins: (id, d) => { got[id] = (got[id] || 0) + d; } };
  for (let t = 0; t < 3; t++) {
    const r = new Chess4Room({ code: 'C', name: 'c', theme: 'candy', isPublic: false, hooks: h });
    r.join({ id: 'a', name: 'A', avatar: '🐱' });
    assert.equal(r.start(), null);
    assert.equal(r.seats.filter(Boolean).length, 4);
    r.clearTimer('turn'); r.clearTimer('bot');
    let guard = 0;
    while (r.state === 'playing' && guard++ < 2000) { r.clearTimer('bot'); r.clearTimer('turn'); r.autoMove(r.g.turn); }
    assert.equal(r.state, 'ended', 'ván phải kết thúc');
    assert.equal(r.results.length, 4);
    assert.equal(Math.round(r.results.reduce((a, x) => a + x.parts, 0)), 0);
    assert.deepEqual(r.results.map((x) => x.rank), [1, 2, 3, 4]);
    r.destroy();
  }
});
test('cờ vua 4 người: ăn Vua thì người đó bị loại, quân biến mất, người thua không được đi tiếp', () => {
  const r = new Chess4Room({ code: 'C', name: 'c', theme: 'candy', isPublic: false, hooks: { emitState() {}, emitEvent() {}, getCoins: () => 1000, addCoins() {} } });
  r.join({ id: 'a', name: 'A', avatar: '🐱' });
  r.start(); r.clearTimer('turn'); r.clearTimer('bot');
  const g = r.g;
  g.board = new Array(196).fill(null);
  g.board[c4idx(7, 13)] = { o: 0, k: 'K' }; g.board[c4idx(7, 5)] = { o: 0, k: 'R' };
  g.board[c4idx(0, 7)] = { o: 1, k: 'K' }; g.board[c4idx(2, 7)] = { o: 1, k: 'P' };
  g.board[c4idx(7, 0 + 1)] = { o: 2, k: 'K' }; g.board[c4idx(13, 6)] = { o: 3, k: 'K' };
  g.turn = 0;
  assert.equal(r.action(1, { a: 'move', from: 0, to: 1 }), 'Chưa tới lượt bạn');
  assert.equal(r.action(0, { a: 'move', from: c4idx(7, 5), to: c4idx(7, 1) }), null); // ăn Vua vàng
  assert.equal(r.g.alive[2], false);
  assert.ok(!r.g.board.some((c) => c && c.o === 2));
  assert.notEqual(r.g.turn, 2);
  r.destroy();
});

test('cờ vua 4 người 2 chọi 2: không ăn quân đồng đội, ăn hết Vua một đội thì đội kia thắng +1/−1', () => {
  const r = new Chess4Room({ code: 'C', name: 'c', theme: 'candy', isPublic: false, hooks: { emitState() {}, emitEvent() {}, getCoins: () => 1000, addCoins() {} } });
  r.join({ id: 'a', name: 'A', avatar: '🐱' });
  assert.equal(r.setSettings({ c4Team: true }), null);
  r.start(); r.clearTimer('turn'); r.clearTimer('bot');
  const g = r.g; assert.equal(g.team, true);
  g.board = new Array(196).fill(null);
  g.board[c4idx(7, 13)] = { o: 0, k: 'K' }; g.board[c4idx(7, 8)] = { o: 0, k: 'R' };
  g.board[c4idx(7, 2)] = { o: 2, k: 'P' };                       // quân đồng đội (Vàng) chặn đường
  g.board[c4idx(6, 1)] = { o: 2, k: 'K' };
  g.board[c4idx(0, 7)] = { o: 1, k: 'K' }; g.board[c4idx(7, 5)] = { o: 3, k: 'K' };
  g.turn = 0;
  assert.ok(!movesFrom(g.board, c4idx(7, 8), true).includes(c4idx(7, 2)) || false, 'không đi qua đồng đội');
  assert.equal(movesFrom(g.board, c4idx(7, 8), true).includes(c4idx(7, 5)), true, 'ăn được Vua lục');
  assert.equal(r.action(0, { a: 'move', from: c4idx(7, 8), to: c4idx(7, 5) }), null); // ăn Vua Lục (ghế 3)
  assert.equal(g.alive[3], false); assert.equal(r.state, 'playing');
  g.turn = 0; g.board[c4idx(7, 5)] = { o: 0, k: 'R' }; g.board[c4idx(1, 7)] = null;
  r.clearTimer('turn'); r.clearTimer('bot');
  // ăn nốt Vua Xanh (ghế 1) bằng xe: đặt xe cùng hàng
  g.board[c4idx(7, 5)] = null; g.board[c4idx(3, 7)] = { o: 0, k: 'R' };
  assert.equal(r.action(0, { a: 'move', from: c4idx(3, 7), to: c4idx(0, 7) }), null);
  assert.equal(r.state, 'ended');
  const w = r.results.filter((x) => x.parts > 0).map((x) => x.seat).sort();
  assert.deepEqual(w, [0, 2]);
  assert.equal(r.results.reduce((a, x) => a + x.parts, 0), 0);
});

test('cờ vua 4 người: ghi lại quân đã ăn của từng người', () => {
  const r = new Chess4Room({ code: 'C', name: 'c', theme: 'candy', isPublic: false, hooks: { emitState() {}, emitEvent() {}, getCoins: () => 1000, addCoins() {} } });
  r.join({ id: 'a', name: 'A', avatar: '🐱' });
  r.start(); r.clearTimer('turn'); r.clearTimer('bot');
  const g = r.g; g.board = new Array(196).fill(null);
  g.board[c4idx(7, 13)] = { o: 0, k: 'K' }; g.board[c4idx(7, 8)] = { o: 0, k: 'R' };
  g.board[c4idx(7, 3)] = { o: 1, k: 'Q' };
  g.board[c4idx(0, 7)] = { o: 1, k: 'K' }; g.board[c4idx(7, 1)] = { o: 2, k: 'K' }; g.board[c4idx(13, 6)] = { o: 3, k: 'K' };
  g.turn = 0;
  assert.equal(r.action(0, { a: 'move', from: c4idx(7, 8), to: c4idx(7, 3) }), null);
  assert.deepEqual(r.viewFor('a').c4.caps[0], ['1Q']);
  r.destroy();
});

import { legalFrom, legalAll } from '../public/game/chess4.js';
test('Cờ Vua 4 người: không được đi nước để Vua mình bị chiếu', () => {
  const b = new Array(C4N * C4N).fill(null);
  const I = (x, y) => c4idx(x, y);
  b[I(7, 13)] = { o: 0, k: 'K' };          // Vua đỏ
  b[I(7, 11)] = { o: 0, k: 'R' };          // Xe đỏ đứng giữa (bị ghim)
  b[I(7, 3)] = { o: 1, k: 'R' };           // Xe xanh cùng cột
  b[I(3, 3)] = { o: 2, k: 'K' };
  const mv = legalFrom(b, I(7, 11));
  assert.ok(mv.every((t) => t % C4N === 7), 'Xe bị ghim chỉ được đi dọc cột');
  assert.ok(mv.length > 0);
  assert.ok(legalAll(b, 0).length > 0);
});

// ---------- Cá Sấu Cắn Tay ----------
import { CaSauRoom, trapsFor, BUTTONS } from '../public/game/casau.js';
const csRoom = (n) => {
  const r = new CaSauRoom({ code: 'CS', name: 'cs', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'a', name: 'A', avatar: '🐱' });
  for (let i = 1; i < n; i++) r.addBot();
  return r;
};
test('Cá Sấu: bot tự chơi trọn ván 2–5 người, xếp hạng đủ và tổng điểm = 0', () => {
  for (const n of [2, 3, 4, 5]) {
    const r = csRoom(n);
    r.seats[0].isBot = true;
    assert.equal(r.start(), null);
    let steps = 0;
    while (r.state === 'playing' && steps++ < 3000) {
      if (r.timers.pause) { r.clearTimer('pause'); r.beginTurn(); continue; }
      r.botInterrupt(); r.botTurn(r.g.turn);
    }
    assert.equal(r.state, 'ended', 'ván ' + n + ' người phải kết thúc');
    assert.deepEqual(r.results.map((x) => x.rank).sort(), Array.from({ length: n }, (_, k) => k + 1));
    assert.equal(Math.round(r.results.reduce((a, x) => a + x.parts, 0)), 0);
    assert.equal(r.results.find((x) => x.rank === 1).seat, r.aliveSeats()[0]);
    r.destroy();
  }
});
test('Cá Sấu: gỡ hết bẫy rồi bấm hết nút thì miệng xếp lại, ván không kẹt', () => {
  const r = csRoom(2); r.start();
  const g = r.g;
  g.traps = [];
  for (let k = 0; k < BUTTONS; k++) {
    assert.equal(r.action(g.turn, { a: 'press', i: g.pressed.findIndex((v) => !v) }), null);
  }
  assert.ok(g.pressed.some((v) => !v), 'miệng mới còn nút để bấm');
  assert.ok(g.traps.length > 0 && g.hands.slice(0, 2).every((h) => h === 2));
  r.destroy();
});
test('Cá Sấu: bấm nút an toàn nhường lượt, trúng bẫy mất 1 tay và miệng xếp lại thêm bẫy', () => {
  const r = csRoom(3); r.start();
  const g = r.g, s0 = g.turn;
  const safe = g.pressed.findIndex((v, i) => !v && !g.traps.includes(i));
  assert.equal(r.action(s0, { a: 'press', i: safe }), null);
  assert.equal(g.pressed[safe], 1);
  assert.notEqual(g.turn, s0);
  assert.match(r.action(s0, { a: 'press', i: 0 }), /lượt/);          // không phải lượt mình
  const s1 = g.turn, bad = g.traps[0];
  const before = g.traps.length;
  assert.equal(r.action(s1, { a: 'press', i: bad }), null);
  assert.equal(g.hands[s1], 1);
  assert.equal(g.traps.length, trapsFor(1));
  assert.ok(g.traps.length > before - 1 && g.pressed.every((v) => !v), 'miệng xếp lại');
  assert.match(r.action(g.turn, { a: 'press', i: 3 }), /Đợi/);        // đang hoạt cảnh cắn
  r.destroy();
});
test('Cá Sấu: bài kỹ năng đúng lượt, soi bẫy chỉ chủ bài thấy, hồn ma vẫn hù được', () => {
  const r = csRoom(3); r.start();
  const g = r.g, me = g.turn, other = r.nextAlive(me);
  g.cards[me] = ['peek', 'defuse', 'trap']; g.cards[other] = ['trap', 'scare', 'point'];
  assert.match(r.action(me, { a: 'card', c: 'trap' }), /người khác/);  // bài phá không dùng ở lượt mình
  assert.match(r.action(other, { a: 'card', c: 'peek' }), /không có|lượt/);
  assert.equal(r.action(me, { a: 'card', c: 'peek' }), null);
  assert.equal(g.peek[me].length, 1);
  const mine = r.viewFor('a'), spec = r.viewFor('stranger');
  assert.equal(mine.cs.peek.length, 1, 'chủ bài thấy bẫy đã soi');
  assert.equal(spec.cs.peek.length, 0, 'người xem không thấy bẫy đã soi');
  assert.equal(spec.cs.cards.length, 0, 'người xem không thấy bài');
  assert.ok(!('traps' in spec.cs) || typeof spec.cs.traps === 'number', 'không lộ vị trí bẫy');
  const t0 = g.traps.length;
  assert.equal(r.action(other, { a: 'card', c: 'trap' }), null);
  assert.equal(g.traps.length, t0 + 1);
  assert.equal(r.action(other, { a: 'card', c: 'scare' }), null);
  assert.ok(g.deadline - Date.now() <= 6100);
  assert.match(r.action(other, { a: 'card', c: 'scare' }), /không có|đang bị doạ/);
  // chỉ định
  r.clearTimer('bot');
  const t = r.aliveSeats().find((x) => x !== me);
  g.cards[me].push('point');
  assert.equal(r.action(me, { a: 'card', c: 'point', to: t }), null);
  assert.equal(g.turn, t);
  r.destroy();
});
test('Cá Sấu: bị cắn hết 2 tay thành hồn ma, còn một người thì ván kết thúc', () => {
  const r = csRoom(2); r.start();
  const g = r.g, a = g.turn, b = r.nextAlive(a);
  g.hands[a] = 1;
  r.action(a, { a: 'press', i: g.traps[0] });
  assert.equal(r.state, 'ended');
  assert.equal(r.results.find((x) => x.seat === b).rank, 1);
  assert.equal(r.results.find((x) => x.seat === a).rank, 2);
  assert.equal(BUTTONS, 24);
  r.destroy();
});

// ---------- Cờ Vua: lặp thế không hoà khi hơn quân ----------
const chessRep = (b) => {
  const r = new CH.ChessRoom({ code: 'R', name: 'r', theme: 'candy', isPublic: false, hooks: hooks() });
  r.join({ id: 'a', name: 'A', avatar: '🐱' }); r.addBot();
  assert.equal(r.start(), null);
  const board = new Array(64).fill('');
  Object.entries(b).forEach(([sq, p]) => { board[sq] = p; });
  r.g.st = { ...r.g.st, b: board, t: 'w', c: '', ep: -1, hm: 0 };
  r.g.hist = [];
  r.clearTimer('bot'); r.clearTimer('turn');
  return r;
};
const shuffleOut = (r, w1, w2, k1, k2) => {
  for (let i = 0; i < 3 && r.state === 'playing'; i++) {
    for (const [f, t] of [[w1[0], w1[1]], [k1[0], k1[1]], [w1[1], w1[0]], [k1[1], k1[0]]]) {
      if (r.state !== 'playing') break;
      r.clearTimer('bot'); r.clearTimer('turn');
      assert.equal(r.action(r.turnSeat(), { a: 'move', from: f, to: t }), null);
    }
  }
};
test('cờ vua: lặp thế 3 lần mà một bên hơn quân thì bên hơn thắng, không hoà', () => {
  // Trắng: Vua e2 + Xe h3, Đen: Vua d5. Xe đi h3-h2-h3, Vua đen d5-d6-d5.
  const r = chessRep({ 52: 'K', 47: 'R', 27: 'k' });
  const whiteSeat = r.g.white;
  shuffleOut(r, [47, 55], null, [27, 19]);
  assert.equal(r.state, 'ended', 'ván phải kết thúc');
  assert.equal(r.results.find((x) => x.rank === 1).seat, whiteSeat, 'bên hơn Xe thắng');
  assert.match(JSON.stringify(r.results), /nhiều quân hơn/);
  r.destroy();
});
test('cờ vua: lặp thế mà hai bên bằng quân thì vẫn hoà', () => {
  const r = chessRep({ 52: 'K', 47: 'R', 27: 'k', 3: 'r' });
  shuffleOut(r, [47, 55], null, [27, 19]);
  assert.equal(r.state, 'ended');
  assert.ok(r.results.every((x) => x.rank === 1 && x.parts === 0), 'bằng quân → hoà');
  r.destroy();
});
test('cờ vua: bot đang kém quân tự đổi nước, không đi lặp để thua vì lặp thế', () => {
  const r = chessRep({ 52: 'K', 47: 'R', 27: 'k' });
  const ws = r.g.white, bs = 1 - ws;
  r.seats[bs].isBot = true;
  let cyc = 0;
  while (r.state === 'playing' && cyc++ < 40) {
    for (const [f, t] of [[47, 55], [55, 47]]) {
      if (r.state !== 'playing') break;
      r.clearTimer('bot'); r.clearTimer('turn');
      if (r.turnSeat() === ws) assert.equal(r.action(ws, { a: 'move', from: f, to: t }), null);
      if (r.state === 'playing' && r.turnSeat() === bs) { r.clearTimer('bot'); r.autoMove(bs); }
    }
  }
  assert.ok(!(r.state === 'ended' && /lặp thế/.test(JSON.stringify(r.results))), 'bot kém quân không được tự thua vì lặp: ' + JSON.stringify(r.results));
  r.destroy();
});

// ---------- Học cờ vua ----------
import { GAMES as CB_GAMES, OPENINGS as CB_OPEN, TRAPS as CB_TRAPS, replay as cbReplay, labelOf as cbLabel, bookNext } from '../public/game/chessbook.js';
import { status as chStatus } from '../public/game/chess.js';
test('Học cờ: mọi ván/khai cuộc/bẫy đều đi đúng luật, ván chiếu hết kết thúc bằng chiếu hết, lời bình khớp nước đi', () => {
  const mates = ['opera', 'immortal', 'evergreen', 'century', 'fool', 'scholar', 'legal'];
  for (const g of [...CB_GAMES, ...CB_OPEN, ...CB_TRAPS]) {
    const r = cbReplay(g.san);
    assert.ok(r.moves.length >= 4, g.id);
    const labels = new Set(r.moves.map((m, i) => cbLabel(i, m.san)));
    for (const k of Object.keys(g.notes || {})) assert.ok(labels.has(k), `${g.id}: lời bình "${k}" không khớp nước nào`);
    if (mates.includes(g.id)) assert.equal(chStatus(r.positions[r.positions.length - 1]), 'mate', g.id);
  }
});
test('Học cờ: sách khai cuộc cho bot luôn trả về nước hợp lệ ở thế tương ứng', () => {
  for (let k = 0; k < 40; k++) {
    let st = CH.startState(); const hist = [];
    for (let i = 0; i < 14; i++) {
      const bk = bookNext(hist); if (!bk) break;
      const m = CH.legal(st).find((x) => 'abcdefgh'[x.f & 7] + (8 - (x.f >> 3)) + 'abcdefgh'[x.t & 7] + (8 - (x.t >> 3)) + (x.p || '') === bk);
      assert.ok(m, 'nước sách không hợp lệ: ' + bk + ' sau ' + hist.join(' '));
      hist.push(bk); st = CH.apply(st, m);
    }
  }
});

// ---------- Gấp Hình Đua ----------
import { makePuzzle as fdPuzzle, isSolution as fdSolution, sameLine as fdSame, matchOf as fdMatch, foldParts as fdParts, FoldRoom, SOLVE_IOU as FD_IOU } from '../public/game/fold.js';
test('Gấp hình: nếp gấp đáp án luôn khớp 100%, lệch một bước lưới thì không được tính đúng', () => {
  for (let s = 1; s <= 120; s++) {
    const pz = fdPuzzle(s * 97 + 3);
    assert.ok(pz.poly.length >= 4, 'hình có ít nhất 4 cạnh');
    assert.equal(fdMatch(pz, pz.crease), 1, 'đáp án phải khớp 100%');
    assert.ok(fdSolution(pz, pz.crease));
    const off = pz.crease.slice(); off[0] += 0.25; off[1] += 0.25;   // đổi cả hai toạ độ đầu: không còn cùng đường
    if (!fdSame(off, pz.crease)) assert.equal(fdSolution(pz, off), false, 'lệch đường thẳng thì không đúng, seed ' + s);
    const swapped = [pz.crease[2], pz.crease[3], pz.crease[0], pz.crease[1]];
    assert.ok(fdSolution(pz, swapped), 'đổi hai đầu vẫn là một đường thẳng');
  }
});
test('Gấp hình: cùng hạt giống thì cùng một màn (mọi người chơi giống nhau)', () => {
  const a = fdPuzzle(4242), b = fdPuzzle(4242);
  assert.deepEqual(a.poly, b.poly); assert.deepEqual(a.crease, b.crease); assert.deepEqual(a.target, b.target);
});
test('Gấp hình: phần giấy nhỏ hơn được gấp, tổng diện tích không đổi', () => {
  const poly = [[1, 1], [9, 1], [9, 9], [1, 9]];
  const { kept, flap } = fdParts(poly, [0, 3, 10, 3]);   // gấp nửa dưới lên trên
  const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return s + x * y2 - x2 * y; }, 0)) / 2;
  // hình vuông 8×8 cắt ở y=3: phần dưới (8×2=16) nhỏ hơn nên được gấp; phần trên (8×6=48) giữ nguyên
  assert.ok(Math.abs(area(kept) - 48) < 1e-6, 'phần giữ nguyên 48');
  assert.ok(Math.abs(area(flap) - 16) < 1e-6, 'phần gấp lên 16');
});
test('Gấp hình: đua 8 người, máy chủ chấm đúng, tính điểm theo thứ tự gấp xong', () => {
  const hooks = { emitState() {}, emitEvent() {}, getCoins: () => 1000, addCoins() {} };
  const r = new FoldRoom({ code: 'F', name: 'f', theme: 'candy', isPublic: false, hooks });
  r.join({ id: 'h', name: 'H', avatar: '🐱' });
  for (let i = 1; i < 8; i++) r.addBot();
  assert.equal(r.seats.filter(Boolean).length, 8);
  r.pending = {};
  r.setTimer = (n, ms, fn) => { r.pending[n] = { fn, at: fakeNow + ms }; };
  r.clearTimer = (n) => { delete r.pending[n]; };
  let fakeNow = 0;
  const realNow = Date.now; Date.now = () => 1e12 + fakeNow;
  try {
    r.start();
    let guard = 0;
    while (r.state === 'playing' && guard++ < 5000) {
      const keys = Object.keys(r.pending); if (!keys.length) break;
      const k = keys.sort((a, b) => r.pending[a].at - r.pending[b].at)[0];
      const t = r.pending[k]; delete r.pending[k]; fakeNow = Math.max(fakeNow, t.at); t.fn();
    }
    assert.equal(r.state, 'ended', 'ván 8 người phải kết thúc');
    assert.deepEqual(r.results.map((x) => x.rank).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8]);
    const ptsSum = r.results.reduce((a, x) => a + x.parts, 0);
    assert.equal(ptsSum, 0, 'tổng điểm ván = 0');
  } finally { Date.now = realNow; }
});
test('Gấp hình: người chơi gửi nếp gấp sai thì không được tính, nếp đúng thì xong vòng và được điểm', () => {
  const hooks = { emitState() {}, emitEvent() {}, getCoins: () => 1000, addCoins() {} };
  const r = new FoldRoom({ code: 'F', name: 'f', theme: 'candy', isPublic: false, hooks });
  r.join({ id: 'a', name: 'A', avatar: '🐱' }); r.join({ id: 'b', name: 'B', avatar: '🐶' });
  r.pending = {}; r.setTimer = (n, ms, fn) => { r.pending[n] = fn; }; r.clearTimer = (n) => { delete r.pending[n]; };
  r.start();
  r.pending.next(); // vòng 1
  const pz = r.puzzle();
  assert.match(r.action(0, { a: 'try', x1: 1, y1: 1, x2: 1, y2: 1 }), /khác nhau/);
  const wrong = [0, 0, 10, 0];
  assert.equal(r.action(0, { a: 'try', x1: wrong[0], y1: wrong[1], x2: wrong[2], y2: wrong[3] }), null);
  assert.equal(r.g.solved[0], undefined, 'nếp sai không được tính');
  assert.equal(r.action(0, { a: 'try', x1: pz.crease[0], y1: pz.crease[1], x2: pz.crease[2], y2: pz.crease[3] }), null);
  assert.ok(r.g.solved[0] != null, 'nếp đúng được tính');
  assert.equal(r.g.phase, 'play', 'còn người chưa gấp xong thì vòng chưa kết thúc');
  r.action(1, { a: 'try', x1: pz.crease[2], y1: pz.crease[3], x2: pz.crease[0], y2: pz.crease[1] });
  assert.equal(r.g.phase, 'between', 'ai cũng gấp xong thì kết thúc vòng');
  assert.equal(r.g.pts[0], 10, 'người gấp xong trước được 10 điểm');
  assert.equal(r.g.pts[1], 7);
  r.destroy();
});

import * as Q26 from '../public/quests.js';
import { dailyDeals, NOEL_SET, TET_SET, ITEM as ITEM26 } from '../public/shop.js';
import { MAPS as MAPS26, MAPS_OF, pickMap, mapSvg, season, nextFest } from '../public/maps.js';
const memStore = () => { const m = {}; return { get: (k, d) => (k in m ? m[k] : d), set: (k, v) => { m[k] = v; } }; };
test('quà Giáng Sinh: đúng 24–25/12 giờ Việt Nam, mỗi máy một lần', () => {
  const at = (t) => Date.parse(t + '+07:00');
  assert.equal(Q26.claimEventGift(memStore(), at('2026-12-23T23:59:59')), null);
  assert.equal(Q26.claimEventGift(memStore(), at('2026-12-26T00:00:00')), null);
  assert.equal(Q26.claimEventGift(memStore(), at('2026-12-25T23:59:59')).amount, 1000000);
  const st = memStore();
  assert.equal(Q26.claimEventGift(st, at('2026-12-24T00:00:00')).amount, 1000000);
  assert.equal(Q26.claimEventGift(st, at('2026-12-25T10:00:00')), null);
});
test('cấp độ và thành tích: cộng đúng, chỉ nhận thưởng một lần', () => {
  const st = memStore();
  Q26.recordStats(st, { game: 'chess', won: true });
  assert.equal(Q26.statsOf(st).wins, 1);
  assert.equal(Q26.levelOf(0).lv, 1);
  assert.equal(Q26.levelOf(80).lv, 2);
  const ready = Q26.achvState(st).find((a) => a.have >= a.need);
  assert.ok(Q26.claimAchv(st, ready.id) > 0);
  assert.ok(!Q26.claimAchv(st, ready.id));
  assert.ok(!Q26.claimAchv(st, Q26.achvState(st).find((a) => a.have < a.need).id));
});
test('bản đồ và cửa hàng: mọi tham chiếu đều có thật', () => {
  Object.values(MAPS_OF).flat().forEach((id) => assert.ok(MAPS26[id], id));
  Object.keys(MAPS26).forEach((id) => { assert.ok(ITEM26['map:' + id], id); assert.ok(!/NaN|undefined/.test(mapSvg(id)), id); });
  assert.equal(pickMap('chess', 'ABCD1', 'neon'), 'neon');
  assert.equal(pickMap('chess', 'ABCD1'), pickMap('chess', 'ABCD1'));
  [...NOEL_SET, ...TET_SET].forEach((id) => assert.ok(ITEM26[id], id));
  assert.deepEqual(dailyDeals('2026-12-24').map((x) => x.id), dailyDeals('2026-12-24').map((x) => x.id));
});

test('mùa lễ và đếm ngược: Noel, năm mới, Tết đúng ngày', () => {
  const d = (y, m, k) => season(new Date(y, m - 1, k, 12)), at = (t) => nextFest(Date.parse(t + '+07:00'));
  assert.deepEqual([d(2026, 12, 17), d(2026, 12, 18), d(2026, 12, 25), d(2026, 12, 26), d(2027, 1, 3), d(2027, 1, 4), d(2027, 2, 6), d(2027, 2, 20), d(2027, 2, 21), d(2027, 7, 1)], ['', 'noel', 'noel', 'namoi', 'namoi', 'tet', 'tet', 'tet', '', '']);
  assert.deepEqual(at('2026-12-31T23:59:59'), { at: Date.parse('2027-01-01T00:00:00+07:00'), name: 'năm 2027' });
  assert.deepEqual(at('2027-01-01T00:00:00'), { at: Date.parse('2027-02-06T00:00:00+07:00'), name: 'Tết Đinh Mùi' });
  assert.equal(at('2027-02-06T00:00:00').name, 'năm 2028');
});

// ---------- 🧧 Đổi Quà Tết ----------
import { DoiQuaRoom, pairUp } from '../public/game/doiqua.js';
const IMG = 'data:image/jpeg;base64,/9j/AAAA';
const dqRoom = (n, extra = {}) => {
  const events = [], kept = {};
  const r = new DoiQuaRoom({ code: 'NOEL', name: 'x', theme: 'candy', isPublic: true, hooks: { emitState() {}, emitEvent: (_, e) => events.push(e), getCoins: () => 0, addCoins() {}, stash: (c, i) => { kept[c] = i; }, unstash: (c) => kept[c], ...extra } });
  for (let i = 0; i < n; i++) { r.join({ id: 'p' + i, name: 'N' + i, avatar: '🐱' }); assert.equal(r.action(i, { a: 'hang', id: 'g' + i, v: 1, name: 'N' + i, img: IMG + i }), null); }
  return { r, events };
};
test('đổi quà: ghép không bao giờ trúng quà mình, đủ mọi cách ghép với xác suất gần bằng nhau', () => {
  assert.deepEqual(pairUp(2), [1, 0]);
  const seen = {};
  for (let k = 0; k < 9000; k++) { const a = pairUp(4); a.forEach((x, i) => assert.notEqual(x, i)); assert.equal(new Set(a).size, 4); seen[a] = (seen[a] || 0) + 1; }
  assert.equal(Object.keys(seen).length, 9);
  Object.values(seen).forEach((c) => assert.ok(c > 800 && c < 1200, 'lệch ' + c));
});
test('đổi quà: chơi hết vòng, mỗi người 1 món khác quà mình, mỗi món đúng 1 lần, không lộ trước', () => {
  for (const n of [2, 3, 7, 20]) for (let k = 0; k < 15; k++) {
    const { r, events } = dqRoom(n);
    assert.ok(!JSON.stringify(r.viewFor('p1')).includes('data:image'));
    assert.ok(!JSON.stringify(r.serialize()).includes('data:image'));
    assert.equal(r.start(), null);
    r.nextTurn();
    for (let t = 0; t < n; t++) {
      r.beginPick();
      const v = r.viewFor('p0');
      assert.ok(!JSON.stringify(v).includes('data:image') && !('pair' in v.dq) && !('order' in v.dq));
      const seat = r.seatOf(r.cur().owner), other = (seat + 1) % n, f = r.free(), box = f[Math.floor(Math.random() * f.length)];
      r.action(other, { a: 'open', box }); assert.equal(r.dq.phase, 'pick');
      r.action(seat, { a: 'aim', box }); r.action(seat, { a: 'open', box });
      assert.equal(r.dq.phase, 'open');
      assert.equal(r.viewFor('p0').dq.boxes[box].gift, null);
      r.show(); r.nextTurn();
    }
    assert.equal(r.dq.phase, 'end'); assert.equal(r.state, 'ended');
    assert.ok(r.dq.boxes.every((b) => b.by !== b.gift));
    assert.equal(new Set(r.dq.boxes.map((b) => b.by)).size, n); assert.equal(new Set(r.dq.boxes.map((b) => b.gift)).size, n);
    assert.equal(events.filter((e) => e.what === 'open').length, n);
    assert.equal(r.action(0, { a: 'again' }), null); assert.equal(r.dq.entries.length, 0); assert.equal(r.state, 'waiting');
    r.destroy();
  }
});
test('đổi quà: chủ phòng tải lại trang vẫn còn ảnh; người vắng thì chọn giúp; ảnh lạ bị từ chối', () => {
  const { r } = dqRoom(3);
  assert.ok(r.action(1, { a: 'hang', id: 'zz', v: 1, name: 'a', img: 'javascript:alert(1)' }));
  assert.ok(r.action(1, { a: 'hang', id: 'g0', v: 9, name: 'a', img: IMG }));          // không đè quà người khác
  r.start(); r.nextTurn(); r.beginPick();
  const r2 = DoiQuaRoom.restore(JSON.parse(JSON.stringify(r.serialize())), r.hooks); r.destroy();
  assert.equal(r2.dq.entries.find((e) => e.id === 'g2').img, IMG + 2);
  r2.leave(r2.cur().owner === 'p0' ? 'p1' : r2.cur().owner);
  assert.equal(r2.dq.entries.length, 3);
  assert.equal(r2.action(0, { a: 'help' }), null); assert.equal(r2.dq.phase, 'open');
  r2.destroy();
});

test('đổi quà: chủ phòng chọn cây mai hoặc cây đào, giữ nguyên qua vòng mới, phòng cũ vẫn mở được', () => {
  const { r } = dqRoom(3); assert.equal(r.viewFor('p1').dq.tree, 'mai');
  assert.match(r.action(1, { a: 'tree', tree: 'dao' }), /Chủ phòng/); assert.equal(r.action(0, { a: 'tree', tree: 'thong' }), null); assert.equal(r.dq.tree, 'mai');
  assert.equal(r.action(0, { a: 'tree', tree: 'dao' }), null); assert.equal(r.viewFor('p1').dq.tree, 'dao');
  r.start(); assert.match(r.action(0, { a: 'tree', tree: 'mai' }), /vòng sau/); r.dq.phase = 'end'; r.action(0, { a: 'again' }); assert.equal(r.dq.tree, 'dao');
  delete r.dq.tree; assert.equal(r.viewFor('p1').dq.tree, 'mai'); r.destroy();
});

// ---------- 🐠 Bắn Cá Đại Dương ----------
import { Sea, BanCaRoom, FISH, GUNS, BETS, FULL, BV, where as fishAt } from '../public/game/banca.js';
const bcSea = (coins = 1e9) => { const w = [coins, coins, coins, coins]; const s = new Sea((i, n) => { w[i] += n; }, (i) => w[i]); s.sit(0); s.sit(1); return { s, w }; };
const bcRoom = () => { const w = {}, out = []; const r = new BanCaRoom({ code: 'BIEN', name: 'x', theme: 'candy', isPublic: true, hooks: { emitState() {}, emitEvent() {}, getCoins: (id) => w[id] ?? (w[id] = 1000), addCoins: (id, n) => { w[id] = (w[id] ?? 1000) + n; }, fast: (_, s) => out.push(s) } }); return { r, w, out }; };
test('bắn cá: bắn thì trừ đúng xu, hạ cá thì cộng đúng xu, ví luôn khớp sổ', () => {
  const { s, w } = bcSea(); s.add('voi', [0, 0, 0, 0, 0, 0, 0, 0], 50); const id = [...s.fish.keys()][0];
  s.cmd(0, [1, 's', 1, 0]); assert.equal(w[0], 1e9 - 1); s.cmd(0, [1, 's', 1, 0]); assert.equal(w[0], 1e9 - 1);           // gửi lặp chỉ tính 1 lần
  s.kill(0, s.fish.get(id), 1); assert.equal(w[0], 1e9 - 1 + 60);
  s.cmd(0, [2, 'h', 1, [id]]); assert.equal(w[0], 1e9 + 60);                                                                    // cá đã bị hạ: trả lại tiền đạn
  s.cmd(0, [3, 'h', 1, [id]]); assert.equal(w[0], 1e9 + 60); assert.equal(s.p[0].net, 60);                                       // không trả hai lần
  s.cmd(0, [4, 's', 1, 0]); for (let t = 0; t < 15; t += .1) s.step(.1); assert.equal(w[0], 1e9 + 60);                          // đạn lạc cũng được trả
});
test('bắn cá: hết xu không bắn được, mức đạn không vượt súng, dữ liệu lạ bị bỏ qua', () => {
  const { s, w } = bcSea(3); s.cmd(0, [1, 'b', 2]); s.cmd(0, [2, 's', 1, 0]); assert.equal(w[0], 3);
  s.cmd(0, [3, 'b', 11]); assert.equal(s.p[0].bet, 2); s.cmd(0, [4, 'g', 6, 0, 0]); s.cmd(0, [5, 'b', 11]); assert.equal(s.p[0].bet, 11); s.cmd(0, [6, 'g', 0, 99, 'x']); assert.ok(BETS[s.p[0].bet] <= GUNS[0].max); assert.equal(s.p[0].fx, 0);
  s.cmd(0, [7, 'b', 0]); s.cmd(0, [8, 's', NaN]); s.cmd(0, [9, 'l', 1]); s.cmd(0, [10, 'i']); s.cmd(0, [11, 'h', 5, 'abc']); assert.equal(w[0], 3);
});
test('bắn cá: tỉ lệ trả xu nằm trong khoảng đã cân (90–103%), Siêu Pháo và trùm không in xu', () => {
  const { s, w } = bcSea(1e12); s.boss = null; let spent = 0; const o = {};
  for (let k = 0; k < 260000; k++) {
    if (s.fish.size < 12) { s.now += 1; s.spawn(); for (const f of s.fish.values()) f[2] = s.T - f[3] * .4; }
    const p = s.p[0]; p.tok = 5; s.shoot(0, k + 1, 0); const L = [...s.fish.keys()]; s.hit(0, k + 1, [L[Math.floor(Math.random() * L.length)]]); spent++;
    if (p.en >= FULL) { const f = [...s.fish.values()][0]; fishAt(f, s.T, o); s.laser(0, Math.atan2(o.y + 12, o.x)); } s.ev.length = 0;
  }
  const back = 1 + (w[0] - 1e12) / spent; assert.ok(back > .9 && back < 1.03, 'trả ' + back.toFixed(3));
});
test('bắn cá: súng xịn, đạn lớn hạ cá nhanh hơn, tiền trả trên mỗi xu vẫn ngang nhau', () => {
  const run = (gun, bet, k, near) => { const { s, w } = bcSea(1e12); s.p[0].gun = gun; s.p[0].bet = bet; let n = 0, kills = 0; const kill = s.kill.bind(s); let tgt = 0; s.kill = (i, f, ...a) => { if (f[0] === tgt) kills++; kill(i, f, ...a); };
    for (; n < 60000; n++) { s.fish.clear(); s.fish.set(tgt = 2 * n + 1, [tgt, k, 0]); if (near) s.fish.set(tgt + 1, [tgt + 1, 'com', 0]); s.p[0].tok = 5; s.p[0].en = 0; s.shoot(0, n + 1, 0); s.hit(0, n + 1, near ? [tgt, tgt + 1] : [tgt]); s.ev.length = 0; } return [n / kills, 1 + (w[0] - 1e12) / (n * BETS[bet])]; };
  const a = run(0, 3, 'map'), b = run(6, 11, 'map'), c = run(6, 11, 'map', true); assert.ok(b[0] < a[0] * .55, `${a[0]} → ${b[0]}`); assert.ok(c[0] < a[0] * .75, `lẫn cá nhỏ ${c[0]}`); for (const x of [a, b, c]) assert.ok(x[1] > .8 && x[1] < .95, 'trả ' + x[1]);
});
test('bắn cá: hạ trùm chia theo công, trùm chạy thì hoàn một nửa', () => {
  const { s, w } = bcSea(); const go = (won) => { const f = s.add('Bmap', [0, 0, 0, 0, 0, 0, 0, 0], 40); s.boss = { id: f[0], hp: 1, max: 58, by: [100, 300, 0, 0] }; w[0] = w[1] = 1e6; s.endBoss(won, 0); };
  go(true); const a = w[0] - 1e6, b = w[1] - 1e6; assert.ok(a >= 100 && a <= 160); assert.ok(Math.abs(b - a * 3) <= 2); go(false); assert.deepEqual([w[0] - 1e6, w[1] - 1e6], [50, 150]);
});
test('bắn cá: biển chạy hết ba vùng, có trùm, đàn cá không tràn, gói tin gọn', () => {
  const { s } = bcSea(); s.p[1].bot = true; const seas = new Set(), bosses = new Set(); let big = 0;
  for (let t = 0; t < 420; t += .1) { s.step(.1); seas.add(s.sea); if (s.boss) bosses.add(s.fish.get(s.boss.id)[1]); big = Math.max(big, JSON.stringify(s.snap()).length); assert.ok(s.fish.size < 60); }
  assert.equal(seas.size, 3); assert.equal(bosses.size, 3); assert.ok(big < 9000, 'gói ' + big);
});
test('bắn cá: vào giữa chừng, bot nhường ghế, rời phòng vẫn đúng xu, chủ phòng tải lại', () => {
  const { r, w } = bcRoom(); r.join({ id: 'a', name: 'A', avatar: '🐱' }); assert.equal(r.start(), null);
  for (let i = 0; i < 3; i++) assert.equal(r.action(0, { a: 'bot', on: 1 }), null); assert.match(r.action(0, { a: 'bot', on: 1 }), /Hết ghế/);
  r.join({ id: 'b', name: 'B', avatar: '🐶' }); const i = r.seatOf('b'); assert.ok(i > 0); assert.ok(r.sea.p[i] && !r.sea.p[i].bot); assert.ok(r.action(i, { a: 'bot' }));
  r.onFast(i, { a: 1, c: [[1, 'b', 2], [2, 's', 1]] }); r.onFast(i, { a: 1, c: [[1, 'b', 2], [2, 's', 1]] }); assert.equal(w.b, 995);
  assert.equal(r.owed('b', r.g.id, 0), -5); assert.equal(r.owed('b', r.g.id, -5), 0); assert.equal(r.owed('b', 'phiên cũ', 77), -5);
  r.leave('b'); assert.equal(r.sea.p[i], null); r.join({ id: 'b', name: 'B', avatar: '🐶' }); assert.equal(r.sea.p[r.seatOf('b')].net, -5);
  const r2 = BanCaRoom.restore(JSON.parse(JSON.stringify(r.serialize())), r.hooks); r.destroy(); r2.resume(); assert.equal(r2.owed('b', 'phiên cũ', -5), 0); r2.destroy();
});

// ---------- ⚔️ Đấu Trường Pum ----------
import { Match, MobaRoom, HEROES, whyNoUp, stepMove, DT, needXp } from '../public/game/moba.js';
const mbRun = (m, sec) => { for (let t = 0; t < sec; t += DT) m.step(); };
test('đấu trường: phải phá trụ ngoài rồi trụ trong rồi mới tới nhà chính', () => {
  const m = new Match(['heo', 'meo']); const [t0, t1, nx] = m.builds.filter((b) => b.team === 1);
  assert.equal(m.hurt(nx, 1e5, null), 0); assert.equal(m.hurt(t1, 1e5, null), 0); assert.equal(m.over, -1);
  m.hurt(t0, 1e5, null); assert.ok(t0.hp <= 0); assert.equal(m.hurt(nx, 1e5, null), 0);
  m.hurt(t1, 1e5, null); m.hurt(nx, 1e5, null); assert.equal(m.over, 0);
});
test('đấu trường: chiêu khoá theo cấp, có hồi chiêu, không dùng được khi choáng hay đã gục', () => {
  const m = new Match(['heo', 'meo']), h = m.heroes[0];
  assert.equal(m.cast(h, 0, { x: 1, z: 0 }), 'lock'); assert.equal(m.upSkill(h, 0), null); assert.ok(m.upSkill(h, 1)); assert.match(whyNoUp([1, 1, 0], 1, 3, 2), /Cấp 4/);
  assert.equal(m.cast(h, 1, {}), 'lock'); assert.equal(m.cast(h, 0, { x: 1, z: 0 }), null); h.dash = null; assert.equal(m.cast(h, 0, { x: 1, z: 0 }), 'cd');
  h.cd = [0, 0, 0]; h.stun = 1; assert.equal(m.cast(h, 0, { x: 1, z: 0 }), 'busy'); h.stun = 0; h.dead = 3; assert.equal(m.cast(h, 0, { x: 1, z: 0 }), 'busy');
  m.heroes[1].x = 0; m.addXp(m.heroes[1], needXp(1) + 1); assert.equal(m.heroes[1].lv, 2);
});
test('đấu trường: húc trúng thì mất máu, choáng, bị đẩy; cá trúng thì chậm', () => {
  const m = new Match(['heo', 'meo'], [false, false], () => 0.5), [a, b] = m.heroes; m.waveAt = 1e9;
  m.upSkill(a, 0); m.upSkill(b, 0); a.x = 0; b.x = 3; m.cast(a, 0, { x: 1, z: 0 }); mbRun(m, 0.4); assert.ok(b.hp < b.max); assert.ok(b.stun > 0); assert.ok(b.x > 3.5);
  mbRun(m, 2); const hp = a.hp; a.x = 0; b.x = 6; a.z = b.z = 0; m.cast(b, 0, { x: a.x - b.x, z: 0 }); mbRun(m, 0.5); assert.ok(a.hp < hp); assert.ok(a.slow > 0);
});
test('đấu trường: đứng dưới trụ một mình bị bắn, đánh trụ không có lính rất yếu, chết rồi hồi sinh ở nhà', () => {
  const m = new Match(['heo', 'meo']), h = m.heroes[0], t = m.builds.find((b) => b.team === 1 && b.tower === 0); m.waveAt = 1e9; h.x = 7.5; h.inp.atk = 1;
  mbRun(m, 3); assert.ok(h.hp < h.max - 100); assert.ok(t.hp > t.max - 60); mbRun(m, 12); assert.ok(h.d >= 1); h.inp.atk = 0; mbRun(m, 8); assert.equal(h.dead, 0); assert.ok(h.x < -33);
});
test('đấu trường: bot đấu bot mọi cặp tướng luôn có người thắng, không ra khỏi sân, hình trận gọn', () => {
  for (const p of [['heo', 'meo'], ['meo', 'heo'], ['meo', 'meo'], ['heo', 'heo']]) {
    const m = new Match(p, [true, true]); let big = 0;
    while (m.over < 0 && m.t < 1500) { m.step(); m.heroes.forEach((h) => assert.ok(Math.abs(h.x) <= 37.01 && Math.abs(h.z) <= mbZ(h.x) + 0.01 && Number.isFinite(h.hp), JSON.stringify([h.x, h.z, h.hp]))); if (Math.round(m.t * 30) % 90 === 0) big = Math.max(big, JSON.stringify(m.snap()).length); }
    assert.ok(m.over >= 0, p.join()); assert.ok(big < 6000, 'hình trận ' + big);
  }
});
test('đấu trường: phòng 1 người có bot, thao tác đường nhanh, chiêu gửi lặp chỉ tính 1 lần, đầu hàng', () => {
  const sent = []; const r = new MobaRoom({ code: 'MOBA', name: 'x', theme: 'candy', isPublic: true, hooks: { emitState() {}, emitEvent() {}, getCoins: () => 0, addCoins() {}, fast: (_, s, n) => sent.push([s, n]) } });
  r.meta.size = 1; r.join({ id: 'p0', name: 'A', avatar: '🐱' }); assert.equal(r.start(), null); assert.equal(r.playerCount(), 2); r.action(0, { a: 'hero', h: 'meo' }); r.action(0, { a: 'ready' }); assert.equal(r.g.phase, 'fight');
  const h = r.match.heroes[0]; assert.equal(h.hero, 'meo'); assert.equal(h.bot, false); assert.equal(r.match.heroes[1].bot, true);
  r.match.upSkill(h, 0); r.onFast(0, { q: 5, m: [9, 0], a: 0, c: [[1, 0, 1, 0]] }); assert.equal(h.inp.mx, 1); assert.ok(h.cd[0] > 0); h.cd[0] = 0; r.onFast(0, { q: 4, m: [0, 0], a: 0, c: [[1, 0, 1, 0]] }); assert.equal(h.inp.mx, 1); assert.equal(h.cd[0], 0);
  r.onFast(0, { q: 6, m: ['x', null], c: [null, 5].filter(Array.isArray) }); assert.equal(h.inp.mx, 0);
  assert.ok(!JSON.stringify(r.serialize()).includes('minions')); r.action(0, { a: 'quit' }); assert.equal(r.g.phase, 'done'); assert.equal(r.g.win, 1); assert.ok(sent.length); r.destroy(); assert.ok(HEROES.heo && stepMove);
});
test('đấu trường: đối thủ thoát lúc chọn tướng thì người đã sẵn sàng vào trận ngay với bot', () => {
  const r = new MobaRoom({ code: 'MOBB', name: 'x', theme: 'candy', isPublic: true, hooks: { emitState() {}, emitEvent() {}, getCoins: () => 0, addCoins() {} } });
  r.meta.size = 1; r.join({ id: 'p0', name: 'A', avatar: '🐱' }); r.join({ id: 'p1', name: 'B', avatar: '🐱' }); r.start(); r.action(0, { a: 'ready' }); assert.equal(r.g.phase, 'pick');
  r.leave('p1'); assert.equal(r.g.phase, 'fight'); assert.equal(r.match.heroes[1].bot, true); r.destroy();
});
test('đổi quà: mỗi máy treo được 10 món, món thứ 11 bị từ chối và máy kia được báo thôi chờ', () => {
  const { r, events } = dqRoom(1); const hang = (k) => r.action(0, { a: 'hang', id: 'h' + k, v: 1, name: 'N' + k, img: IMG });
  for (let k = 2; k <= 10; k++) assert.equal(hang(k), null);
  assert.match(hang(11), /tối đa 10/); assert.equal(r.dq.entries.length, 10); assert.ok(events.some((e) => e.what === 'no' && e.id === 'h11'));
  assert.equal(r.start(), null); assert.equal(r.dq.boxes.length, 10); r.destroy();
});
test('đổi quà: bóc lại không bao giờ ra quà mình hay món vừa trả, cuối cùng vẫn đủ mỗi món 1 người', () => {
  let swaps = 0, picks = 0;
  for (const n of [3, 4, 5, 10]) for (let k = 0; k < 120; k++) {
    const { r, events } = dqRoom(n); r.start(); r.nextTurn();
    for (let t = 0; t < n; t++) {
      r.beginPick(); r.pickRandom(false); r.show(); const c = r.cur().id;
      for (let z = 0; z < 2 && Math.random() < 0.6; z++) {
        const old = r.dq.pair[c], err = r.action(0, { a: 'redo' }); if (err) break;
        if (r.dq.phase === 'pick') { picks++; assert.equal(r.free().length, n - t); r.pickRandom(false); } else { swaps++; assert.ok(events.at(-1).swap); }
        assert.notEqual(r.dq.pair[c], old); assert.notEqual(r.dq.pair[c], c); r.show();
      }
      if (t < n - 1) r.nextTurn();
    }
    r.dq.boxes.forEach((b) => { assert.notEqual(b.by, b.gift); assert.equal(r.dq.pair[b.by], b.gift); });
    assert.equal(new Set(r.dq.boxes.map((b) => b.gift)).size, n); assert.equal(new Set(r.dq.boxes.map((b) => b.by)).size, n); r.destroy();
  }
  assert.ok(swaps > 20 && picks > 100, swaps + ' ' + picks);
});
test('đổi quà: 1 người treo 2 món cùng tên cũng không bóc trúng quà mình; 2 người thì báo rõ là hết món đổi', () => {
  for (let k = 0; k < 60; k++) {
    const { r } = dqRoom(4); r.action(0, { a: 'hang', id: 'x', v: 1, name: ' n0 ', img: IMG }); r.start();
    assert.ok(!['g0', 'x'].includes(r.dq.pair.g0)); assert.ok(!['g0', 'x'].includes(r.dq.pair.x)); r.destroy();
  }
  const { r } = dqRoom(2); r.start(); r.nextTurn(); r.beginPick(); r.pickRandom(false); r.show(); assert.match(r.action(0, { a: 'redo' }), /Không còn món/); assert.equal(r.dq.phase, 'show'); r.destroy();
});
test('moba: đứng yên tự đánh địch trong tầm, tin ra đòn có số thứ tự riêng, đã vung tay thì chạy đi vẫn ra đòn', async () => {
  const { Match, HEROES } = await import('../public/game/moba.js');
  for (const k of ['heo', 'meo']) {
    const M = new Match([k, 'heo'], [false, false]); M.waveAt = 999; const [a, b] = M.heroes; a.x = -6; a.z = 0; b.x = -6 + HEROES[k].range + 0.5; b.z = 0; const seen = new Set(); let atk = 0;
    for (let i = 0; i < 120; i++) { M.step(); for (const e of M.fx) if (e.at === M.t) { assert.ok(!seen.has(e.id), 'trùng số'); seen.add(e.id); if (e.k === 'atk' && e.h === 0) { atk++; assert.equal(e.to, b.id); } } }
    assert.ok(atk >= 3 && b.hp < b.max, k);
    const C = new Match([k, 'heo'], [false, false]); C.waveAt = 999; const [c, d] = C.heroes; c.x = -6; c.z = 0; d.x = -6 + HEROES[k].range; d.z = 0; C.step(); assert.ok(c.wind); c.inp.mx = -1; for (let i = 0; i < 25; i++) C.step(); assert.ok(d.hp < d.max, 'mất đòn ' + k);
  }
});
test('moba: đứng yên giữ nút đánh thì tự chạy tới địch ở gần, không giữ thì đứng yên', async () => {
  const { Match } = await import('../public/game/moba.js');
  for (const hold of [0, 1]) { const M = new Match(['heo', 'meo'], [false, false]); M.waveAt = 999; const [a, b] = M.heroes; a.x = -6; a.z = 0; b.x = -1; b.z = 0; a.inp.atk = hold; for (let i = 0; i < 60; i++) M.step(); if (hold) assert.ok(b.hp < b.max); else assert.equal(a.x, -6); }
});
import { ITEMS as MBI, SLOTS as MBS, suggest as mbSug, sumItems as mbSum } from '../public/game/moba-items.js';
test('moba: mỗi cấp 1 điểm chiêu tự nâng, không bao giờ kẹt điểm, lên cấp 10 là đủ mọi bậc', () => {
  for (let k = 0; k < 40; k++) { const m = new Match(['heo', 'meo']), h = m.heroes[0]; for (;;) { for (;;) { const o = [0, 1, 2].filter((i) => !whyNoUp(h.rk, h.pts, h.lv, i)); if (!o.length) break; m.upSkill(h, o[Math.floor(Math.random() * o.length)]); } if (h.lv === 10) break; m.addXp(h, needXp(h.lv)); } assert.equal(h.pts, 0); assert.deepEqual(h.rk, [4, 4, 2]); }
});
test('moba: tự tay hạ lính được đủ vàng, đứng gần được một phần, hạ tướng và phá trụ cũng có vàng', () => {
  const m = new Match(['heo', 'meo'], [false, false]), [a, b] = m.heroes; m.spawnWave(); const L = m.minions.filter((x) => x.team === 1); L.forEach((x) => { x.x = 0; }); a.x = 1; let g = a.gold;
  m.hurt(L[0], 1e4, a); const full = a.gold - g; g = a.gold; m.hurt(L[1], 1e4, null); const part = a.gold - g; assert.ok(full > part && part > 0); assert.equal(a.cs, 1);
  g = a.gold; m.hurt(b, 1e5, a); assert.ok(a.gold - g > 200); g = a.gold; m.hurt(m.builds.find((q) => q.team === 1 && !q.tower), 1e5, a); assert.ok(a.gold > g);
});
test('moba: mua, nâng, bán trang bị: trừ đúng vàng, tối đa 5 món, máu cộng rồi trừ lại đúng, gửi lặp không mua 2 lần', () => {
  const m = new Match(['heo', 'meo'], [false, false]), h = m.heroes[0], tim = MBI.findIndex((x) => x.id === 'tim'), max = h.max; h.gold = 100; assert.match(m.buy(h, tim), /thiếu 250/); h.gold = 1e4;
  for (let i = 0; i < 3; i++) assert.equal(m.buy(h, tim), null); assert.equal(h.gold, 1e4 - 1450); assert.equal(h.max, max + 450); assert.match(m.buy(h, tim), /cao nhất/);
  let i = 0; while (h.items.length < MBS) { if (i !== tim) m.buy(h, i); i++; } assert.match(m.buy(h, MBI.length - 1), /đủ 5/); const g = h.gold; m.sell(h, tim); assert.equal(h.gold, g + 1015); assert.equal(m.buy(h, 99), 'x'); assert.equal(m.sell(h, -1), 'x');
  const all = mbSum(MBI.map((_, q) => [q, 3])); assert.equal(Object.keys(all.p).length, MBI.length); h.items.slice().forEach(([q]) => m.sell(h, q)); assert.equal(h.max, max);
  for (const k of ['heo', 'meo']) { let it = [], n = 0; for (let q; (q = mbSug(k, it)) >= 0; n++) { const o = it.find((x) => x[0] === q); if (o) o[1]++; else it.push([q, 1]); } assert.equal(it.length, MBS); assert.equal(n, MBS * 3); }
});
import { HKEYS as MBK } from '../public/game/moba.js';
import { MAP2, MAP3, zMax as mbZ } from '../public/game/moba-map.js';
const MBB = MAP2.bushes, MBC = MAP2.camps, mbBush = MAP2.bushAt;
const MB6 = MBK.slice(0, 6);
const mb3 = (a, b, bots = Array(6).fill(true)) => new Match([...a.map((hero) => ({ hero, team: 0 })), ...b.map((hero) => ({ hero, team: 1 }))], bots);
const mbRoom = (n, size) => { const r = new MobaRoom({ code: 'MOB3', name: 'x', theme: 'candy', isPublic: true, hooks: { emitState() {}, emitEvent() {}, getCoins: () => 0, addCoins() {} } }); r.meta.size = size; for (let i = 0; i < n; i++) r.join({ id: 'p' + i, name: 'N' + i, avatar: '🐱' }); assert.equal(r.start(), null); return r; };
test('moba 3v3: bot đấu bot luôn có đội thắng, mọi tướng đều dùng được cả 3 chiêu, hình trận gọn', () => {
  const used = new Set(); let big = 0;
  for (const [a, b] of [[['heo', 'meo', 'tho'], ['gau', 'cao', 'soc']], [['cao', 'soc', 'gau'], ['heo', 'tho', 'meo']], [['vit', 'coc', 'heo'], ['nhim', 'cut', 'tho']], [['nhim', 'cut', 'gau'], ['coc', 'vit', 'soc']]]) {
    const m = mb3(a, b), cast = m.cast; m.cast = function (h, i, x) { const e = cast.call(this, h, i, x); if (!e) used.add(h.hero + i); return e; };
    while (m.over < 0 && m.t < 1500) { m.step(); if (Math.round(m.t * 30) % 90 === 0) { big = Math.max(big, JSON.stringify(m.snap(false)).length); m.heroes.forEach((h) => assert.ok(Number.isFinite(h.hp) && Math.abs(h.x) < 37.1 && Math.abs(h.z) < 11.5)); } }
    assert.ok(m.over >= 0);
  }
  assert.ok(used.size >= 28, [...used].sort().join()); assert.ok(big < 7000, 'hình trận ' + big);
});
test('moba: nấp bụi và tàng hình thì địch không nhắm được, lại gần hoặc ra đòn thì lộ, chiêu trúng vùng vẫn dính', () => {
  const m = new Match(['soc', 'cao'], [false, false]), [a, b] = m.heroes; m.waveAt = 1e9; a.x = MBB[2].x; a.z = MBB[2].z; b.x = a.x + 5; b.z = 0; mbRun(m, 0.1); assert.ok(a.hid); assert.ok(!m.foes(1).includes(a)); assert.ok(m.foes(1, 1).includes(a));
  b.x = a.x + 1; b.z = a.z; mbRun(m, 0.1); assert.ok(!a.hid); b.x = a.x + 5; b.z = 0; mbRun(m, 1.6); assert.ok(a.hid);
  m.upSkill(b, 0); const hp = a.hp; m.cast(b, 0, { x: a.x - b.x, z: a.z - b.z }); mbRun(m, 1); assert.ok(a.hp < hp); assert.ok(b.reveal > 0 || mbBush(b.x, b.z) < 0);
  a.x = 0; a.z = 0; b.x = 4; b.z = 0; a.lv = 3; a.pts = 1; m.upSkill(a, 1); assert.equal(m.cast(a, 1, {}), null); mbRun(m, 0.1); assert.ok(a.hid); a.x = 3; a.inp.atk = 1; mbRun(m, 0.5); assert.ok(!a.hid);
});
test('moba: Thỏ hồi máu, Gấu che cả đội, hạ gục có người hỗ trợ được chia vàng', () => {
  const m = mb3(['tho', 'gau', 'heo'], ['meo', 'cao', 'soc'], []), [t, g, h, e] = m.heroes; m.waveAt = 1e9; [t, g, h].forEach((q) => { q.x = 0; }); e.x = 20; e.z = 5; t.pts = g.pts = 5; t.lv = g.lv = 3; m.upSkill(t, 1); m.upSkill(g, 1);
  h.hp = 100; m.cast(t, 1, {}); assert.ok(h.hp > 160); m.cast(g, 1, {}); assert.ok(h.sh > 100 && t.sh > 100); assert.equal(e.sh, 0);
  const gt = t.gold, gh = h.gold; m.hurt(e, 50, t); m.hurt(e, 1e5, h); assert.equal(h.k, 1); assert.equal(t.as, 1); assert.ok(h.gold - gh > t.gold - gt && t.gold > gt); assert.equal(m.kills[0], 1);
});
test('moba phòng: 2 người chơi 3v3 có 4 bot, đổi được sang cùng đội, không trùng tướng, đổi cỡ trận, người đông thì tự nâng cỡ', () => {
  const r = mbRoom(2, 3), team = (t) => r.order().filter((i) => r.g.picks[i].team === t), uniq = () => [0, 1].every((t) => new Set(team(t).map((i) => r.g.picks[i].hero)).size === team(t).length && team(t).length === r.size);
  assert.equal(r.playerCount(), 6); assert.ok(uniq()); assert.notEqual(r.g.picks[0].team, r.g.picks[1].team); assert.equal(r.action(1, { a: 'team' }), null); assert.equal(r.g.picks[0].team, r.g.picks[1].team); assert.ok(uniq());
  r.action(0, { a: 'hero', h: 'cao' }); assert.match(r.action(1, { a: 'hero', h: 'cao' }), /chọn Cáo Lửa rồi/); assert.ok(uniq()); assert.match(r.action(1, { a: 'size', n: 1 }), /chủ phòng/);
  assert.equal(r.action(0, { a: 'size', n: 1 }), null); assert.equal(r.playerCount(), 2); assert.ok(uniq()); assert.match(r.action(0, { a: 'team' }), /người thật/); r.action(0, { a: 'size', n: 3 }); assert.equal(r.playerCount(), 6); assert.ok(uniq());
  if (r.g.picks[0].team !== r.g.picks[1].team) r.action(1, { a: 'team' }); r.action(0, { a: 'ready' }); r.action(1, { a: 'ready' }); assert.equal(r.g.phase, 'fight'); const ix = r.g.order.indexOf(1); r.onFast(1, { q: 1, m: [1, 0], c: [] }); assert.equal(r.match.heroes[ix].inp.mx, 1);
  assert.match(r.action(0, { a: 'quit' }), /chờ N1/); assert.equal(r.action(1, { a: 'quit' }), null); assert.equal(r.g.phase, 'done'); r.destroy();
  const q = mbRoom(5, 1); assert.equal(q.size, 3); assert.equal(q.playerCount(), 6); assert.match(q.action(0, { a: 'size', n: 2 }), /5 người/); q.destroy(); const w = mbRoom(3, 2); assert.equal(w.size, 2); assert.equal(w.playerCount(), 4); w.destroy();
});
import { KIT as MBKIT, SPELLS as MBSP, okKit as mbOk } from '../public/game/moba-bonus.js';
const mbKit = (a, b, sp, ru, sp2 = [], ru2 = null) => { const m = new Match([{ hero: a, team: 0, sp, ru }, { hero: b, team: 1, sp: sp2, ru: ru2 }], [false, false]); m.waveAt = 1e9; m.heroes[0].x = 0; m.heroes[1].x = 1.8; m.heroes.forEach((h) => { h.z = 0; }); return m; };
test('moba phép bổ trợ: nhảy, hồi máu, chạy nhanh, khiên, cay, buồn ngủ; hồi phép riêng', () => {
  MBK.forEach((k) => assert.ok(mbOk(MBKIT[k]), k)); assert.ok(!mbOk({ sp: [1, 1], ru: [0, 0, 0, 0] })); assert.ok(!mbOk({ sp: [0, 1], ru: [9, 0, 0, 0] })); assert.ok(!mbOk({}));
  let m = mbKit('heo', 'meo', [0, 1], null), [a, b] = m.heroes; assert.equal(m.spell(a, 0, { x: -9, z: 0 }), null); assert.ok(Math.abs(a.x + 4.5) < 0.01); assert.equal(m.spell(a, 0, {}), 'cd'); a.hp = 100; m.spell(a, 1); assert.ok(a.hp > 190); a.cd[0] = 5; mbRun(m, 1); assert.ok(a.cd[3] > MBSP[0].cd - 3 && a.cd[3] < MBSP[0].cd);
  m = mbKit('heo', 'meo', [2, 3], null); [a] = m.heroes; m.slow(a, 0.5, 3); const v = m.speedOf(a); m.spell(a, 0); assert.ok(m.speedOf(a) > v * 2); m.spell(a, 1); assert.ok(a.sh > 100);
  m = mbKit('heo', 'meo', [4, 5], null); [a, b] = m.heroes; b.x = 20; assert.equal(m.spell(a, 0), 'far'); assert.equal(a.cd[3], 0); b.x = 5; const hp = b.hp; m.spell(a, 0); m.spell(a, 1); assert.ok(b.weak > 0 && b.slow > 0); const o = a.hp; m.hurt(a, 100, b); const weak = o - a.hp; b.weak = 0; a.hp = o; m.hurt(a, 100, b); assert.ok(weak < (o - a.hp) * 0.7); mbRun(m, 4.2); assert.ok(hp - b.hp > 60 && hp - b.hp < 90, 'cay ' + (hp - b.hp)); assert.equal(b.burn, null);
  b.hp = 1; b.dead = 0; a.cd = [0, 0, 0, 0, 0]; a.x = 0; b.x = 3; m.spell(a, 0); mbRun(m, 1); assert.ok(b.dead > 0); assert.equal(a.k, 1);
});
test('moba bảng ngọc: mỗi ngọc chính và ngọc phụ đều có tác dụng', () => {
  const hit = (ru, n, kind = 'a') => { const m = mbKit('meo', 'heo', [], ru), [a, b] = m.heroes; const s = b.hp; for (let i = 0; i < n; i++) { m.hurt(b, 50, a, kind); m.t += 0.5; } return { m, a, b, d: s - b.hp }; }, no = [4, 2, 1, 1];
  assert.ok(hit([0, 2, 1, 1], 3).d > hit(no, 3).d + 25); assert.ok(hit([1, 2, 1, 1], 1, 's').d > hit(no, 1, 's').d + 15); assert.equal(Math.round(hit([1, 2, 1, 1], 1).d), Math.round(hit(no, 1).d));
  { const m = mbKit('meo', 'heo', [], [2, 2, 1, 1]), [a, b] = m.heroes; for (let i = 0; i < 6; i++) { m.hurt(b, 10, a); mbRun(m, 0.5); } assert.equal(a.heat, 5); b.x = 30; mbRun(m, 7); assert.equal(a.heat, 0); }
  { const m = mbKit('meo', 'heo', [], [3, 2, 1, 1]), [a, b] = m.heroes, x = a.max; a.hp = 200; m.hurt(b, 10, a); assert.ok(a.max === x + 6 && a.hp > 215); }
  { const m = mbKit('meo', 'heo', [], [5, 2, 1, 1]), [a, b] = m.heroes; a.hp = 200; m.hurt(b, 10, a); assert.ok(a.haste > 1 && a.hp > 210); }
  { const m = mbKit('meo', 'heo', [], [4, 2, 1, 1]), [a, b] = m.heroes; a.hp = 200; m.hurt(b, 10, a); assert.ok(a.hp > 220); }
  const q = (ru) => mbKit('meo', 'heo', [1, 3], ru).heroes[0], n = q(null); assert.equal(q([0, 0, 0, 0]).max, n.max + 90); assert.equal(q([0, 0, 0, 0]).I.atk, 8); assert.ok(q([0, 1, 0, 0]).I.as > 0.1);
  { const m = mbKit('meo', 'heo', [1, 3], [0, 0, 1, 0]), [a] = m.heroes, g = a.gold; m.pay(a, 100, a); assert.equal(a.gold - g, 112); m.buy(a, MBI.findIndex((x) => x.id === 'giap')); assert.equal(a.I.ar, 25); }
  { const m = mbKit('meo', 'heo', [1, 3], [4, 0, 1, 1]), [a] = m.heroes; a.hp = 100; m.spell(a, 0); assert.ok(a.hp > 215); assert.ok(Math.abs(a.cd[3] - 60) < 0.01); }
});
test('moba phòng: đổi phép và ngọc, đổi tướng thì về bộ gợi ý, bộ sai thì báo, bot cũng dùng phép', () => {
  const r = mbRoom(1, 3), x = r.g.picks[0]; assert.ok(r.order().every((i) => mbOk(r.g.picks[i]))); assert.match(r.action(0, { a: 'kit', sp: [1, 1], ru: [0, 0, 0, 0] }), /Chọn đủ/); assert.equal(r.action(0, { a: 'kit', sp: [5, 2], ru: [2, 1, 2, 0] }), null); assert.deepEqual(x.sp, [5, 2]);
  r.action(0, { a: 'ready' }); assert.deepEqual(r.match.heroes[r.g.order.indexOf(0)].sp, [5, 2]); r.onFast(0, { q: 1, m: [0, 0], c: [[1, 5, 0, 0]] }); assert.ok(r.match.heroes[r.g.order.indexOf(0)].cd[4] > 0); r.destroy();
  const w = mbRoom(1, 1); w.action(0, { a: 'kit', sp: [5, 2], ru: [2, 1, 2, 0] }); const h = MBK.find((k) => k !== w.g.picks[0].hero); w.action(0, { a: 'hero', h }); assert.deepEqual(w.g.picks[0].sp, MBKIT[h].sp); w.destroy();
  const m = new Match(MB6.map((hero, i) => ({ hero, team: i % 2, ...MBKIT[hero] })), Array(6).fill(true)), used = new Set(), f = m.spell; m.spell = function (h, j, a) { const e = f.call(this, h, j, a); if (!e) used.add(h.sp[j]); return e; }; while (m.over < 0 && m.t < 1500) m.step(); assert.ok(m.over >= 0); assert.ok(used.size >= 3, [...used].join());
});

test('moba trang bị: Dao Sấm giật sét lan, Giáp Lửa đốt quanh mình, mỗi món đều có công dụng ghi vào sổ', () => {
  const ix = (id) => MBI.findIndex((x) => x.id === id), set = (h, m, id, lv) => { h.gold = 9999; for (let i = 0; i < lv; i++) assert.equal(m.buy(h, ix(id)) || null, null); };
  { const m = mbKit('meo', 'heo', [], null), [a, b] = m.heroes; set(a, m, 'dien', 3); m.fx.length = 0; b.x = a.x + 3; b.z = a.z; for (let i = 0; i < 4; i++) m.land(a, b, 20, 2, a.x, a.z, 0, i === 3); assert.ok(m.fx.some((e) => e.k === 'zap' && e.h === 0 && e.p.length >= 4), 'có tia sét'); assert.ok(a.st.it.dien > 20); }
  { const m = mbKit('gau', 'heo', [], null), [a, b] = m.heroes; set(a, m, 'lua', 2); b.x = a.x + 1.5; b.z = a.z; b.bot = false; a.bot = false; const hp = b.hp; for (let i = 0; i < 60; i++) { b.x = a.x + 1.5; m.step(); } assert.ok(hp - b.hp > 10); assert.ok(a.st.it.lua > 10); }
  { const m = mbKit('meo', 'gau', [], null), [a, b] = m.heroes; set(b, m, 'giap', 3); const o = a.hp; m.hurt(b, 200, a); assert.ok(a.hp < o, 'phản đòn'); assert.ok(b.st.it.giap > 0); }
  { const m = mbKit('meo', 'gau', [], null), [, b] = m.heroes; set(b, m, 'rua', 1); b.hp = b.max * 0.31; m.hurt(b, 60, m.heroes[0]); assert.ok(b.sh > 0, 'tự bật khiên'); }
});
test('moba bảng tổng kết: cộng đúng hạ gục, sát thương, có người hay nhất, phòng giữ lại để xem sau trận', () => {
  const m = new Match(MB6.map((hero, i) => ({ hero, team: i % 2, ...MBKIT[hero] })), Array(6).fill(true)); while (m.over < 0 && m.t < 1500) m.step();
  const g = m.summary(MB6.map((k, i) => ({ seat: i, name: k, bot: true }))); assert.equal(g.rows.length, 6); assert.equal(g.win, m.over); assert.ok(g.rows[g.mvp]);
  for (const t of [0, 1]) { const T = g.rows.filter((r) => r.team === t); assert.ok(T.reduce((a, r) => a + r.k, 0) <= g.kills[t]); }
  g.rows.forEach((r) => { assert.ok(r.dh > 0 && r.g > 0); assert.ok(Math.abs(r.src.reduce((a, b) => a + b, 0) - r.dh) < 5, 'nguồn sát thương cộng lại bằng tổng'); });
});
test('moba phòng chờ: chọn tướng, phép, sẵn sàng khi chưa bắt đầu; mọi người sẵn sàng thì vào trận luôn', () => {
  const r = new MobaRoom({ code: 'MOB9', name: 'x', theme: 'candy', isPublic: true, hooks: { emitState() {}, emitEvent() {}, getCoins: () => 0, addCoins() {} } }); r.join({ id: 'a', name: 'A' }); r.join({ id: 'b', name: 'B' });
  assert.equal(r.viewFor(0).mb.phase, 'wait'); assert.ok(!r.action(0, { a: 'hero', h: 'cao' })); assert.equal(r.viewFor(1).mb.picks[0].hero, 'cao'); assert.match(r.action(1, { a: 'size', n: 1 }), /chủ phòng/); assert.ok(!r.action(0, { a: 'kit', sp: [5, 2], ru: [2, 1, 2, 0] }));
  assert.ok(!r.action(1, { a: 'ready' })); assert.equal(r.viewFor(0).mb.picks[1].ok, true); r.action(1, { a: 'ready', off: 1 }); assert.equal(r.viewFor(0).mb.picks[1].ok, false); r.action(1, { a: 'ready' }); r.action(0, { a: 'ready' }); r.start('a');
  assert.equal(r.g.phase, 'fight'); const h = r.match.heroes[r.g.order.indexOf(0)]; assert.equal(h.hero, 'cao'); assert.deepEqual(h.sp, [5, 2]); r.destroy();
});

test('moba: nhà chính sập giữa nhịp thì trận dừng êm, bot còn lại không gây lỗi', () => {
  const m = new Match(MB6.map((hero, i) => ({ hero, team: i % 2, ...MBKIT[hero] })), Array(6).fill(true)); for (let i = 0; i < 90; i++) m.step();
  m.stepHero = function (h, dt) { if (h.ix === 0) { this.builds.filter((b) => b.team === 1).forEach((b) => { b.hp = 0; }); this.over = 0; } else assert.fail('vẫn chạy tiếp sau khi trận xong'); }; m.step(); assert.equal(m.over, 0);
});
import { twOf as mbTw, FT as MBF, SKD as MBD, MODE as MBM } from '../public/game/moba.js';
import { existsSync as mbHas, readFileSync as mbRead } from 'node:fs';
const mbDuel = (a, b, lv = 5) => { const m = new Match([a, b], [false, false], () => 0.5); m.waveAt = 1e9; m.fruit = []; m.heroes.forEach((h) => { h.z = 0; h.lv = lv; h.pts = 5; [0, 1, 0, 1, 2].forEach((i) => m.upSkill(h, i)); h.rk = [2, 2, 1]; }); return m; };
test('moba: nhà chính bắn trả tướng địch như trụ, tầm xa hơn trụ; đang còn trụ che vẫn bắn', () => {
  const m = mbDuel('meo', 'heo'), a = m.heroes[0], nx = m.builds.find((b) => b.team === 1 && b.tower < 0); assert.ok(mbTw(nx).range > mbTw({ tower: 0 }).range); m.builds.forEach((b) => { if (b.team === 1 && b.tower >= 0) b.hp = 0; });
  a.x = nx.x - mbTw(nx).range + 0.5; const x = a.x; for (let i = 0; i < 60; i++) { a.x = x; m.step(); } assert.ok(a.hp < a.max * 0.9 || a.dead > 0, 'nhà chính phải bắn'); a.dead = 0; a.hp = a.max; a.x = nx.x - 12; m.shots = []; mbRun(m, 1); assert.equal(Math.round(a.hp), Math.round(a.max));
});
test('moba: bệ hồi máu phóng sét, càng đứng lâu càng đau, tướng trâu nhất cũng gục trong 3 giây, đội nhà thì an toàn', () => {
  const m = mbDuel('heo', 'gau', 10), [a, b] = m.heroes; m.builds.forEach((q) => { if (q.team === 1) q.hp = q.tower < 0 ? q.hp : 0; }); a.max = a.hp = 3000; b.x = 36; let t = 0; const d = []; let o = a.hp;
  while (!a.dead && t < 5) { a.x = 35; a.z = 3; m.step(); t += DT; if (a.hp < o - 100) d.push(o - a.hp); o = a.hp; } assert.ok(t < 3, 'gục sau ' + t); assert.ok(d[1] > d[0]); assert.equal(b.hp, b.max); assert.ok(m.fx.some((e) => e.k === 'fount' && e.t === 1)); assert.ok(MBF.range > 4);
});
test('moba tướng mới: Vịt bắn càng xa càng đau, Ếch kéo địch lại gần, Nhím quay gai vừa chạy vừa cắt, Cụt đóng băng', () => {
  const far = (x) => { const m = mbDuel('vit', 'gau'), [a, b] = m.heroes; a.x = 0; b.x = x; a.acd = 99; m.cast(a, 0, { x: 1, z: 0 }); for (let i = 0; i < 30; i++) { m.step(); b.x = x; } return b.max - b.hp; }; assert.ok(far(11) > far(2) * 1.25 && far(2) > 30);
  { const m = mbDuel('coc', 'meo'), [a, b] = m.heroes; a.x = 0; b.x = 6; m.cast(a, 0, { x: 1, z: 0 }); mbRun(m, 0.9); assert.ok(b.x < 2.6, 'bị kéo về ' + b.x); }
  { const m = mbDuel('nhim', 'gau'), [a, b] = m.heroes; a.x = 0; b.x = 1.6; m.cast(a, 1, {}); const x = a.x; a.inp.mx = -1; mbRun(m, 0.5); assert.ok(b.hp < b.max && a.x < x - 1 && a.spin); m.stun(a, 1); assert.equal(a.spin, null); }
  { const m = mbDuel('cut', 'heo'), [a, b] = m.heroes; a.x = 0; b.x = 5; m.cast(a, 2, { x: 5, z: 0 }); let ice = 0; for (let i = 0; i < 100; i++) { m.step(); if (b.ice > 0) ice = 1; } assert.ok(ice && b.hp < b.max); }
});
test('moba đồ mới: Búa làm nứt giáp, Kem làm chậm khi ra chiêu, Tiêu giảm hồi máu', () => {
  const ix = (id) => MBI.findIndex((x) => x.id === id), give = (m, h, id) => m.gear(h, [[ix(id), 3]]);
  { const m = mbDuel('meo', 'gau'), [a, b] = m.heroes; give(m, a, 'bua'); const h1 = m.hurt(b, 50, a, 'a'); for (let i = 0; i < 4; i++) { m.t += 0.5; m.hurt(b, 1, a, 'a'); } m.t += 0.5; assert.ok(m.hurt(b, 50, a, 'a') > h1 * 1.08); assert.ok(m.fx.some((e) => e.k === 'crack')); }
  { const m = mbDuel('cao', 'gau'), [a, b] = m.heroes; give(m, a, 'kem'); m.hurt(b, 20, a, 's'); assert.ok(b.slow > 0 && m.fx.some((e) => e.k === 'frost')); }
  { const m = mbDuel('meo', 'gau'), [a, b] = m.heroes; b.hp = 200; m.heal(b, 100); const n = b.hp - 200; give(m, a, 'tieu'); m.hurt(b, 1, a, 'a'); b.hp = 200; m.heal(b, 100); assert.ok(b.hp - 200 < n * 0.6); }
});
test('moba cân bằng: cùng cấp cùng vàng, xạ thủ hạ tướng trâu trong 6–13 giây; mọi tướng, món đều có đủ hình', () => {
  for (const [a, b] of [['meo', 'heo'], ['vit', 'heo'], ['meo', 'gau'], ['vit', 'gau']]) {
    const m = mbDuel(a, b, 7), [x, y] = m.heroes; m.heroes.forEach((h) => { h.gold = 4300; for (let i; (i = mbSug(h.hero, h.items)) >= 0;) if (m.buy(h, i)) break; h.hp = h.max; }); x.x = -6; let t = 0; while (!y.dead && t < 30) { x.hp = x.max; x.x = -6; x.z = 0; y.x = -1.5; y.z = 0; x.inp.atk = 1; m.cast(x, 0, { x: 1, z: 0 }); m.step(); t += DT; } assert.ok(t > 5 && t < 14, `${a} hạ ${b}: ${t.toFixed(1)}s`);
  }
  const P = new URL('../public/img/moba/', import.meta.url); for (const k of MBK) { assert.ok(mbHas(new URL(`hero_${k}.webp`, P)), k); assert.equal(MBD[k].length, 6); HEROES[k].sk.forEach((s) => assert.ok(mbHas(new URL(`ic_${s.icon}.webp`, P)), s.icon)); } MBI.forEach((i) => assert.ok(mbHas(new URL(`it_${i.id}.webp`, P)), i.id));
  const sum = mbRead(new URL('../public/ui/moba-sum.js', import.meta.url), 'utf8'); MBI.forEach((i) => assert.ok(sum.includes(` ${i.id}: (v)`), 'bảng tổng kết thiếu ' + i.id));
  Object.values(MBM).flat().forEach((v) => assert.ok(v >= 0.75 && v <= 1.35));
});
import { CAMP_AT as MBCA, CAMP_S as MBCS, SKA as MBA } from '../public/game/moba.js';
test('moba trụ: tướng băng trụ thì bị bắn trước lính, bị nhắm rồi thì bắn tới khi ra khỏi tầm; đi cùng lính đúng luật thì trụ bắn lính', () => {
  const set = (ax, bx) => { const m = mbDuel('heo', 'meo'), [a, b] = m.heroes, T = m.builds.find((q) => q.team === 1 && q.tower === 0); m.waveAt = 0; m.step(); m.waveAt = 1e9; m.minions = m.minions.filter((q) => q.team === 0).slice(0, 3); const hold = (n) => { for (let i = 0; i < n; i++) { m.minions.forEach((q, k) => { q.x = T.x - 1.8; q.z = (k - 1) * 0.8; q.hp = q.max = 5000; }); a.x = T.x + ax; b.x = T.x + bx; a.hp = a.max; b.hp = b.max; a.dead = b.dead = 0; m.step(); } }; return { m, a, b, T, hold }; };
  { const { a, T, hold } = set(-4, 20); hold(20); assert.notEqual(T.tgt, a.id, 'đứng sau lính thì trụ bắn lính'); }
  { const { m, a, b, T, hold } = set(-5, 5); hold(20); assert.notEqual(T.tgt, a.id); m.hurt(b, 5, a); hold(3); assert.equal(T.tgt, a.id, 'đánh tướng nhà là bị nhắm'); hold(150); assert.equal(T.tgt, a.id, 'nhắm rồi thì không quay lại bắn lính'); }
  { const { a, T, hold } = set(2.5, 20); hold(3); assert.equal(T.tgt, a.id, 'vượt qua trụ'); }
  { const { a, T, hold } = set(-3, -1); hold(3); assert.equal(T.tgt, a.id, 'áp sát tướng đang nép trụ'); }
});
test('moba quái rừng: đứng yên trong hang, bị đánh thì đánh lại, kéo xa thì về hồi máu, hạ được vàng và kinh nghiệm rồi mọc lại', () => {
  const m = mbDuel('heo', 'meo', 1), [a, b] = m.heroes; mbRun(m, MBCA + 0.5); const L = m.minions.filter((q) => q.mob); assert.equal(L.length, 4); assert.deepEqual(MBC.map((c) => c.x).sort((p, q) => p - q), [-12.25, -12.25, 12.25, 12.25]);
  MBC.forEach((c) => assert.ok(mbZ(c.x) > Math.abs(c.z) + 1.5)); assert.equal(mbZ(0), 8.4); const c = L.find((q) => q.kind === 'cua' && q.x < 0), hp = a.hp;
  a.x = c.x; a.z = c.z - 2.6; mbRun(m, 2); assert.equal(c.hp, c.max, 'đứng gần không tự gây sự'); assert.equal(a.hp, hp); a.inp.atk = 1; mbRun(m, 3); assert.ok(c.hp < c.max && a.hp < a.max); a.inp.atk = 0; a.x = 0; a.z = 0; mbRun(m, 4); assert.equal(c.hp, c.max); assert.ok(Math.hypot(c.x + 12.25, c.z - 9.2) < 0.5);
  const g = a.gold, x = a.xp, g2 = b.gold; m.hurt(c, 1e5, a); mbRun(m, 0.1); assert.ok(a.gold - g > 100 && a.xp > x && b.gold - g2 < 5); assert.equal(a.cs, 1); assert.equal(m.minions.filter((q) => q.mob).length, 3); assert.ok(m.snap().c[1] > 40); mbRun(m, MBCS); assert.equal(m.minions.filter((q) => q.mob).length, 4);
  const w = new Match(['heo', 'meo'], [true, true]); let jg = 0; for (let i = 0; i < 30 * 400 && w.over < 0; i++) { w.step(); jg = Math.max(jg, ...w.heroes.map((h) => h.jg || 0)); } assert.ok(jg > 0, 'bot cũng vào rừng'); assert.ok(w.minions.every((q) => Number.isFinite(q.x)));
});
test('moba chiêu 2: mỗi tướng một kiểu, chỉ Mèo lướt; bẫy trứng, tường băng, phồng bụng, khiên bùn, lửa ma trơi đều đúng công dụng', () => {
  const dash = MBK.filter((k) => { const m = mbDuel(k, 'gau'), h = m.heroes[0]; h.x = 0; m.heroes[1].x = 20; assert.equal(m.cast(h, 1, { x: 3, z: 0 }), null); return h.dash || h.air; }); assert.deepEqual(dash, ['meo']); MBK.forEach((k) => assert.equal(MBA[k].length, 3));
  { const m = mbDuel('vit', 'heo'), [a, b] = m.heroes; a.x = 0; b.x = 9; for (let i = 0; i < 3; i++) { a.cd[1] = 0; m.cast(a, 1, { x: 4, z: i - 1 }); } assert.equal(m.zones.filter((z) => z.k === 'trap').length, 2); mbRun(m, 1); assert.equal(b.hp, b.max); b.x = 4; mbRun(m, 0.1); assert.ok(b.hp < b.max && m.speedOf(b) < 0.5 && a.rapid > 2); }
  { const m = mbDuel('cut', 'heo'), [a, b] = m.heroes; a.x = 0; b.x = 6; m.cast(a, 1, { x: 3, z: 0 }); b.inp.mx = -1; mbRun(m, 2.5); assert.ok(b.x > 3.5, 'địch bị chặn ' + b.x); a.inp.mx = 1; mbRun(m, 0.8); mbRun(m, 1); assert.ok(b.x < 6); const n = mbDuel('cut', 'heo'), [c] = n.heroes; c.x = 0; n.heroes[1].x = 25; n.cast(c, 1, { x: 2, z: 0 }); c.inp.mx = 1; mbRun(n, 1.2); assert.ok(c.x > 4, 'mình đi xuyên qua'); }
  { const m = mbDuel('coc', 'heo'), [a, b] = m.heroes; a.x = 0; b.x = 2; m.cast(a, 1, {}); const h0 = a.hp; m.hurt(a, 100, b); const soft = h0 - a.hp; mbRun(m, 1.9); assert.ok(b.x > 4 && b.hp < b.max); a.hp = h0; m.hurt(a, 100, b); assert.ok(soft < (h0 - a.hp) * 0.75); }
  { const m = mbDuel('heo', 'meo'), [a, b] = m.heroes; a.x = 0; b.x = 1.8; m.cast(a, 1, {}); assert.ok(a.sh > 100 && b.hp === b.max); m.hurt(a, 9999, b, 't'); if (!a.dead) { m.step(); assert.ok(b.hp < b.max); } const n = mbDuel('heo', 'meo'), [c, d] = n.heroes; c.x = 0; n.cast(c, 1, {}); for (let i = 0; i < 80; i++) { d.x = 2.5; n.step(); } assert.ok(d.hp < d.max && d.slow > 0 && c.sh === 0); }
  { const m = mbDuel('cao', 'gau'), [a, b] = m.heroes; a.x = 0; b.x = 4; m.cast(a, 1, {}); a.acd = 99; assert.equal(a.wisp.n, 3); mbRun(m, 2); assert.equal(a.wisp, null); assert.ok(b.max - b.hp > 60); }
});

test('moba: bảng đọc chiêu khớp với số trong trận', async () => {
  const { Match, HEROES, HKEYS, SKMAX, SKA } = await import('../public/game/moba.js'); const { skInfo } = await import('../public/game/moba-info.js');
  for (const k of HKEYS) for (let i = 0; i < 3; i++) {
    const q = skInfo(k, i, { A: 100, max: 1000, sk: 0.1, cdr: 0.1, aid: 1 });
    assert.equal(typeof q.note, 'string'); assert.ok(HEROES[k].sk[i].stat); assert.equal(q.need.length, SKMAX[i]);
    for (const r of q.rows) { assert.equal(r.v.length, SKMAX[i]); for (const v of r.v) assert.match(v, /^\d+(,\d)?$/); }
    const cd = q.rows.at(-1).v.map((v) => +v.replace(',', '.')); assert.ok(cd.every((v, j) => !j || v < cd[j - 1]), 'bậc cao hồi nhanh hơn'); assert.equal(typeof SKA[k][i], 'number');
  }
  // khiên bùn: lá chắn thật đúng bằng số ghi trong bảng
  const m = new Match([{ hero: 'heo', team: 0 }, { hero: 'meo', team: 1 }], [false, false], () => 0.5), h = m.heroes[0]; m.addXp(h, 900); m.upSkill(h, 1); m.upSkill(h, 1); h.cd[1] = 0; assert.equal(m.cast(h, 1, { x: 1, z: 0 }), null);
  assert.equal(String(Math.round(h.sh)), skInfo('heo', 1, { A: 1, max: h.max, aid: h.aid }).rows[0].v[1]);
});

// ---------- Đấu Trường Pum: 1v1v1 trên sân chữ Y ----------
const mbRoom3 = (n) => { const r = new MobaRoom({ code: 'MOBY', name: 'x', theme: 'candy', isPublic: true, hooks: { emitState() {}, emitEvent() {}, getCoins: () => 0, addCoins() {} } }); for (let i = 0; i < n; i++) r.join({ id: 'p' + i, name: 'N' + i, avatar: '🐱' }); return { r, start() { assert.equal(r.start(), null); for (let i = 0; i < n; i++) r.action(i, { a: 'ready' }); } }; };
const mbY = (heroes, bots = [1, 1, 1], seed = 5) => { let s = seed; return new Match(heroes.map((hero, team) => ({ hero, team })), bots, () => (s = (s * 16807) % 2147483647) / 2147483647, true); };
test('moba 1v1v1: sân đối xứng ba phía, mép sân chặn đúng, nhà trụ rừng bụi đều nằm trong sân', () => {
  const rot = (p, k) => { const a = (k * 2 * Math.PI) / 3; return { x: p.x * Math.cos(a) - p.z * Math.sin(a), z: p.x * Math.sin(a) + p.z * Math.cos(a) }; }, inn = (p) => MAP3.outside(p) < 1e-9;
  for (const p of [...MAP3.builds, ...MAP3.camps, ...MAP3.bushes, ...MAP3.fruits]) assert.ok(inn(p));
  for (let i = 0; i < 4000; i++) { const p = { x: (i % 80) - 40, z: Math.floor(i / 80) * 1.7 - 42 }, q = MAP3.clamp({ ...p }); assert.ok(MAP3.outside(q) < 1e-6); for (const k of [1, 2]) assert.ok(Math.abs(MAP3.outside(rot(p, k)) - MAP3.outside(p)) < 1e-6); }
  assert.equal(MAP3.builds.length, 6); assert.equal(MAP2.builds.length, 6); assert.ok(!inn({ x: 20, z: 0 })); // khe giữa hai nhánh là vách
});
test('moba 1v1v1: nhà sập thì loại, nhà cuối cùng thắng, lính đổi hướng sang nhà còn đứng', () => {
  const m = mbY(['heo', 'meo', 'cao'], [0, 0, 0]); for (let i = 0; i < 30 * 8; i++) m.step(); assert.equal(m.minions.filter((q) => !q.mob).length, 15); assert.equal(m.over, -1);
  const kill = (t) => { m.builds.filter((b) => b.team === t && b.tower >= 0).forEach((b) => { b.hp = 0; }); const n = m.builds.find((b) => b.team === t && b.tower < 0); n.hp = 1; m.hurt(n, 99, m.heroes[0]); };
  const g = m.heroes[0].gold; kill(1); assert.deepEqual(m.gone, [1]); assert.equal(m.over, -1); assert.ok(m.heroes[0].gold > g); assert.ok(m.heroes[1].dead > 900); assert.ok(!m.minions.some((q) => q.team === 1 && q.hp > 0));
  for (let i = 0; i < 30 * 40; i++) m.step(); assert.ok(m.heroes[1].dead > 900); assert.ok(m.minions.filter((q) => !q.mob).every((q) => q.to !== 1 && q.team !== 1)); assert.ok(!('mk' in m.snap()));
  kill(2); assert.equal(m.over, 0); assert.deepEqual([0, 1, 2].map((t) => m.rankOf(t)), [1, 3, 2]); const S = m.summary(); assert.equal(S.mvp, 0); assert.deepEqual(S.rank, [1, 3, 2]);
});
test('moba 1v1v1: mỗi lượt có một nhà bị nhắm, sáu lượt thì nhà nào cũng bị đúng hai lần', () => {
  const m = mbY(['heo', 'meo', 'cao'], [0, 0, 0]), n = [0, 0, 0]; for (let w = 0; w < 14; w++) { m.minions = []; m.spawnWave(); if (m.mark >= 0) { n[m.mark]++; assert.ok(m.minions.every((q) => q.team === m.mark || q.to === m.mark)); } } assert.deepEqual(n, [4, 4, 4]);
});
test('moba 1v1v1: ba bot tự đánh hết trận, không ai lọt ra ngoài sân', () => {
  for (const L of [['heo', 'vit', 'tho'], ['nhim', 'cut', 'gau']]) { const m = mbY(L); while (m.over < 0 && m.t < 1800) { m.step(); m.heroes.forEach((h) => assert.ok(MAP3.outside(h) < 0.05 && Number.isFinite(h.hp))); } assert.ok(m.over >= 0, `quá ${Math.round(m.t)} giây`); assert.equal(m.gone.length, 2); JSON.stringify(m.snap()); }
});
test('moba 1v1v1: phòng 3 người mỗi người một nhà, thêm người thứ tư thì tự đổi cỡ, đầu hàng chỉ loại mình, tiền cộng lại bằng 0', () => {
  const { r, start } = mbRoom3(3); assert.equal(r.lobAct(0, { a: 'size', n: 'ffa' }), null); assert.deepEqual(r.lobby().filter(Boolean).map((x) => x.team).sort(), [0, 1, 2]); assert.match(r.lobAct(0, { a: 'team' }), /người thật/);
  start(); assert.ok(r.match.ffa); r.action(1, { a: 'quit' }); assert.equal(r.match.gone.length, 1); assert.equal(r.g.phase, 'fight'); r.action(2, { a: 'quit' }); assert.equal(r.g.phase, 'done'); assert.equal(r.match.over, r.g.picks[0].team); assert.equal(r.g.sum.ffa, true); r.destroy();
  const q = mbRoom3(4).r; q.meta.size = 'ffa'; const L = q.lobby().filter(Boolean); assert.equal(q.ffa, false); assert.equal(q.size, 2); assert.equal(L.filter((x) => x.team === 0).length, 2); assert.match(q.lobAct(0, { a: 'size', n: 'ffa' }), /không xếp vừa/); q.destroy();
});

import { multiGap as mbGap } from '../public/game/moba.js';
test('moba báo hạ gục: double tới penta đếm đúng khoảng giờ, chuỗi chỉ đứt khi ngã, có chiến công đầu, quét sạch, chặn chuỗi', () => {
  const m = new Match(['heo', 'meo', 'cao', 'vit'].map((hero, i) => ({ hero, team: i < 2 ? 0 : 1 })), [false, false, false, false], () => 0.5), [a, b, c, d] = m.heroes, kill = (u, by) => { m.fx = []; u.dead = 0; u.hp = 1; m.die(u, by); return m.fx.find((q) => q.k === 'kill'); };
  let e = kill(c, a); assert.deepEqual([e.m, e.s, e.one, e.ace, e.cut], [1, 1, 1, 0, 0]);
  m.t += 9; e = kill(d, a); assert.deepEqual([e.m, e.s, e.one, e.ace], [2, 2, 0, 1]); m.t += 9; e = kill(c, a); assert.equal(e.m, 3); m.t += mbGap(3) - 1; e = kill(c, a); assert.equal(e.m, 4); m.t += mbGap(4) - 1; e = kill(c, a); assert.deepEqual([e.m, e.s], [5, 5]);
  m.t += 40; e = kill(c, a); assert.deepEqual([e.m, e.s], [1, 6], 'hết giờ thì đếm lại, nhưng chuỗi vẫn còn');
  e = kill(a, c); assert.equal(e.cut, 6); assert.equal(a.streak, 0); e = kill(c, a); assert.deepEqual([e.m, e.s], [1, 1]); const r = m.summary().rows[0]; assert.deepEqual([r.best, r.multi], [6, 5]); assert.equal(b.streak, 0);
});
