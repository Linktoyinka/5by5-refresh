// Composes live/static/*.html from live/src (layout + partials + page bodies).
// Usage: node tools/build-static.mjs
// Each page in src/pages starts with a JSON block: <!--page {...} -->
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const out = join(root, "static");
const read = (p) => readFileSync(join(src, p), "utf8");

const layout = read("layout.html");
const partials = {
  header: read("partials/header.html"),
  footer: read("partials/footer.html"),
  cta: read("partials/cta.html"),
};

const fill = (tpl, data) =>
  tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in data ? data[k] : `{{${k}}}`));

for (const file of readdirSync(join(src, "pages")).filter((f) => f.endsWith(".html"))) {
  const raw = read(`pages/${file}`);
  const m = raw.match(/^<!--page\s*([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`${file}: missing <!--page {...} --> block`);
  const meta = JSON.parse(m[1]);
  let body = raw.slice(m[0].length);
  body = body.replace(/\{\{>(\w+)\}\}/g, (_, k) => partials[k]);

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
