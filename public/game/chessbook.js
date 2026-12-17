// 📚 Kho học cờ vua: ván kinh điển của các đại kiện tướng + các thế khai cuộc chuẩn + vài bẫy hay gặp.
// Nước đi viết dạng SAN và được đổi sang nước đi thật bằng luật cờ của game (nước nào sai luật là test báo ngay).
// Lưu ý trung thực: ván cờ chép theo trí nhớ của Pum-bot, từng nước đã kiểm tra hợp lệ và kết quả cuối khớp, nhưng chưa đối chiếu với kho PGN chính thức.
import { startState, legal, apply, sqName } from './chess.js';

/** Đổi một nước SAN ("Nf3", "exd5", "O-O", "N1f3", "e8=Q+") thành nước {f,t,p} hợp lệ ở thế `st`; không có thì trả null. */
export function parseSan(st, san) {
  const s = san.replace(/[+#!?]+$/g, '');
  const ms = legal(st);
  if (/^[O0]-[O0](-[O0])?$/.test(s)) {
    const long = s.length > 3;
    return ms.find((m) => st.b[m.f] && st.b[m.f].toUpperCase() === 'K' && (m.t - m.f) === (long ? -2 : 2)) || null;
  }
  const r = /^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBN]))?$/.exec(s);
  if (!r) return null;
  const piece = r[1] || 'P', file = r[2], rank = r[3], dest = r[4], pro = r[5] ? r[5].toLowerCase() : '';
  const cand = ms.filter((m) => {
    const p = st.b[m.f];
    if (!p || p.toUpperCase() !== piece) return false;
    if (sqName(m.t) !== dest) return false;
    if (file && sqName(m.f)[0] !== file) return false;
    if (rank && sqName(m.f)[1] !== rank) return false;
    if (pro && (m.p || '') !== pro) return false;
    return true;
  });
  return cand.length === 1 ? cand[0] : null;
}

const tok = (s) => s.split(/\s+/).filter((t) => t && !/^\d+\.(\.\.)?$/.test(t) && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)).map((t) => t.replace(/^\d+\.(\.\.)?/, ''));

/** Phát lại chuỗi SAN: positions[0] là thế đầu, moves[i] dẫn tới positions[i+1]. */
export function replay(sanText) {
  let st = startState();
  const positions = [st], moves = [];
  for (const t of tok(sanText)) {
    const m = parseSan(st, t);
    if (!m) throw new Error('Nước không hợp lệ: ' + t + ' (sau ' + moves.length + ' nước)');
    moves.push({ f: m.f, t: m.t, p: m.p || '', san: t, w: st.t === 'w', cap: !!st.b[m.t] || (st.b[m.f].toUpperCase() === 'P' && (m.t & 7) !== (m.f & 7)) });
    st = apply(st, m);
    positions.push(st);
  }
  return { positions, moves };
}

