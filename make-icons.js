// Draws the add-in's ribbon icons (a white sigma on a blue tile) as PNGs, with no dependencies.
const fs = require('fs'), zlib = require('zlib'), path = require('path');

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, px) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function segDist(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
const SIGMA = [[0.72, 0.24], [0.28, 0.24], [0.54, 0.5], [0.28, 0.76], [0.72, 0.76]];
function draw(size) {
  const px = Buffer.alloc(size * size * 4), r = size * 0.18, th = Math.max(1, size * 0.075), S = 4;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let tile = 0, ink = 0;
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const fx = x + (sx + 0.5) / S, fy = y + (sy + 0.5) / S;
      const cx = Math.min(Math.max(fx, r), size - r), cy = Math.min(Math.max(fy, r), size - r);
      if (Math.hypot(fx - cx, fy - cy) <= r) tile++;
      let d = Infinity;
      for (let i = 0; i < SIGMA.length - 1; i++) d = Math.min(d, segDist(fx / size, fy / size, SIGMA[i], SIGMA[i + 1]) * size);
      if (d <= th) ink++;
    }
    const a = tile / (S * S), w = ink / (S * S), i = (y * size + x) * 4;
    px[i] = Math.round(11 + (255 - 11) * w); px[i + 1] = Math.round(79 + (255 - 79) * w); px[i + 2] = Math.round(138 + (255 - 138) * w);
    px[i + 3] = Math.round(255 * a);
  }
  return png(size, px);
}
const out = path.join(__dirname, 'assets');
fs.mkdirSync(out, { recursive: true });
for (const s of [16, 32, 64, 80, 128]) fs.writeFileSync(path.join(out, `icon-${s}.png`), draw(s));
console.log('Icons written to assets/');
