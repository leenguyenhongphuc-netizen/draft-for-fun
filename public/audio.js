// Nhạc nền + hiệu ứng âm thanh tự tổng hợp bằng WebAudio (không cần file nhạc).
// iPhone chỉ cho phát âm thanh sau lần chạm đầu tiên -> gọi unlock() trong sự kiện chạm.

let ctx = null;
let master, musicBus, sfxBus;
let musicOn = true, sfxOn = true;
let theme = 'candy';
let playing = false;
let nextTime = 0, step = 0, timer = null;
let noiseBuf = null;

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = musicOn ? 0.32 : 0; musicBus.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = sfxOn ? 0.8 : 0; sfxBus.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}

// ---------- Mở khoá âm thanh trên iPhone ----------
// 1) iPhone gạt "im lặng" thì WebAudio bị tắt tiếng. Phát kèm một thẻ <audio> im lặng (lặp lại)
//    để Safari chuyển sang chế độ "phát nhạc" -> vẫn nghe được dù đang bật im lặng.
// 2) Safari chỉ mở khoá khi nhấc tay (touchend / click), nên gọi unlock() ở các sự kiện đó.
let keepAlive = null;
function silentWavUrl() {
  const sr = 8000, n = sr / 2;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}
// Tắt nhạc nền game = chế độ "nghe chung": chỉ phát tiếng hiệu ứng, trộn cùng nhạc của app khác (YouTube, Spotify…)
// thay vì giành loa làm app kia bị dừng. (Chế độ này iPhone gạt im lặng sẽ tắt luôn tiếng game.)
let sessionType = '';
function setSession(type) {
  if (type === sessionType) return;
  sessionType = type;
  try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* bỏ qua */ }
  // Đổi loại phiên âm thanh có hiệu lực ở lần kích hoạt sau -> tạm dừng rồi chạy lại
  if (ctx && ctx.state === 'running') ctx.suspend().then(() => ctx.resume()).catch(() => {});
}
function startKeepAlive() {
  if (!musicOn) {
    setSession('ambient');
    if (keepAlive && !keepAlive.paused) keepAlive.pause();
    return;
  }
  setSession('playback');
  if (!keepAlive) {
    keepAlive = document.createElement('audio');
    keepAlive.setAttribute('playsinline', '');
    keepAlive.setAttribute('x-webkit-airplay', 'deny');
    keepAlive.loop = true;
    keepAlive.preload = 'auto';
    keepAlive.src = silentWavUrl();
  }
  if (keepAlive.paused && (musicOn || sfxOn)) keepAlive.play().catch(() => {});
}

export function unlock() {
  if (!ensure()) return;
  startKeepAlive();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  // Phát 1 mẫu âm im lặng ngay trong thao tác chạm: cách mở khoá chắc ăn nhất trên Safari cũ
  try {
    const b = ctx.createBufferSource();
    b.buffer = ctx.createBuffer(1, 1, 22050);
    b.connect(ctx.destination);
    b.start(0);
  } catch { /* bỏ qua */ }
  if (musicOn && !playing) startMusic();
}
// Phát đoạn âm thanh (mp3) qua WebAudio đã được mở khoá -> chạy được cả trên iPhone
let voiceSrc = null;
export async function playAudioBuffer(arr) {
  if (!ensure()) return;
  const buf = await ctx.decodeAudioData(arr);
  try { voiceSrc && voiceSrc.stop(); } catch { /* bỏ qua */ }
  const src = ctx.createBufferSource();
  const g = ctx.createGain(); g.gain.value = 1.2;
  src.buffer = buf; src.connect(g).connect(master);
  // Nhạc nền nhỏ lại khi MC đọc
  if (musicBus) { musicBus.gain.setTargetAtTime(musicOn ? 0.12 : 0, ctx.currentTime, 0.05); }
  src.onended = () => { if (musicBus) musicBus.gain.setTargetAtTime(musicOn ? 0.32 : 0, ctx.currentTime, 0.3); };
  src.start();
  voiceSrc = src;
}
export const isRunning = () => !!ctx && ctx.state === 'running';

// ---------- Nhạc cụ nhỏ ----------
function tone(bus, freq, t, dur, { type = 'sine', vol = 0.2, attack = 0.005, release = null, glide = 0, cutoff = 0 } = {}) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * glide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (release ?? dur));
  let node = o;
  if (cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; o.connect(f); node = f; }
  node.connect(g).connect(bus);
  o.start(t); o.stop(t + (release ?? dur) + 0.05);
}

function noise(bus, t, dur, { vol = 0.2, freq = 3000, type = 'highpass', q = 0.7, sweep = 0 } = {}) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(bus);
  s.start(t); s.stop(t + dur + 0.02);
}