// notes: khoá = tên nước đi: "7.Qb3" (Trắng đi nước thứ 7) hoặc "17...Be6" (Đen đi nước thứ 17).
// ---------- Ván kinh điển ----------
export const GAMES = [
  {
    id: 'opera', lv: 1, title: 'Ván Nhà Hát Opera', who: 'Paul Morphy (Trắng) – Công tước Brunswick & Bá tước Isouard', year: 1858, place: 'Paris', result: '1-0',
    intro: 'Ván mẫu mực nhất để học nguyên tắc khai cuộc: ra quân nhanh, chiếm trung tâm, nhập thành sớm và dồn lực vào Vua đối thủ. Morphy chơi ván này ngay trong lúc xem opera!',
    lessons: ['Phát triển quân nhanh quan trọng hơn ăn tốt', 'Đừng đi một quân hai lần khi khai cuộc', 'Hi sinh quân để mở đường khi Vua đối thủ chưa nhập thành'],
    san: '1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8#',
    notes: {
      "1.e4": "Chiếm trung tâm bằng tốt Vua: mở đường cho Tượng và Hậu.",
      "3.d4": "Tốt d4 đánh vào trung tâm: Morphy muốn mở thế cờ vì quân mình ra nhanh hơn.",
      "3...Bg4": "Đen ghim Mã f3 vào Hậu. Nhưng Morphy sẽ cho Đen ăn Mã để lấy lợi thế phát triển.",
      "7.Qb3": "Hậu đánh vào tốt b7, còn Tượng c4 cùng lúc nhắm f7: Đen không giữ được cả hai chỗ.",
      "9.Bg5": "Ghim Mã f6 vào Hậu e7: quân bị ghim không dám tự do hành động.",
      "10.Nxb5": "Morphy cho Mã để phá thế phòng thủ của Đen và mở đường cho Tượng, Xe.",
      "11.Bxb5+": "Tượng chiếu Vua đen và buộc Đen phải đáp lại.",
      "12.O-O-O": "Nhập thành dài: Xe ra cột d ngay, vừa an toàn vừa sẵn sàng tấn công.",
      "13.Rxd7": "Xe ăn Mã d7 để loại quân bảo vệ rồi thu hút Xe đen vào chỗ bị ghim.",
      "16.Qb8+": "Hi sinh luôn Hậu! Nhưng đây là bẫy dẫn tới chiếu hết.",
      "17.Rd8#": "Xe chiếu hết trên hàng 8: Vua đen bị chính quân mình chặn đường thoát.",
    },
  },
  {
    id: 'immortal', lv: 2, title: 'Ván Bất Tử', who: 'Adolf Anderssen (Trắng) – Lionel Kieseritzky', year: 1851, place: 'London', result: '1-0',
    intro: 'Anderssen hi sinh cả hai Xe, một Tượng rồi cả Hậu, và chiếu hết bằng ba quân nhẹ. Bài học: tốc độ và phối hợp quân đôi khi quan trọng hơn số quân.',
    lessons: ['Gambit Vua: cho tốt để lấy tốc độ tấn công', 'Ba quân nhẹ phối hợp có thể chiếu hết dù thua nhiều quân', 'Chỉ nên hi sinh khi tính ra được chiếu hết'],
    san: '1.e4 e5 2.f4 exf4 3.Bc4 Qh4+ 4.Kf1 b5 5.Bxb5 Nf6 6.Nf3 Qh6 7.d3 Nh5 8.Nh4 Qg5 9.Nf5 c6 10.g4 Nf6 11.Rg1 cxb5 12.h4 Qg6 13.h5 Qg5 14.Qf3 Ng8 15.Bxf4 Qf6 16.Nc3 Bc5 17.Nd5 Qxb2 18.Bd6 Bxg1 19.e5 Qxa1+ 20.Ke2 Na6 21.Nxg7+ Kd8 22.Qf6+ Nxf6 23.Be7#',
    notes: {
      "2.f4": "Gambit Vua: Trắng cho tốt f để mở cột f và chiếm trung tâm.",
      "3.Bc4": "Tượng nhắm vào f7, điểm yếu quen thuộc.",
      "3...Qh4+": "Hậu đen chiếu sớm, buộc Vua Trắng phải đi.",
      "4.Kf1": "Vua mất quyền nhập thành. Anderssen chấp nhận để đổi lấy tốc độ tấn công.",
      "10.g4": "Tốt g4 đuổi Mã đen: Trắng chơi cực kỳ quyết liệt dù đang thiếu quân.",
      "17.Nd5": "Mã d5 tạo nhiều mối đe doạ một lúc. Hậu đen tham ăn tốt b2.",
      "18.Bd6": "Tượng d6 đóng thế “lưới” quanh Vua đen.",
      "19.e5": "Tốt e5 mở đường cho Tượng d6 và Hậu: Trắng sẵn sàng bỏ cả hai Xe.",
      "21.Nxg7+": "Mã ăn tốt g7 chiếu Vua đen và kéo Vua ra chỗ bị lộ.",
      "22.Qf6+": "Hi sinh luôn Hậu để Vua đen không còn lựa chọn!",
      "23.Be7#": "Tượng e7 chiếu hết: chỉ còn ba quân nhẹ của Trắng mà thắng.",
    },
  },
  {
    id: 'evergreen', lv: 2, title: 'Ván Thường Xanh', who: 'Adolf Anderssen (Trắng) – Jean Dufresne', year: 1852, place: 'Berlin', result: '1-0',
    intro: 'Một viên ngọc kinh điển: Anderssen đánh gambit Evans, mở trung tâm rồi bắt đầu loạt hi sinh chiếu hết cực đẹp. Ván này được gọi là “Thường xanh” vì không bao giờ cũ.',
    lessons: ['Gambit Evans: hi sinh tốt b để lấy tốc độ', 'Chiếm trung tâm bằng tốt rồi mở đường cho Tượng', 'Xe và Hậu phối hợp trên cùng một cột'],
    san: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O d3 8.Qb3 Qf6 9.e5 Qg6 10.Re1 Nge7 11.Ba3 b5 12.Qxb5 Rb8 13.Qa4 Bb6 14.Nbd2 Bb7 15.Ne4 Qf5 16.Bxd3 Qh5 17.Nf6+ gxf6 18.exf6 Rg8 19.Rad1 Qxf3 20.Rxe7+ Nxe7 21.Qxd7+ Kxd7 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7#',
    notes: {
      "4.b4": "Gambit Evans: cho tốt b để Tượng đen phải di chuyển, Trắng được thêm tốc độ.",
      "6.d4": "Tốt d4 mở trung tâm. Trắng đã cho hai tốt nhưng quân ra nhanh hơn nhiều.",
      "7.O-O": "Nhập thành sớm để Vua an toàn trước khi bàn cờ mở.",
      "11.Ba3": "Tượng a3 ngăn Vua đen nhập thành: Vua đen sẽ bị kẹt giữa bàn.",
      "17.Nf6+": "Mã chiếu f6 bắt đầu loạt đòn hi sinh nổi tiếng.",
      "20.Rxe7+": "Hi sinh Xe e7 chiếu để kéo Mã đen đi chỗ khác.",
      "21.Qxd7+": "Hi sinh luôn Hậu! Vua đen buộc phải ăn.",
      "24.Bxe7#": "Tượng e7 chiếu hết: Vua đen kẹt giữa các quân Trắng.",
    },
  },
  {
    id: 'century', lv: 3, title: 'Ván Của Thế Kỷ', who: 'Donald Byrne (Trắng) – Bobby Fischer (13 tuổi)', year: 1956, place: 'New York', result: '0-1',
    intro: 'Bobby Fischer mới 13 tuổi đã hi sinh Hậu để thắng một đại kiện tướng Mỹ. Đen chọn thế phòng thủ Ấn Độ Vua, rồi đánh trả bằng nước Be6!! nổi tiếng.',
    lessons: ['Thế phòng thủ Ấn Độ Vua: nhường trung tâm rồi tấn công sau', 'Tính toán sâu: hi sinh Hậu để lấy 3 quân nhẹ và thế tấn công', 'Mã luôn chiếu và khoá Vua rất hiệu quả'],
    san: '1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O 5.Bf4 d5 6.Qb3 dxc4 7.Qxc4 c6 8.e4 Nbd7 9.Rd1 Nb6 10.Qc5 Bg4 11.Bg5 Na4 12.Qa3 Nxc3 13.bxc3 Nxe4 14.Bxe7 Qb6 15.Bc4 Nxc3 16.Bc5 Rfe8+ 17.Kf1 Be6 18.Bxb6 Bxc4+ 19.Kg1 Ne2+ 20.Kf1 Nxd4+ 21.Kg1 Ne2+ 22.Kf1 Nc3+ 23.Kg1 axb6 24.Qb4 Ra4 25.Qxb6 Nxd1 26.h3 Rxa2 27.Kh2 Nxf2 28.Re1 Rxe1 29.Qd8+ Bf8 30.Nxe1 Bd5 31.Nf3 Ne4 32.Qb8 b5 33.h4 h5 34.Ne5 Kg7 35.Kg1 Bc5+ 36.Kf1 Ng3+ 37.Ke1 Bb4+ 38.Kd1 Bb3+ 39.Kc1 Ne2+ 40.Kb1 Nc3+ 41.Kc1 Rc2#',
    notes: {
      "3...Bg7": "Tượng g7 nhắm đường chéo dài: sau này sẽ gây áp lực lên trung tâm Trắng.",
      "4...O-O": "Nhập thành sớm: Vua an toàn trước khi trận chiến bắt đầu.",
      "5...d5": "Fischer phản công trung tâm bằng d5 sau khi nhập thành.",
      "11...Na4": "Mã a4 tấn công Hậu c5, mở màn cho chuỗi hi sinh chiến thuật.",
      "13...Nxe4": "Mã ăn tốt e4: Fischer đã tính trước nhiều nước, đây là nước nối vào đòn quyết định.",
      "17...Be6": "Be6!! Nước đi nổi tiếng nhất: mời Hậu Trắng ăn Tượng, đổi lại Đen có chuỗi chiếu bí và thu về nhiều quân nhẹ.",
      "18...Bxc4+": "Tượng ăn Tượng c4 chiếu Vua, Hậu Trắng đã mất.",
      "19...Ne2+": "Mã chiếu liên tục: Vua Trắng chỉ có thể qua lại g1–f1.",
      "23...axb6": "Đen đã thu về Hậu: ba quân nhẹ cộng thế tấn công. Đen đang thắng thế.",
      "41...Rc2#": "Xe c2 chiếu hết: Mã, Tượng và Xe Đen phối hợp vây kín Vua Trắng.",
    },
  },
  {
    id: 'kasparov', lv: 3, title: 'Ván Bất Tử Của Kasparov', who: 'Garry Kasparov (Trắng) – Veselin Topalov', year: 1999, place: 'Wijk aan Zee', result: '1-0',
    intro: 'Ván cờ hiện đại được nhiều người xem là hay nhất. Kasparov hi sinh Xe ở nước 24 với một chuỗi tính toán rất sâu, kéo Vua đen chạy khắp bàn cờ.',
    lessons: ['Thế phòng thủ Pirc: Đen chơi chắc, chờ cơ hội phản công', 'Nhập thành dài hai bên: thế cờ đánh nhau quyết liệt', 'Tính trước nhiều nước để biết khi nào hi sinh là đúng'],
    san: '1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 Bg7 5.Qd2 c6 6.f3 b5 7.Nge2 Nbd7 8.Bh6 Bxh6 9.Qxh6 Bb7 10.a3 e5 11.O-O-O Qe7 12.Kb1 a6 13.Nc1 O-O-O 14.Nb3 exd4 15.Rxd4 c5 16.Rd1 Nb6 17.g3 Kb8 18.Na5 Ba8 19.Bh3 d5 20.Qf4+ Ka7 21.Rhe1 d4 22.Nd5 Nbxd5 23.exd5 Qd6 24.Rxd4 cxd4 25.Re7+ Kb6 26.Qxd4+ Kxa5 27.b4+ Ka4 28.Qc3 Qxd5 29.Ra7 Bb7 30.Rxb7 Qc4 31.Qxf6 Kxa3 32.Qxa6+ Kxb4 33.c3+ Kxc3 34.Qa1+ Kd2 35.Qb2+ Kd1 36.Bf1 Rd2 37.Rd7 Rxd7 38.Bxc4 bxc4 39.Qxh8 Rd3 40.Qa8 c3 41.Qa4+ Ke1 42.f4 f5 43.Kc1 Rd2 44.Qa7',
    notes: {
      "5.Qd2": "Cấu trúc tấn công kiểu Pirc: Be3, Qd2 chuẩn bị Bh6 để đổi Tượng đen.",
      "8.Bh6": "Bh6 đổi lấy Tượng g7 để làm yếu Vua đen.",
      "11.O-O-O": "Nhập thành dài: cả hai bên sẽ tấn công Vua đối phương.",
      "13...O-O-O": "Đen cũng nhập thành dài: hai Vua đối diện nhau, thế cờ sẽ rất quyết liệt.",
      "18.Na5": "Mã a5 tiến sâu, đe doạ Vua đen ở cánh Hậu.",
      "24.Rxd4": "Rxd4!! Hi sinh Xe để mở đường cho Xe e7 chiếu: chuỗi tính toán rất sâu.",
      "25.Re7+": "Re7+ kéo Vua đen đi dần lên b6, rồi a5, a4 dưới sự truy đuổi.",
      "27.b4+": "Tốt b4 chiếu: Vua đen đã chạy nửa bàn cờ.",
      "31.Qxf6": "Hậu Trắng quá mạnh, vừa tấn công vừa phòng thủ.",
      "44.Qa7": "Đen xin thua: Trắng hơn quân, có thế tấn công thắng.",
    },
  },
  {
    id: 'deepblue', lv: 2, title: 'Kasparov thua Deep Blue (ván 6)', who: 'Deep Blue (Trắng) – Garry Kasparov', year: 1997, place: 'New York', result: '1-0',
    intro: 'Lần đầu một máy tính thắng nhà vô địch thế giới trong cả trận đấu. Kasparov chơi Caro-Kann nhưng đi nhầm thứ tự nước, bị hi sinh Mã ở e6 rất sớm. Ván chỉ có 19 nước.',
    lessons: ['Thứ tự nước đi trong khai cuộc rất quan trọng', 'Biết lý thuyết khai cuộc giúp tránh bẫy', 'Hi sinh Mã ở e6 là mẫu hình chiến thuật nên nhớ'],
    san: '1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Ng5 Ngf6 6.Bd3 e6 7.N1f3 h6 8.Nxe6 Qe7 9.O-O fxe6 10.Bg6+ Kd8 11.Bf4 b5 12.a4 Bb7 13.Re1 Nd5 14.Bg3 Kc8 15.axb5 cxb5 16.Qd3 Bc6 17.Bf5 exf5 18.Rxe7 Bxe7 19.c4',
    notes: {
      "1...c6": "Caro-Kann: Đen chơi chắc, không để lộ điểm yếu.",
      "5.Ng5": "Mã g5 nhắm vào e6 để chuẩn bị mẫu hi sinh nổi tiếng.",
      "7...h6": "Nước đi bị xem là sai: cho Mã ăn e6. Lẽ ra Đen phải chơi Be7.",
      "8.Nxe6": "Nxe6! Hi sinh Mã để kéo Vua đen ra khỏi chỗ trú.",
      "10.Bg6+": "Chiếu Vua đen: Vua phải đi d8, mất quyền nhập thành.",
      "19.c4": "Trắng đã có thế tấn công quyết định, Kasparov bỏ cuộc.",
    },
  },
  {
    id: 'fischer72', lv: 3, title: 'Fischer – Spassky, ván 6', who: 'Bobby Fischer (Trắng) – Boris Spassky', year: 1972, place: 'Reykjavik', result: '1-0',
    intro: 'Ván đẹp nhất của Trận Thế Kỷ. Fischer lần đầu chơi 1.c4 và thắng bằng thế trận cực kỳ chắc, mẫu mực: ai cũng vỗ tay, kể cả Spassky.',
    lessons: ['Khai cuộc Anh/Hậu: chơi chắc, giữ thế chủ động', 'Đổi quân đúng chỗ để giữ ưu thế không gian', 'Kỹ thuật tấn công cuối trung cuộc: tốt e5-e6 mở cổng'],
    san: '1.c4 e6 2.Nf3 d5 3.d4 Nf6 4.Nc3 Be7 5.Bg5 O-O 6.e3 h6 7.Bh4 b6 8.cxd5 Nxd5 9.Bxe7 Qxe7 10.Nxd5 exd5 11.Rc1 Be6 12.Qa4 c5 13.Qa3 Rc8 14.Bb5 a6 15.dxc5 bxc5 16.O-O Ra7 17.Be2 Nd7 18.Nd4 Qf8 19.Nxe6 fxe6 20.e4 d4 21.f4 Qe7 22.e5 Rb8 23.Bc4 Kh8 24.Qh3 Nf8 25.b3 a5 26.f5 exf5 27.Rxf5 Nh7 28.Rcf1 Qd8 29.Qg3 Re7 30.h4 Rbb7 31.e6 Rbc7 32.Qe5 Qe8 33.a4 Qd8 34.R1f2 Qe8 35.R2f3 Qd8 36.Bd3 Qe8 37.Qe4 Nf6 38.Rxf6 gxf6 39.Rxf6 Kg8 40.Bc4 Kh8 41.Qf4',
    notes: {
      "1.c4": "Fischer đổi khai cuộc: bình thường ông chơi 1.e4, nay chơi 1.c4 để bất ngờ Spassky.",
      "5.Bg5": "Tượng g5 ghim Mã f6, tạo áp lực lên thế phòng thủ của Đen.",
      "9.Bxe7": "Đổi Tượng lấy Tượng để làm đơn giản thế cờ.",
      "10.Nxd5": "Đổi Mã: Trắng giữ ưu thế không gian.",
      "19.Nxe6": "Đổi Mã lấy Tượng khiến tốt đen bị yếu và cô lập.",
      "20.e4": "Tốt e4 đánh vào trung tâm: Trắng mở cuộc tấn công.",
      "22.e5": "Tốt e5 chiếm không gian: mở đường cho Xe và Hậu tấn công.",
      "31.e6": "Tốt e6! Hi sinh một chút để mở cổng cho Xe, Hậu tấn công.",
      "38.Rxf6": "Xe ăn Mã f6: loạt đổi quân cuối cùng, Trắng thắng ở thế tàn.",
      "41.Qf4": "Spassky đứng dậy vỗ tay khen Fischer ngay khi ván kết thúc.",
    },
  },
];

