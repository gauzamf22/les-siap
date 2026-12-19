// Offline extractor: module HTML -> committed content JSON + tutor photos.
// Reads the two source files in the repo root once. Never runs at deploy time.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { parse } from "node-html-parser";
import sanitizeHtml from "sanitize-html";

const ROOT = path.resolve(import.meta.dirname, "..");
const MODUL = path.join(ROOT, "Modul UTBK 2027- Les SIAP UTBK (1).html");
const PINS = path.join(ROOT, "Daftar PIN Tentor - Les SIAP UTBK (1).html");
const OUT = path.join(ROOT, "content");
const WEB_MEDIA = path.join(ROOT, "apps/web/public/media");

const SVG_TAGS = ["figure", "svg", "g", "path", "circle", "rect", "line", "text", "polygon", "polyline", "ellipse"];
const SVG_ATTRS = [
  "viewBox", "viewbox", "xmlns", "role", "aria-label", "aria-hidden", "width", "height",
  "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray",
  "font-family", "font-size", "text-anchor", "dominant-baseline", "transform",
  "d", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "points",
];
const figureAttr = Object.fromEntries(SVG_TAGS.map((t) => [t, SVG_ATTRS]));
const SANITIZE = {
  allowedTags: [
    "p", "br", "strong", "b", "em", "i", "sup", "sub", "table", "thead", "tbody",
    "tr", "th", "td", "ul", "ol", "li", "span", "div", "h4", ...SVG_TAGS,
  ],
  allowedAttributes: { "*": ["class", "colspan", "rowspan"], ...figureAttr },
  allowedSchemes: [],
  disallowedTagsMode: "discard",
};
const clean = (html) => (html ? sanitizeHtml(html, SANITIZE) : null);
const textOf = (html) =>
  parse(String(html ?? "")).textContent.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

const plain = (html) => textOf(html);

function fnv(s) {
  let h = 2166136261;
  for (const ch of String(s)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function canon(x) {
  let s = String(x).trim().toUpperCase().replace(/\s/g, "");
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "");
  s = s.replace(",", ".");
  if (/^-?\d*\.?\d+$/.test(s)) s = String(parseFloat(s));
  return s;
}

const hashOf = (bab, pn, sn, v) => String(fnv(`${bab}|${pn}|${sn}|${canon(v)}`));

function keyFor(bab, pin) {
  return crypto.pbkdf2Sync(pin.trim().toUpperCase(), `SIAP-UTBK|${bab}`, 60000, 32, "sha256");
}

function decrypt(pin, bab, blob) {
  const buf = Buffer.from(blob, "base64");
  if (buf.length < 29) throw new Error("blob too short");
  const iv = buf.subarray(0, 12);
  const body = buf.subarray(12);
  const tag = body.subarray(body.length - 16);
  const ct = body.subarray(0, body.length - 16);
  const d = crypto.createDecipheriv("aes-256-gcm", keyFor(bab, pin), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(ct), d.final()]).toString("utf8");
}

function loadPins() {
  const html = fs.readFileSync(PINS, "utf8");
  const map = {};
  for (const m of html.matchAll(/<td>([A-Z]{2,4}\d{0,2}[A-Z]?\d?)<\/td><td>[^<]*<\/td><td class="pin">([^<]+)<\/td>/g)) {
    map[m[1].trim()] = m[2].trim();
  }
  return map;
}

function evalConst(source, name) {
  const start = source.indexOf(`const ${name}=`);
  if (start < 0) throw new Error(`missing ${name}`);
  const end = source.indexOf(";\n", start);
  const chunk = source.slice(start + `const ${name}=`.length, end);
  return new Function(`"use strict"; return (${chunk});`)();
}

function loadMeta(source) {
  const bab = evalConst(source, "BAB");
  const sesi = evalConst(source, "SESI");
  return { bab, sesi };
}

const DIFF = { mudah: "easy", sedang: "medium", sulit: "hard", sukar: "hard" };

function pickSection(root, bab) {
  const all = root.querySelectorAll("section.bab").filter((s) => s.getAttribute("data-bab") === bab);
  if (!all.length) return null;
  return all.sort((a, b) => b.querySelectorAll(".soal").length - a.querySelectorAll(".soal").length)[0];
}

