// Tournage d’une app web en haute définition : états d’écran, pages longues, zones découpées, points touchés.
// Le film anime ensuite ces images : le rythme se règle au montage, jamais pendant la capture.
//
//   import { studio } from "<kit>/captures.mjs";
//   const s = await studio({ dossier: "ecrans" });
//   const v = await s.vue({ url, css, cookies, heure, sombre });
//   await v.etat("accueil");                          → ecrans/accueil.png (écran visible)
//   await v.longue("operations", { sans: "nav" });    → page entière, sans la barre de navigation
//   await v.element("nav", "nav");                    → un élément seul
//   await v.zone("accueil", "alerte", locator);       → rectangle de la zone, dans ecrans/plan.json
//   await v.touche("accueil", "bouton", locator);     → centre de la zone (pour dessiner le doigt)
//   await s.fin();
//   await alleger("ecrans", "ecrans2");               → copies réduites, pour les écrans vus dans un téléphone
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { chrome, ffmpeg } from "./outils.mjs";

export async function studio({ dossier = "ecrans", largeur = 390, hauteur = 844, densite = 3 } = {}) {
  mkdirSync(dossier, { recursive: true });
  const nav = await chrome();
  // Le plan existant est repris : on peut ne retourner qu’une prise sans perdre les autres.
  const plan = existsSync(`${dossier}/plan.json`) ? JSON.parse(readFileSync(`${dossier}/plan.json`, "utf8")) : {};
  const noter = (nom, x) => { plan[nom] = { ...(plan[nom] ?? {}), ...x }; };
  return {
    plan,
    async vue({ url, css = "", cookies = [], heure = null, sombre = false, avant = null, calme = true }) {
      const c = await nav.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: densite, isMobile: true, hasTouch: true, locale: "fr-FR", timezoneId: "Europe/Paris", serviceWorkers: "block", colorScheme: sombre ? "dark" : "light", reducedMotion: calme ? "reduce" : "no-preference" });
      if (cookies.length) await c.addCookies(cookies);
      const p = await c.newPage();
      p.setDefaultTimeout(8000);
      if (heure) await p.clock.setFixedTime(new Date(heure));
      if (avant) await p.addInitScript(avant);
      const habiller = () => p.addStyleTag({ content: `*{caret-color:transparent!important}:focus{outline:none!important;box-shadow:none!important}::-webkit-scrollbar{display:none}${css}` });
      const aller = async (u) => { await p.goto("about:blank"); await p.goto(u, { waitUntil: "networkidle" }); await habiller(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(350); };
      if (url) await aller(url);
      const rect = async (l) => { const r = await l.boundingBox(); if (!r) throw new Error("zone invisible"); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), l: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
      return {
        page: p, aller,
        async etat(nom) { await p.waitForTimeout(180); await p.screenshot({ path: `${dossier}/${nom}.png` }); noter(nom, { l: largeur, h: hauteur }); },
        async longue(nom, { sans = null } = {}) {
          const st = sans ? await p.addStyleTag({ content: `${sans}{display:none!important}` }) : null;
          await p.waitForTimeout(150);
          const h = await p.evaluate(() => document.scrollingElement.scrollHeight);
          await p.screenshot({ path: `${dossier}/${nom}.png`, fullPage: true });
          noter(nom, { l: largeur, h });
          if (st) await st.evaluate((e) => e.remove());
        },
        async element(nom, selecteur) { const l = typeof selecteur === "string" ? p.locator(selecteur).first() : selecteur; const r = await rect(l); await l.screenshot({ path: `${dossier}/${nom}.png` }); noter(nom, r); },
        async zone(image, nom, l) { const rayon = await l.evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0).catch(() => 0); noter(image, { zones: { ...(plan[image]?.zones ?? {}), [nom]: { ...(await rect(l)), rayon } } }); },
        async touche(image, nom, l) { const r = await rect(l); noter(image, { touches: { ...(plan[image]?.touches ?? {}), [nom]: { x: +(r.x + r.l / 2).toFixed(1), y: +(r.y + r.h / 2).toFixed(1) } } }); },
        /** Plus petit bloc arrondi (carte) qui contient ce texte : à passer à zone(). */
        async cercler(texte, { min = 200, rayon = 10 } = {}) {
          const h = await p.evaluateHandle(({ texte, min, rayon }) => {
            const n = (s) => s.replace(/[\s\u00a0\u202f]+/g, " ");
            const tous = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width >= min && parseFloat(getComputedStyle(e).borderTopLeftRadius) >= rayon && n(e.textContent).includes(texte); });
            return tous.sort((a, b) => a.textContent.length - b.textContent.length)[0] ?? null;
          }, { texte, min, rayon });
          const e = h.asElement(); if (!e) throw new Error(`carte introuvable : ${texte}`); return e;
        },
        fermer: () => c.close(),
      };
    },
    async fin() { writeFileSync(`${dossier}/plan.json`, JSON.stringify(plan, null, 1)); await nav.close(); return plan; },
  };
}

/** Copies réduites des captures : l’image se calcule plus vite quand l’écran est petit dans le film. */
export async function alleger(source = "ecrans", cible = "ecrans2", facteur = 2 / 3) {
  mkdirSync(cible, { recursive: true });
  for (const f of readdirSync(source).filter((x) => x.endsWith(".png"))) await ffmpeg(["-i", `${source}/${f}`, "-vf", `scale=trunc(iw*${facteur}):-1:flags=lanczos`, "-frames:v", "1", "-update", "1", `${cible}/${f}`]).fin;
  copyFileSync(`${source}/plan.json`, `${cible}/plan.json`);
}