// ---------- Khai cuộc ----------
export const OPENINGS = [
  { id: 'italian', name: 'Cờ Ý (Giuoco Piano)', by: 'Truyền thống, được Greco, Morphy, Carlsen chơi', san: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Nc3 Nxe4 8.O-O',
    ideas: ['Tượng nhắm vào f7 – điểm yếu của Đen', 'Chuẩn bị c3 + d4 để chiếm trung tâm', 'Nhập thành sớm, rồi tấn công cánh Vua'],
    notes: {
      "3.Bc4": "Tượng c4 nhắm vào f7: điểm yếu nhất của Đen ở giai đoạn đầu.",
      "4.c3": "Chuẩn bị tốt d4 để chiếm trung tâm.",
      "5.d4": "d4! Phá thế đối xứng, giành thế chủ động.",
    } },
  { id: 'ruy', name: 'Cờ Tây Ban Nha (Ruy Lopez)', by: 'Khai cuộc của Kasparov, Fischer, Carlsen', san: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3',
    ideas: ['Tượng b5 gây áp lực lên Mã c6, gián tiếp lên e5', 'Kế hoạch dài hạn: c3, d4 chiếm trung tâm', 'Khai cuộc dùng nhiều nhất ở đỉnh cao'],
    notes: {
      "3.Bb5": "Tượng b5 gián tiếp đánh vào tốt e5 qua Mã c6.",
      "5.O-O": "Nhập thành sớm là nguyên tắc: Vua an toàn trước đã.",
      "6.Re1": "Re1 bảo vệ tốt e4, chuẩn bị c3 và d4.",
    } },
  { id: 'sicilian', name: 'Phòng thủ Sicilia (Najdorf)', by: 'Vũ khí của Fischer, Kasparov', san: '1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7',
    ideas: ['Đen đánh trả bất đối xứng ngay nước đầu', 'Tốt c đổi lấy tốt d của Trắng: Đen có cột c mở', 'Thế cờ sắc bén, nhiều cơ hội cho cả hai bên'],
    notes: {
      "1...c5": "Đen đánh không đối xứng, nhắm thẳng vào ô d4.",
      "5...a6": "Nước a6 của Najdorf: ngăn Mã b5 và chuẩn bị b5.",
    } },
  { id: 'qg', name: 'Gambit Hậu (từ chối)', by: 'Capablanca, Karpov, Carlsen', san: '1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6',
    ideas: ['Trắng đưa tốt c để dụ tốt d đen, kiểm soát trung tâm', 'Đen giữ chắc tốt d5 bằng e6', 'Cấu trúc chắc chắn, chơi lâu dài'],
    notes: {
      "2.c4": "“Gambit” thực chất là mời Đen ăn tốt, Trắng sẽ lấy lại ngay sau đó.",
      "2...e6": "Đen từ chối ăn, giữ trung tâm vững chắc.",
    } },
  { id: 'kid', name: 'Ấn Độ Vua (King’s Indian)', by: 'Fischer, Kasparov, Nakamura', san: '1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6',
    ideas: ['Đen để Trắng chiếm trung tâm rồi phản công', 'Tượng g7 là quân mạnh nhất', 'Sau đó thường tấn công cánh Vua bằng f5, g5'],
    notes: {
      "3...Bg7": "Tượng g7 đóng góc tấn công dài hạn.",
      "6...e5": "Đen bắt đầu phản công trung tâm.",
    } },
  { id: 'london', name: 'Hệ thống London', by: 'Dễ học, nhiều đại kiện tướng dùng', san: '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Bd6 5.Bg3 O-O 6.Nbd2 c5 7.c3 Nc6 8.Bd3',
    ideas: ['Dàn trận giống nhau bất kể Đen chơi gì', 'Tượng ra ngoài tốt ở f4 rồi mới đóng e3', 'Dễ học nhất cho người mới'],
    notes: {
      "2.Bf4": "Tượng ra ngoài chuỗi tốt trước khi đóng bằng e3.",
      "3.e3": "Củng cố trung tâm, mở đường cho Tượng f1.",
    } },
  { id: 'french', name: 'Phòng thủ Pháp', by: 'Botvinnik, Korchnoi', san: '1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Qg4',
    ideas: ['Đen chắc chắn, đánh trả bằng c5', 'Tượng đen c8 là quân “xấu”: bị tốt chặn', 'Phản công cánh Hậu rất hiệu quả'],
    notes: {
      "1...e6": "Đen mở đường cho Tượng và chuẩn bị d5.",
      "4...c5": "c5! Đánh thẳng vào trung tâm Trắng.",
    } },
  { id: 'caro', name: 'Phòng thủ Caro-Kann', by: 'Capablanca, Karpov', san: '1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Nf3 Nd7 8.h5 Bh7 9.Bd3',
    ideas: ['Rất chắc: Tượng đen c8 ra ngoài trước khi đóng e6', 'Cấu trúc tốt không có điểm yếu', 'Hợp với người thích chơi an toàn'],
    notes: {
      "1...c6": "Chuẩn bị d5 mà vẫn giữ đường ra cho Tượng.",
      "4...Bf5": "Tượng ra ngoài trước khi đóng e6, khác với phòng thủ Pháp.",
    } },
];

