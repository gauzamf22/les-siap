import fs from "node:fs";
import path from "node:path";

const SKIP = new Set(["node_modules", ".next", ".git", "dist", "content", "test-results", "playwright-report", ".tmp", "apps"]);
const BANNED = [
  /eyJ[A-Za-z0-9_-]{30,}\.[A-Za-z0-9_-]{20,}/,
  /VERCEL_TOKEN\s*=\s*[A-Za-z0-9_-]{10,}/,
  /SEED_ADMIN_PASSWORD\s*=\s*[^\s"']+/,
  /SEED_FIKRI_PASSWORD\s*=\s*[^\s"']+/,
  /SEED_FADHIL_PASSWORD\s*=\s*[^\s"']+/,
  /postgres(?:ql)?:\/\/[^\s"']+:[^\s"'@]+@/,
];
const ALLOW = [/example/i, /change-me/i, /lessiap:lessiap@/, /\$\{POSTGRES_PASSWORD:-lessiap\}/, /=\$\{[A-Z0-9_]+\}/];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") && !entry.name.startsWith(".github") && !entry.name.startsWith(".env.")) continue;
    if (SKIP.has(entry.name) && !entry.name.startsWith(".")) continue;
    if (entry.name === "apps") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(md|json|mjs|ts|tsx|yml|yaml)$/.test(entry.name) && !/lock/.test(entry.name)) out.push(full);
  }
  return out;
}

let bad = 0;
for (const file of walk(".", [])) {
  if (/\.env(?!\.example)/.test(path.basename(file))) continue;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, index) => {
    if (ALLOW.some((pattern) => pattern.test(line))) return;
    if (BANNED.some((pattern) => pattern.test(line))) {
      console.error(`${file}:${index + 1}: kemungkinan rahasia, periksa manual.`);
      bad += 1;
    }
  });
}
if (bad) process.exit(1);
console.log("Pemindaian rahasia bersih.");
