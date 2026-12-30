// Briques de film au-dessus du moteur : plans, téléphone, découpes d’interface, compteurs, flammes, ruban, autocollants.
// Règle : tout se calcule à partir du temps t. Pas d’animation CSS, pas de hasard, pas d’état gardé d’une image à l’autre.
import { borne, lerp, EASES, bruit } from "./moteur.js";
export * from "./moteur.js";

export function el(parent, classe, css = {}, html = "") {
  const e = document.createElement("div");
  e.className = classe;
  for (const [k, v] of Object.entries(css)) { if (k.startsWith("--")) e.style.setProperty(k, v); else e.style[k] = typeof v === "number" && !["opacity", "zIndex", "fontWeight", "lineHeight"].includes(k) ? `${v}px` : v; }
  if (html) e.innerHTML = html;
  parent.appendChild(e);
  return e;
}

/** N’affiche un élément qu’entre t0 et t1 : l’image se calcule plus vite et rien ne traîne hors de son plan. */
export function pendant(tl, e, t0, t1) { tl.fn(t0, 0, (_, t) => { e.style.display = t >= t0 - 1e-6 && t < t1 ? "" : "none"; }); return e; }
export function plan(tl, parent, t0, t1, css = {}) { return pendant(tl, el(parent, "plan", css), t0, t1); }

let PLAN = {}, DOSSIER = "ecrans", LEGER = "ecrans";
/** Charge plan.json (tailles, zones, points touchés) écrit par captures.mjs. `leger` : copie réduite pour les téléphones. */
export async function chargerPlan(dossier = "ecrans", leger = dossier) { DOSSIER = dossier; LEGER = leger; PLAN = await (await fetch(`${dossier}/plan.json`)).json(); return PLAN; }
export const zone = (nom, z) => { const r = PLAN[nom]?.zones?.[z]; if (!r) throw new Error(`zone inconnue : ${nom}/${z}`); return r; };
export const point = (nom, p) => { const r = PLAN[nom]?.touches?.[p]; if (!r) throw new Error(`point inconnu : ${nom}/${p}`); return r; };

const attentes = [];
/** Toutes les images sont décodées avant la première capture : à attendre à la fin de la fabrique du film. */
export const imagesPretes = () => Promise.all(attentes);
function image(src, apres) {
  const i = new Image();
  i.decoding = "sync"; i.src = src;
  attentes.push(i.decode().then(() => apres?.(i)).catch(() => { throw new Error(`image illisible : ${src}`); }));
  return i;
}
/** Couleur du coin haut gauche d’une capture : la barre d’état du téléphone la prolonge. */
function coin(i) {
  const c = document.createElement("canvas"); c.width = c.height = 1;
  const x = c.getContext("2d"); x.drawImage(i, 6, 6, 1, 1, 0, 0, 1, 1);
  return [...x.getImageData(0, 0, 1, 1).data];
}

/** Morceau d’interface découpé dans une capture, prêt à sortir du téléphone. (cx, cy) : centre à l’écran. */
export function decoupe(parent, nom, z, { cx, cy, rayon = 18, ombre = true, css = {} }) {
  const r = typeof z === "string" ? zone(nom, z) : z;
  const d = el(parent, "decoupe", { left: cx - r.l / 2, top: cy - r.h / 2, width: r.l, height: r.h, borderRadius: r.rayon || rayon, boxShadow: ombre ? "0 24px 50px -12px rgba(12,18,24,.35)" : "none", ...css });
  const i = image(`${DOSSIER}/${nom}.png`); i.style.left = `${-r.x}px`; i.style.top = `${-r.y}px`; d.appendChild(i);
  return d;
}

