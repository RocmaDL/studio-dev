// Film dessiné de quatre secondes, sans navigateur : une planche de bois, trois vis qui se posent.
//   node <kit>/dessiner.mjs dessin.mjs --planche 12        (demande : npm install sharp)
import { pathToFileURL } from "node:url";
import { join, resolve } from "node:path";
const { borne, EASES, ressort } = await import(pathToFileURL(join(resolve(process.env.KIT ?? "../kit"), "moteur.js")).href);
export const largeur = 1280, hauteur = 720, fps = 30, duree = 5, tempo = 96;
const POSES = [.8, 1.6, 2.4];
export const reperes = [{ t: 0, type: "section", nom: "intro", intensite: .5 }, ...POSES.map((t, i) => ({ t: t + .25, type: "tampon", pan: i / 2 - .5 })), { t: 3.2, type: "succes" }];
const vis = (x, t, pose) => { const q = EASES.entree(borne((t - pose) / .25)), tour = (1 - borne((t - pose) / .6)) * 200, e = t > pose + .25 ? 1 + .12 * (1 - ressort(t - pose - .25)) : 1; return t < pose ? "" : `<g transform="translate(${x} ${-100 + 460 * q}) rotate(${tour}) scale(${e})"><circle r="74" fill="#aab6b0"/><circle r="74" fill="none" stroke="#7f8d86" stroke-width="7"/><path d="M-11-42h22v31h31v22H11v31h-22V11h-31v-22h31z" fill="#33413b"/></g>`; };
export const image = (t) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720"><rect width="1280" height="720" fill="#24332d"/><g><rect y="180" width="1280" height="360" fill="#c98f52"/>${[230, 300, 372, 455, 505].map((y, i) => `<path d="M0 ${y}q320 ${i % 2 ? 26 : -22} 640 0t640 0" fill="none" stroke="#a87038" stroke-width="5"/>`).join("")}</g>${POSES.map((p, i) => vis(320 * (i + 1), t, p)).join("")}</svg>`;
