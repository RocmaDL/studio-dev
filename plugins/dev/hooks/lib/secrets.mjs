// Repérer une clé d’accès dans un texte. Le résultat ne la recopie jamais.
import { Buffer } from 'node:buffer'

const MOTIFS = [
  ['clé Stripe', /\b[sr]k_live_[A-Za-z0-9]{16,}/g],
  ['clé Anthropic', /\bsk-ant-[\w-]{16,}/g],
  ['clé OpenAI', /\bsk-(?!ant-)(?:proj-|svcacct-)?[A-Za-z0-9_-]{24,}/g],
  ['clé AWS', /\bAKIA[0-9A-Z]{16}\b/g],
  ['jeton GitHub', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,})/g],
  ['clé Google', /\bAIza[\w-]{35}/g],
  ['jeton Slack', /\bxox[abpr]-[\w-]{12,}/g],
  ['jeton Supabase', /\bsb(?:p_[a-f0-9]{30,}|_secret_[\w-]{16,})/g],
  ['clé SendGrid', /\bSG\.[\w-]{16,}\.[\w-]{16,}/g],
  ['jeton npm', /\bnpm_[A-Za-z0-9]{30,}/g],
  ['clé privée', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/g],
  ['mot de passe de base', /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s:@/'"]*:([^\s@'"]{4,})@(?!localhost|127\.|0\.0\.0\.0|db[:/]|host[:/]|postgres[:/])[\w.-]+/g],
]
const EXEMPLE = /example|exemple|sample|dummy|fake|xxxx|\*{3}|\.{3}|your|votre|changeme|placeholder|<|\$\{|\bpassword\b|motdepasse|0{8}|1234567/i

function estServiceRole(jeton) {
  try {
    return JSON.parse(Buffer.from(jeton.split('.')[1], 'base64url').toString()).role === 'service_role'
  } catch {
    return false
  }
}

/** Natures de secrets trouvées, avec leur ligne : [{ nature, ligne }]. */
export function secretsDans(texte) {
  const trouves = []
  const noter = (nature, position) => trouves.push({ nature, ligne: texte.slice(0, position).split('\n').length })
  for (const [nature, motif] of MOTIFS) {
    for (const lu of texte.matchAll(motif)) {
      const valeur = lu[1] ?? lu[0]
      if (nature !== 'clé privée' && (EXEMPLE.test(lu[0]) || new Set(valeur).size < 5)) continue
      if (nature === 'clé OpenAI' && !(/\d/.test(valeur) && /[A-Z]/.test(valeur))) continue // « sk- » préfixe aussi des classes CSS.
      noter(nature, lu.index)
    }
  }
  for (const lu of texte.matchAll(/\beyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/g)) if (estServiceRole(lu[0])) noter('clé Supabase service_role', lu.index)
  return trouves
}