export function telephone(tl, parent, { cx, cy, heure = "12:30", nav = null }) {
  const corps = el(parent, "tel", { left: cx - 207, top: cy - 455 });
  const ecran = el(corps, "tel-ecran");
  el(corps, "tel-ilot");
  const couches = [];
  const tel = {
    el: corps,
    /** Fait apparaître une capture à l’instant t. mode : coupe, fondu, pousse (depuis la droite), monte (depuis le bas). */
    montrer(t, nom, { mode = "fondu", duree = { coupe: 0, fondu: .22, pousse: .5, monte: .55 }[mode], avecNav = false, de = 0 } = {}) {
      const c = el(ecran, "tel-couche"), barre = el(c, "tel-barre", {}, heure), cadre = el(c, "tel-corps");
      const img = image(`${LEGER}/${nom}.png`, (i) => { const [r, v, b] = coin(i); c.style.background = `rgb(${r},${v},${b})`; barre.style.background = `rgb(${r},${v},${b})`; barre.style.color = r * .3 + v * .59 + b * .11 > 128 ? "#12171c" : "#f2f5f3"; });
      cadre.appendChild(img);
      if (avecNav && nav) { const n = image(`${LEGER}/${nav}.png`); n.className = "tel-nav"; cadre.appendChild(n); }
      if (de) img.style.transform = `translateY(${-de}px)`;
      const prec = couches.at(-1), moi = { t, c, img };
      if (prec) prec.fin = t + duree + .05;
      couches.push(moi);
      tl.fn(t, duree, (q, x) => {
        const vu = x >= t - 1e-6 && x < (moi.fin ?? Infinity) || (couches[0] === moi && x < t);
        c.style.display = vu ? "" : "none";
        if (!vu) return;
        const e = duree ? EASES[mode === "fondu" ? "lin" : "expo"](q) : 1;
        c.style.opacity = mode === "fondu" ? e : 1;
        c.style.transform = mode === "pousse" ? `translateX(${(1 - e) * 390}px)` : mode === "monte" ? `translateY(${(1 - e) * 886}px)` : "";
      });
      moi.defiler = (debut, d, a, b, ease = "douce") => { tl.anime(img, debut, d, { y: [-a, -b] }, ease); return moi; };
      return moi;
    },
    /** Doigt posé en (x, y) de la capture à l’instant t, avec le clic pour la bande son. */
    toucher(t, p, { son = "clic", gain = 0 } = {}) {
      const d = el(ecran, "tel-doigt", { left: p.x, top: p.y + 42 });
      pendant(tl, d, t - .16, t + .36);
      tl.anime(d, t - .16, .16, { opacity: [0, 1], scale: [1.5, .82] }, "sortie").anime(d, t, .34, { opacity: [1, 0], scale: [.82, 1.35] }, "sortie");
      if (son) tl.repere(t, son, gain ? { gain } : {});
      return tel;
    },
    bouger(t, d, props, ease = "expoDouce") { tl.anime(corps, t, d, props, ease); return tel; },
  };
  return tel;
}

