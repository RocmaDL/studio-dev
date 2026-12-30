// Un film complet : repères, puis bande son et images en même temps, puis assemblage.
//   node <kit>/monter.mjs film [vif|pose]      → sortie/film.mp4
// À lancer dans le dossier du film (film.html, voix/, ecrans/). OUVRIERS=2 pour deux Chrome (environ 1,4 Go chacun).
import { existsSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ffmpeg, lancer } from "./outils.mjs";

const [film, style = "vif"] = process.argv.slice(2), kit = dirname(fileURLToPath(import.meta.url)), pack = join(kit, "..", "..", "..");
if (!film || !existsSync(`${film}.html`)) { console.error("Usage, dans le dossier du film : node monter.mjs film [vif|pose]"); process.exit(1); }
const enCours = [], noeud = (...a) => { const l = lancer(process.execPath, a); enCours.push(l.p); return l.fin; };
try {
  await noeud(join(kit, "rendu.mjs"), `${film}.html`, "--reperes");
  const son = noeud(join(pack, "outils", "python.mjs"), "son", join(pack, "skills", "musique-bruitages", "scripts", "mixage.py"), style, "--reperes", `sortie/${film}-reperes.json`, ...(existsSync("voix") ? ["--voix", "voix"] : []), "--nom", film, "--sortie", "sortie");
  await Promise.all([son, noeud(join(kit, "rendu.mjs"), `${film}.html`, "--ouvriers", process.env.OUVRIERS ?? "1")]);
  const muet = `sortie/.${film}-muet.mp4`;
  renameSync(`sortie/${film}.mp4`, muet);
  await ffmpeg(["-i", muet, "-i", `sortie/${film}-mix.wav`, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", `sortie/${film}.mp4`]).fin;
  rmSync(muet);
  console.log(`sortie/${film}.mp4 est prêt`);
} catch (e) {
  // Le son ou l’image a échoué : inutile de laisser l’autre finir.
  for (const p of enCours) p.kill();
  console.error(e.message); process.exit(1);
}
