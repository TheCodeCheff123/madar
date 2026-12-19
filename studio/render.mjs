// Renders the stills in shots.js. `npm run art` renders everything into public/art.
// `npm run art -- --film scene-suhail` renders an eight-second loop (and its poster frame).
// `npm run art -- --preview scene-suhail` makes a quick, rough version in studio/out instead.
import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, normalize } from "node:path";
import sharp from "sharp";
import { SHOTS } from "./shots.js";

const root = join(import.meta.dirname, ".."), args = process.argv.slice(2);
const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? "";
const preview = args.includes("--preview"), names = args.filter((a) => !a.startsWith("--"));
const list = names.length ? names : Object.keys(SHOTS);
const dir = join(root, preview ? "studio/out" : "public/art");
await mkdir(dir, { recursive: true });
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const profile = await mkdtemp(join(tmpdir(), "madar-art-"));
let browser;
const body = async (req) => { const p = []; for await (const c of req) p.push(c); return Buffer.concat(p); };
function stop(code) {
  server.close();
  browser.once("exit", async () => { await rm(profile, { recursive: true, force: true, maxRetries: 5 }); process.exit(code); });
  browser.kill();
}
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (req.method === "POST") {
    const data = await body(req);
    if (path === "/log") { console.log(String(data)); if (String(data).startsWith("ERROR")) { res.end(); return stop(1); } }
    const name = path.match(/^\/save\/([a-z-]+)$/)?.[1];
    if (name) {
      if (preview) await writeFile(join(dir, `${name}.png`), data);
      else await sharp(data).webp({ quality: 86, alphaQuality: 92, effort: 6 }).toFile(join(dir, `${name}.webp`));
    }
    const film = path.match(/^\/film\/([a-z-]+)$/)?.[1];
    if (film) await writeFile(join(dir, `${film}.mp4`), data);
    res.end();
    if (path === "/done") stop(0);
    return;
  }
  const file = path === "/" ? "studio/scene.html" : path.startsWith("/m/") ? `node_modules/${path.slice(3)}` : `studio${path}`;
  res.setHeader("content-type", file.endsWith("html") ? "text/html" : "text/javascript");
  createReadStream(join(root, file)).on("error", () => res.writeHead(404).end()).pipe(res);
});
server.listen(0, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${server.address().port}/?shots=${list}&samples=${opt("samples") || (preview ? 24 : 128)}&film=${args.includes("--film") ? 1 : 0}&scale=${opt("scale") || (preview ? 0.5 : 1)}`;
  browser = spawn(chrome, ["--headless=new", `--user-data-dir=${profile}`, "--no-first-run", "--use-angle=metal", "--ignore-gpu-blocklist", "--disable-gpu-watchdog", "--enable-logging=stderr", url]);
  browser.stderr.on("data", (d) => { if (/CONSOLE|GPU process|context lost/i.test(d)) process.stderr.write(d); });
});
