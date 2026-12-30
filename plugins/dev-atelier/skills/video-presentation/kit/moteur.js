// Moteur de motion design des vidéos de présentation : une timeline déterministe. Chaque image est une fonction du temps t :
// rendre(t) donne toujours le même résultat, ce qui permet de capturer image par image et de caler la voix off.
// Les repères sonores (tl.repere) sont exportés vers le mixeur Python (voir le skill musique-bruitages).
// Utilisation : const tl = new Timeline({ duree, fps }); tl.anime(...); tl.repere(...); demarrer(() => tl, { voix, format }).

export const EASES = {
  lin: (t) => t,
  sortie: (t) => 1 - Math.pow(1 - t, 3),
  entree: (t) => t * t * t,
  douce: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  expo: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  expoEntree: (t) => (t === 0 ? 0 : Math.pow(2, 10 * t - 10)),
  expoDouce: (t) => (t === 0 || t === 1 ? t : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
  quint: (t) => 1 - Math.pow(1 - t, 5),
  recul: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  reculEntree: (t) => { const c1 = 1.70158, c3 = c1 + 1; return c3 * t * t * t - c1 * t * t; },
  ressort: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  rebond: (t) => {
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  },
  marche: (t) => (t < 1 ? 0 : 1),
};
export const borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, e) => a + (b - a) * e;
/** Progression (0 à 1), adoucie, d'une fenêtre [debut, debut + duree] à l'instant t. */
export const progression = (t, debut, duree, ease = "lin") => EASES[ease](duree > 0 ? borne((t - debut) / duree) : t >= debut ? 1 : 0);

