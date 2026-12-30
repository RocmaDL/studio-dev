// Vérifier qu’un paquet existe avant de l’installer. Seul son nom part vers le registre public.
const DELAI = 4000
const PEU_TELECHARGE = 100 // par semaine, seuil provisoire
const JEUNE = 30 * 86_400_000

/** avis : ok, signale, demande, refuse ou inconnu (registre injoignable). */
export async function verifier({ registre, nom }, chercher = globalThis.fetch) {
  const lire = url => chercher(url, { signal: AbortSignal.timeout(DELAI), headers: { accept: registre === 'npm' ? 'application/vnd.npm.install-v1+json, application/json' : 'application/json' } })
  try {
    const rep = await lire(registre === 'npm' ? `https://registry.npmjs.org/${nom.replace('/', '%2F')}` : `https://pypi.org/pypi/${encodeURIComponent(nom)}/json`)
    if (rep.status === 404) {
      if (nom.startsWith('@')) return { avis: 'demande', raison: `« ${nom} » est introuvable sur npm : paquet privé, ou nom inventé` }
      return { avis: 'refuse', raison: `« ${nom} » n’existe pas sur ${registre === 'npm' ? 'npm' : 'PyPI'}. Cherche le vrai nom dans la documentation officielle` }
    }
    if (!rep.ok) return { avis: 'inconnu', raison: `registre indisponible (${rep.status})` }
    if (registre === 'pypi') {
      const dates = Object.values((await rep.json()).releases ?? {}).flat().map(f => Date.parse(f.upload_time_iso_8601)).filter(Number.isFinite)
      if (dates.length > 0 && Date.now() - Math.min(...dates) < JEUNE) return { avis: 'signale', raison: `« ${nom} » a moins de 30 jours` }
      return { avis: 'ok' }
    }
    const semaine = await lire(`https://api.npmjs.org/downloads/point/last-week/${nom}`)
    const nombre = semaine.ok ? (await semaine.json()).downloads : undefined
    if (typeof nombre === 'number' && nombre < PEU_TELECHARGE) return { avis: 'signale', raison: `« ${nom} » n’a que ${nombre} téléchargements cette semaine` }
    return { avis: 'ok' }
  } catch {
    return { avis: 'inconnu', raison: 'registre injoignable' }
  }
}
