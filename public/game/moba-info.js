// Giải thích chiêu của Đấu Trường Pum: chiêu làm gì, mỗi bậc khác nhau con số nào. Số lấy thẳng từ luật chơi (moba.js) nên không bao giờ lệch với trận thật.
import { HEROES, SKMAX, SKA, skDmg, cdOf, mudSh, croakSh, hideT, needLv } from './moba.js';

const NOTE = {
  heo: ['Choáng 0,75 giây và hất lùi', 'Nổ bùn làm chậm 40% trong 1,5 giây', 'Choáng 0,9 giây'],
  meo: ['Làm chậm 35% trong 1,5 giây', 'Đòn cộng thêm giữ được 4 giây', 'Rơi 7 nhịp trong 3 giây, chậm 30%'],
  tho: ['Làm chậm 30%', 'Chạy nhanh hơn 25% trong 1,6 giây', 'Kéo dài 4 giây, địch đau bằng 70% số hồi máu và chậm 30%'],
  gau: ['Vũng mật nằm 3 giây, chậm 45%', 'Lá chắn giữ 3,5 giây, địch sát bên chậm 35%', 'Choáng 1,1 giây'],
  cao: ['', 'Đốm lửa chờ địch tối đa 6 giây, trúng thì chậm 15%', 'Chậm 45% trong 1,5 giây'],
  soc: ['', 'Chạy nhanh hơn 30%, ra đòn là hiện hình', 'Địch còn dưới 40% máu thì đau gấp rưỡi'],
  vit: ['Trúng ở xa nhất thì đau thêm 60%', 'Dính chân 1,3 giây, Vịt bắn nhanh thêm 45% trong 3 giây. Ổ nằm chờ 30 giây', 'Choáng 0,4 giây, đau thêm nhiều nhất 50%'],
  coc: ['Kéo về sát mình, choáng 0,55 giây', 'Thổi văng khoảng 3 ô, chậm 30%', 'Choáng 0,9 giây'],
  nhim: ['5 gai, trúng nhiều gai cùng lúc thì gai sau chỉ đau 40%', 'Cứ 0,4 giây cắt một vòng, chạy nhanh hơn 12%', 'Choáng 0,8 giây'],
  cut: ['Làm chậm 35%', 'Tường rộng khoảng 6 ô, trồi trúng ai thì chậm 40%', '5 nhịp, chậm 40%, bão tan thì đóng băng 1 giây'],
};
const num = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');
/** P: chỉ số lúc này { A sức đánh, max máu tối đa, sk phép mạnh thêm, cdr hồi nhanh thêm, aid hệ số hồi máu và lá chắn }
 *  → { note, need: cấp mở từng bậc, rows: [{ n: tên, v: [giá trị từng bậc], u: đơn vị }], grow: tăng theo gì } */
export function skInfo(hero, i, { A, max, sk = 0, cdr = 0, aid = 1 }) {
  const S = HEROES[hero].sk[i], R = Array.from({ length: SKMAX[i] }, (_, q) => q + 1), k = hero + i, heal = k === 'tho1' || k === 'tho2' || k === 'gau1';
  const base = (rk) => skDmg(hero, i, rk) + A * SKA[hero][i], main = k === 'tho1' ? (rk) => (skDmg(hero, i, rk) + max * 0.035) * (1 + sk) * aid : k === 'gau1' ? (rk) => (skDmg(hero, i, rk) + max * 0.05) * (1 + sk) * aid : k === 'tho2' ? (rk) => skDmg(hero, i, rk) * (1 + sk) * aid : k === 'meo1' || k === 'soc1' ? base : (rk) => base(rk) * (1 + sk);
  const rows = [{ n: S.stat[0].toUpperCase() + S.stat.slice(1), v: R.map((r) => String(Math.round(main(r)))), u: '' }];
  if (k === 'heo1') rows.unshift({ n: 'Lá chắn', v: R.map((r) => String(Math.round(mudSh(r, max) * aid))), u: '' });
  if (k === 'coc2') rows.push({ n: 'Lá chắn', v: R.map((r) => String(Math.round(croakSh(r, max) * aid))), u: '' });
  if (k === 'soc1') rows.push({ n: 'Tàng hình', v: R.map((r) => num(hideT(r))), u: ' giây' });
  rows.push({ n: 'Hồi chiêu', v: R.map((r) => num(cdOf(hero, i, r, cdr))), u: ' giây' });
  const p = Math.round(SKA[hero][i] * 100);
  return { note: NOTE[hero][i], need: R.map((r) => needLv(i, r)), rows, grow: heal ? (k === 'tho2' ? '' : k === 'tho1' ? 'Cộng 3,5% máu tối đa của người được hồi' : 'Cộng 5% máu tối đa của Gấu') : p ? `Đã cộng ${p}% sức đánh` : '' };
}
