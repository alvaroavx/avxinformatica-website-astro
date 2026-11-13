const TAU = Math.PI * 2;
const hash = (x, y) => ((Math.imul(x + 37, 374761393) ^ Math.imul(y + 71, 668265263)) >>> 0) / 4294967296;

// Original pixel art. All assets share a 32×32 grid, upper-left light,
// dark outlines and limited palettes. No simulation state or random calls.
export function spritePixel(kind, x, y) {
  const dx = x - 15.5, dy = y - 15.5, d = Math.hypot(dx, dy);
  if (kind === 'ship') {
    const nose = x >= 8 && x <= 29 && Math.abs(dy) <= (29 - x) * .38 + 1;
    const wing = x >= 4 && x <= 15 && Math.abs(dy) <= 12 - (x - 4) * .52;
    if (!nose && !wing) return 0;
    if (x <= 6 && Math.abs(dy) > 5) return x === 4 ? 7 : 6;
    if (x >= 15 && x <= 23 && Math.abs(dy) < 2.6) return dy < 0 ? 5 : 4;
    if (x < 10 && Math.abs(dy) < 4) return 1;
    return Math.abs(dy) > 8 || x > 26 ? 4 : dy < -1 ? 3 : 2;
  }
  if (kind === 'intruder') {
    if (Math.abs(dx) > 12 || Math.abs(dy) > 11 || Math.abs(dx) + Math.abs(dy) > 18) return 0;
    if (Math.abs(dx) > 8) return y % 5 < 2 ? 4 : 2;
    if (d < 4) return d < 2 ? 5 : 6;
    if (Math.abs(dy) < 2) return 1;
    return dy < -3 ? 3 : 2;
  }
  if (kind === 'boss' || kind === 'node' || kind === 'core') {
    if (Math.abs(dx) > 14 || Math.abs(dy) > 14 || Math.abs(dx) + Math.abs(dy) > 21) return 0;
    if (Math.abs(dx) > 10 && y % 5 < 2) return 4;
    if (d < 7) {
      if (d > 5) return 1;
      if (kind === 'boss') return Math.abs(dx) < 2 ? 4 : 2;
      return d < 3 ? 5 : 6;
    }
    if ((x === 7 || x === 24) && (y === 8 || y === 23)) return 5;
    return y % 8 === 0 || x % 9 === 0 ? 1 : dy < -3 ? 3 : 2;
  }
  const radius = kind === 'shard' ? 13 - Math.abs(dx * .4 + dy * .2) : 13 + Math.sin(Math.atan2(dy, dx) * 5) * 1.3;
  if (d > radius) return 0;
  if (kind === 'fortress' && (Math.abs(dx) > 7 || Math.abs(dy) < 3)) {
    if (x % 7 === 0 || y === 13 || y === 18) return 1;
    if (x % 7 === 2 && (y === 11 || y === 20)) return 5;
    return dy < -2 ? 4 : 2;
  }
  const crater = Math.min(Math.hypot(dx + 4, dy + 3) - 3.5, Math.hypot(dx - 5, dy - 5) - 2.5);
  if (crater < 0) return crater < -1 ? 1 : 3;
  if (kind !== "fortress" && hash(x, y) > .975) return 4;
  return hash(x, y) > .87 ? 3 : dx + dy < -5 ? 3 : dx + dy > 9 ? 1 : 2;
}

export class PixelSprites {
  constructor() { this.cache = new Map(); this.theme = null; }
  get(kind, angle, accent) {
    if (this.theme !== accent) { this.cache.clear(); this.theme = accent; }
    const frame = ((Math.round(angle / TAU * 32) % 32) + 32) % 32;
    const key = `${kind}:${frame}`;
    if (this.cache.has(key)) return this.cache.get(key);
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 48;
    const c = canvas.getContext('2d');
    const rock = kind === 'scout' || kind === 'shard';
    const palette = ['transparent', '#172331', rock ? '#73675f' : '#425467', rock ? '#b2a18a' : '#91abb7', kind === 'intruder' || kind === 'node' ? '#f477b4' : kind === 'fortress' || kind === 'boss' || kind === 'core' ? '#dfac59' : accent, '#edfff2', '#ff9f59', '#f7e6a2'];
    const a = frame / 32 * TAU, cos = Math.cos(a), sin = Math.sin(a);
    const sample = (x, y) => {
      const sx = Math.round((x - 23.5) * cos + (y - 23.5) * sin + 15.5);
      const sy = Math.round(-(x - 23.5) * sin + (y - 23.5) * cos + 15.5);
      return sx < 0 || sy < 0 || sx > 31 || sy > 31 ? 0 : spritePixel(kind, sx, sy);
    };
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
      let value = sample(x, y);
      if (!value && (sample(x - 1, y) || sample(x + 1, y) || sample(x, y - 1) || sample(x, y + 1))) value = 1;
      if (value) { c.fillStyle = palette[value]; c.fillRect(x, y, 1, 1); }
    }
    this.cache.set(key, canvas); return canvas;
  }
  draw(c, kind, x, y, radius, angle, accent) {
    const sprite = this.get(kind, angle, accent), size = Math.round(radius * 48 / 14);
    c.imageSmoothingEnabled = false;
    c.drawImage(sprite, Math.round(x - size / 2), Math.round(y - size / 2), size, size);
  }
}
