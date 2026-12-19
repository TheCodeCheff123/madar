// Draws the favicon set and the share images. Run with `npm run brand`.
// Writes app/icon.svg, app/favicon.ico, app/apple-icon.png and an opengraph-image.jpg per language.
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const root = join(import.meta.dirname, "..");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const GOLD = "#e3b871", INK = "#070706";

// ---------- icon: the twelve-lobed bezel with the hands at ten past ten ----------
const lobes = (r, depth) => {
  const p = [];
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * Math.PI * 2 - Math.PI / 2, q = r + depth * Math.abs(Math.cos(a * 6)) ** 0.75;
    p.push(`${(32 + Math.cos(a) * q).toFixed(1)} ${(32 + Math.sin(a) * q).toFixed(1)}`);
  }
  return `M${p.join("L")}Z`;
};
const face = `<path d="${lobes(27.5, 4)}" fill="${GOLD}"/><circle cx="32" cy="32" r="20.5" fill="${INK}"/><path d="M21.5 25 32 33.5 43.5 21.5" fill="none" stroke="${GOLD}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${inner}</svg>`;
const png = (s, size) => sharp(Buffer.from(s), { density: (72 * size) / 64 * 4 }).resize(size, size).png().toBuffer();

const icon = svg(face);
await writeFile(join(root, "app/icon.svg"), icon);
// Apple fills transparency and rounds the corners itself, so this one is a full square.
await writeFile(join(root, "app/apple-icon.png"), await png(svg(`<rect width="64" height="64" fill="${INK}"/><g transform="translate(32 32) scale(.8) translate(-32 -32)">${face}</g>`), 180));

const sizes = [16, 32, 48], images = await Promise.all(sizes.map((s) => png(icon, s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(s, at);
  head.writeUInt8(s, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(images[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
await writeFile(join(root, "app/favicon.ico"), Buffer.concat([head, ...images]));

// ---------- share images: 1200 x 630, drawn at twice the size then reduced ----------
const word = (await readFile(join(root, "components/Mark.tsx"), "utf8")).match(/const WORD =\s*"([^"]+)"/)[1];
const watch = pathToFileURL(join(root, "public/art/watch-ayyuq.webp"));
const copy = {
  ar: { dir: "rtl", line: "ساعات بأسماء<br>نجوم العرب", file: "app/(ar)/opengraph-image.jpg" },
  en: { dir: "ltr", line: "Watches named for<br>Arabian stars", file: "app/en/opengraph-image.jpg" },
};
const page = ({ dir, line }, lang) => `<!doctype html><html lang="${lang}" dir="${dir}"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@500&family=Tenor+Sans&display=block">
<style>
*{margin:0;box-sizing:border-box}
.card{width:1200px;height:630px;overflow:clip;position:absolute;left:0;top:0;background:${INK};color:#f4efe6;font-family:"Reem Kufi"}
.glow{position:absolute;inset:0;background:radial-gradient(circle at ${dir === "rtl" ? "27%" : "69%"} 50%,#6b4517 0,#3a240c 30%,#150d06 58%,${INK} 80%)}
img{position:absolute;width:900px;top:50%;left:${dir === "rtl" ? "27%" : "69%"};transform:translate(-50%,-50%)}
.text{position:absolute;inset-inline-start:76px;top:0;height:100%;display:flex;flex-direction:column;justify-content:center;gap:44px}
svg{width:auto;height:190px;align-self:flex-start;fill:${GOLD}}
p{font-size:50px;line-height:1.4;font-weight:500}
html[lang=en] p{font-family:"Tenor Sans";font-size:41px;font-weight:400}
</style><body><div class="card"><div class="glow"></div><img src="${watch}"><div class="text"><svg viewBox="-90 -805 1866 1020"><path d="${word}"/></svg><p>${line}</p></div></div></body></html>`;

const tmp = await mkdtemp(join(tmpdir(), "madar-brand-"));
try {
  for (const [lang, c] of Object.entries(copy)) {
    const html = join(tmp, `${lang}.html`), shot = join(tmp, `${lang}.png`);
    await writeFile(html, page(c, lang));
    await promisify(execFile)(chrome, ["--headless=new", `--user-data-dir=${join(tmp, "profile")}`, "--no-first-run", "--hide-scrollbars", "--force-device-scale-factor=2", "--window-size=1200,900", "--virtual-time-budget=10000", `--screenshot=${shot}`, pathToFileURL(html).href], { timeout: 60000 });
    await sharp(await sharp(shot).extract({ left: 0, top: 0, width: 2400, height: 1260 }).toBuffer()).resize(1200, 630).jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(join(root, c.file));
  }
} finally {
  await rm(tmp, { recursive: true, force: true, maxRetries: 5 });
}
