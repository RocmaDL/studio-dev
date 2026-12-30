//   node serveur.mjs . 5300        aperçu jouable : ouvrir http://127.0.0.1:5300/film.html
// Petit serveur statique, le temps d’un rendu : le dossier du film à la racine, le kit sous /kit/.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".mp4": "video/mp4" };
const KIT = dirname(fileURLToPath(import.meta.url));
export function servir(racine, port = 0) {
  const s = createServer((req, res) => {
    let chemin = decodeURIComponent(new URL(req.url, "http://local").pathname), base = resolve(racine);
    if (chemin.startsWith("/kit/")) { base = KIT; chemin = chemin.slice(4); }
    const f = normalize(join(base, chemin));
    if (!f.startsWith(base + sep)) { res.writeHead(403).end(); return; }
    let i; try { i = statSync(f); } catch { res.writeHead(404).end(); return; }
    if (!i.isFile()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "Content-Type": TYPES[extname(f).toLowerCase()] ?? "application/octet-stream", "Content-Length": i.size, "Cache-Control": "no-store" });
    createReadStream(f).pipe(res);
  });
  return new Promise((ok, ko) => { s.once("error", ko); s.listen(port, "127.0.0.1", () => ok({ port: s.address().port, fermer: () => new Promise((f) => { s.closeAllConnections?.(); s.close(f); }) })); });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const s = await servir(process.argv[2] ?? ".", Number(process.argv[3] ?? 5300)); console.log(`http://127.0.0.1:${s.port}/`); }