// ---------- Nhạc nền theo chủ đề phòng ----------
// Mỗi bài: tempo, hợp âm (4 ô nhịp), giai điệu 32 nốt (null = nghỉ), âm sắc.
const SONGS = {
  candy: {
    bpm: 112, lead: 'square', leadVol: 0.05, padType: 'triangle', swing: 0,
    chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
    melody: [72, null, 76, 79, 77, null, 76, 72, 74, null, 72, 69, 72, null, null, null,
      69, null, 72, 77, 76, null, 74, 72, 74, null, 76, 79, 79, null, null, null],
    hat: true, kick: [0, 8], snare: [4, 12],
  },
  garden: {
    bpm: 92, lead: 'sine', leadVol: 0.09, padType: 'sine', swing: 0,
    chords: [[65, 69, 72], [62, 65, 69], [58, 62, 65], [60, 64, 67]],
    melody: [77, null, null, 76, 74, null, 72, null, 74, null, 77, null, 81, null, null, null,
      79, null, 77, null, 74, null, 72, 74, 76, null, null, 74, 72, null, null, null],
    hat: false, kick: [0, 10], snare: [],
  },
  night: {
    bpm: 78, lead: 'triangle', leadVol: 0.08, padType: 'sine', swing: 0.12,
    chords: [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]],
    melody: [76, null, null, 74, 72, null, 69, null, null, null, 67, 69, 72, null, null, null,
      74, null, 72, null, 71, null, 67, null, 69, null, null, null, null, null, null, null],
    hat: true, kick: [0, 7, 10], snare: [4, 12],
  },
  // Tết: ngũ cung rộn ràng
  tet: {
    bpm: 120, lead: 'square', leadVol: 0.045, padType: 'triangle', swing: 0,
    chords: [[60, 64, 67], [57, 60, 64], [62, 65, 69], [55, 59, 62]],
    melody: [72, 74, 76, null, 79, null, 76, 74, 72, null, 69, null, 72, null, null, null,
      74, 76, 79, null, 81, null, 79, 76, 74, null, 72, 74, 72, null, null, null],
    hat: true, kick: [0, 6, 8], snare: [4, 12],
  },
  // Biển: lắc lư nhẹ
  ocean: {
    bpm: 96, lead: 'triangle', leadVol: 0.08, padType: 'sine', swing: 0.15,
    chords: [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]],
    melody: [74, null, 78, null, 76, null, 74, 71, null, null, 69, null, 71, null, null, null,
      74, null, 76, 78, 81, null, 78, null, 76, null, 74, null, 73, null, null, null],
    hat: true, kick: [0, 10], snare: [8],
  },
  // Mùa đông: leng keng chuông
  winter: {
    bpm: 104, lead: 'sine', leadVol: 0.09, padType: 'triangle', swing: 0,
    chords: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]],
    melody: [76, 76, 76, null, 76, 76, 76, null, 76, 79, 72, 74, 76, null, null, null,
      77, 77, 77, 77, 77, 76, 76, 76, 76, 74, 74, 76, 74, null, 79, null],
    hat: true, kick: [0, 8], snare: [4, 12],
  },
  // Anh đào: êm đềm
  sakura: {
    bpm: 84, lead: 'sine', leadVol: 0.09, padType: 'sine', swing: 0,
    chords: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]],
    melody: [69, null, 71, 72, null, 71, 69, null, 64, null, null, null, 65, null, 64, null,
      69, null, 71, 72, null, 76, 74, 72, 71, null, null, null, null, null, null, null],
    hat: false, kick: [0], snare: [],
  },
  // Cà phê: lofi jazz
  cafe: {
    bpm: 82, lead: 'triangle', leadVol: 0.07, padType: 'sine', swing: 0.18,
    chords: [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 60, 64, 67]],
    melody: [74, null, 72, null, 69, null, null, 67, 69, null, null, null, null, null, null, null,
      72, null, 71, null, 67, null, 64, 65, 67, null, null, null, null, null, null, null],
    hat: true, kick: [0, 7, 10], snare: [4, 12],
  },
  // Cầu vồng: vui tươi nhảy nhót
  rainbow: {
    bpm: 124, lead: 'square', leadVol: 0.045, padType: 'triangle', swing: 0,
    chords: [[60, 64, 67], [65, 69, 72], [62, 65, 69], [67, 71, 74]],
    melody: [72, 76, 79, 84, 83, null, 79, null, 77, 81, 84, null, 83, 81, 79, null,
      76, 79, 81, 79, 76, null, 72, null, 74, 77, 79, 77, 76, 74, 72, null],
    hat: true, kick: [0, 4, 8, 12], snare: [4, 12],
  },
  // Vũ trụ: synth bồng bềnh
  space: {
    bpm: 90, lead: 'sine', leadVol: 0.08, padType: 'sawtooth', swing: 0,
    chords: [[57, 64, 69, 72], [53, 60, 65, 69], [55, 62, 67, 71], [52, 59, 64, 67]],
    melody: [81, null, 79, null, 76, null, null, null, 74, null, 76, null, 72, null, null, null,
      81, null, 83, 84, 83, null, 79, null, 76, null, null, null, 74, null, null, null],
    hat: true, kick: [0, 8], snare: [12],
  },
  // Kem: tung tăng hộp nhạc
  icecream: {
    bpm: 116, lead: 'triangle', leadVol: 0.08, padType: 'sine', swing: 0.1,
    chords: [[65, 69, 72], [62, 65, 69], [70, 74, 77], [72, 76, 79]],
    melody: [77, 81, 84, 81, 77, null, 74, null, 76, 79, 82, 79, 77, null, null, null,
      84, null, 82, 81, 79, null, 77, null, 76, 77, 79, 77, 72, null, null, null],
    hat: true, kick: [0, 8], snare: [4, 12],
  },
  // Rừng: nhịp trống bộ lạc
  jungle: {
    bpm: 108, lead: 'square', leadVol: 0.04, padType: 'triangle', swing: 0.2,
    chords: [[62, 65, 69], [60, 64, 67], [58, 62, 65], [60, 64, 67]],
    melody: [74, null, 74, 77, null, 74, 72, null, 69, null, 72, 74, null, null, null, null,
      74, null, 77, 79, null, 77, 74, null, 72, 74, 72, 69, 67, null, null, null],
    hat: true, kick: [0, 3, 6, 10, 12], snare: [4, 13],
  },
  // Thu Hà Nội: ballad nhẹ
  autumn: {
    bpm: 76, lead: 'triangle', leadVol: 0.08, padType: 'sine', swing: 0,
    chords: [[57, 60, 64], [62, 65, 69], [55, 59, 62], [60, 64, 67]],
    melody: [76, null, null, 74, 72, null, 71, null, 69, null, null, null, 72, null, 74, null,
      76, null, 79, null, 77, 76, 74, null, 72, null, null, null, null, null, null, null],
    hat: false, kick: [0, 8], snare: [],
  },
  // Trung thu: ngũ cung "rước đèn"
  midautumn: {
    bpm: 112, lead: 'square', leadVol: 0.045, padType: 'triangle', swing: 0,
    chords: [[62, 67, 71], [60, 64, 67], [57, 62, 67], [62, 67, 71]],
    melody: [74, 74, 76, 79, 76, null, 74, null, 71, 74, 76, null, 74, null, null, null,
      79, null, 81, 79, 76, null, 74, 76, 71, null, 69, null, 67, null, null, null],
    hat: true, kick: [0, 8], snare: [4, 12],
  },
  // Tiệm bánh: waltz
  bakery: {
    bpm: 132, lead: 'sine', leadVol: 0.09, padType: 'triangle', swing: 0,
    chords: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]],
    melody: [72, null, 76, null, 79, null, 77, null, 76, null, 74, null, 72, null, null, null,
      74, null, 77, null, 81, null, 79, null, 77, null, 76, null, 74, null, null, null],
    hat: false, kick: [0, 6, 12], snare: [],
  },
  // Disco: bốn nhịp đều
  disco: {
    bpm: 124, lead: 'sawtooth', leadVol: 0.035, padType: 'square', swing: 0,
    chords: [[57, 60, 64], [62, 65, 69], [60, 64, 67], [64, 68, 71]],
    melody: [69, 69, 72, 69, 76, null, 74, 72, 69, 69, 72, 74, 72, null, null, null,
      76, 76, 79, 76, 81, null, 79, 76, 74, 72, 74, 76, 69, null, null, null],
    hat: true, kick: [0, 4, 8, 12], snare: [4, 12],
  },
  // Nông trại: đồng quê vui
  farm: {
    bpm: 128, lead: 'square', leadVol: 0.04, padType: 'triangle', swing: 0.15,
    chords: [[67, 71, 74], [60, 64, 67], [62, 66, 69], [67, 71, 74]],
    melody: [79, 79, 79, 74, 76, 76, 74, null, 83, 83, 81, 81, 79, null, null, null,
      74, 79, 79, 79, 74, 76, 76, 74, 83, 83, 81, 81, 79, null, null, null],
    hat: true, kick: [0, 8], snare: [4, 12],
  },
  // Lâu đài: cổ tích huyền diệu
  castle: {
    bpm: 88, lead: 'triangle', leadVol: 0.08, padType: 'sine', swing: 0,
    chords: [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]],
    melody: [78, null, 81, null, 86, null, 85, 83, 81, null, null, null, 78, null, 76, null,
      74, null, 76, 78, 81, null, 79, 78, 76, null, null, null, null, null, null, null],
    hat: false, kick: [0], snare: [],
  },
  // Trà sữa: lofi chill
  milktea: {
    bpm: 80, lead: 'triangle', leadVol: 0.07, padType: 'sine', swing: 0.2,
    chords: [[65, 69, 72, 76], [64, 67, 71, 74], [62, 65, 69, 72], [60, 64, 67, 70]],
    melody: [77, null, 76, null, 72, null, null, 69, 72, null, null, null, null, null, null, null,
      74, null, 72, null, 69, null, 67, 69, 65, null, null, null, null, null, null, null],
    hat: true, kick: [0, 7, 10], snare: [4, 12],
  },
  halloween: {
    bpm: 100, lead: 'square', leadVol: 0.04, padType: 'triangle', swing: 0.1,
    chords: [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]],
    melody: [69, null, 72, null, 71, null, 68, null, 69, null, 64, null, null, null, null, null,
      69, 72, 76, null, 75, null, 72, null, 71, null, 68, null, 69, null, null, null],
    hat: true, kick: [0, 8], snare: [4, 12],
  },
  christmas: {
    bpm: 116, lead: 'sine', leadVol: 0.09, padType: 'triangle', swing: 0,
    chords: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]],
    melody: [76, 76, 76, null, 76, 76, 76, null, 76, 79, 72, 74, 76, null, null, null,
      77, 77, 77, 77, 77, 76, 76, 76, 76, 74, 74, 76, 74, null, 79, null],
    hat: true, kick: [0, 8], snare: [4, 12],
  },
  pirate: {
    bpm: 110, lead: 'square', leadVol: 0.04, padType: 'triangle', swing: 0.3,
    chords: [[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 61, 64]],
    melody: [74, null, 74, 74, null, 77, 79, null, 77, null, 74, null, 72, null, null, null,
      74, null, 74, 74, null, 77, 79, null, 81, null, 79, null, 77, null, null, null],
    hat: true, kick: [0, 6, 8], snare: [4, 12],
  },
  circus: {
    bpm: 132, lead: 'square', leadVol: 0.04, padType: 'triangle', swing: 0,
    chords: [[60, 64, 67], [55, 59, 65], [60, 64, 67], [55, 59, 62]],
    melody: [79, 78, 79, null, 76, null, 79, null, 77, 76, 77, null, 74, null, null, null,
      76, 75, 76, null, 72, null, 76, null, 74, 72, 71, 72, 74, null, null, null],
    hat: false, kick: [0, 8], snare: [4, 12],
  },
  cinema: {
    bpm: 84, lead: 'triangle', leadVol: 0.07, padType: 'sine', swing: 0.2,
    chords: [[62, 65, 69, 72], [67, 71, 74, 77], [60, 64, 67, 71], [57, 60, 64, 67]],
    melody: [74, null, null, 77, 76, null, 74, null, 72, null, null, null, 69, null, null, null,
      72, null, 74, null, 76, null, 79, null, 77, null, 76, null, 74, null, null, null],
    hat: true, kick: [0, 10], snare: [4, 12],
  },
  gaming: {
    bpm: 140, lead: 'square', leadVol: 0.045, padType: 'square', swing: 0,
    chords: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]],
    melody: [81, null, 76, null, 72, null, 76, 81, 79, null, 76, null, 74, null, 76, null,
      77, null, 72, null, 69, null, 72, 77, 76, null, 74, null, 72, null, 71, null],
    hat: true, kick: [0, 4, 8, 12], snare: [4, 12],
  },
  school: {
    bpm: 108, lead: 'triangle', leadVol: 0.08, padType: 'sine', swing: 0,
    chords: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]],
    melody: [72, 72, 79, 79, 81, 81, 79, null, 77, 77, 76, 76, 74, 74, 72, null,
      79, 79, 77, 77, 76, 76, 74, null, 79, 79, 77, 77, 76, 76, 74, null],
    hat: false, kick: [0, 8], snare: [12],
  },
  hotpot: {
    bpm: 118, lead: 'square', leadVol: 0.04, padType: 'triangle', swing: 0.05,
    chords: [[62, 66, 69], [59, 62, 66], [57, 61, 64], [62, 66, 69]],
    melody: [74, 76, 78, null, 81, null, 78, 76, 74, null, 71, null, 74, null, null, null,
      76, 78, 81, null, 83, null, 81, 78, 76, null, 74, 76, 74, null, null, null],
    hat: true, kick: [0, 6, 8], snare: [4, 12],
  },
  dino: {
    bpm: 100, lead: 'sine', leadVol: 0.09, padType: 'triangle', swing: 0,
    chords: [[55, 59, 62], [60, 64, 67], [62, 66, 69], [55, 59, 62]],
    melody: [67, null, 71, null, 74, null, 79, null, 78, null, 74, null, 71, null, null, null,
      72, null, 76, null, 79, null, 83, null, 81, null, 78, null, 79, null, null, null],
    hat: false, kick: [0, 6, 8], snare: [12],
  },
  library: {
    bpm: 70, lead: 'sine', leadVol: 0.08, padType: 'sine', swing: 0.1,
    chords: [[64, 67, 71, 74], [60, 64, 67, 71], [62, 65, 69, 72], [59, 62, 66, 69]],
    melody: [76, null, null, null, 74, null, 71, null, 72, null, null, null, 69, null, null, null,
      71, null, 72, null, 74, null, 76, null, 74, null, null, null, null, null, null, null],
    hat: false, kick: [0], snare: [],
  },
};

