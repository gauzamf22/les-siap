import fs from "node:fs";
import path from "node:path";

const ROOTS = [
  "apps/web/src/content",
  "packages/shared/src/copy.ts",
  "content/copy.json",
];
const PATTERN = /[A-Za-z]\s*[-–—]\s*[A-Za-z]/;
let failures = 0;

for (const root of ROOTS) {
  const abs = path.resolve(root);
  if (!fs.existsSync(abs)) continue;
  const files = fs.statSync(abs).isDirectory()
    ? fs.readdirSync(abs, { recursive: true }).map((f) => path.join(abs, String(f)))
    : [abs];
  for (const file of files) {
    if (!fs.statSync(file).isFile()) continue;
    if (!/\.(ts|tsx|json|md)$/.test(file)) continue;
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, i) => {
      // Identifiers, slugs, URLs, and comments are not visible copy.
      const visible = line
        .replace(/https?:\/\/[^\s"']+/g, "")
        .replace(/\b(?:id|slug|href|imageUrl|meetingUrl|key|code)\s*:\s*"[^"]*"/g, "")
        .replace(/^\s*\/\/.*$/, "");
      if (PATTERN.test(visible)) {
        failures += 1;
        console.error(`${path.relative(process.cwd(), file)}:${i + 1}: ${line.trim()}`);
      }
    });
  }
}

if (failures) {
  console.error(`\n${failures} baris memakai tanda hubung di antara kata. Ganti dengan spasi.`);
  process.exit(1);
}
console.log("Copy bersih: tidak ada tanda hubung di antara kata.");
