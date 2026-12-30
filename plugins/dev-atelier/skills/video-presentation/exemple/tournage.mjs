// node tournage.mjs <dossier du kit>
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const kit = resolve(process.argv[2] ?? "../kit"), importer = (f) => import(pathToFileURL(join(kit, f)).href);
const { alleger, studio } = await importer("captures.mjs"), { servir } = await importer("serveur.mjs");
const serveur = await servir("."), s = await studio({ dossier: "ecrans" });
const v = await s.vue({ url: `http://127.0.0.1:${serveur.port}/app.html` });
await v.etat("stock");
await v.zone("stock", "alerte", v.page.locator(".alerte"));
await v.touche("stock", "commander", v.page.locator("#commander"));
await v.page.click("#commander");
await v.etat("pret");
await v.zone("pret", "alerte", v.page.locator(".alerte"));
await s.fin(); await serveur.fermer();
await alleger("ecrans", "ecrans2");
