/**
 * Generates the app icons as real PNGs with no image library: the pixels are
 * drawn by hand and encoded with Node's built-in zlib. Run `npm run icons`.
 *
 * The icon is a red paper lantern (提灯) glowing against a dark bar interior.
 */
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons')

/* ------------------------------ png encoder ------------------------------ */

function crc32(buf) {
  let c
  const table = crc32.table ?? (crc32.table = (() => {
    const t = new Int32Array(256)
    for (let n = 0; n < 256; n++) {
      c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      t[n] = c
    }
    return t
  })())
  let crc = -1
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff]
  return (crc ^ -1) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // truecolour with alpha
  const raw = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0 // filter: none
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

/* -------------------------------- drawing -------------------------------- */

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const mix = (a, b, t) => a + (b - a) * clamp(t)
const smooth = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function drawIcon(S) {
  const px = Buffer.alloc(S * S * 4)
  const cx = S * 0.5
  const cy = S * 0.53
  const a = S * 0.245 // lantern half width
  const b = S * 0.325 // lantern half height
  const corner = S * 0.225

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4
      const u = (x + 0.5) / S
      const v = (y + 0.5) / S

      // rounded-square mask
      const dx = Math.max(corner - (x + 0.5), x + 0.5 - (S - corner), 0)
      const dy = Math.max(corner - (y + 0.5), y + 0.5 - (S - corner), 0)
      const cornerDist = Math.hypot(dx, dy)
      const alpha = 1 - smooth(corner - 1.2, corner + 0.6, cornerDist)
      if (alpha <= 0.001) {
        px[i] = px[i + 1] = px[i + 2] = px[i + 3] = 0
        continue
      }

      // background: dark bar interior, warmer at the top
      let r = mix(30, 12, v * 1.1)
      let g = mix(20, 8, v * 1.1)
      let bl = mix(34, 16, v * 1.1)

      // lantern glow
      const gd = Math.hypot((x + 0.5 - cx) / (a * 2.5), (y + 0.5 - cy) / (b * 2.3))
      const glow = Math.pow(clamp(1 - gd), 2.1)
      r += glow * 150
      g += glow * 78
      bl += glow * 24

      // lantern body: superellipse
      const nx = (x + 0.5 - cx) / a
      const ny = (y + 0.5 - cy) / b
      const body = Math.pow(Math.abs(nx), 2.7) + Math.pow(Math.abs(ny), 2.0)
      const inBody = 1 - smooth(0.96, 1.04, body)

      if (inBody > 0) {
        // vertical shading across the paper
        const shade = 0.72 + 0.42 * Math.cos(nx * 1.35)
        let lr = 232 * shade
        let lg = 44 * shade
        let lb = 68 * shade

        // horizontal ribs
        const ribs = Math.abs(Math.sin(((y + 0.5 - cy) / (S * 0.062)) * Math.PI))
        const rib = smooth(0.0, 0.42, ribs)
        lr = mix(lr * 0.62, lr, rib)
        lg = mix(lg * 0.52, lg, rib)
        lb = mix(lb * 0.58, lb, rib)

        // lit from the inside near the middle
        const inner = Math.pow(clamp(1 - Math.hypot(nx * 1.1, ny * 0.9)), 1.6)
        lr = mix(lr, 255, inner * 0.5)
        lg = mix(lg, 186, inner * 0.42)
        lb = mix(lb, 120, inner * 0.3)

        r = mix(r, lr, inBody)
        g = mix(g, lg, inBody)
        bl = mix(bl, lb, inBody)
      }

      // top and bottom caps
      const capW = a * 0.56
      const inCap =
        Math.abs(x + 0.5 - cx) < capW &&
        (Math.abs(y + 0.5 - (cy - b - S * 0.022)) < S * 0.028 ||
          Math.abs(y + 0.5 - (cy + b + S * 0.022)) < S * 0.028)
      if (inCap) {
        r = 48
        g = 32
        bl = 30
      }

      // hanging cord
      if (Math.abs(x + 0.5 - cx) < S * 0.012 && y + 0.5 < cy - b - S * 0.02) {
        r = 54
        g = 38
        bl = 34
      }

      px[i] = Math.round(clamp(r, 0, 255))
      px[i + 1] = Math.round(clamp(g, 0, 255))
      px[i + 2] = Math.round(clamp(bl, 0, 255))
      px[i + 3] = Math.round(alpha * 255)
    }
  }
  return px
}

/* ---------------------------------- run ---------------------------------- */

mkdirSync(OUT, { recursive: true })
const sizes = [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
  ['favicon.png', 64],
]
for (const [name, size] of sizes) {
  writeFileSync(join(OUT, name), encodePng(size, size, drawIcon(size)))
  console.log(`wrote ${name} (${size}x${size})`)
}
