// Syncs the shared front-end assets from live/static into the WordPress theme,
// copies the optimised photos into the Playground seed, and builds the install zip.
// Usage: node tools/build-theme.mjs            (sync + zip)
//        node tools/build-theme.mjs --no-zip   (sync only)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";

const live = join(dirname(fileURLToPath(import.meta.url)), "..");
const stat = join(live, "static", "assets");
const theme = join(live, "wordpress", "theme", "5by5-live");
const seed = join(live, "wordpress", "playground", "seed");
const dist = join(live, "wordpress", "dist");

const copy = (from, to) => {
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
};

// 1. Front-end assets (the static build is the source of truth for CSS, fonts and logos).
copy(join(stat, "css", "site.css"), join(theme, "assets", "css", "site.css"));
copy(join(stat, "css", "site.min.css"), join(theme, "assets", "css", "site.min.css"));
copy(join(stat, "js", "site.js"), join(theme, "assets", "js", "site.js"));
for (const f of readdirSync(join(stat, "fonts"))) copy(join(stat, "fonts", f), join(theme, "assets", "fonts", f));
for (const f of ["logo-5by5-live-white-196.webp", "logo-5by5-live-white-196.png", "logo-clarifier-green-200.webp", "favicon-32.png", "apple-touch-icon.png"]) {
  copy(join(stat, "img", f), join(theme, "assets", "img", f));
}
// forms.js differs in the theme (server submission), so it is maintained there, not copied.

// 2. Photos for the Media Library (largest optimised WebP of each; WordPress makes the smaller sizes).
const photos = {
  "foh-gala.webp": "foh-gala-1920.webp",
  "crew-laptops.webp": "crew-laptops-1600.webp",
  "webcast-camera.webp": "webcast-camera-1600.webp",
  "concert-crowd.webp": "concert-crowd-1600.webp",
  "camera-rig.webp": "camera-rig-1050.webp",
  "team.webp": "team-1024.webp",
};
for (const [to, from] of Object.entries(photos)) copy(join(stat, "img", from), join(seed, "img", to));
console.log("synced assets and seed photos");

if (process.argv.includes("--no-zip")) process.exit(0);

// 3. Zip the theme (minimal ZIP writer: deflate + CRC32, no dependencies).
const crcTable = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const files = walk(theme).filter((p) => !/(^|[\\/])\.(DS_Store|git)/.test(p));
const locals = [];
const centrals = [];
let offset = 0;
const now = new Date();
const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
for (const file of files) {
  const name = Buffer.from("5by5-live/" + relative(theme, file).split(sep).join("/"));
  const data = readFileSync(file);
  const comp = deflateRawSync(data, { level: 9 });
  const crc = crc32(data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(8, 8);
  local.writeUInt16LE(dosTime, 10); local.writeUInt16LE(dosDate, 12); local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(name.length, 26);
  locals.push(local, name, comp);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(8, 10); central.writeUInt16LE(dosTime, 12); central.writeUInt16LE(dosDate, 14); central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(comp.length, 20); central.writeUInt32LE(data.length, 24); central.writeUInt16LE(name.length, 28);
  central.writeUInt32LE(offset, 42);
  centrals.push(central, name);
  offset += 30 + name.length + comp.length;
}
const cdSize = centrals.reduce((n, b) => n + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(cdSize, 12); end.writeUInt32LE(offset, 16);
mkdirSync(dist, { recursive: true });
const zipPath = join(dist, "5by5-live.zip");
writeFileSync(zipPath, Buffer.concat([...locals, ...centrals, end]));
console.log(`zip: ${relative(live, zipPath)} (${files.length} files, ${(statSync(zipPath).size / 1024).toFixed(0)} KB)`);
if (!existsSync(join(theme, "style.css"))) console.warn("warning: theme has no style.css");
