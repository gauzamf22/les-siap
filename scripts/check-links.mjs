import fs from "node:fs";
import path from "node:path";

const ROOTS = ["README.md", "SECURITY.md", "docs"];
const files = [];
for (const root of ROOTS) {
  if (!fs.existsSync(root)) continue;
  if (fs.statSync(root).isDirectory()) {
    for (const entry of fs.readdirSync(root, { recursive: true })) {
      const file = path.join(root, String(entry));
      if (fs.statSync(file).isFile() && file.endsWith(".md")) files.push(file);
    }
  } else files.push(root);
}
let bad = 0;
for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = match[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const [filePart] = target.split("#");
    const resolved = path.resolve(path.dirname(file), filePart);
    if (!fs.existsSync(resolved)) {
      console.error(`${file}: tautan hilang -> ${target}`);
      bad += 1;
    }
  }
}
if (bad) process.exit(1);
console.log(`Tautan Markdown aman (${files.length} berkas).`);
