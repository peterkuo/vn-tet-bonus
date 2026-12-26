// Custom minimalist comparison-bars icon for vn-tet-bonus (#f5f3ec & #d9a441 on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, rad) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.max(rx + rad, Math.min(rx + rw - rad, x));
  const cy = Math.max(ry + rad, Math.min(ry + rh - rad, y));
  return Math.hypot(x - cx, y - cy) <= rad;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const rad = n * 0.045;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Three ascending horizontal bars + gold accent bar representing lump-sum vs split vs annual
      const b1 = inRoundedRect(u, v, n * 0.20, n * 0.22, n * 0.42, n * 0.13, rad);
      const b1Tax = inRoundedRect(u, v, n * 0.65, n * 0.22, n * 0.15, n * 0.13, rad * 0.8);
      const b2 = inRoundedRect(u, v, n * 0.20, n * 0.43, n * 0.52, n * 0.13, rad);
      const b3 = inRoundedRect(u, v, n * 0.20, n * 0.64, n * 0.60, n * 0.13, rad);

      let color = 0x2f5746;
      if (b1Tax) color = 0xd9a441;
      else if (b1 || b2 || b3) color = 0xf5f3ec;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
