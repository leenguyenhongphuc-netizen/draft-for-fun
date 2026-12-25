import test from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../public/game/room.js';
import { XiDachRoom } from '../public/game/xidach.js';
import { BaiCaoRoom } from '../public/game/baicao.js';
import { CaNguaRoom } from '../public/game/cangua.js';
import { TyPhuRoom } from '../public/game/typhu.js';
import { LoToRoom } from '../public/game/loto.js';
import { PokerRoom } from '../public/game/poker.js';
import { CaroRoom } from '../public/game/caro.js';
import { ChessRoom } from '../public/game/chess.js';
import { XiangqiRoom } from '../public/game/xiangqi.js';
import { MobaRoom } from '../public/game/moba.js';
import { SnakeRoom } from '../public/game/snake.js';
import { FoldRoom } from '../public/game/fold.js';
import { BauCuaRoom, TaiXiuRoom } from '../public/game/dicebet.js';
import { SpinRoom } from '../public/game/spin.js';
import { DuoiHinhRoom } from '../public/game/duoihinh.js';
import { DuaThuRoom } from '../public/game/duathu.js';
import { NoiTuRoom } from '../public/game/noitu.js';
import { HippoRoom } from '../public/game/hippo.js';
import { OanQuanRoom } from '../public/game/oanquan.js';
import { DominoRoom } from '../public/game/domino.js';
import { TrieuPhuRoom } from '../public/game/trieuphu.js';
import { BidaRoom } from '../public/game/bida.js';
import { KeoCoRoom } from '../public/game/keoco.js';
import { CaSauRoom } from '../public/game/casau.js';
import { DoiQuaRoom } from '../public/game/doiqua.js';

const hooks = { emitState() {}, emitEvent() {}, getCoins: () => 1000, addCoins() {} };
const ALL = { Room, XiDachRoom, BaiCaoRoom, CaNguaRoom, TyPhuRoom, LoToRoom, PokerRoom, CaroRoom, ChessRoom, XiangqiRoom, SnakeRoom, FoldRoom, BauCuaRoom, TaiXiuRoom, SpinRoom, DuoiHinhRoom, DuaThuRoom, NoiTuRoom, HippoRoom, OanQuanRoom, DominoRoom, TrieuPhuRoom, BidaRoom, KeoCoRoom, CaSauRoom, DoiQuaRoom, MobaRoom };

test('người xem (không có ghế) lấy được góc nhìn ở mọi game, trước và sau khi bắt đầu', () => {
  for (const [name, C] of Object.entries(ALL)) {
    const r = new C({ code: 'S', name: 's', theme: 'candy', isPublic: true, hooks });
    r.join({ id: 'a', name: 'A', avatar: '🐱' });
    for (let i = 0; i < 3; i++) r.addBot();
    const v0 = r.viewFor('stranger');
    assert.equal(v0.mySeat, -1, name);
    r.start();
    const v1 = r.viewFor('stranger');
    assert.equal(v1.mySeat, -1, name);
    assert.ok(!v1.hand || v1.hand.length === 0, name + ' lộ bài tay cho người xem');
    r.destroy();
  }
});