function scheduleStep(t, i) {
  const S = SONGS[theme] || SONGS.candy;
  const bar = Math.floor(i / 16) % 4;
  const s16 = i % 16;
  const chord = S.chords[bar];
  const beat = 60 / S.bpm / 4;
  // Pad hợp âm đầu ô nhịp
  if (s16 === 0) chord.forEach((n) => tone(musicBus, midi(n), t, beat * 15, { type: S.padType, vol: 0.035, attack: 0.08, release: beat * 16 }));
  // Bass
  if (s16 === 0 || s16 === 8 || (s16 === 14 && theme === 'candy')) tone(musicBus, midi(chord[0] - 24), t, beat * 3, { type: 'triangle', vol: 0.16, release: beat * 4 });
  // Rải hợp âm leng keng
  if (s16 % 2 === 0) {
    const n = chord[(s16 / 2) % chord.length] + 12;
    tone(musicBus, midi(n), t, beat, { type: 'sine', vol: 0.025, release: beat * 2 });
  }
  // Giai điệu
  const m = S.melody[Math.floor(i / 2) % 32];
  if (i % 2 === 0 && m) tone(musicBus, midi(m), t, beat * 2, { type: S.lead, vol: S.leadVol, release: beat * 3.5, cutoff: S.lead === 'square' ? 2400 : 0 });
  // Trống nhẹ
  if (S.kick.includes(s16)) tone(musicBus, 120, t, 0.18, { type: 'sine', vol: 0.22, glide: 0.35 });
  if (S.snare.includes(s16)) noise(musicBus, t, 0.12, { vol: 0.06, freq: 1800 });
  if (S.hat && s16 % 2 === 0) noise(musicBus, t, 0.03, { vol: s16 % 4 === 2 ? 0.035 : 0.018, freq: 8000 });
}

