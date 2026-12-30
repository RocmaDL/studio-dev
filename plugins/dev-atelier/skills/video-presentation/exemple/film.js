import { Timeline, demarrer, el, plan, telephone, sortir, decoupe, ruban, point, zone, monter, motsDe, chargerPlan, imagesPretes, borne, EASES } from "/kit/scene.js";

const ENCRE = "#14201c", FOND = "#e3e8e5", ORANGE = "#f05a1a", VERT = "#1f6b46";
await chargerPlan("ecrans", "ecrans2");
const lire = (f) => fetch(f).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
// Durées de repli : le film se regarde avant que la voix soit prête.
const M = monter([{ id: "r1", avance: .6, reserve: .9 }, { id: "r2", avance: .8, reserve: 1.2 }, { id: "r3", avance: .5, reserve: 3.4 }], { r1: 4, r2: 5, r3: 3, ...(await lire("voix/durees.json")) }, { bpm: 96 });
const dit = motsDe(await lire("voix/mots.json"), M), { r1, r2, r3 } = M.scenes;
window.__tempo = 96;

const VIS = `<svg viewBox="0 0 100 100" width="100%"><circle cx="50" cy="54" r="38" fill="#0b1310" opacity=".35"/><circle cx="50" cy="50" r="38" fill="#aab6b0"/><circle cx="50" cy="50" r="38" fill="none" stroke="#7f8d86" stroke-width="4"/><path d="M44 28h12v16h16v12H56v16H44V56H28V44h16z" fill="#3b4944"/></svg>`;
const TROU = `<svg viewBox="0 0 100 100" width="100%"><circle cx="50" cy="50" r="22" fill="#0b1310"/><path d="M29 44a22 22 0 0 1 42 0" fill="none" stroke="#33443d" stroke-width="4"/></svg>`;

demarrer(async () => {
  const tl = new Timeline({ duree: M.duree, fps: 30 }), sc = document.querySelector(".scene");
  [["tension", r1, .5], ["trajet", r2, .6], ["final", r3, .75]].forEach(([nom, s, intensite]) => tl.repere(s.t0, "section", { nom, intensite }));
  el(sc, "abs", { inset: "0", background: FOND });

  // 1. La boîte de vis se vide pendant la phrase ; à « demain », il ne reste que les trous.
  const p1 = plan(tl, sc, r1.t0, r2.t0, { background: "#24332d", zIndex: 5 }), vide = dit("r1", "demain", .7);
  const boite = el(p1, "abs", { left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "50% 50%" });
  for (let i = 0; i < 60; i++) {
    const c = i % 10, l = Math.floor(i / 10), rang = (i * 37) % 60, x = 90 + c * 178, y = 40 + l * 172;
    el(boite, "abs", { left: x, top: y, width: 140 }, TROU);
    const v = el(boite, "abs", { left: x, top: y, width: 140 }, VIS), t = r1.t0 + .5 + (rang / 60) * (vide - r1.t0 - .5);
    tl.anime(v, t, .3, { scale: [1, 1.25], rotate: [i * 23, i * 23 + 120], opacity: [1, 0] }, "entree");
    if (rang % 5 === 0) tl.repere(t, "tampon", { gain: -10, pan: c / 5 - .9 });
  }
  tl.anime(boite, r1.t0, r1.d, { scale: [1.18, 1], rotate: [-2.5, 0] }, "douce").repere(vide, "impact", { force: .6, gain: -4 });
  ruban(tl, sc, r2.t0 - .5, 1, ORANGE);

  // 2. L’application arrive ; l’alerte sort de l’écran au mot « prévient ».
  const G = { cx: 500, cy: 548, echelle: 1.06 }, p2 = plan(tl, sc, r2.t0, M.duree, { zIndex: 4 }), tel = telephone(tl, p2, { ...G, heure: "18:42" });
  tel.montrer(r2.t0, "stock", { mode: "coupe" });
  // Il arrive au centre, puis laisse la place à la carte.
  const tp = dit("r2", "prévient", .62), centre = 960 - G.cx;
  tel.bouger(r2.t0, 1.1, { x: [centre, centre], y: [1100, 0], scale: [G.echelle, G.echelle], rotateY: [34, 0], rotate: [-5, 0] }, "expo").bouger(tp - .75, .7, { x: [centre, 0], rotateY: [0, 8] }, "douce").bouger(tp, 2, { rotateY: [8, 3] }, "douce");
  const carte = sortir(tl, p2, tp - .15, "stock", "alerte", { cx: 1320, cy: 520, echelle: 2.5, tel: G, rotation: 1 });
  tl.repere(tp + .1, "notif");

  // 3. Le doigt touche le bouton ; la carte passe au vert et dit que c’est prêt.
  const tt = dit("r3", "touches", .2) + .15, tc = dit("r3", "prête", .8) - .1;
  tel.toucher(tt, point("stock", "commander")); tel.montrer(tt + .12, "pret");
  const prete = decoupe(p2, "pret", "alerte", { cx: 1320, cy: 520 }), echange = Math.max(tt + .25, tc - .5);
  tl.fn(echange, .5, (q, t) => { const e = EASES.recul(q); prete.style.opacity = t < echange ? 0 : borne(q * 6); prete.style.transform = `scale(${2.5 * (.86 + .14 * e)}) rotate(${1 - e}deg)`; carte.style.display = q > .35 ? "none" : ""; });
  tl.repere(echange, "whoosh", { duree: .4, gain: -6 }).repere(tc, "succes");

  // Fin : le nom prend toute la place et reste immobile deux secondes.
  const tf = r3.t1 - 3.1, p3 = plan(tl, sc, tf, M.duree, { zIndex: 8 }), fond = el(p3, "abs", { inset: "0", background: VERT });
  fond.dataset.cx = "69%"; fond.dataset.cy = "48%";
  tl.anime(fond, tf, .8, { cercle: [0, 130] }, "douce").repere(tf, "whoosh", { duree: .7 });
  const nom = el(p3, "abs nom", { left: 150, top: 330, fontSize: 250, color: "#f2f5f3" });
  ["Carnet", "d’atelier"].forEach((mot, i) => { const cache = el(nom, "", { overflow: "hidden", paddingBottom: 30, marginBottom: -30 }); tl.anime(el(cache, "", {}, mot), tf + .35 + i * .12, .7, { y: [300, 0] }, "expo"); });
  tl.repere(tf + .45, "logo", { gain: -3 });
  await imagesPretes();
  return tl;
}, { format: { largeur: 1920, hauteur: 1080 }, voix: M.voix });
