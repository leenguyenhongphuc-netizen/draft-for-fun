// 🤖 Bot nói đùa: khiêu khích nhẹ, khoe, ăn vạ, tỏ vẻ tội nghiệp… cho trận đấu vui hơn.
// Nội dung thân thiện gia đình, không nói tục. Chủ phòng chạy, nên mọi máy thấy cùng một câu.

const L = {
  brag: ['Thấy chưa, trình tui là vậy đó 😎', 'Ủa sao dễ vậy ta 😏', 'Run chưa mấy bạn? 😆', 'Đẳng cấp là mãi mãi ✨', 'Tui mới khởi động thôi nha 💅', 'Bình tĩnh, tui còn nhiều chiêu lắm 🤭', 'Ai chơi lại tui hông? 😤', 'Hôm nay tui hên quá trời 🍀'],
  chop: ['Chặt cái bụp! Đau hông? ⚡', 'Xin lỗi nha, tay tui trơn quá 🤭', 'Heo này về chuồng tui nhé 🐷', 'Đã nói rồi, đừng có đánh heo 😏', 'Bùm! Nóng hổi vừa thổi vừa trả tiền 🔥', 'Sét đánh ngang tai chưa? ⚡😆'],
  chopped: ['Á á á! Sao nỡ chặt tui 😭', 'Tui nhớ mặt bạn rồi đó nha 😤', 'Heo của tui… heo của tuiii 🐷💔', 'Thôi xong, mất cả chì lẫn chài 🥲', 'Để đó, ván sau tui trả thù 😾', 'Đau lòng quá đi mất 😿'],
  scared: ['Ối, ra heo rồi kìa 😨', 'Ai có hàng chặt giùm tui với 🙏', 'Thôi tui né 😅', 'Từ từ thôi bạn ơi 😰'],
  big: ['Tứ quý nè, sợ chưa 💣', 'Đôi thông đây, né ra né ra 🚂', 'Sảnh dài như đường tàu 🚄', 'Nhìn nè, đẹp hông 😍'],
  pass: ['Thôi nhường đó, đừng tưởng bở 😏', 'Để dành bài xịn ván sau 🤫', 'Hông thèm đánh 😝', 'Nghỉ chút uống miếng nước 🧋', 'Bỏ lượt chiến thuật nha 🧠'],
  win: ['Về nhất rồi nha cả nhà ơi 🥇', 'Tiền về túi tui rồi 💰😆', 'Dễ như ăn kẹo 🍬', 'Ai cần học bài thì đăng ký nha 📚😎', 'Cảm ơn đã nhường ạ 🙇', 'Lì xì tui đi, tui nhất mà 🧧'],
  lose: ['Hu hu, tui bét rồi 😭', 'Cho tui mượn ít xu với 🥺', 'Bài xấu chứ tui hông có dở 😤', 'Ván sau tui gỡ, đợi đó 😾', 'Thôi về đi bán rau 🥬😢', 'Nhà ai có đường hông, cho tui xin chút ngọt 🥲'],
  salty: ['Ăn may thôi mà 😒', 'Hên thôi, ván sau biết tay 😤', 'Tui nhường đó nha 😏', 'Cho ăn ké xíu được hông 🥺', 'Bài đẹp vậy ai mà chẳng thắng 😤'],
  cong: ['Chưa kịp đánh lá nào luôn 🥶', 'Tui đóng băng rồi… 🧊', 'Cóng thiệt rồi, ai đắp chăn giùm 🥶'],
  raise: ['Tố luôn, sợ gì 😤', 'Theo không? Hay run rồi 😏', 'Tui có bài đẹp lắm đó nha 🤫', 'Thêm chút gia vị cho vui 🌶️'],
  allin: ['ALL-IN! Tất tay luôn 🔥', 'Được ăn cả, ngã… thì thôi 😆', 'Tim tui đập thình thịch 💓'],
  fold: ['Thôi bỏ, bài xấu quá 🥲', 'Lần này tha cho mấy bạn đó 😌', 'Chạy là thượng sách 🏃'],
  kick: ['Về chuồng đi ngựa ơi 🐴👋', 'Đá một phát bay luôn 🦶', 'Xin lỗi nha, đường này của tui 😏'],
  kicked: ['Ngựa tui bị đá về chuồng rồi 😭', 'Ai đá ngựa tui vậy hả 😤', 'Đi lại từ đầu, mệt quá 🥲'],
  pay: ['Tiền thuê gì mà chát vậy 😭', 'Bán nhà mới đủ trả quá 🥲', 'Ví tui đang khóc nè 💸'],
  getpaid: ['Cảm ơn quý khách đã ghé thăm 🏠💰', 'Tiền nhà tháng này đủ rồi 😎', 'Lần sau ghé tiếp nha 😆'],
  bankrupt: ['Phá sản rồi… ai cho tui ở nhờ 🥺', 'Hết tiền, đi rửa chén trừ nợ 🧽'],
  guess: ['Dễ ợt! 😎', 'Câu này tui biết từ nhỏ rồi 🤓', 'Nhanh tay lẹ mắt nè ⚡'],
  hard: ['Câu này khó quá trời 😵', 'Ai ra câu này vậy 😤', 'Tui nghĩ muốn nổ não 🤯'],
  race: ['Con của tui về nhất cho coi 🏁', 'Chuẩn bị ngửi khói nha 💨', 'Đua thôi, run rồi à 😏'],
  almost: ['Chờ 1 số nữa thôi 😬', 'Tim tui sắp rớt ra ngoài 💓', 'Kêu số của tui đi mà 🙏'],
  bust: ['Quắc rồi… mà hông nói đâu 🤐', 'Bài này hơi bị… hồi hộp 😅'],
  natural: ['Xì dách! Ăn gấp đôi nha 🃏😎', 'Mới chia đã đẹp vậy rồi 😍'],
};

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const isBot = (room, s) => s != null && s >= 0 && room.seats[s] && room.seats[s].isBot;
const bots = (room, except = -1) => room.seats.map((p, s) => (p && p.isBot && s !== except ? s : -1)).filter((s) => s >= 0);
const anyBot = (room, except) => { const b = bots(room, except); return b.length ? pick(b) : -1; };

