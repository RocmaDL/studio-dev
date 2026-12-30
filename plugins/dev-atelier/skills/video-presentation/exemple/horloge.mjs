// Décale l’horloge du serveur de démonstration : HEURE_FILM=2026-12-10T11:40:00Z (le temps continue d’avancer).
const Vraie = Date, ecart = Vraie.parse(process.env.HEURE_FILM) - Vraie.now();
globalThis.Date = class extends Vraie { constructor(...a) { a.length ? super(...a) : super(Vraie.now() + ecart); } static now() { return Vraie.now() + ecart; } };
