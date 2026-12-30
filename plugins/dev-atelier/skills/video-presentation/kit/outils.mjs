// Ce que le kit emprunte à l’ordinateur : Chrome, ffmpeg, et les paquets posés dans le dossier du film.
import { spawn } from "node:child_process";

import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** Charge un paquet depuis le dossier du film : le kit est en lecture seule et n’en contient aucun. */
export async function paquet(nom) {
  try { return await import(pathToFileURL(createRequire(join(process.cwd(), "film.js")).resolve(nom)).href); }
  catch (e) {
    if (!["MODULE_NOT_FOUND", "ERR_MODULE_NOT_FOUND"].includes(e.code)) throw e;
    console.error(`Il manque « ${nom} » dans ${process.cwd()} : lancer « npm install ${nom} » ici.`); process.exit(1);
  }
}

/** Ouvre Chrome, sinon Edge, sinon le Chromium de Playwright. CHROME=<chemin> impose un navigateur. */
export async function chrome(args = []) {
  const module = await paquet("playwright-core"), chromium = module.chromium ?? module.default.chromium;
  if (process.env.CHROME) return chromium.launch({ executablePath: process.env.CHROME, args });
  for (const choix of [{ channel: "chrome" }, { channel: "msedge" }, {}]) {
    try { return await chromium.launch({ ...choix, args }); }
    catch (e) { if (!/is not found|Executable doesn't exist|not found at/i.test(e.message)) throw e; }
  }
  console.error("Aucun navigateur trouvé : installer Google Chrome, ou lancer « npx playwright-core install chromium »."); process.exit(1);
}

/** Lance un programme et attend sa fin. entree : true pour lui écrire des images. */
export function lancer(programme, args, { entree = false } = {}) {
  const p = spawn(programme, args, { stdio: [entree ? "pipe" : "ignore", "inherit", "inherit"] });
  // Un programme mort ferme son entrée : l’erreur utile est la sienne, pas celle du tuyau.
  p.stdin?.on("error", () => {});
  const fin = new Promise((ok, ko) => {
    p.on("error", (e) => ko(new Error(e.code === "ENOENT" ? `${programme} est introuvable. ffmpeg : brew install ffmpeg (Mac), winget install Gyan.FFmpeg (Windows), le paquet ffmpeg (Linux)` : e.message)));
    p.on("close", (c) => (c ? ko(new Error(`${programme} : code ${c}`)) : ok()));
  });
  fin.catch(() => {});
  return { p, fin };
}
export const ffmpeg = (args, options) => lancer(process.env.FFMPEG ?? "ffmpeg", ["-y", "-loglevel", "error", ...args], options);

/** Écrit une image dans ffmpeg sans remplir la mémoire, et s’arrête si ffmpeg est mort. */
export async function ecrire(f, image) {
  if (f.p.exitCode !== null) await f.fin;
  if (!f.p.stdin.write(image)) await Promise.race([new Promise((ok) => f.p.stdin.once("drain", ok)), f.fin]);
}

