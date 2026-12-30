#!/bin/bash
# Installe Studio Dev sur Mac et Linux.
#   curl -fsSL https://raw.githubusercontent.com/RocmaDL/studio-dev/main/installer.sh | bash
# Avec les packs à la carte :  … | bash -s -- jeux atelier
# Le relancer met à jour. Il ne touche ni à tes projets, ni à ton mode de permission.
set -euo pipefail

SOURCE="${STUDIO_DEV_SOURCE:-RocmaDL/studio-dev}"   # un dossier, pour l’essayer avant de l’envoyer

arreter() { printf '\n%s\n' "$@" >&2; exit 1; }

verifier() {
  command -v git >/dev/null 2>&1 || arreter "Il manque Git." \
    "Mac : lance « xcode-select --install ». Linux : installe « git » avec ton gestionnaire de paquets. Puis relance."
  command -v node >/dev/null 2>&1 || arreter "Il manque Node." \
    "Prends la version LTS sur https://nodejs.org, ouvre un nouveau terminal, puis relance."
  [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ] || arreter "Node $(node -v) est trop ancien : il faut la version 20 ou plus." \
    "Prends la version LTS sur https://nodejs.org, ouvre un nouveau terminal, puis relance."
  command -v claude >/dev/null 2>&1 || arreter "Il manque la commande « claude »." \
    "Installe Claude Code : https://code.claude.com/docs/fr/setup, ouvre un nouveau terminal, puis relance." \
    "Tu utilises seulement l’application ? Dans l’onglet Code, écris : /plugin install dev-complet --marketplace RocmaDL/studio-dev"
}

# Montre la sortie de Claude Code seulement si la commande échoue.
faire() {
  local sortie
  if ! sortie="$("$@" </dev/null 2>&1)"; then
    printf '%s\n' "$sortie" >&2
    arreter "Cette commande a échoué : $*" "Tes réglages sont restés comme ils étaient avant cette commande."
  fi
}

principal() {
  local plugins=(dev-complet) pack racine regler presents
  for pack in "$@"; do
    case "$pack" in
      jeux | atelier) plugins+=("dev-$pack") ;;
      *) arreter "Pack inconnu : $pack. Au choix : jeux, atelier." ;;
    esac
  done
  verifier

  echo "Téléchargement du studio…"
  faire claude plugin marketplace add "$SOURCE"
  faire claude plugin marketplace update studio-dev
  for pack in "${plugins[@]}"; do
    faire claude plugin install "$pack@studio-dev" --scope user
    echo "Installé : $pack"
  done
  # « install » ne renouvelle pas un plugin déjà présent : on met à jour tout ce qui vient du studio.
  presents="$(claude plugin list --json </dev/null | node -e 'console.log(JSON.parse(require("fs").readFileSync(0, "utf8")).map(p => p.id).filter(id => /^dev[a-z-]*@studio-dev$/.test(id)).join(" "))' 2>/dev/null)" ||
    arreter "Le studio est installé, mais je n’ai pas pu vérifier sa version." "Pour la renouveler : claude plugin update dev@studio-dev"
  for pack in $presents; do
    faire claude plugin update "$pack" --scope user
  done

  racine="$SOURCE"
  [ -d "$racine" ] || racine="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/plugins/marketplaces/studio-dev"
  regler="$racine/plugins/dev/skills/demarrer/scripts/regler.mjs"
  { [ -f "$regler" ] && node "$regler" --maj; } || echo "Les mises à jour se feront à la main : claude plugin marketplace update studio-dev"

  printf '\n%s\n' "C’est prêt. Ferme Claude Code, rouvre-le dans un dossier de projet, puis dis : « Aide-moi à démarrer »."
}

principal "$@"