/** Trả về {seat, text} hoặc null */
export function banterFor(room, ev) {
  const now = Date.now();
  const meta = (room._banter ||= { last: 0 });
  const gap = now - meta.last;
  const say = (seat, list, p = 1, force = false) => {
    if (seat < 0 || !isBot(room, seat)) return null;
    if (!force && (gap < 3500 || Math.random() > p)) return null;
    meta.last = now;
    return { seat, text: pick(list) };
  };
  switch (ev.kind) {
    case 'play': {
      if (ev.chop && ev.victim != null) {
        if (isBot(room, ev.seat)) return say(ev.seat, L.chop, 0.9, true);
        if (isBot(room, ev.victim)) return say(ev.victim, L.chopped, 0.9, true);
        return null;
      }
      const isBig = ev.type === 'quad' || ev.type === 'pairseq' || (ev.type === 'straight' && ev.len >= 6);
      if (isBig && isBot(room, ev.seat)) return say(ev.seat, L.big, 0.8);
      if ((ev.name === 'Heo' || ev.name === 'Đôi heo') && !isBot(room, ev.seat)) return say(anyBot(room, ev.seat), L.scared, 0.4);
      if (isBot(room, ev.seat)) return say(ev.seat, L.brag, 0.18);
      return null;
    }
    case 'pass': return isBot(room, ev.seat) ? say(ev.seat, L.pass, 0.3) : say(anyBot(room, ev.seat), L.salty.concat(['Sợ rồi hả 😏', 'Bỏ lượt hoài vậy bạn ơi 😆', 'Hết bài rồi phải hông 🤭']), 0.2);
    case 'cong': return (ev.seats || []).filter((s) => isBot(room, s)).map((s) => say(s, L.cong, 1, true))[0] || null;
    case 'end': {
      const rows = (ev.results || []).filter((r) => room.seats[r.seat]);
      if (!rows.length) return null;
      const top = rows.reduce((a, b) => ((b.rank ?? 9) < (a.rank ?? 9) || ((b.rank ?? 9) === (a.rank ?? 9) && b.delta > a.delta) ? b : a));
      const worst = rows.reduce((a, b) => (b.delta < a.delta ? b : a));
      const r = Math.random();
      if (isBot(room, top.seat) && r < 0.55) return say(top.seat, L.win, 1, true);
      if (!isBot(room, top.seat) && r < 0.5) return say(anyBot(room, top.seat), L.salty, 1, true);
      if (isBot(room, worst.seat) && worst.delta < 0) return say(worst.seat, L.lose, 1, true);
      return null;
    }
    case 'pk':
      if (ev.what === 'allin') return say(ev.seat, L.allin, 0.8);
      if (ev.what === 'raise') return say(ev.seat, L.raise, 0.5);
      if (ev.what === 'fold') return say(ev.seat, L.fold, 0.35);
      return null;
    case 'cn':
      if (ev.what === 'move' && ev.kicks && ev.kicks.length) {
        if (isBot(room, ev.seat)) return say(ev.seat, L.kick, 0.9, true);
        const v = ev.kicks.map((k) => (Array.isArray(k) ? k[0] : k)).find((s) => isBot(room, s));
        return v != null ? say(v, L.kicked, 0.9, true) : null;
      }
      return null;
    case 'tp':
      if (ev.what === 'pay' && ev.amount >= 100) return isBot(room, ev.from) ? say(ev.from, L.pay, 0.7) : say(ev.to, L.getpaid, 0.6);
      if (ev.what === 'bankrupt') return say(ev.seat, L.bankrupt, 1, true);
      return null;
    case 'xd':
      if (ev.what === 'xidach' || ev.what === 'xiban') return say(ev.seat, L.natural, 0.8);
      if (ev.what === 'hit' && ev.n >= 4) return say(ev.seat, L.bust, 0.25);
      return null;
    case 'dh':
      if (ev.what === 'right' && ev.first) return say(ev.seat, L.guess, 0.6);
      if (ev.what === 'reveal' && !ev.n) return say(anyBot(room), L.hard, 0.7);
      return null;
    case 'dt':
      if (ev.what === 'go') return say(anyBot(room), L.race, 0.9, true);
      return null;
    case 'lt':
      if (ev.what === 'almost') return say(anyBot(room), L.almost, 0.7);
      return null;
    case 'cr':
      if (ev.what === 'move') return say(ev.seat, L.brag, 0.06);
      return null;
  }
  return null;
}

export const BANTER_LINES = L;
