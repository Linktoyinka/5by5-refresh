// Composes live/static/*.html from live/src (layout + partials + page bodies).
// Usage: node tools/build-static.mjs
// Each page in src/pages starts with a JSON block: <!--page {...} -->
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const out = join(root, "static");
const read = (p) => readFileSync(join(src, p), "utf8");

const layout = read("layout.html");
const partials = {
  header: read("partials/header.html"),
  footer: read("partials/footer.html"),
  cta: read("partials/cta.html"),
  more: read("partials/more.html"),
};

// <pic src="foh-gala" widths="480,800,1200" w="1920" h="1008" sizes="100vw" alt="..." class="x" eager>
// expands to <picture> with AVIF + WebP srcsets of the files made by tools/build-images.py.
function picture(attrs) {
  const a = {};
  for (const m of attrs.matchAll(/(\w+)(?:="([^"]*)")?/g)) a[m[1]] = m[2] ?? true;
  const widths = a.widths.split(",").map(Number);
  const set = (ext) => widths.map((w) => `/assets/img/${a.src}-${w}.${ext} ${w}w`).join(", ");
  const mid = widths[Math.min(1, widths.length - 1)];
  const load = a.eager ? ' fetchpriority="high"' : ' loading="lazy"';
  return `<picture${a.class ? ` class="${a.class}"` : ""}><source type="image/avif" srcset="${set("avif")}" sizes="${a.sizes}"><img src="/assets/img/${a.src}-${mid}.webp" srcset="${set("webp")}" sizes="${a.sizes}" width="${a.w}" height="${a.h}" alt="${a.alt ?? ""}"${load} decoding="async"></picture>`;
}

// static/assets/css/site.css is the source; pages link a minified copy, site.min.css.
// (Inlining it was measured: it moved style work into the HTML parse task and raised
// Total Blocking Time, so the stylesheet stays a separate, cacheable file.)
const minCss = readFileSync(join(out, "assets/css/site.css"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\s+/g, " ")
  .replace(/\s*([{};,>])\s*/g, "$1")
  .replace(/:\s+/g, ":")
  .replace(/;}/g, "}")
  .trim();
writeFileSync(join(out, "assets/css/site.min.css"), minCss + "\n");

const fill = (tpl, data) =>
  tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in data ? data[k] : `{{${k}}}`));

for (const file of readdirSync(join(src, "pages")).filter((f) => f.endsWith(".html"))) {
  const raw = read(`pages/${file}`);
  const m = raw.match(/^<!--page\s*([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`${file}: missing <!--page {...} --> block`);
  const meta = JSON.parse(m[1]);
  let body = raw.slice(m[0].length);
  body = body.replace(/\{\{>(\w+)\}\}/g, (_, k) => partials[k]);
  // "Other services" list: drop the page we are on.
  body = body.replace(new RegExp(`\\s*<li data-svc="${meta.nav}">[\\s\\S]*?</li>`), "");
  // Hero image preload (AVIF) from "preload": {"src", "widths", "sizes"}
  if (meta.preload) {
    const { src: s, widths, sizes } = meta.preload;
    const set = widths.split(",").map((w) => `/assets/img/${s}-${w}.avif ${w}w`).join(", ");
    meta.head = (meta.head || "") + `<link rel="preload" as="image" type="image/avif" imagesrcset="${set}" imagesizes="${sizes}" fetchpriority="high">`;
  }
  body = body.replaceAll("{{tick}}", '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M2 8.5 6 12l8-8" fill="none" stroke="currentColor" stroke-width="2"/></svg>');
  body = body.replace(/<pic\s([^>]*?)\s*\/?>/g, (_, attrs) => picture(attrs));

  // Mark the current page in the navigation.
  let header = partials.header.replace(
    new RegExp(`data-nav="${meta.nav}"`, "g"),
    `data-nav="${meta.nav}" aria-current="page"`
  );
  if (meta.group) header = header.replace(`data-group="${meta.group}"`, `data-group="${meta.group}" data-active`);

  const html = fill(layout, {
    title: meta.title,
    description: meta.description,
    bodyClass: meta.bodyClass || "",
    css: `<link rel="stylesheet" href="/assets/css/site.min.css?v=${createHash("md5").update(minCss).digest("hex").slice(0, 8)}">`,
    head: meta.head || "",
    header,
    footer: partials.footer,
    main: body.trim(),
  });
  const dest = join(out, meta.out);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, html.replace(/\n{3,}/g, "\n\n"));
  console.log("built", meta.out);
}