function scheduler() {
  const S = SONGS[theme] || SONGS.candy;
  const beat = 60 / S.bpm / 4;
  while (nextTime < ctx.currentTime + 0.15) {
    const sw = step % 2 === 1 ? S.swing * beat : 0;
    scheduleStep(nextTime + sw, step);
    nextTime += beat;
    step = (step + 1) % 128;
  }
}

function startMusic() {
  if (!ctx || playing) return;
  playing = true;
  nextTime = ctx.currentTime + 0.1;
  step = 0;
  timer = setInterval(scheduler, 40);
}
function stopMusic() { playing = false; clearInterval(timer); }

export function setTheme(k) {
  if (k === theme || !SONGS[k]) return;
  theme = k;
  if (playing && ctx) {
    // chuyển bài mượt: nhỏ dần rồi bắt đầu lại
    musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
    setTimeout(() => { step = 0; nextTime = ctx.currentTime + 0.05; if (musicOn) musicBus.gain.setTargetAtTime(0.32, ctx.currentTime, 0.3); }, 450);
  }
}

export function setMusic(on) {
  musicOn = on;
  if (!ctx) return;
  musicBus.gain.setTargetAtTime(on ? 0.32 : 0, ctx.currentTime, 0.1);
  if (on && !playing) startMusic();
  if (!on) setTimeout(() => { if (!musicOn) stopMusic(); }, 400);
  startKeepAlive();
}
export function setSfx(on) { sfxOn = on; if (ctx) sfxBus.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.05); if (keepAlive && !musicOn && !sfxOn) keepAlive.pause(); }

// Nhạc nhỏ lại khi tab bị ẩn (đỡ tốn pin), lên lại khi quay về
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) { ctx.suspend(); if (keepAlive) keepAlive.pause(); }
  else { ctx.resume().catch(() => {}); if (keepAlive && musicOn) keepAlive.play().catch(() => {}); }
});

// ---------- Hiệu ứng ----------
const now = () => (ensure() ? ctx.currentTime : 0);
const ok = () => ctx && sfxOn;

