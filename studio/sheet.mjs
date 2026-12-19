import sharp from "sharp"; import fs from "node:fs";
const n = fs.readdirSync("studio/out").filter((f) => /\.(png|webp)$/.test(f) && f !== "sheet.png"), W = 620, H = 400;
const c = await Promise.all(n.map(async (f, i) => ({ input: await sharp("studio/out/" + f).flatten({ background: "#555" }).resize(W, H, { fit: "contain" }).toBuffer(), left: (i % 3) * W, top: Math.floor(i / 3) * H })));
await sharp({ create: { width: W * 3, height: H * Math.ceil(n.length / 3), channels: 3, background: "#000" } }).composite(c).png().toFile("studio/out/sheet.png");