// ---------- Bẫy hay gặp ----------
export const TRAPS = [
  { id: 'fool', title: 'Chiếu hết ngu ngốc (Fool’s mate)', note: 'Ván ngắn nhất có thể: chỉ 2 nước của Trắng. Đừng bao giờ đi f3 + g4 sớm như vậy!', san: '1.f3 e5 2.g4 Qh4#',
    notes: {
      "1.f3": "f3 làm yếu đường chéo e1–h4.",
      "2.g4": "g4?? mở hẳn đường cho Hậu đen.",
      "2...Qh4#": "Qh4#: chiếu hết ngay lập tức.",
    } },
  { id: 'scholar', title: 'Chiếu hết “học trò” (4 nước)', note: 'Bẫy phổ biến nhất của người mới. Cách đỡ: đi Mã f6 hoặc g6 che f7 và đừng để Hậu đối phương ra sớm.', san: '1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qxf7#',
    notes: {
      "2.Bc4": "Tượng c4 nhắm vào f7.",
      "3.Qh5": "Hậu h5 và Tượng c4 cùng nhắm vào f7.",
      "3...Nf6": "Mã f6 là nước phòng thủ sai: không che được f7.",
      "4.Qxf7#": "Qxf7#: Hậu ăn f7 chiếu hết vì có Tượng c4 bảo vệ.",
    } },
  { id: 'legal', title: 'Bẫy Légal', note: 'Đen ăn Hậu ngon lành nhưng Trắng hi sinh Hậu, Mã chiếu hết rất nhanh. Khi Tượng ghim Mã mà không tính kỹ là mắc bẫy.', san: '1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 g6 5.Nxe5 Bxd1 6.Bxf7+ Ke7 7.Nd5#',
    notes: {
      "5.Nxe5": "Nxe5!! Cho Hậu: nếu Đen ăn Hậu thì bị chiếu hết.",
      "6.Bxf7+": "Bxf7+ chiếu Vua: Vua đen buộc phải đi e7.",
      "7.Nd5#": "Nd5#: Mã chiếu hết, Vua đen không còn lối thoát.",
    } },
];

