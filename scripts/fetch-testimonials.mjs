import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCES = [
  ["women/44", "t1"],
  ["men/32", "t2"],
  ["women/68", "t3"],
  ["men/75", "t4"],
  ["women/12", "t5"],
  ["men/41", "t6"],
];
const OUT_DIR = path.resolve("apps/web/public/media/testimonials");

await fs.mkdir(OUT_DIR, { recursive: true });
for (const [source, name] of SOURCES) {
  const url = `https://randomuser.me/api/portraits/${source}.jpg`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Gagal mengunduh ${url}: ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  await sharp(buffer).resize(320, 320, { fit: "cover" }).webp({ quality: 82 }).toFile(path.join(OUT_DIR, `${name}.webp`));
  console.log(`ok ${name}.webp`);
}