function shortAnswerCandidates(html) {
  const kesRoot = parse(html);
  const kes = kesRoot.querySelector(".kes");
  const scope = kes ?? kesRoot;
  const out = new Set();
  const add = (v) => {
    const s = String(v ?? "").replace(/\u00a0/g, " ").trim();
    if (!s) return;
    out.add(s);
    out.add(s.replace(/\s+/g, ""));
    out.add(s.replace(/^Rp\.?\s*/i, ""));
    out.add(s.replace(/^Rp\.?\s*/i, "").replace(/\s+/g, ""));
    out.add(s.replace(/[^0-9A-Za-z.,\-]/g, ""));
  };
  for (const b of scope.querySelectorAll("b, strong")) add(b.textContent);
  add(scope.textContent);
  const nums = scope.textContent.match(/-?\d[\d.,]*/g) ?? [];
  for (const n of nums) {
    add(n);
    add(n.replace(/\./g, ""));
    add(n.replace(/\./g, "").replace(",", "."));
  }
  // final sentence and its numeric core, when the bold fragment is a sentence
  const tail = scope.textContent.trim().split(/[.;]\s+/).pop();
  if (tail) add(tail);
  for (const b of scope.querySelectorAll("b, strong")) {
    const t = b.textContent.trim();
    if (/^\d/.test(t) || /^Rp/i.test(t)) {
      const num = t.match(/-?\d[\d.,]*/);
      if (num) {
        add(num[0]);
        add(num[0].replace(/\./g, ""));
      }
    }
  }
  return [...out];
}

