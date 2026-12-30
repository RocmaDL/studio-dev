// Rendu image par image d’un film HTML, en plusieurs tronçons calculés en parallèle puis recollés sans perte.
//   node <kit>/rendu.mjs film.html                      → sortie/film.mp4 (muet)
//   node <kit>/rendu.mjs film.html --son sortie/film-mix.wav --ouvriers 3
//   node <kit>/rendu.mjs film.html --planche 1,4,8      → planches/film.png (contrôle à l’œil, à faire à chaque étape)
//   node <kit>/rendu.mjs film.html --extrait 10,14      → planches/film-10-14.mp4
//   node <kit>/rendu.mjs film.html --reperes            → sortie/film-reperes.json (pour le skill musique-bruitages)
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { chrome, ecrire, ffmpeg } from "./outils.mjs";
import { servir } from "./serveur.mjs";
const [page0, ...o] = process.argv.slice(2);
if (!page0) { console.error("Indiquez la page du film : film.html"); process.exit(1); }
const val = (n) => { const i = o.indexOf(n); return i >= 0 ? o[i + 1] : null; };
const nom = basename(page0, ".html"), planche = val("--planche")?.split(",").map(Number), extrait = val("--extrait")?.split(",").map(Number);
const ouvriers = planche || o.includes("--reperes") ? 1 : Number(val("--ouvriers") ?? 1);
const serveur = await servir(process.cwd());
// Un Chrome par ouvrier : plusieurs pages dans un même Chrome finissent par bloquer la capture.
const navs = [];
const lancer = async () => { const n = await chrome(["--font-render-hinting=none", "--disable-gpu"]); navs.push(n); return n; };
const ff = (a) => ffmpeg(a, { entree: true });
let erreurs = 0;
async function ouvrir() {
  const p = await (await lancer()).newPage({ viewport: { width: 1920, height: 1080 } });
  p.on("pageerror", (e) => { erreurs++; console.error("Erreur dans la page :", e.message); });
  p.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/favicon/.test(m.location()?.url ?? "")) console.error("Console :", m.text(), m.location()?.url ?? ""); });
  await p.goto(`http://127.0.0.1:${serveur.port}/${page0}?rendu`, { waitUntil: "networkidle" });
  await p.waitForFunction(() => window.__pret === true, null, { timeout: 60000 });
  const f = await p.evaluate(() => ({ ...window.__format, duree: window.__duree, fps: window.__fps }));
  await p.setViewportSize({ width: f.largeur, height: f.hauteur });
  return { p, f, photo: async (t) => { await p.evaluate((x) => window.__rendre(x), t); return p.screenshot({ type: "jpeg", quality: 97 }); } };
}
try {
  mkdirSync("sortie", { recursive: true }); mkdirSync("planches", { recursive: true });
  const un = await ouvrir(), { largeur, hauteur, duree, fps } = un.f;
  if (o.includes("--reperes")) {
    const d = await un.p.evaluate(() => ({ duree: window.__duree, fps: window.__fps, format: window.__format, voix: window.__voix, reperes: window.__reperes, tempo: window.__tempo }));
    writeFileSync(`sortie/${nom}-reperes.json`, JSON.stringify(d, null, 1)); console.log(`sortie/${nom}-reperes.json : ${d.duree.toFixed(2)} s, ${d.reperes.length} repères, ${d.voix.length} répliques`);
  } else if (planche) {
    const col = Math.min(planche.length, largeur > hauteur ? 4 : 6), f = ff(["-f", "image2pipe", "-c:v", "mjpeg", "-i", "-", "-vf", `scale=${largeur > hauteur ? 620 : 330}:-1,tile=${col}x${Math.ceil(planche.length / col)}:padding=8:color=0x808080`, "-frames:v", "1", `planches/${nom}.png`]);
    for (const t of planche) await ecrire(f, await un.photo(t));
    f.p.stdin.end(); await f.fin; console.log(`planches/${nom}.png`);
  } else {
    const [a, b] = extrait ?? [0, duree], n = Math.round((b - a) * fps), t0 = Date.now(), tr = [];
    const pages = [un, ...(await Promise.all(Array.from({ length: ouvriers - 1 }, ouvrir)))];
    await Promise.all(pages.map(async (pg, k) => {
      const i0 = Math.round((n * k) / ouvriers), i1 = Math.round((n * (k + 1)) / ouvriers), fic = `sortie/.${nom}-${k}.mp4`; tr[k] = fic;
      const f = ff(["-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(fps), "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", "-color_range", "tv", "-vf", "scale=in_range=pc:out_range=tv", fic]);
      for (let i = i0; i < i1; i++) await ecrire(f, await pg.photo(a + i / fps));
      f.p.stdin.end(); await f.fin;
    }));
    writeFileSync(`sortie/.${nom}.txt`, tr.map((x) => `file '${basename(x)}'`).join("\n"));
    const son = val("--son"), sortie = extrait ? `planches/${nom}-${a}-${b}.mp4` : `sortie/${nom}.mp4`;
    const c = ff(["-f", "concat", "-safe", "0", "-i", `sortie/.${nom}.txt`, ...(son ? ["-ss", String(a), "-i", son, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-shortest"] : []), "-c:v", "copy", "-movflags", "+faststart", sortie]);
    c.p.stdin.end(); await c.fin;
    for (const x of [...tr, `sortie/.${nom}.txt`]) rmSync(x, { force: true });
    console.log(`${sortie} : ${n} images en ${Math.round((Date.now() - t0) / 1000)} s`);
  }
} finally { await Promise.all(navs.map((n) => n.close())); await serveur.fermer(); }
if (erreurs) process.exit(1);