export const sfx = {
  // 🔫 Biệt Đội Pum: v 0..1 là to nhỏ theo khoảng cách, pan -1..1 là trái phải
  fps(k, v = 1, pan = 0, x = 0) {
    if (!ok() || v < 0.02) return; const t = now(), g = ctx.createGain(); g.gain.value = v; let o = g; if (ctx.createStereoPanner && pan) { o = ctx.createStereoPanner(); o.pan.value = pan; g.connect(o); } o.connect(sfxBus); setTimeout(() => { try { o.disconnect(); g.disconnect(); } catch { /* đã gỡ */ } }, 1600);
    const v0 = { vb: 1, vu: 1, va: 1, vl: 1, vs: 1, vm: 1, vp: 1 }[k] ? k : '', r = (0.94 + Math.random() * 0.12) * ({ ak: 0.78, pd: 1.25, dm: 1.12, as: 1.2, mp: 1.3, hr: 0.7, gt: 1.35, cu: 1.18, bd: 0.62, tl: 0.92, va: 1.16, vl: 0.66, vs: 1.25, vm: 0.8, vg: 1.5, vp: 1.35, vh: 0.92, vb: 0.6, vd: 1.05, vu: 1.35 }[k] || 1); k = { ak: 'ar', pd: 'sm', dm: 'rv', as: 'sg', mp: 'pt', hr: 'mg', gt: 'mg', cu: 'mg', bd: 'mg', tl: 'mg', va: 'ar', vl: 'ar', vs: 'sg', vm: 'mg', vg: 'mg', vp: 'pt', vh: 'ar', vb: 'sn', vd: 'rv', vu: 'sm' }[k] || k; if (v0) { if (v0 === 'va') tone(g, 1500 * r, t, 0.12, { type: 'sine', vol: 0.16, glide: 0.45, attack: 0.001 }); else if (v0 === 'vl') { noise(g, t, 0.12, { vol: 0.34, freq: 5200, type: 'bandpass', q: 1.5, sweep: 1500 }); tone(g, 900, t, 0.09, { type: 'sawtooth', vol: 0.12, glide: 0.2, cutoff: 3200, attack: 0.001 }); } else if (v0 === 'vs') tone(g, 1900, t + 0.04, 0.2, { type: 'triangle', vol: 0.1, glide: 0.7, attack: 0.002 }); else if (v0 === 'vm') noise(g, t, 0.16, { vol: 0.3, freq: 700, type: 'bandpass', q: 0.7, sweep: 1900 }); else if (v0 === 'vb') { noise(g, t, 0.7, { vol: 0.8, freq: 520, type: 'lowpass', sweep: 70 }); tone(g, 82, t, 0.45, { type: 'triangle', vol: 1, glide: 0.35, attack: 0.001 }); noise(g, t, 0.05, { vol: 0.6, freq: 5200, type: 'highpass' }); noise(g, t + 0.12, 1.3, { vol: 0.2, freq: 700, type: 'lowpass', sweep: 120 }); } else if (v0 === 'vu') tone(g, 1750 * r, t, 0.05, { type: 'sine', vol: 0.07, glide: 1.4, attack: 0.001 }); else if (v0 === 'vp') tone(g, 2400 * r, t, 0.16, { type: 'sine', vol: 0.12, glide: 0.8, attack: 0.001 }); } // súng cùng họ dùng chung cách tạo tiếng, khác cao độ
    if (k === 'ar') { noise(g, t, 0.09, { vol: 0.55, freq: 1500 * r, type: 'lowpass', sweep: 380 }); tone(g, 210 * r, t, 0.1, { type: 'triangle', vol: 0.5, glide: 0.3, attack: 0.001 }); noise(g, t, 0.03, { vol: 0.3, freq: 4200, type: 'highpass' }); noise(g, t + 0.03, 0.22, { vol: 0.07, freq: 700, type: 'lowpass' }); }
    else if (k === 'pt') { tone(g, 520 * r, t, 0.09, { type: 'triangle', vol: 0.42, glide: 0.3, attack: 0.001 }); noise(g, t, 0.07, { vol: 0.5, freq: 2300 * r, type: 'bandpass', q: 0.8, sweep: 700 }); noise(g, t + 0.02, 0.16, { vol: 0.07, freq: 900, type: 'lowpass' }); }
    else if (k === 'sm') { noise(g, t, 0.06, { vol: 0.45, freq: 2100 * r, type: 'lowpass', sweep: 600 }); tone(g, 300 * r, t, 0.06, { type: 'triangle', vol: 0.36, glide: 0.35, attack: 0.001 }); noise(g, t, 0.02, { vol: 0.22, freq: 5200, type: 'highpass' }); }
    else if (k === 'mg') { noise(g, t, 0.1, { vol: 0.6, freq: 1150 * r, type: 'lowpass', sweep: 260 }); tone(g, 150 * r, t, 0.11, { type: 'triangle', vol: 0.6, glide: 0.35, attack: 0.001 }); noise(g, t, 0.03, { vol: 0.2, freq: 3400, type: 'highpass' }); }
    else if (k === 'sg') { noise(g, t, 0.26, { vol: 0.95, freq: 1300 * r, type: 'lowpass', sweep: 170 }); tone(g, 130, t, 0.22, { type: 'triangle', vol: 0.8, glide: 0.3, attack: 0.001 }); noise(g, t, 0.05, { vol: 0.35, freq: 3600, type: 'highpass' }); noise(g, t + 0.05, 0.4, { vol: 0.1, freq: 600, type: 'lowpass' }); }
    else if (k === 'sn') { noise(g, t, 0.16, { vol: 0.9, freq: 2600 * r, type: 'lowpass', sweep: 260 }); tone(g, 240, t, 0.18, { type: 'triangle', vol: 0.65, glide: 0.2, attack: 0.001 }); noise(g, t, 0.04, { vol: 0.45, freq: 4800, type: 'highpass' }); noise(g, t + 0.08, 0.7, { vol: 0.13, freq: 900, type: 'lowpass', sweep: 200 }); }
    else if (k === 'rv') { noise(g, t, 0.14, { vol: 0.75, freq: 1900 * r, type: 'lowpass', sweep: 260 }); tone(g, 300 * r, t, 0.14, { type: 'triangle', vol: 0.6, glide: 0.25, attack: 0.001 }); noise(g, t + 0.03, 0.25, { vol: 0.08, freq: 800, type: 'lowpass' }); }
    else if (k === 'bell') { for (const q of [0, 0.22, 0.44]) { tone(g, 1320, t + q, 0.3, { type: 'sine', vol: 0.2, attack: 0.002 }); tone(g, 2210, t + q, 0.18, { type: 'sine', vol: 0.07, attack: 0.002 }); } }
    else if (k === 'tram') { noise(g, t, 1.3, { vol: 0.2, freq: 320, type: 'lowpass', sweep: 700 }); tone(g, 62, t, 1.2, { type: 'sawtooth', vol: 0.16, glide: 1.7, cutoff: 420, attack: 0.15 }); }
    else if (k === 'spin') { tone(g, 90, t, 0.75, { type: 'sawtooth', vol: 0.1, glide: 3.4, cutoff: 900, attack: 0.05 }); noise(g, t, 0.7, { vol: 0.1, freq: 500, type: 'bandpass', q: 2, sweep: 2200 }); }
    else if (k === 'zoom') { noise(g, t, 0.04, { vol: 0.14, freq: 3000, type: 'bandpass', q: 4 }); tone(g, 620, t, 0.07, { type: 'sine', vol: 0.08, glide: 1.6 }); }
    else if (k === 'hit') tone(g, 1150 + x * 40, t, 0.05, { type: 'square', vol: 0.09, cutoff: 3800, attack: 0.001 });
    else if (k === 'head') { tone(g, 1760, t, 0.2, { type: 'triangle', vol: 0.22, attack: 0.001 }); tone(g, 2640, t, 0.26, { type: 'sine', vol: 0.12, attack: 0.001 }); }
    else if (k === 'out') { noise(g, t, 0.05, { vol: 0.2, freq: 1900, type: 'bandpass', q: 3 }); tone(g, 240, t, 0.05, { type: 'square', vol: 0.08, cutoff: 900 }); }
    else if (k === 'in') { noise(g, t, 0.05, { vol: 0.24, freq: 1300, type: 'bandpass', q: 3 }); tone(g, 170, t, 0.07, { type: 'square', vol: 0.12, cutoff: 700 }); }
    else if (k === 'bolt') { noise(g, t, 0.04, { vol: 0.22, freq: 2600, type: 'bandpass', q: 4 }); noise(g, t + 0.09, 0.05, { vol: 0.26, freq: 1700, type: 'bandpass', q: 4 }); }
    else if (k === 'dry') tone(g, 900, t, 0.03, { type: 'square', vol: 0.09, cutoff: 1800 });
    else if (k === 'swing') noise(g, t, 0.16, { vol: 0.24, freq: 900, type: 'bandpass', q: 1.2, sweep: 3200 });
    else if (k === 'stab') { noise(g, t, 0.08, { vol: 0.3, freq: 700, type: 'lowpass' }); tone(g, 330, t, 0.1, { type: 'triangle', vol: 0.2, glide: 0.5 }); }
    else if (k === 'step') { noise(g, t, 0.05, { vol: 0.16, freq: 420 * r, type: 'lowpass' }); tone(g, 95 * r, t, 0.05, { vol: 0.14, glide: 0.6 }); }
    else if (k === 'land') { noise(g, t, 0.1, { vol: 0.24, freq: 360, type: 'lowpass' }); tone(g, 80, t, 0.1, { vol: 0.25, glide: 0.5 }); }
    else if (k === 'ouch') { tone(g, 300, t, 0.12, { type: 'triangle', vol: 0.28, glide: 0.5, attack: 0.002 }); noise(g, t, 0.07, { vol: 0.2, freq: 600, type: 'lowpass' }); }
    else if (k === 'wall') noise(g, t, 0.05, { vol: 0.14, freq: 2400 * r, type: 'bandpass', q: 2 });
    else if (k === 'bounce') tone(g, 420 * r, t, 0.06, { type: 'triangle', vol: 0.16, glide: 0.6 });
    else if (k === 'boom') { noise(g, t, 0.55, { vol: 0.9, freq: 900, type: 'lowpass', sweep: 90 }); tone(g, 120, t, 0.5, { vol: 0.8, glide: 0.25, attack: 0.002 }); noise(g, t, 0.12, { vol: 0.35, freq: 2600, type: 'highpass' }); [0.1, 0.16, 0.24].forEach((d, i) => tone(g, 500 - i * 90, t + d, 0.08, { type: 'triangle', vol: 0.09, glide: 0.5 })); }
    else if (k === 'flash') { noise(g, t, 0.18, { vol: 0.7, freq: 3800, type: 'highpass' }); tone(g, 2100, t, 0.9, { type: 'sine', vol: 0.1, attack: 0.002, glide: 0.92 }); }
    else if (k === 'gas') noise(g, t, 1.1, { vol: 0.34, freq: 2600, type: 'bandpass', q: 0.7, sweep: 700 });
    else if (k === 'ice') { noise(g, t, 0.25, { vol: 0.3, freq: 5200, type: 'highpass' }); [95, 90, 98, 86].forEach((n, i) => tone(g, midi(n), t + i * 0.045, 0.22, { type: 'triangle', vol: 0.09 })); }
    else if (k === 'beep') { tone(g, 1480, t, 0.09, { type: 'square', vol: 0.12, cutoff: 3200, attack: 0.002 }); tone(g, 1480, t, 0.12, { type: 'sine', vol: 0.2, attack: 0.002 }); }
    else if (k === 'set') { [76, 71, 76, 83].forEach((n, i) => tone(g, midi(n), t + i * 0.11, 0.13, { type: 'square', vol: 0.09, cutoff: 2600 })); }
    else if (k === 'key') { noise(g, t, 0.03, { vol: 0.2, freq: 3200, type: 'bandpass', q: 3 }); tone(g, [1320, 1560, 1180][Math.floor(Math.random() * 3)], t, 0.08, { type: 'square', vol: 0.13, cutoff: 3000, attack: 0.002 }); }
    else if (k === 'ratch') [0, 0.06, 0.12].forEach((d) => { noise(g, t + d, 0.03, { vol: 0.3, freq: 2300, type: 'bandpass', q: 5 }); tone(g, 520, t + d, 0.03, { type: 'square', vol: 0.09, cutoff: 1600 }); });
    else if (k === 'fixed') { tone(g, 1480, t, 0.35, { type: 'square', vol: 0.09, glide: 0.25, cutoff: 2600 }); [67, 72, 76, 79, 84].forEach((n, i) => tone(g, midi(n), t + 0.12 + i * 0.07, 0.24, { type: 'triangle', vol: 0.16 })); }
    else if (k === 'zturn') { tone(g, 190 * r, t, 0.5, { type: 'sawtooth', vol: 0.16, glide: 0.45, cutoff: 900 }); tone(g, 140 * r, t + 0.08, 0.5, { type: 'triangle', vol: 0.3, glide: 0.6 }); noise(g, t, 0.35, { vol: 0.12, freq: 500, type: 'lowpass' }); }
    else if (k === 'act') { [67, 74, 79].forEach((n, i) => tone(g, midi(n), t + i * 0.05, 0.16, { type: 'triangle', vol: 0.14 })); noise(g, t, 0.2, { vol: 0.14, freq: 1200, type: 'bandpass', sweep: 3600 }); }
    else if (k === 'sup') [72, 76, 79, 84].forEach((n, i) => tone(g, midi(n), t + i * 0.045, 0.14, { type: 'triangle', vol: 0.12 }));
    else if (k === 'poof') { noise(g, t, 0.2, { vol: 0.2, freq: 700, type: 'bandpass', sweep: 2600 }); [76, 83, 88].forEach((n, i) => tone(g, midi(n), t + i * 0.05, 0.12, { type: 'triangle', vol: 0.09 })); }
  },
  select() { if (!ok()) return; const t = now(); tone(sfxBus, 1250 + Math.random() * 150, t, 0.05, { vol: 0.08 }); },
  deselect() { if (!ok()) return; tone(sfxBus, 900, now(), 0.05, { vol: 0.06 }); },
  play(n = 1) {
    if (!ok()) return;
    const t = now();
    for (let i = 0; i < Math.min(n, 6); i++) {
      noise(sfxBus, t + i * 0.035, 0.07, { vol: 0.25, freq: 2500, type: 'bandpass', q: 1.2 });
      tone(sfxBus, 180, t + i * 0.035, 0.06, { vol: 0.12, glide: 0.5 });
    }
    tone(sfxBus, 660, t + 0.02, 0.08, { type: 'triangle', vol: 0.06 });
  },
  bigCombo() {
    if (!ok()) return;
    const t = now();
    [72, 76, 79, 84, 88].forEach((n, i) => tone(sfxBus, midi(n), t + i * 0.06, 0.15, { type: 'triangle', vol: 0.09, release: 0.3 }));
    noise(sfxBus, t, 0.5, { vol: 0.05, freq: 6000, sweep: 12000 });
  },
  pig() {
    if (!ok()) return;
    const t = now();
    // "ụt ịt" 🐷
    tone(sfxBus, 420, t, 0.12, { type: 'sawtooth', vol: 0.07, glide: 1.5, cutoff: 1600 });
    tone(sfxBus, 520, t + 0.14, 0.14, { type: 'sawtooth', vol: 0.07, glide: 1.6, cutoff: 1800 });
  },
  pass() { if (!ok()) return; const t = now(); tone(sfxBus, 520, t, 0.1, { vol: 0.07, glide: 0.6 }); noise(sfxBus, t, 0.15, { vol: 0.04, freq: 800, type: 'lowpass' }); },
  turn() { if (!ok()) return; const t = now(); [880, 1175, 1568].forEach((f, i) => tone(sfxBus, f, t + i * 0.07, 0.12, { vol: 0.07, release: 0.25 })); },
  tick() { if (!ok()) return; tone(sfxBus, 1800, now(), 0.03, { type: 'square', vol: 0.03, cutoff: 3000 }); },
  chop() {
    if (!ok()) return;
    const t = now();
    noise(sfxBus, t, 0.25, { vol: 0.35, freq: 400, type: 'bandpass', sweep: 4000 });
    tone(sfxBus, 90, t + 0.2, 0.4, { type: 'sine', vol: 0.4, glide: 0.4 });
    noise(sfxBus, t + 0.2, 0.3, { vol: 0.2, freq: 200, type: 'lowpass' });
    [60, 63, 67, 72].forEach((n, i) => tone(sfxBus, midi(n + 12), t + 0.35 + i * 0.07, 0.2, { type: 'square', vol: 0.04, cutoff: 2500 }));
  },
  deal() {
    if (!ok()) return;
    const t = now();
    for (let i = 0; i < 13; i++) noise(sfxBus, t + i * 0.045, 0.04, { vol: 0.15, freq: 3000 + Math.random() * 1500, type: 'bandpass', q: 2 });
  },
  newRound() { if (!ok()) return; const t = now(); tone(sfxBus, 660, t, 0.1, { type: 'triangle', vol: 0.05 }); tone(sfxBus, 990, t + 0.08, 0.15, { type: 'triangle', vol: 0.05 }); },
  win() {
    if (!ok()) return;
    const t = now();
    [60, 64, 67, 72, 67, 72, 76, 79].forEach((n, i) => tone(sfxBus, midi(n + 12), t + i * 0.1, 0.18, { type: 'square', vol: 0.05, release: 0.3, cutoff: 3000 }));
    [48, 55, 60].forEach((n) => tone(sfxBus, midi(n), t + 0.4, 0.9, { type: 'triangle', vol: 0.12, release: 1.2 }));
  },
  lose() { if (!ok()) return; const t = now(); [67, 66, 65, 64].forEach((n, i) => tone(sfxBus, midi(n), t + i * 0.22, 0.25, { type: 'triangle', vol: 0.09, glide: i === 3 ? 0.9 : 0, release: i === 3 ? 0.8 : 0.3 })); },
  thunder(power = 1) {
    if (!ok()) return;
    const t = now();
    noise(sfxBus, t, 0.12, { vol: 0.5 * power, freq: 6000, type: 'highpass' });           // tiếng nổ "tạch"
    noise(sfxBus, t + 0.05, 1.6, { vol: 0.45 * power, freq: 900, type: 'lowpass', sweep: 80 }); // sấm rền
    tone(sfxBus, 55, t + 0.05, 1.2, { type: 'sine', vol: 0.35 * power, glide: 0.6 });
  },
  pigRun(n = 1) {
    if (!ok()) return;
    const t = now();
    for (let i = 0; i < 8; i++) noise(sfxBus, t + i * 0.13, 0.05, { vol: 0.12, freq: 600, type: 'bandpass', q: 3 }); // lộc cộc
    for (let k = 0; k < n; k++) {
      tone(sfxBus, 460 + k * 60, t + 0.15 + k * 0.25, 0.14, { type: 'sawtooth', vol: 0.07, glide: 1.6, cutoff: 1800 });
      tone(sfxBus, 560 + k * 60, t + 0.32 + k * 0.25, 0.16, { type: 'sawtooth', vol: 0.07, glide: 1.7, cutoff: 1900 });
    }
  },
  bump() {
    if (!ok()) return;
    const t = now();
    tone(sfxBus, 160, t, 0.25, { type: 'sine', vol: 0.4, glide: 0.4 });
    noise(sfxBus, t, 0.18, { vol: 0.3, freq: 1200, type: 'bandpass' });
    tone(sfxBus, 900, t + 0.05, 0.3, { type: 'square', vol: 0.04, glide: 0.5, cutoff: 2000 });
  },
  train() {
    if (!ok()) return;
    const t = now();
    // còi "tu tu"
    [0, 0.35].forEach((d) => { tone(sfxBus, 587, t + d, 0.28, { type: 'square', vol: 0.05, cutoff: 1800 }); tone(sfxBus, 740, t + d, 0.28, { type: 'square', vol: 0.04, cutoff: 1800 }); });
    for (let i = 0; i < 10; i++) noise(sfxBus, t + 0.2 + i * 0.12, 0.08, { vol: 0.12 + (i % 2) * 0.06, freq: 500, type: 'bandpass', q: 1.5 }); // xình xịch
  },
  stamp() {
    if (!ok()) return;
    const t = now();
    [0, 0.12, 0.24, 0.36].forEach((d) => { tone(sfxBus, 110, t + d, 0.15, { type: 'sine', vol: 0.3, glide: 0.5 }); noise(sfxBus, t + d, 0.08, { vol: 0.2, freq: 1500, type: 'bandpass' }); });
    tone(sfxBus, 70, t + 0.55, 0.9, { type: 'sine', vol: 0.5, glide: 0.5 });
    noise(sfxBus, t + 0.55, 0.6, { vol: 0.3, freq: 400, type: 'lowpass', sweep: 60 });
    [72, 76, 79, 84].forEach((n, i) => tone(sfxBus, midi(n), t + 0.75 + i * 0.07, 0.2, { type: 'triangle', vol: 0.07, release: 0.35 }));
  },
  // Xúc xắc rơi lên bàn gỗ: tiếng lạch cạch to dần rồi nhỏ dần
  diceHit(i = 0) {
    if (!ok()) return;
    const t = now();
    const v = [0.5, 0.3, 0.15][i] || 0.12;
    noise(sfxBus, t, 0.05, { vol: v, freq: 2600, type: 'bandpass', q: 2.5 });
    tone(sfxBus, 220 - i * 30, t, 0.06, { type: 'triangle', vol: v * 0.5, glide: 0.6 });
    if (i === 0) noise(sfxBus, t + 0.04, 0.05, { vol: 0.25, freq: 3400, type: 'bandpass', q: 3 });
  },
  diceShake() {
    if (!ok()) return;
    const t = now();
    for (let i = 0; i < 6; i++) noise(sfxBus, t + i * 0.05, 0.03, { vol: 0.12, freq: 3000 + Math.random() * 1500, type: 'bandpass', q: 3 });
  },
  // Cờ: đặt quân "cộp", ăn quân "đùng", chiếu "tít tít tít", chiếu hết "boong"
  tock() { if (!ok()) return; const t = now(); tone(sfxBus, 330, t, 0.07, { vol: 0.2, glide: 0.6 }); noise(sfxBus, t, 0.04, { vol: 0.18, freq: 1800, type: 'bandpass', q: 1.5 }); },
  // Quân cờ gỗ: đặt "cọc" (1 tiếng gỗ khô), ăn quân "cọc cọc" (quân tới đập xuống rồi quân bị ăn bật lên gõ lại)
  knock(power = 1, pitch = 1) {
    if (!ok()) return; const t = now();
    tone(sfxBus, 210 * pitch, t, 0.09, { vol: 0.34 * power, glide: 0.45, release: 0.08 });
    tone(sfxBus, 118 * pitch, t, 0.12, { vol: 0.28 * power, glide: 0.6, release: 0.1 });
    noise(sfxBus, t, 0.035, { vol: 0.34 * power, freq: 1250 * pitch, type: 'bandpass', q: 2.2 });
    noise(sfxBus, t, 0.012, { vol: 0.22 * power, freq: 3200, type: 'highpass' });
  },
  knockCap(power = 1) {
    if (!ok()) return;
    sfx.knock(1.25 * power, 0.9);
    setTimeout(() => sfx.knock(0.85 * power, 1.15), 95);
    setTimeout(() => sfx.knock(0.45 * power, 1.4), 170);
    const t = now();
    tone(sfxBus, 70, t, 0.3, { vol: 0.4 * power, glide: 0.5, release: 0.25 });
  },
  slam(power = 1) {
    if (!ok()) return; const t = now();
    tone(sfxBus, 150, t, 0.32, { vol: 0.5 * power, glide: 0.3, release: 0.25 });
    tone(sfxBus, 62, t, 0.45, { vol: 0.55 * power, glide: 0.5, release: 0.35 });
    noise(sfxBus, t, 0.22, { vol: 0.4 * power, freq: 900, type: 'lowpass', q: 0.8 });
    noise(sfxBus, t, 0.05, { vol: 0.35 * power, freq: 3500, type: 'highpass' });
  },
  checkAlarm() {
    if (!ok()) return; const t = now();
    for (let i = 0; i < 4; i++) tone(sfxBus, i % 2 ? 740 : 990, t + i * 0.11, 0.1, { type: 'square', vol: 0.12, cutoff: 3500 });
    tone(sfxBus, 90, t, 0.3, { vol: 0.35, glide: 0.5 });
  },
  gong() {
    if (!ok()) return; const t = now();
    tone(sfxBus, 98, t, 1.4, { vol: 0.5, release: 1.2 }); tone(sfxBus, 147, t, 1.2, { vol: 0.3, release: 1 }); tone(sfxBus, 55, t, 1.5, { vol: 0.5, glide: 0.8, release: 1.3 });
    noise(sfxBus, t, 0.5, { vol: 0.35, freq: 700, type: 'lowpass' });
  },
  // Mất Hậu: 3 nốt buồn trượt xuống
  sadDrop() {
    if (!ok()) return; const t = now();
    [76, 72, 67, 60].forEach((m, i) => tone(sfxBus, midi(m), t + i * 0.13, 0.28, { type: 'triangle', vol: 0.16, release: 0.3, glide: i === 3 ? 0.7 : 1 }));
  },
  // Tốt về đích / phong cấp: arpeggio lên + lấp lánh
  fanfare() {
    if (!ok()) return; const t = now();
    [72, 76, 79, 84, 88].forEach((m, i) => tone(sfxBus, midi(m), t + i * 0.08, 0.22, { type: 'square', vol: 0.05, cutoff: 4500, release: 0.25 }));
    [96, 100, 103].forEach((m, i) => tone(sfxBus, midi(m), t + 0.45 + i * 0.07, 0.14, { vol: 0.05, release: 0.2 }));
  },
  // Hạ gục: tiếng trống + hợp âm, bậc n càng cao càng nhiều nốt và sáng; phe địch thì trầm hơn
  killUp(n = 1, low = false) {
    if (!ok()) return; const t = now(), b = low ? 50 : 62, N = [0, 7, 12, 16, 19, 24, 28];
    tone(sfxBus, low ? 62 : 82, t, 0.35, { vol: 0.42, glide: 0.5, release: 0.25 }); noise(sfxBus, t, 0.1, { vol: 0.16, freq: 1500, type: 'bandpass', q: 0.8 });
    for (let i = 0; i <= Math.min(n, 5) + (n > 1 ? 1 : 0); i++) tone(sfxBus, midi(b + N[i]), t + 0.05 + i * 0.075, 0.3, { type: low ? 'triangle' : 'square', vol: low ? 0.13 : 0.055, cutoff: 3800, release: 0.3 });
    if (n > 2 && !low) [0, 4, 7, 12].forEach((m) => tone(sfxBus, midi(74 + m), t + 0.12 + n * 0.08, 0.6, { type: 'triangle', vol: 0.06, release: 0.6 }));
  },
  // Nhập thành: hai tiếng cộc nối nhau
  castle() { if (!ok()) return; sfx.knock(1.1); setTimeout(() => sfx.knock(0.9, 1.2), 140); },
  // Tiếng "vút" khi quân đi xa
  whoosh() { if (!ok()) return; const t = now(); noise(sfxBus, t, 0.22, { vol: 0.12, freq: 1800, type: 'bandpass', q: 0.9 }); },
  // Tiếng "bẹt bẹt" kiểu đánh rắm: sóng răng cưa trầm trượt xuống + rung nhanh (flutter) + chút hơi
  fart(vol = 1, pitch = 1) {
    if (!ok()) return;
    const c = ensure(); const t = now();
    const dur = 0.24 + Math.random() * 0.2;
    const f0 = (95 + Math.random() * 60) * pitch;
    const o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + dur);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 4;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5 * vol, t + 0.02);
    g.gain.setValueAtTime(0.5 * vol, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    // rung "brrt": LFO vuông điều biến độ lớn
    const am = c.createGain(); am.gain.value = 0.55;
    const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 28 + Math.random() * 14;
    const lg = c.createGain(); lg.gain.value = 0.45;
    lfo.connect(lg); lg.connect(am.gain);
    o.connect(lp); lp.connect(am); am.connect(g); g.connect(sfxBus);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
    noise(sfxBus, t, dur * 0.8, { vol: 0.12 * vol, freq: 260, type: 'bandpass', q: 1.2 });
  },
  bcShot(g = 0) { if (!ok()) return; const t = now(); tone(sfxBus, 420 - g * 34, t, 0.09, { type: 'triangle', vol: 0.055, glide: 0.45 }); noise(sfxBus, t, 0.05, { vol: 0.035, freq: 1500, type: 'bandpass', q: 1.4 }); },
  bcNet() { if (!ok()) return; const t = now(); tone(sfxBus, 900 + Math.random() * 300, t, 0.07, { vol: 0.03, glide: 1.7 }); noise(sfxBus, t, 0.12, { vol: 0.035, freq: 900, type: 'lowpass' }); },
  bcCoin() { if (!ok()) return; const t = now(); [83, 88, 91].forEach((n, i) => tone(sfxBus, midi(n), t + i * 0.055, 0.12, { type: 'triangle', vol: 0.06, release: 0.2 })); },
  bcIce() { if (!ok()) return; const t = now(); [96, 91, 88, 84, 79].forEach((n, i) => tone(sfxBus, midi(n), t + i * 0.05, 0.3, { vol: 0.04, release: 0.5 })); noise(sfxBus, t, 0.6, { vol: 0.05, freq: 7000, sweep: 2500 }); },
  bcLaser() { if (!ok()) return; const t = now(); tone(sfxBus, 140, t, 0.8, { type: 'sawtooth', vol: 0.09, glide: 3.2, cutoff: 1800 }); tone(sfxBus, 70, t, 0.9, { vol: 0.26, glide: 0.6 }); noise(sfxBus, t, 0.8, { vol: 0.12, freq: 900, sweep: 5000 }); },
  bcBoss() { if (!ok()) return; const t = now(); [0, 0.45, 0.9].forEach((d) => { tone(sfxBus, 98, t + d, 0.36, { type: 'sawtooth', vol: 0.09, glide: 0.85, cutoff: 700 }); tone(sfxBus, 392, t + d, 0.16, { type: 'triangle', vol: 0.05 }); }); },
  bcTide() { if (!ok()) return; const t = now(); noise(sfxBus, t, 2.6, { vol: 0.16, freq: 300, type: 'lowpass', sweep: 2200 }); noise(sfxBus, t + 1.2, 2, { vol: 0.08, freq: 1200, sweep: 300 }); },
  bcBlast() { if (!ok()) return; const t = now(); tone(sfxBus, 80, t, 0.7, { vol: 0.4, glide: 0.4 }); noise(sfxBus, t, 0.7, { vol: 0.2, freq: 500, type: 'lowpass' }); [72, 76, 79, 84, 88, 91].forEach((n, i) => tone(sfxBus, midi(n), t + 0.15 + i * 0.07, 0.2, { type: 'triangle', vol: 0.07, release: 0.35 })); },
  pop() { if (!ok()) return; tone(sfxBus, 700, now(), 0.08, { vol: 0.08, glide: 2.2 }); },
  coin() { if (!ok()) return; const t = now(); tone(sfxBus, midi(83), t, 0.06, { type: 'square', vol: 0.04, cutoff: 4000 }); tone(sfxBus, midi(88), t + 0.07, 0.2, { type: 'square', vol: 0.04, cutoff: 4000, release: 0.3 }); },
  error() { if (!ok()) return; const t = now(); tone(sfxBus, 220, t, 0.1, { type: 'square', vol: 0.04, cutoff: 1200 }); tone(sfxBus, 180, t + 0.1, 0.15, { type: 'square', vol: 0.04, cutoff: 1200 }); },
};
