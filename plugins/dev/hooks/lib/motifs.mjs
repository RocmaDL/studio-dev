// Défauts fréquents du code écrit par une IA, reconnaissables à leur forme. On les signale
// à Claude, qui juge et corrige : un motif n’est pas une preuve.
import { enBarres, estCode, estEssai, nomDe } from './fichiers.mjs'

export function remarques(chemin, texte) {
  const c = enBarres(chemin)
  const notes = []
  if (/\bNEXT_PUBLIC_\w*(SECRET|SERVICE_ROLE|PRIVATE)|\bVITE_\w*(SECRET|SERVICE_ROLE|PRIVATE)|\bEXPO_PUBLIC_\w*(SECRET|SERVICE_ROLE)/.test(texte) && !c.endsWith('.md'))
    notes.push('Une variable au nom de secret porte un préfixe public : sa valeur partirait dans le navigateur. Garde-la côté serveur.')
  if (!estCode(c) || estEssai(c)) return notes
  if (/\.sql$/i.test(c)) {
    if (/supabase\//.test(c)) {
      const protegees = new Set([...texte.matchAll(/alter\s+table\s+(?:only\s+)?(?:"?public"?\.)?"?(\w+)"?\s+enable\s+row\s+level\s+security/gi)].map(m => m[1].toLowerCase()))
      for (const m of texte.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:"?(\w+)"?\.)?"?(\w+)"?/gi)) {
        if ((m[1] ?? 'public').toLowerCase() === 'public' && !protegees.has(m[2].toLowerCase())) notes.push(`La table « ${m[2]} » n’active pas RLS ici : avec la clé publique, n’importe qui pourrait la lire.`)
      }
    }
    if (/\b(using|with\s+check)\s*\(\s*true\s*\)/i.test(texte)) notes.push('Une politique vaut toujours « true » : elle ouvre la table à tous. Garde-la seulement si ces données sont publiques.')
    return notes
  }
  if (/catch\s{0,9}(\([^)]{0,200}\))?\s{0,9}\{\s{0,200}\}|\.catch\(\s*\(\w*\)\s*=>\s*\{\s*\}\s*\)|except[^\n:]*:\s*\n?\s*pass\b/.test(texte))
    notes.push('Une erreur est avalée en silence. Traite-la, journalise-la ou laisse-la remonter ; si l’ignorer est voulu, dis pourquoi en commentaire.')
  if (/\b(query|execute|raw|\$queryRawUnsafe)\s*\(\s*(`[^`]{0,2000}\$\{|f["'][^"']{0,2000}\{|["'][^"']{0,2000}["']\s{0,9}\+)/.test(texte)) notes.push('Une valeur est collée dans une requête SQL : risque d’injection. Passe-la en paramètre.')
  if (/dangerouslySetInnerHTML|\.innerHTML\s*=\s*(?!["'`][^$]*["'`]\s*;?\s*$)/m.test(texte)) notes.push('Du HTML brut est injecté dans la page. Vérifie qu’il ne vient jamais d’un utilisateur, ou nettoie-le.')
  if (/@ts-(ignore|nocheck)|eslint-disable(?!-next-line \S+ --)/.test(texte)) notes.push(`Un contrôle est coupé dans ${nomDe(c)}. Corrige la cause, ou écris la raison à côté.`)
  return notes
}
