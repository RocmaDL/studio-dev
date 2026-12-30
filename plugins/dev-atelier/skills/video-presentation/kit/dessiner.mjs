// Film dessiné, sans navigateur : chaque image est un SVG calculé depuis le temps, converti par sharp. Peu de mémoire.
//   node <kit>/dessiner.mjs scene.mjs                          → sortie/scene.mp4 (muet)
//   node <kit>/dessiner.mjs scene.mjs --planche 24             → planches/scene.png : tout le film sur une image
//   node <kit>/dessiner.mjs scene.mjs --instants 3.2,3.6       → deux instants choisis
//   node <kit>/dessiner.mjs scene.mjs --reperes                → sortie/scene-reperes.json seulement
//   node <kit>/dessiner.mjs scene.mjs --son sortie/scene-mix.wav
// scene.mjs exporte : largeur, hauteur, fps, duree, image(t) qui rend le SVG entier, et reperes (facultatif, pour le mixage).
// Le moteur (EASES, borne, lerp, ressort, bruit) s’importe de moteur.js : il ne touche à la page que pour animer du HTML.
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ecrire, ffmpeg, paquet } from "./outils.mjs";

const [fichier, ...o] = process.argv.slice(2), val = (n) => { const i = o.indexOf(n); return i >= 0 ? o[i + 1] : null; };
if (!fichier) { console.error("Indiquez la scène : scene.mjs"); process.exit(1); }
try {
  const { default: sharp } = await paquet("sharp"), s = await import(pathToFileURL(resolve(fichier)).href), nom = basename(fichier).replace(/\.m?js$/, "");
  const { largeur = 1280, hauteur = 720, fps = 30, duree } = s;
  if (!duree || typeof s.image !== "function") throw new Error("la scène doit exporter duree et image(t)");
  const pixels = (t, l = largeur) => sharp(Buffer.from(s.image(t))).resize(l).flatten({ background: "#000" });
  mkdirSync("sortie", { recursive: true }); mkdirSync("planches", { recursive: true });
  const combien = Number(val("--planche")), choisis = val("--instants")?.split(",").map(Number) ?? (combien ? Array.from({ length: combien }, (_, i) => (i + .5) * duree / combien) : null);
  if (choisis) {
    const col = Math.min(choisis.length, combien ? 6 : 2), f = ffmpeg(["-f", "image2pipe", "-c:v", "png", "-i", "-", "-vf", `tile=${col}x${Math.ceil(choisis.length / col)}:padding=8:color=0x808080`, "-frames:v", "1", "-update", "1", `planches/${nom}.png`], { entree: true });
    for (const t of choisis) await ecrire(f, await pixels(t, combien ? 320 : 960).png().toBuffer());
    f.p.stdin.end(); await f.fin; console.log(`planches/${nom}.png`);
  } else {
    if (s.reperes || o.includes("--reperes")) writeFileSync(`sortie/${nom}-reperes.json`, JSON.stringify({ duree, tempo: s.tempo, voix: s.voix ?? [], reperes: s.reperes ?? [] }, null, 1));
    if (o.includes("--reperes")) process.exit(0);
    const son = val("--son"), n = Math.round(duree * fps), t0 = Date.now();
    const f = ffmpeg(["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${largeur}x${hauteur}`, "-framerate", String(fps), "-i", "-", ...(son ? ["-i", son, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-shortest"] : []), "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `sortie/${nom}.mp4`], { entree: true });
    for (let i = 0; i < n; i++) await ecrire(f, await pixels(i / fps).removeAlpha().raw().toBuffer());
    f.p.stdin.end(); await f.fin; console.log(`sortie/${nom}.mp4 : ${n} images en ${Math.round((Date.now() - t0) / 1000)} s`);
  }
} catch (e) { console.error(e.message); process.exit(1); }
