// Reconnaître un fichier à son chemin, sous Windows comme ailleurs.
export const enBarres = chemin => String(chemin ?? '').replace(/\\/g, '/')
export const nomDe = chemin => enBarres(chemin).split('/').pop() ?? ''

export function estEssai(chemin) {
  const c = enBarres(chemin)
  return /\.(test|spec)\.\w+$|_test\.(go|py|dart|rb)$|(^|\/)test_[\w-]+\.(py|gd)$|(Test|Tests)\.(java|kt|cs)$|(^|\/)(__tests__|e2e)\/.+\.\w+$/.test(c)
}

export const estCode = chemin => /\.(m?[jt]sx?|c[jt]s|vue|svelte|astro|py|go|rs|java|kt|swift|dart|rb|php|cs|c|cc|cpp|h|hpp|gd|gdshader|tscn|sql|css|scss|html|ex|exs|lua)$/i.test(nomDe(chemin))

/** Un vrai `.env`, que Git ignore d’ordinaire : les secrets y ont leur place. */
export const estEnvPrive = chemin => /^\.env(\.(?!example|exemple|sample|template|dist)[\w-]+)*$/.test(nomDe(chemin))
