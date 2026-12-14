// Generates PWA / favicon PNGs from the SVG logo. Run: node scripts/gen-icons.mjs
import sharp from "sharp"
import { readFileSync, mkdirSync } from "node:fs"
const svg = readFileSync("public/brand/rugproof-icon.svg")
mkdirSync("public/icons", { recursive: true })
const bg = { r: 11, g: 15, b: 23, alpha: 1 }
for (const size of [192, 512]) {
  await sharp(svg).resize(size, size).png().toFile(`public/icons/icon-${size}.png`)
  // maskable: logo at 70% on solid background (safe zone)
  const inner = Math.round(size * 0.7)
  const logo = await sharp(svg).resize(inner, inner).png().toBuffer()
  await sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    .composite([{ input: logo, gravity: "center" }]).png().toFile(`public/icons/maskable-${size}.png`)
}
const apple = await sharp(svg).resize(150, 150).png().toBuffer()
await sharp({ create: { width: 180, height: 180, channels: 4, background: bg } })
  .composite([{ input: apple, gravity: "center" }]).png().toFile("src/app/apple-icon.png")
console.log("icons generated")