// ---------- Sách khai cuộc cho bot ----------
let bookCache = null;
const coord = (m) => sqName(m.f) + sqName(m.t) + (m.p || '');
function buildBook() {
  const lines = [];
  const add = (san, maxPly) => { try { const r = replay(san); lines.push(r.moves.slice(0, maxPly).map(coord)); } catch (e) { /* bỏ qua dòng lỗi */ } };
  OPENINGS.forEach((o) => add(o.san, 14));
  GAMES.forEach((g) => add(g.san, 12));
  return lines;
}
/** Nước tiếp theo theo sách khai cuộc (các dòng của kiện tướng) nếu ván vừa rồi đi đúng theo sách; không có thì null. */
export function bookNext(hist) {
  if (hist.length >= 14) return null;
  bookCache = bookCache || buildBook();
  const nexts = [];
  for (const ln of bookCache) {
    if (ln.length <= hist.length) continue;
    let ok = true;
    for (let i = 0; i < hist.length; i++) if (ln[i] !== hist[i]) { ok = false; break; }
    if (ok) nexts.push(ln[hist.length]);
  }
  return nexts.length ? nexts[(Math.random() * nexts.length) | 0] : null;
}

/** Nhãn nước đi cho lời bình: "7.Qb3" (Trắng) / "17...Be6" (Đen). ply bắt đầu từ 0. */
export const labelOf = (ply, san) => (ply % 2 === 0 ? `${(ply >> 1) + 1}.${san}` : `${(ply >> 1) + 1}...${san}`);
