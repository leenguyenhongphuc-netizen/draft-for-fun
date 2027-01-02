// 🔫 Súng rơi dưới đất, dùng cho mọi chế độ. Các hàm ở đây được gắn vào lớp Match của fps.js.
// Riêng chế độ Sinh Tử thì súng nằm đó suốt hiệp, không biến mất.
// Ai bị hạ (hoặc bị lây) thì rơi súng đang cầm; người chơi cũng tự vứt được. Ô súng trống thì chạy ngang là nhặt, đang có súng thì bấm để đổi, khẩu cũ nằm lại chỗ đó.
import { GUNS, WKEYS, SIDE, isVip } from './fps.js';
import { AMMO } from './fps-zombie.js';
import { floorAt, still, ray } from './fps-map.js';

export const ROI = { max: 12, life: 40, r: 2, near: 1.15, res: 0.6 }; // r: tầm bấm nhặt, near: chạy ngang là nhặt, res: phần đạn dự trữ còn trong súng của người bị hạ
const HEROGUN = 'hr', hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v) => (Number.isFinite(v) ? Math.floor(v) : 0);
/** Khẩu này nằm ở ô nào: 0 súng chính, 1 súng lục */
export const gunSlot = (w) => (SIDE.includes(w) ? 1 : 0);
/** Đạn dự trữ một khẩu được mang nhiều nhất */
export const resMax = (w, zombie) => Math.round(GUNS[w].spare * 1.5 * (zombie ? AMMO : 1));

export const LOOT = {
  /** Đặt một khẩu xuống đất */
  lay(w, x, y, z, mag, res) {
    const G = GUNS[w]; this.loot.push({ id: this.fxId++, w, x, y: still(() => floorAt(x, z, y + 0.3, 0.1, 0.1)), z, mag: clamp(num(mag), 0, G.mag), res: clamp(num(res), 0, resMax(w, !!this.Z)), t: this.t }); if (this.loot.length > (this.C?.st ? 60 : ROI.max)) this.loot.shift();
  },
  /** Bị hạ hoặc bị lây: rơi khẩu đang cầm. Súng của Hero và súng VIP thì không rơi */
  lose(p) {
    const held = p.bot ? p.B?.w : WKEYS[p.w], w = held && p.kit.indexOf(held) >= 0 && p.kit.indexOf(held) < 2 ? held : p.kit[0] || p.kit[1]; if (!w || w === HEROGUN || isVip(w) || !GUNS[w]?.mag) return;
    this.lay(w, p.x, p.y, p.z, GUNS[w].mag, GUNS[w].spare * ROI.res * (this.Z ? AMMO : 1));
  },
  /** Tự vứt súng ra phía trước mặt */
  chuck(p, w, mag, res) {
    const i = p.kit.indexOf(w); if (p.dead || p.zom || this.t < 0 || i < 0 || i > 1 || w === HEROGUN || !GUNS[w]?.mag) return false; p.kit = p.kit.slice(); p.kit[i] = null;
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw), d = Math.max(0, Math.min(1.9, ray(p.x, p.y + 0.5, p.z, c || 1e-9, 1e-9, s || 1e-9, 2.3) - 0.35)); this.lay(w, p.x + c * d, p.y, p.z + s * d, mag, res); this.emit('gun', { a: 'drop', u: p.ix, w }); return true;
  },
  /** Nhặt; mag, res: đạn còn trong khẩu đang chiếm ô đó, để khẩu ấy nằm lại với đúng số đạn */
  grab(p, id, mag, res) {
    const i = this.loot.findIndex((q) => q.id === id), q = this.loot[i]; if (!q || p.dead || p.zom || this.t < 0 || hyp(q.x - p.x, q.z - p.z) > ROI.r + 1 || Math.abs(q.y - p.y) > 1.6) return false;
    const s = gunSlot(q.w), old = p.kit[s]; if (old === HEROGUN) return false; this.loot.splice(i, 1); const add = old === q.w ? 1 : 0; if (old && !add) this.lay(old, q.x, q.y, q.z, mag, res); if (!add) { p.kit = p.kit.slice(); p.kit[s] = q.w; }
    this.emit('gun', { a: 'get', u: p.ix, w: q.w, mag: q.mag, res: q.res, add }); return true;
  },
  lootStep() { if (this.loot.length && !this.C?.st) this.loot = this.loot.filter((q) => this.t - q.t < ROI.life); },
  lootSnap() { const r = (v) => Math.round(v * 100) / 100; return this.loot.map((q) => [q.id, r(q.x), r(q.y), r(q.z), WKEYS.indexOf(q.w)]); },
};
