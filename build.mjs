// 홈페이지 만들기: content/site.json 의 글·사진을 HTML 틀({{...}})에 채워 dist/ 폴더로 내보냅니다.
// Vercel 이 배포할 때마다 자동으로 실행해요 (vercel.json 의 buildCommand).
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "dist");
const PAGES = ["index.html", "service.html", "process.html", "works.html", "project.html", "area.html"];
const COPY = ["styles.css", "robots.txt", "js", "images", "admin"];

const content = JSON.parse(readFileSync(join(ROOT, "content", "site.json"), "utf8"));

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const list = (s) => String(s ?? "").split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
const short = (s) => String(s ?? "").split(",")[0].trim();
const safeImage = (s) => (/^(\/images\/[\w./-]+|https:\/\/[^\s'"()<>]+)$/.test(String(s || "")) ? String(s) : "");

const missing = new Set();
function get(key) {
  if (!(key in content)) { missing.add(key); return ""; }
  return content[key];
}

const render = {
  "": (v) => esc(v).replace(/\r?\n/g, "<br>"),
  attr: (v) => esc(v).replace(/\r?\n/g, " "),
  tel: (v) => String(v ?? "").replace(/\D/g, ""),
  short: (v) => esc(short(v)),
  url: (v) => encodeURIComponent(short(v)),
  chips: (v) => list(v).map((x) => `<span>${esc(x)}</span>`).join(""),
  hotchips: (v) => list(v).map((x) => `<span class="hot">${esc(x)}</span>`).join(""),
  options: (v) => list(v).map((x) => `<option>${esc(x)}</option>`).join(""),
  radios: (v, [name]) => list(v).map((x) => `<label class="opt"><input type="radio" name="${esc(name)}" value="${esc(x)}"><span>${esc(x)}</span></label>`).join("\n"),
  checks: (v, [name]) => list(v).map((x) => `<label class="opt"><input type="checkbox" name="${esc(name)}" value="${esc(x)}"><span>${esc(x)}</span></label>`).join("\n"),
  photo: (v, [label = "", style = ""]) => {
    const src = safeImage(v);
    if (!src) return `<div class="ph"${style ? ` style="${style}"` : ""}>${esc(label)}</div>`;
    return `<div class="ph ph-photo" style="${style ? style + ";" : ""}background-image:url('${esc(src)}')" role="img" aria-label="${esc(label.replace(/\s*자리$/, ""))}"></div>`;
  },
};

function fill(html, file) {
  return html.replace(/\{\{(?:(\w+):)?([\w.]+)((?:\|[^|}]*)*)\}\}/g, (all, kind = "", key, params) => {
    if (key === "logo" && !kind) {
      const src = safeImage(get("common.logo"));
      return src ? `<img class="logo-img" src="${esc(src)}" alt="">` : '<span class="logo-mark">HK</span>';
    }
    const fn = render[kind];
    if (!fn) throw new Error(`${file}: 알 수 없는 표시 방식 ${all}`);
    return fn(get(key), params ? params.slice(1).split("|") : []);
  });
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const page of PAGES) {
  const html = fill(readFileSync(join(ROOT, page), "utf8"), page);
  if (/\{\{/.test(html)) throw new Error(`${page}: 채우지 못한 {{ }} 가 남았어요`);
  writeFileSync(join(OUT, page), html);
}
for (const item of COPY) {
  if (existsSync(join(ROOT, item))) cpSync(join(ROOT, item), join(OUT, item), { recursive: true });
}
if (missing.size) console.warn("site.json 에 없는 항목(빈칸으로 처리):", [...missing].join(", "));
console.log("홈페이지 만들기 완료:", readdirSync(OUT).join(", "));
