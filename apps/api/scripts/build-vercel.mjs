import fs from "node:fs";
import { build } from "esbuild";

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const external = Object.keys(pkg.dependencies ?? {}).filter((name) => name !== "@lessiap/shared" && name !== "sanitize-html");

await build({
  entryPoints: ["src/vercel/entry.ts"],
  outfile: "api/index.js",
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  sourcemap: false,
  external,
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
});
console.log("bundled api/index.js");