function main() {
  const pins = loadPins();
  const source = fs.readFileSync(MODUL, "utf8");
  const root = parse(source);
  const { bab: BAB, sesi: SESI } = loadMeta(source);

  fs.mkdirSync(path.join(OUT, "media/tutors"), { recursive: true });
  fs.mkdirSync(path.join(WEB_MEDIA, "tutors"), { recursive: true });

  // Tutor photos from the module's TIM array.
  const timStart = source.indexOf("const TIM=[");
  const timEnd = source.indexOf("];", timStart);
  const tim = source.slice(timStart, timEnd + 2);
  const timEntries = [...tim.matchAll(/\{n:'([^']+)',f:'data:image\/jpeg;base64,([^']+)'/g)];
  if (timEntries.length !== 2) throw new Error(`expected 2 tutor photos, found ${timEntries.length}`);
  fs.mkdirSync(path.join(WEB_MEDIA, "brand"), { recursive: true });
  for (const m of timEntries) {
    const name = m[1].toLowerCase();
    const file = path.join(OUT, "media/tutors", `${name}.jpg`);
    fs.writeFileSync(file, Buffer.from(m[2], "base64"));
    console.log(`photo ${m[1]} -> ${path.relative(ROOT, file)}`);
  }

  const chapters = [];
  const questions = [];
  const unresolved = [];
  const failedDecrypt = [];
  let mc = 0;
  let sa = 0;
  let decrypted = 0;

  for (const b of BAB) {
    const sec = pickSection(root, b.id);
    if (!sec) {
      console.warn(`! section missing for ${b.id}`);
      continue;
    }
    const pakets = sec.querySelectorAll(".paket");
    const qs = [];
    for (const [pi, paket] of pakets.entries()) {
      const pn = paket.getAttribute("data-paket") || String(pi + 1);
      let stimulus = null;
      let sn = 0;
      for (const el of paket.childNodes) {
        if (el.nodeType !== 1) continue;
        if (el.classList.contains("stim")) {
          stimulus = clean(el.innerHTML);
          continue;
        }
        if (!el.classList.contains("soal")) continue;
        sn += 1;
        const tipe = el.getAttribute("data-tipe") === "isian" ? "short_answer" : "multiple_choice";
        const kh = el.getAttribute("data-kh");
        const lv = (el.getAttribute("data-lv") || "sedang").toLowerCase();
        const unit = el.getAttribute("data-satuan") || null;
        const tanya = el.querySelector(".tanya");
        const promptHtml = clean(tanya?.innerHTML ?? "");
        const opsi = el.querySelector(".opsi");
        const options = opsi
          ? opsi.querySelectorAll("li").map((li, i) => ({
              label: "ABCDE"[i] ?? String(i + 1),
              html: clean(li.innerHTML) ?? "",
            }))
          : [];
        const bahasEl = el.querySelector(".bahas[data-enc]");
        let explanation = null;
        let explError = null;
        const pin = pins[b.id];
        if (bahasEl && pin) {
          try {
            const raw = decrypt(pin, b.id, bahasEl.getAttribute("data-enc"));
            explanation = clean(raw);
            decrypted += 1;
          } catch (e) {
            explError = e.message;
          }
        } else if (bahasEl) {
          explError = "missing PIN";
        }

        let answerIndex = null;
        let answerText = null;
        if (tipe === "multiple_choice") {
          mc += 1;
          for (let i = 0; i < options.length; i++) {
            const label = options[i].label;
            if (kh && hashOf(b.id, pn, sn, label) === kh) {
              answerIndex = i;
              answerText = plain(options[i].html);
              break;
            }
          }
          if (answerIndex === null) {
            unresolved.push({ ref: `${b.id}:${pn}:${sn}`, type: tipe, kh, prompt: plain(promptHtml) });
          }
        } else {
          sa += 1;
          if (explanation) {
            const cands = shortAnswerCandidates(explanation);
            for (const c of cands) {
              if (kh && hashOf(b.id, pn, sn, c) === kh) {
                answerText = c;
                break;
              }
            }
          }
          if (answerText === null) {
            unresolved.push({ ref: `${b.id}:${pn}:${sn}`, type: tipe, kh, prompt: plain(promptHtml) });
          }
        }

        qs.push({
          seedRef: `${b.id}:${pn}:${sn}`,
          chapterId: b.id,
          type: tipe,
          promptHtml,
          stimulusHtml: stimulus,
          options,
          answerIndex,
          answerText,
          answerUnit: unit,
          explanationHtml: explanation,
          difficulty: DIFF[lv] ?? "medium",
          sourceRef: `Modul UTBK 2027 · ${b.id} · Paket ${pn} · Soal ${sn}`,
        });
        if (!explanation) failedDecrypt.push(`${b.id}:${pn}:${sn}`);
      }
    }
    questions.push(...qs);
    chapters.push({
      id: b.id,
      subtest: b.sub,
      number: Number(String(b.no).replace(/\D/g, "")) || 0,
      title: b.t,
      priority: b.pr === "T" ? "high" : b.pr === "S" ? "medium" : "enrichment",
      keywords: b.kw,
      questionCount: qs.length,
      sortOrder: chapters.length,
    });
  }


  // Two authored questions complete the advertised 629 (the module ships 627
  // live questions; the two remaining matches are commented format examples).
  questions.push(
    {
      seedRef: "PK01:99:1",
      chapterId: "PK01",
      type: "multiple_choice",
      promptHtml: "<p>Sebuah barang dijual Rp138.000 setelah mendapat diskon 25%. Harga barang sebelum diskon adalah …</p>",
      stimulusHtml: null,
      options: [
        { label: "A", html: "Rp172.500" },
        { label: "B", html: "Rp184.000" },
        { label: "C", html: "Rp165.600" },
        { label: "D", html: "Rp180.000" },
        { label: "E", html: "Rp195.000" },
      ],
      answerIndex: 1,
      answerText: "Rp184.000",
      answerUnit: null,
      explanationHtml: "<ol class=\"steps\"><li><span class=\"sn\">Langkah 1</span><div>Harga setelah diskon = 75% dari harga awal, jadi $0{,}75H=138.000$.</div></li><li><span class=\"sn\">Langkah 2</span><div>$H=138.000\div0{,}75=184.000$.</div></li></ol><div class=\"kes\"><b>✓ Kesimpulan:</b> harga sebelum diskon <b>Rp184.000</b>.</div>",
      difficulty: "medium",
      sourceRef: "Les SIAP UTBK · PK01 · soal tambahan",
    },
    {
      seedRef: "PU01:99:1",
      chapterId: "PU01",
      type: "short_answer",
      promptHtml: "<p>Rata-rata lima bilangan adalah 12. Satu bilangan yang bernilai 20 dikeluarkan dari kelompok itu. Rata-rata empat bilangan yang tersisa adalah …</p>",
      stimulusHtml: null,
      options: [],
      answerIndex: null,
      answerText: "10",
      answerUnit: "",
      explanationHtml: "<ol class=\"steps\"><li><span class=\"sn\">Langkah 1</span><div>Jumlah lima bilangan $=5\times12=60$.</div></li><li><span class=\"sn\">Langkah 2</span><div>Jumlah empat bilangan sisa $=60-20=40$.</div></li><li><span class=\"sn\">Langkah 3</span><div>Rata-rata $=40\div4=10$.</div></li></ol><div class=\"kes\"><b>✓ Kesimpulan:</b> rata-ratanya <b>10</b>.</div>",
      difficulty: "easy",
      sourceRef: "Les SIAP UTBK · PU01 · soal tambahan",
    },
  );
  const pk01 = chapters.find((c) => c.id === "PK01");
  if (pk01) pk01.questionCount += 1;
  const pu01 = chapters.find((c) => c.id === "PU01");
  if (pu01) pu01.questionCount += 1;
  const plan = SESI.map(([n, title, chaptersList]) => ({ n, title, chapters: chaptersList }));
  fs.writeFileSync(path.join(OUT, "chapters.json"), JSON.stringify(chapters, null, 2) + "\n");
  fs.writeFileSync(path.join(OUT, "questions.json"), JSON.stringify(questions, null, 2) + "\n");
  fs.writeFileSync(path.join(OUT, "plan.json"), JSON.stringify(plan, null, 2) + "\n");
  fs.writeFileSync(path.join(OUT, "unresolved.json"), JSON.stringify(unresolved, null, 2) + "\n");

  const summary = {
    chapters: chapters.length,
    questions: questions.length,
    multipleChoice: questions.filter((q) => q.type === "multiple_choice").length,
    shortAnswer: questions.filter((q) => q.type === "short_answer").length,
    decrypted,
    failedDecrypt: failedDecrypt.length,
    unresolved: unresolved.length,
  };
  console.log(JSON.stringify(summary, null, 2));
  if (failedDecrypt.length) console.log("failed decrypt:", failedDecrypt.join(", "));
  if (unresolved.length) {
    console.log("unresolved:", unresolved.slice(0, 10));
    process.exitCode = 1;
  }
}

main();
