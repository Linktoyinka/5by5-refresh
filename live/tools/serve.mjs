// Local preview server for live/static, close to how the Hostinger host will serve it:
// gzip/brotli compression, directory index files, 404.html for missing pages, short caching.
// Usage: node tools/serve.mjs [port]   (default 4480)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, gzipSync, constants } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "static");
const port = Number(process.argv[2] || 4480);
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8",
};
const compressible = new Set([".html", ".css", ".js", ".json", ".svg", ".txt"]);

createServer(async (req, res) => {
  try {
    await handle(req, res);
  } catch (err) {
    console.error(req.url, err.message);
    if (!res.headersSent) res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Bad request");
  }
}).listen(port, () => console.log(`5by5 Live static preview on http://localhost:${port}/`));

async function handle(req, res) {
  const path = decodeURIComponent(new URL(req.url.replace(/^\/+/, "/"), "http://localhost").pathname);
  let file = normalize(join(root, path));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  let status = 200;
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    await stat(file);
  } catch {
    file = join(root, "404.html");
    status = 404;
  }
  const ext = extname(file);
  let body = await readFile(file);
  const headers = {
    "Content-Type": types[ext] || "application/octet-stream",
    "X-Robots-Tag": "noindex, nofollow",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=3600",
  };
  const accept = req.headers["accept-encoding"] || "";
  if (compressible.has(ext)) {
    headers.Vary = "Accept-Encoding";
    if (/\bbr\b/.test(accept)) {
      body = brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } });
      headers["Content-Encoding"] = "br";
    } else if (/\bgzip\b/.test(accept)) {
      body = gzipSync(body, { level: 9 });
      headers["Content-Encoding"] = "gzip";
    }
  }
  headers["Content-Length"] = body.length;
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}