/** Nombre qui défile de a vers b ; format(n) écrit le texte. */
export function compteur(tl, e, t, d, a, b, format, ease = "expo") { tl.fn(t, d, (q) => { e.innerHTML = format(lerp(a, b, q)); }, ease); }
export const euros = (n, dec = 0) => { const s = Math.abs(n).toFixed(dec).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f"); return `${n < -0.4 ? "−" : ""}${s}\u00a0€`; };

/** Bord de flammes : langues galbées à pointe courbée, avec quelques gouttes détachées. base et amp en pixels depuis le bas. */
export function bordFlammes(t, base, amp, { l = 1920, h = 1080, graine = 0, langue = 250, vitesse = 1 } = {}) {
  const y0 = h - base, f = (v) => v.toFixed(1), n = Math.ceil(l / langue) + 2;
  const d = [`M-60 ${h + 400}L-60 ${f(y0)}L${l + 60} ${f(y0)}L${l + 60} ${h + 400}Z`, ""]; // deux orientations, deux tracés : réunis en un seul, leurs recouvrements feraient des trous
  for (let i = -1; i < n; i++) {
    const g = i * 1.7 + graine * 5.3, x = (i + .5 + .22 * Math.sin(g * 2.3)) * langue, w = langue * (.78 + .2 * Math.sin(g * 1.9));
    const H = amp * (.62 + .38 * Math.sin(g * 3.1)) * (.86 + .14 * Math.sin(t * 5.1 * vitesse + g * 4)) + 30, sw = w * (.2 * Math.sin(t * 2.6 * vitesse + g) + .1 * Math.sin(t * 4.3 * vitesse + g * 2)), c = (i + graine) % 2 ? 1 : -1;
    const px = x + c * w * .3 + sw, py = y0 - H, X = (k) => f(x + c * k * w), Y = (k) => f(y0 - k * H);
    d[c > 0 ? 0 : 1] += `M${X(-.72)} ${f(y0 + 40)}L${X(-.72)} ${f(y0 + 2)}C${X(-.4)} ${Y(.04)} ${X(-.5)} ${Y(.42)} ${f(x - c * .16 * w + sw * .4)} ${Y(.62)}C${f(x + c * .1 * w + sw * .7)} ${Y(.76)} ${f(px - c * w * .02)} ${Y(.84)} ${f(px)} ${f(py)}C${f(px + c * w * .22)} ${Y(.8)} ${f(x + c * .46 * w + sw * .6)} ${Y(.6)} ${f(x + c * .36 * w + sw * .3)} ${Y(.38)}C${X(.3)} ${Y(.18)} ${X(.46)} ${Y(.05)} ${X(.72)} ${f(y0 + 2)}L${X(.72)} ${f(y0 + 40)}Z`;
    if (i % 2 === 0) { const u = ((t * .55 * vitesse + g * .31) % 1 + 1) % 1, r = langue * .075 * Math.sin(Math.PI * u), gx = px + c * w * .12 + 26 * Math.sin(u * 5 + g), gy = py - 20 - u * amp * .75; if (r > 1) d[0] += `M${f(gx)} ${f(gy - r * 2.1)}C${f(gx + r * .5)} ${f(gy - r)} ${f(gx + r)} ${f(gy - r * .5)} ${f(gx + r)} ${f(gy)}A${f(r)} ${f(r)} 0 1 1 ${f(gx - r)} ${f(gy)}C${f(gx - r)} ${f(gy - r * .6)} ${f(gx - r * .3)} ${f(gy - r)} ${f(gx)} ${f(gy - r * 2.1)}Z`; }
  }
  return d;
}
function svgPlein(parent, n, z) { const e = el(parent, "abs", { inset: "0", zIndex: z }, `<svg width="1920" height="1080" viewBox="0 0 1920 1080">${"<g><path/><path/></g>".repeat(n)}</svg>`); return [e, [...e.querySelectorAll("g")]]; }
const tracer = (g, d) => d.forEach((x, k) => g.children[k].setAttribute("d", x));

/** Transition signée : un rideau de flammes monte et laisse la couleur du plan suivant. Plein écran à t + d × 0,62. */
export function rideauFlammes(tl, parent, t, d, couleurs, { z = 60 } = {}) {
  const [e, p] = svgPlein(parent, couleurs.length, z);
  pendant(tl, e, t, t + d);
  couleurs.forEach((c, i) => p[i].setAttribute("fill", c));
  tl.fn(t, d * .62, (q, x) => { if (x < t || x > t + d) return; couleurs.forEach((_, i) => { const r = borne((q - i * .13) / (1 - (couleurs.length - 1) * .13)); tracer(p[i], bordFlammes(x, lerp(-480, 1130, EASES.douce(r)), 380, { graine: i * 2 + 1, langue: 330 })); }); });
  tl.fn(t + d * .62, d * .38, (q, x) => { if (x < t + d * .62) { e.style.opacity = 1; return; } e.style.opacity = 1 - q; });
  tl.repere(t, "whoosh", { duree: d * .6 });
  return t + d * .62;
}
/** Brasier au bas de l’image, entre t0 et t1. */
export function brasier(tl, parent, t0, t1, couleurs, { hauteur = 150, z = 3 } = {}) {
  const [e, p] = svgPlein(parent, couleurs.length, z);
  pendant(tl, e, t0, t1);
  couleurs.forEach((c, i) => p[i].setAttribute("fill", c));
  tl.fn(t0, .9, (q, x) => { if (x < t0 || x > t1) return; const s = q * (1 - EASES.entree(borne((x - (t1 - .6)) / .6))); couleurs.forEach((_, i) => tracer(p[i], bordFlammes(x, lerp(-330, hauteur - 120 - i * 46, s), 300 - i * 52, { graine: i * 3 + 2, langue: 270 - i * 30 }))); }, "expo");
}
/** Transition signée : un large ruban en biais traverse l’image. Plein écran à t + d / 2 : changer de plan à cet instant. */
export function ruban(tl, parent, t, d, fond, { z = 60, sens = 1 } = {}) {
  const e = el(parent, "abs", { left: -700, top: -60, width: 3320, height: 1200, background: fond, zIndex: z });
  pendant(tl, e, t, t + d);
  tl.anime(e, t, d / 2, { x: [-3700 * sens, 0], skewX: [-16, -16] }, "douce").anime(e, t + d / 2, d / 2, { x: [0, 3700 * sens], skewX: [-16, -16] }, "douce");
  tl.repere(t, "whoosh", { duree: d * .8 });
  return t + d / 2;
}

/** Autocollant SVG (couleurs par currentColor et variables CSS), qui entre avec un ressort puis se balance un peu. */
export async function autocollant(parent, fichier, css = {}) { const s = await (await fetch(fichier)).text(); return el(parent, "abs", css, s.slice(s.indexOf("<svg"))); }
export function surgir(tl, e, t, { rotation = 0, son = "pop", duree = .7, graine = 1, amplitude = 3, gain = 0, pan = 0 } = {}) {
  tl.fn(t, duree, (q, x) => {
    if (x < t) { e.style.opacity = 0; return; }
    const u = x - t, s = q >= 1 ? 1 : 1 - Math.exp(-6.5 * u) * Math.cos(2 * Math.PI * 1.7 * u);
    e.style.opacity = borne(u / .08);
    e.style.scale = Math.max(.01, s).toFixed(4);
    e.style.rotate = `${(rotation + (1 - borne(u / .5)) * -22 + bruit(x * .9, graine) * amplitude).toFixed(2)}deg`;
  });
  if (son) tl.repere(t, son, { gain, pan });
  return e;
}

/** Grille : durées calées sur la mesure. Scènes [{ id, voix, reserve }] → débuts, fins, et VOIX pour le mixeur. */
export function monter(scenes, durees, { bpm, avance = .35 }) {
  const mesure = 240 / bpm, r = {}; let t = 0; const voix = [];
  for (const s of scenes) {
    const dv = durees[s.voix ?? s.id], besoin = (s.avance ?? avance) + dv + (s.reserve ?? .5);
    const n = Math.max(s.mesures ?? 1, Math.ceil(besoin / mesure - .02));
    const debut = t + (s.avance ?? avance);
    r[s.id] = { t0: t, t1: t + n * mesure, d: n * mesure, voix: debut };
    voix.push({ debut, fin: debut + dv, texte: s.texte ?? "", fichier: `${s.voix ?? s.id}.wav` });
    t += n * mesure;
  }
  return { scenes: r, duree: t, voix, mesure, temps: mesure / 4 };
}
/** Instant où un mot est dit (mots.json du skill voix-off). Repli : fraction de la réplique. */
export function motsDe(mots, montage) {
  const net = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
  return (id, mot, repli = .5, rang = 0) => {
    const l = (mots[id] ?? []).filter((m) => m.debut != null && net(m.mot.replace(/^[a-zA-Z]{1,2}['’]/, "")).startsWith(net(mot))); // début du mot : « vert » ne doit pas trouver « découvert »
    const v = montage.voix.find((x) => x.fichier === `${id}.wav`);
    if (!l[rang]) console.warn(`mot non repéré : ${id}/${mot}`);
    return l[rang] ? montage.scenes[id].voix + l[rang].debut : lerp(v.debut, v.fin, repli);
  };
}

/** Mur de téléphones qui défile en travellant : ecrans [{ nom, h (hauteur réelle), nav, mot (instant où on le cite) }]. */
export function mur(tl, parent, t0, t1, ecrans, { sens = 1, echelle = .9, pas = 452, defile = 520 } = {}) {
  const cam = el(parent, "abs", { left: 0, top: 0, width: 1920, height: 1080, transformStyle: "preserve-3d" });
  const n = ecrans.length, l = (n - 1) * pas / 2, d = t1 - t0;
  tl.anime(cam, t0, d, { x: [sens * (l - 560), -sens * (l - 560)], rotateY: [sens * 9, -sens * 9] }, "lin");
  return ecrans.map((e, i) => {
    const boite = el(cam, "abs", { left: 960 + (i - (n - 1) / 2) * pas, top: 540 + (i % 2 ? 46 : -46), width: 0, height: 0 });
    const tel = telephone(tl, boite, { cx: 0, cy: 0, nav: e.nav }), c = tel.montrer(t0, e.nom, { mode: "coupe", avecNav: !!e.nav });
    const t = t0 + i * .1;
    tl.anime(tel.el, t, 1, { y: [1250, 0], scale: [echelle, echelle], rotate: [sens * 7, 0] }, "expo");
    if (e.mot) tl.anime(tel.el, e.mot - .1, .45, { scale: [echelle, echelle * 1.1], luminosite: [1, 1.03] }, "recul").anime(tel.el, e.mot + .95, .6, { scale: [echelle * 1.1, echelle], luminosite: [1.03, 1] }, "douce").repere(e.mot - .05, "pop", { gain: -3, pan: (i - 2) / 4 });
    const reste = Math.max(0, Math.min(defile, e.h - 844));
    if (reste) c.defiler(t0 + .7, d - .9, 0, reste, "douce");
    return tel;
  });
}

/** Découpe qui sort de l’écran du téléphone et vient se poser en (cx, cy). depart : centre et échelle du téléphone. */
export function sortir(tl, parent, t, nom, z, { cx, cy, echelle, tel: { cx: tx, cy: ty, echelle: te }, duree = .85, rotation = 0, rayon = 18, ease = "recul" }) {
  const r = typeof z === "string" ? zone(nom, z) : z, d = decoupe(parent, nom, r, { cx, cy, rayon });
  const x0 = tx + (r.x + r.l / 2 - 195) * te - cx, y0 = ty + (r.y + r.h / 2 + 54 - 455) * te - cy;
  tl.anime(d, t, duree, { x: [x0, 0], y: [y0, 0], scale: [te, echelle], rotate: [0, rotation] }, ease);
  tl.fn(t, .06, (q) => { d.style.opacity = q; });
  tl.repere(t, "bulle");
  return d;
}

/** Petite carte d’écran (sans téléphone), pour les mosaïques. (x, y) : coin haut gauche ; l : largeur affichée. */
export function vignette(parent, nom, { x, y, l = 180, nav = null }) {
  const k = l / 390, v = el(parent, "vignette", { left: x, top: y, width: l, height: 844 * k, borderRadius: 34 * k });
  const f = el(v, "abs", { left: 0, top: 0, width: 390, height: 844, transform: `scale(${k})`, transformOrigin: "0 0" });
  f.appendChild(image(`${LEGER}/${nom}.png`)); if (nav) { const n = image(`${LEGER}/${nav}.png`); n.className = "bas"; f.appendChild(n); }
  return v;
}