/** Bruit lisse et déterministe dans [-1, 1] : tremblements de caméra, respiration, flottements. */
export function bruit(t, graine = 0) {
  const h = (n) => { const s = Math.sin(n * 127.1 + graine * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return h(i) * (1 - u) + h(i + 1) * u;
}

/** Réponse d'un ressort amorti, de 0 vers 1, à l'instant t après le départ : mouvement secondaire, dépassement. */
export function ressort(t, { frequence = 2.2, amortissement = 5 } = {}) {
  if (t <= 0) return 0;
  return 1 - Math.exp(-amortissement * t) * Math.cos(2 * Math.PI * frequence * t);
}

function cibles(c) {
  if (typeof c === "string") return [...document.querySelectorAll(c)];
  return Array.isArray(c) ? c : [c];
}

// Couleurs : "#rgb", "#rrggbb" ou "rgb(a)(…)" s'interpolent ; toute autre valeur (var(--…)) change d'un coup.
function versRgb(c) {
  if (typeof c !== "string") return null;
  let m = c.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    const h = m[1].length === 3 ? m[1].split("").map((x) => x + x).join("") : m[1];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
  }
  m = c.trim().match(/^rgba?\(([^)]+)\)$/i);
  if (m) { const p = m[1].split(",").map((x) => parseFloat(x)); return [p[0], p[1], p[2], p[3] ?? 1]; }
  return null;
}
function melanger(a, b, e) {
  const ca = versRgb(a), cb = versRgb(b);
  if (!ca || !cb) return e < 1 ? a : b;
  const c = ca.map((x, i) => x + (cb[i] - x) * e);
  return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${c[3].toFixed(3)})`;
}
const PROPS_COULEUR = new Set(["couleur", "fond", "bordure", "trait", "remplissage"]);

export class Timeline {
  constructor({ duree, fps = 30 }) {
    this.duree = duree;
    this.fps = fps;
    this.pistes = [];
    this.fonctions = [];
    this.reperes = [];
  }
  /** Anime des propriétés de [départ, arrivée] entre debut et debut + duree (secondes). */
  anime(cible, debut, duree, props, ease = "sortie") {
    for (const el of cibles(cible)) this.pistes.push({ el, debut, duree, props, ease });
    return this;
  }
  /** Même animation, décalée d'un élément à l'autre (écarts légèrement irréguliers pour un rendu moins mécanique). */
  cascade(cible, debut, duree, ecart, props, ease = "sortie") {
    cibles(cible).forEach((el, i) => this.pistes.push({ el, debut: debut + i * ecart * (1 + ((i * 37) % 7) / 40), duree, props, ease }));
    return this;
  }
  /** Fonction libre appelée à chaque image avec la progression (0 à 1) et le temps : compteurs, textes, tracés. */
  fn(debut, duree, f, ease = "lin") {
    this.fonctions.push({ debut, duree, f, ease });
    return this;
  }
  /** Repère sonore à l'instant t, lu par le mixeur Python : type du vocabulaire du skill musique-bruitages, paramètres libres. */
  repere(t, type, params = {}) {
    this.reperes.push({ t: Math.round(t * 1000) / 1000, type, ...params });
    return this;
  }
  /** Tremblement de caméra déterministe, appliqué par la propriété CSS translate (compatible avec les pistes x et y). */
  tremble(cible, debut, duree, { amplitude = 8, frequence = 18, graine = 1 } = {}) {
    for (const el of cibles(cible)) {
      this.fonctions.push({ debut, duree, ease: "lin", f: (q, t) => {
        if (q <= 0 || q >= 1) { el.style.translate = ""; return; }
        const a = amplitude * (1 - q);
        el.style.translate = `${(bruit(t * frequence, graine) * a).toFixed(2)}px ${(bruit(t * frequence, graine + 7) * a).toFixed(2)}px`;
      } });
    }
    return this;
  }
  rendre(t) {
    const parElement = new Map();
    for (const p of this.pistes) {
      if (!parElement.has(p.el)) parElement.set(p.el, []);
      parElement.get(p.el).push(p);
    }
    for (const [el, pistes] of parElement) {
      pistes.sort((a, b) => a.debut - b.debut);
      const v = {};
      for (const p of pistes) for (const k in p.props) if (!(k in v)) v[k] = p.props[k][0];
      for (const p of pistes) {
        if (t < p.debut) continue;
        const q = p.duree > 0 ? borne((t - p.debut) / p.duree) : 1;
        const e = EASES[p.ease](q);
        for (const k in p.props) {
          const [a, b] = p.props[k];
          if (PROPS_COULEUR.has(k)) v[k] = melanger(a, b, e);
          else v[k] = typeof a === "number" ? a + (b - a) * e : q < 1 ? a : b;
        }
      }
      appliquer(el, v);
    }
    for (const f of this.fonctions) f.f(EASES[f.ease](borne((t - f.debut) / f.duree)), t);
  }
}

function appliquer(el, v) {
  const tr = [];
  if ("x" in v || "y" in v) tr.push(`translate(${v.x ?? 0}px, ${v.y ?? 0}px)`);
  if ("scale" in v) tr.push(`scale(${v.scale})`);
  if ("scaleX" in v) tr.push(`scaleX(${v.scaleX})`);
  if ("scaleY" in v) tr.push(`scaleY(${v.scaleY})`);
  if ("z" in v) tr.push(`translateZ(${v.z}px)`);
  if ("rotateX" in v) tr.push(`rotateX(${v.rotateX}deg)`);
  if ("rotateY" in v) tr.push(`rotateY(${v.rotateY}deg)`);
  if ("rotate" in v) tr.push(`rotate(${v.rotate}deg)`);
  if ("skewX" in v) tr.push(`skewX(${v.skewX}deg)`);
  if (tr.length) el.style.transform = tr.join(" ");
  if ("opacity" in v) el.style.opacity = String(v.opacity);
  // Filtres combinés : flou (px), luminosite, saturation et contraste (1 = normal).
  if ("flou" in v || "luminosite" in v || "saturation" in v || "contraste" in v) {
    const f = [];
    if ((v.flou ?? 0) > 0.01) f.push(`blur(${v.flou}px)`);
    if ("luminosite" in v && Math.abs(v.luminosite - 1) > 0.001) f.push(`brightness(${v.luminosite})`);
    if ("saturation" in v && Math.abs(v.saturation - 1) > 0.001) f.push(`saturate(${v.saturation})`);
    if ("contraste" in v && Math.abs(v.contraste - 1) > 0.001) f.push(`contrast(${v.contraste})`);
    el.style.filter = f.length ? f.join(" ") : "none";
  }
  if ("revele" in v) el.style.clipPath = `inset(0 ${100 - v.revele}% 0 0)`;
  if ("reveleGauche" in v) el.style.clipPath = `inset(0 0 0 ${100 - v.reveleGauche}%)`;
  if ("reveleBas" in v) el.style.clipPath = `inset(${100 - v.reveleBas}% 0 0 0)`;
  if ("reveleHaut" in v) el.style.clipPath = `inset(0 0 ${100 - v.reveleHaut}% 0)`;
  // Révélation circulaire depuis un point (data-cx, data-cy de l'élément, centre par défaut).
  if ("cercle" in v) el.style.clipPath = `circle(${v.cercle}% at ${el.dataset.cx ?? "50%"} ${el.dataset.cy ?? "50%"})`;
  if ("largeur" in v) el.style.width = `${v.largeur}%`;
  if ("hauteur" in v) el.style.height = `${v.hauteur}%`;
  if ("largeurPx" in v) el.style.width = `${v.largeurPx}px`;
  if ("hauteurPx" in v) el.style.height = `${v.hauteurPx}px`;
  if ("gauche" in v) el.style.left = `${v.gauche}px`;
  if ("haut" in v) el.style.top = `${v.haut}px`;
  if ("rayon" in v) el.style.borderRadius = `${v.rayon}px`;
  if ("trace" in v) el.style.strokeDashoffset = String(1 - v.trace);
  // Position le long d'un tracé CSS (offset-path défini en CSS), en pourcentage du tracé.
  if ("distance" in v) el.style.offsetDistance = `${v.distance}%`;
  if ("couleur" in v) el.style.color = v.couleur;
  if ("fond" in v) el.style.backgroundColor = v.fond;
  if ("bordure" in v) el.style.borderColor = v.bordure;
  if ("trait" in v) el.style.stroke = v.trait;
  if ("remplissage" in v) el.style.fill = v.remplissage;
  if ("origine" in v) el.style.transformOrigin = v.origine;
  if ("classe" in v) el.dataset.etat = v.classe;
}

/** Découpe le texte d'un élément en lettres (span.l) dans des mots insécables (span.w), pour l'animer lettre par lettre. */
export function decouper(selecteur) {
  for (const el of document.querySelectorAll(selecteur)) {
    const mots = el.textContent.split(/(\s+)/);
    el.innerHTML = mots.map((m) => (/^\s+$/.test(m) ? m : `<span class="w">${[...m].map((c) => `<span class="l">${c}</span>`).join("")}</span>`)).join("");
  }
}

/** Découpe le texte d'un élément en mots (span.w) seulement, pour une animation mot par mot. */
export function decouperMots(selecteur) {
  for (const el of document.querySelectorAll(selecteur)) {
    const mots = el.textContent.split(/(\s+)/);
    el.innerHTML = mots.map((m) => (/^\s+$/.test(m) ? m : `<span class="w">${m}</span>`)).join("");
  }
}

/** Injecte un SVG du design system (servi en HTTP) à la place d'un élément [data-svg]. */
async function chargerSvg() {
  await Promise.all([...document.querySelectorAll("[data-svg]")].map(async (el) => {
    const r = await fetch(el.dataset.svg);
    el.innerHTML = (await r.text()).replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"');
  }));
}

/**
 * Démarre la page : en mode rendu (?rendu), la scène fait exactement la taille du format et seul window.__rendre(t)
 * la fait avancer ; sinon, un aperçu jouable avec curseur, et la voix off affichée pour répéter.
 */
/** Charge toutes les polices déclarées (@font-face de la page). À attendre avant toute mesure de texte ou de
 *  position (largeur d'un panneau, cadrage de caméra) : sans cela, document.fonts.ready peut se résoudre avant que le
 *  texte ait été mis en page, et les mesures se font avec la police de secours. demarrer() l'attend aussi. */
export async function polices() {
  await Promise.all([...document.fonts].map((f) => f.load().catch(() => null)));
  await document.fonts.ready;
}

/** La fabrique peut être asynchrone (chargement des actes) ; elle s'exécute après le chargement des polices. */
export async function demarrer(fabrique, { voix = [], format, audio = null }) {
  const params = new URLSearchParams(location.search);
  const rendu = params.has("rendu");
  const sousTitres = params.has("soustitres") || !rendu;
  document.documentElement.style.setProperty("--largeur", `${format.largeur}px`);
  document.documentElement.style.setProperty("--hauteur", `${format.hauteur}px`);
  document.body.classList.toggle("mode-rendu", rendu);
  await chargerSvg();
  await polices();
  const tl = await fabrique();
  const scene = document.querySelector(".scene");
  const st = document.createElement("div");
  st.className = "sous-titre";
  if (sousTitres) scene.appendChild(st);
  const majSousTitre = (t) => {
    // Une réplique déjà écrite en grand à l'écran (ecran: true) ne se double pas d'un sous-titre.
    const ligne = voix.find((v) => t >= v.debut && t <= v.fin && !v.ecran);
    st.textContent = ligne ? ligne.texte : "";
    st.dataset.visible = ligne ? "oui" : "non";
  };
  const aller = (t) => { tl.rendre(t); if (sousTitres) majSousTitre(t); };
  window.__duree = tl.duree;
  window.__fps = tl.fps;
  window.__format = format;
  window.__voix = voix;
  window.__reperes = [...tl.reperes].sort((a, b) => a.t - b.t);
  window.__rendre = (t) => new Promise((ok) => { aller(t); requestAnimationFrame(() => requestAnimationFrame(() => ok(true))); });
  aller(0);
  if (rendu) { window.__pret = true; return; }

  // Aperçu : mise à l'échelle de la scène et commandes.
  const ajuster = () => {
    const echelle = Math.min((innerWidth - 40) / format.largeur, (innerHeight - 150) / format.hauteur);
    scene.style.transform = `scale(${echelle})`;
    scene.parentElement.style.width = `${format.largeur * echelle}px`;
    scene.parentElement.style.height = `${format.hauteur * echelle}px`;
  };
  ajuster();
  addEventListener("resize", ajuster);
  // Bande son (musique et bruitages) lue en synchronisation dans l'aperçu, si elle a été mixée.
  let son = null;
  if (audio) { son = new Audio(audio); son.preload = "auto"; son.addEventListener("error", () => { son = null; }); }
  const barre = document.createElement("div");
  barre.className = "commandes";
  barre.innerHTML = `<button type="button" data-lecture>Lecture</button><input type="range" min="0" max="${tl.duree}" step="0.01" value="0" aria-label="Position"><output>0,0 s</output><label><input type="checkbox" checked data-st> Voix off à l'écran</label>${audio ? '<label><input type="checkbox" checked data-son> Son</label>' : ""}<span class="aide">Espace : lecture ou pause, flèches : image par image</span>`;
  document.body.appendChild(barre);
  const [bouton, curseur, sortie] = [barre.querySelector("[data-lecture]"), barre.querySelector("input[type=range]"), barre.querySelector("output")];
  let t = 0, joue = false, origine = 0;
  const afficher = () => { curseur.value = String(t); sortie.textContent = `${t.toFixed(1).replace(".", ",")} s`; aller(t); };
  const boucle = (maintenant) => {
    if (!joue) return;
    t = son && !son.paused ? son.currentTime : (maintenant - origine) / 1000;
    if (t >= tl.duree) { t = tl.duree; joue = false; bouton.textContent = "Rejouer"; son?.pause(); }
    afficher();
    requestAnimationFrame(boucle);
  };
  const basculer = () => {
    joue = !joue;
    if (joue) {
      if (t >= tl.duree) t = 0;
      origine = performance.now() - t * 1000;
      bouton.textContent = "Pause";
      if (son && barre.querySelector("[data-son]")?.checked) { son.currentTime = t; son.play().catch(() => {}); }
      requestAnimationFrame(boucle);
    } else { bouton.textContent = "Lecture"; son?.pause(); }
  };
  bouton.addEventListener("click", basculer);
  curseur.addEventListener("input", () => { joue = false; son?.pause(); bouton.textContent = "Lecture"; t = Number(curseur.value); afficher(); });
  barre.querySelector("[data-st]").addEventListener("change", (e) => st.classList.toggle("cache", !e.target.checked));
  barre.querySelector("[data-son]")?.addEventListener("change", (e) => { if (!e.target.checked) son?.pause(); });
  addEventListener("keydown", (e) => {
    if (e.key === " ") { e.preventDefault(); basculer(); }
    if (e.key === "ArrowRight") { joue = false; son?.pause(); t = Math.min(tl.duree, t + 1 / tl.fps); afficher(); }
    if (e.key === "ArrowLeft") { joue = false; son?.pause(); t = Math.max(0, t - 1 / tl.fps); afficher(); }
  });
}
