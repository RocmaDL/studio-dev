#!/usr/bin/env node
// Réunit docs/marche/NN-*.md en une page imprimable, ou contrôle les sources avec --controler.
// Sans dépendance : un petit Markdown suffit (titres, listes, tableaux, liens, gras, code, cartes).
import fs from 'node:fs'
import path from 'node:path'

const PUCE = /^(\s*)([-*]|\d+\.)\s+/
const args = process.argv.slice(2)
const controle = args.includes('--controler')
const dossier = args.find(a => !a.startsWith('--')) ?? 'docs/marche'

const fichiers = fs.existsSync(dossier) ? fs.readdirSync(dossier).filter(f => /^\d\d-.+\.md$/.test(f)).sort() : []
if (!fichiers.length) {
  console.error(`Aucune partie trouvée dans ${dossier} (attendu : 00-synthese.md, 01-clients.md…).`)
  process.exit(1)
}
const parties = fichiers.map(nom => ({ nom, texte: fs.readFileSync(path.join(dossier, nom), 'utf8').replace(/\r\n/g, '\n') }))

if (controle) controler()
else ecrire()

function controler() {
  // Un montant, une part ou un grand nombre : ce qui se vérifie. Les petites quantités (« 3 clients ») passent.
  const CHIFFRE = /\d[\d\s\u00a0\u202f.,]*\s*(?:€|\$|£|%|euros?\b|dollars?\b|k€|millions?\b|milliards?\b)|\b\d{1,3}(?:[\u00a0\u202f ]\d{3})+\b|(?:^|[^\d/.-])(?!(?:19|20)\d\d\b)\d{4,}\b/i
  const JUSTIFIE = /https?:\/\/|\]\([^)]+\)|hypoth[eè]se|estim|calcul|non trouvé|notre (?:prix|objectif|budget)|objectif|fourchette/i
  const points = []
  for (const { nom, texte } of parties) {
    if (!/\*\*En clair/i.test(texte)) points.push(`${nom} : « En clair » manque`)
    if (!/\*\*Ce que ça change pour toi/i.test(texte)) points.push(`${nom} : « Ce que ça change pour toi » manque`)
    let code = false
    let tableJustifiee = false
    const lignes = texte.split('\n')
    lignes.forEach((ligne, i) => {
      if (/^\s*```/.test(ligne)) { code = !code; return }
      if (code || /^#/.test(ligne)) return
      // Un tableau annonce une fois pour toutes, dans son en-tête, qu'il s'agit d'un calcul ou d'hypothèses.
      if (!/^\s*\|/.test(ligne)) tableJustifiee = false
      else if (/^\s*\|?[\s:|-]+$/.test(lignes[i + 1] ?? '')) tableJustifiee = /calcul|hypoth[eè]se|estim/i.test(ligne)
      const lu = ligne.match(CHIFFRE)
      if (lu && !tableJustifiee && !JUSTIFIE.test(ligne)) points.push(`${nom}:${i + 1} : chiffre sans source ni mention « hypothèse » ou « calcul » → ${lu[0].trim()}`)
    })
  }
  console.log(points.length ? points.join('\n') : 'Chaque chiffre a une source ou une mention, chaque partie a son début et sa fin.')
  if (points.length) {
    console.log(`\n${points.length} point(s) à revoir.`)
    process.exit(1)
  }
}

function echapper(t) {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function enLigne(t) {
  const gardes = []
  const garder = html => `\u0001${gardes.push(html) - 1}\u0001`
  t = t.replace(/\u0001/g, '').replace(/`([^`]+)`/g, (_, c) => garder(`<code>${echapper(c)}</code>`))
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (tout, texte, cible) =>
    /^(https?:|mailto:|#|\.{0,2}\/|[\w-]+\.(md|html)$)/i.test(cible) ? garder(`<a href="${echapper(cible)}">`) + texte + garder('</a>') : tout)
  t = t.replace(/https?:\/\/[^\s<>)|]+[^\s<>)|.,;:]/g, u => garder(`<a href="${echapper(u)}">${echapper(u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48))}</a>`))
  t = echapper(t)
    .replace(/(\p{L})'(?=[\p{L}«])/gu, '$1’')
    .replace(/ ([:;?!»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>')
  while (/\u0001\d+\u0001/.test(t)) t = t.replace(/\u0001(\d+)\u0001/g, (_, i) => gardes[i])
  return t
}

function carte(lignes) {
  const axe = { x: ['', ''], y: ['', ''] }
  const points = []
  for (const l of lignes) {
    const a = l.match(/^\s*([xy])\s*:\s*(.+?)\s*->\s*(.+?)\s*$/i)
    const p = l.match(/^\s*(.+?)\s*:\s*([\d.]+)\s*,\s*([\d.]+)\s*(\*?)\s*$/)
    if (a) axe[a[1].toLowerCase()] = [a[2], a[3]]
    else if (p) points.push({ nom: p[1], x: Math.min(10, +p[2]), y: Math.min(10, +p[3]), nous: !!p[4] })
  }
  const X = x => 40 + x * 56
  const Y = y => 400 - y * 36
  const poses = []
  const corps = points.map(p => {
    const [x, y] = [X(p.x), Y(p.y)]
    const gauche = p.x > 6.5
    let ty = y + 5
    // Deux noms proches ne doivent pas se superposer.
    while (poses.some(q => Math.abs(q.ty - ty) < 17 && Math.abs(q.x - x) < 190)) ty += 17
    poses.push({ x, ty })
    return `<circle cx="${x}" cy="${y}" r="${p.nous ? 9 : 6}" class="${p.nous ? 'nous' : 'autre'}"/><text x="${x + (gauche ? -14 : 14)}" y="${ty}" text-anchor="${gauche ? 'end' : 'start'}"${p.nous ? ' class="nom-nous"' : ''}>${echapper(p.nom)}</text>`
  }).join('')
  return `<figure class="carte"><svg viewBox="0 0 640 450" role="img" aria-label="Carte de positionnement : ${echapper(points.map(p => p.nom).join(', '))}">
<path d="M40 400H600M40 400V40" class="axe"/><path d="M320 40V400M40 220H600" class="milieu"/>
<text x="40" y="430">${echapper(axe.x[0])}</text><text x="600" y="430" text-anchor="end">${echapper(axe.x[1])} →</text>
<text x="40" y="26">↑ ${echapper(axe.y[1])}</text><text x="48" y="392">${echapper(axe.y[0])}</text>${corps}</svg></figure>`
}

// Une liste, et ses sous-listes d'après le décalage.
function liste(bloc) {
  const base = bloc[0].match(PUCE)[1].length
  const balise = /\d/.test(bloc[0].match(PUCE)[2]) ? 'ol' : 'ul'
  let sortie = ''
  for (let i = 0; i < bloc.length;) {
    let texte = bloc[i++].replace(PUCE, '').replace(/^\[[ x]\]\s+/i, '')
    while (i < bloc.length && !PUCE.test(bloc[i])) texte += ' ' + bloc[i++].trim()
    const enfants = []
    while (i < bloc.length && (!PUCE.test(bloc[i]) || bloc[i].match(PUCE)[1].length > base)) enfants.push(bloc[i++])
    sortie += `<li>${enLigne(texte)}${enfants.length ? liste(enfants) : ''}</li>`
  }
  return `<${balise}>${sortie}</${balise}>`
}

function html(texte) {
  const l = texte.split('\n')
  const sortie = []
  const cellules = r => r.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => enLigne(c.trim().replace(/\\\|/g, '|')))
  const special = s => /^\s*(#{1,4}\s|[-*]\s|\d+\.\s|>|```|\|)/.test(s)
  for (let i = 0; i < l.length;) {
    if (!l[i].trim() || /^\s*(-{3,}|\*{3,})\s*$/.test(l[i])) { i++; continue }
    const cloture = l[i].match(/^\s*```(\w*)/)
    if (cloture) {
      const bloc = []
      for (i++; i < l.length && !/^\s*```/.test(l[i]); i++) bloc.push(l[i])
      i++
      sortie.push(cloture[1] === 'carte' ? carte(bloc) : `<pre>${echapper(bloc.join('\n'))}</pre>`)
      continue
    }
    const titre = l[i].match(/^(#{1,4})\s+(.+)/)
    if (titre) { sortie.push(`<h${titre[1].length + 1}>${enLigne(titre[2])}</h${titre[1].length + 1}>`); i++; continue }
    if (/^\s*\|/.test(l[i]) && /^\s*\|?[\s:|-]+$/.test(l[i + 1] ?? '')) {
      const tete = cellules(l[i])
      const rangs = []
      for (i += 2; i < l.length && /^\s*\|/.test(l[i]); i++) rangs.push(cellules(l[i]))
      sortie.push(`<div class="tableau"><table><thead><tr>${tete.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rangs.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)
      continue
    }
    if (PUCE.test(l[i])) {
      const bloc = []
      while (i < l.length && l[i].trim() && (PUCE.test(l[i]) || /^\s{2,}\S/.test(l[i]))) bloc.push(l[i++])
      sortie.push(liste(bloc))
      continue
    }
    if (/^\s*>/.test(l[i])) {
      const bloc = []
      for (; i < l.length && /^\s*>/.test(l[i]); i++) bloc.push(l[i].replace(/^\s*>\s?/, ''))
      sortie.push(`<blockquote>${enLigne(bloc.join(' '))}</blockquote>`)
      continue
    }
    const bloc = [l[i++]]
    while (i < l.length && l[i].trim() && !special(l[i])) bloc.push(l[i++])
    const p = bloc.join(' ')
    const classe = /^\s*\*\*En clair/i.test(p) ? ' class="clair"' : /^\s*\*\*Ce que ça change/i.test(p) ? ' class="suite"' : ''
    sortie.push(`<p${classe}>${enLigne(p)}</p>`)
  }
  return sortie.join('\n')
}

function ecrire() {
  const titreDe = p => (p.texte.match(/^#\s+(.+)/m)?.[1] ?? p.nom.slice(3, -3)).replace(/[*`]/g, '')
  const corps = parties.map(p => `<section id="p${p.nom.slice(0, 2)}">\n${html(p.texte)}\n</section>`).join('\n')
  const sommaire = parties.map(p => `<li><a href="#p${p.nom.slice(0, 2)}">${echapper(titreDe(p))}</a></li>`).join('')
  const page = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${echapper(titreDe(parties[0]))}</title>
<style>
:root{--encre:#1c2321;--gris:#5a6461;--trait:#c9d0cd;--papier:#fff;--accent:#0b5d4e}
*{box-sizing:border-box}
body{margin:0;color:var(--encre);background:var(--papier);font:17px/1.6 Charter,"Bitstream Charter","Sitka Text",Cambria,serif}
.page{display:grid;grid-template-columns:15rem minmax(0,46rem);gap:4rem;max-width:72rem;margin:0 auto;padding:3rem 1.5rem}
nav{position:sticky;top:3rem;align-self:start;font-size:.9rem;line-height:1.4}
nav ol{margin:0;padding:0;list-style:none}nav li{border-top:1px solid var(--trait)}
nav a{display:block;padding:.55rem 0;color:var(--gris);text-decoration:none}nav a:hover{color:var(--accent)}
a{color:var(--accent);text-underline-offset:.15em;overflow-wrap:anywhere}
a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
section+section{margin-top:4.5rem;padding-top:2rem;border-top:2px solid var(--encre)}
h2{font-size:2.1rem;line-height:1.15;margin:0 0 1.2rem;text-wrap:balance}
h3{font-size:1.3rem;line-height:1.3;margin:2.2rem 0 .6rem}h4,h5{font-size:1.05rem;margin:1.6rem 0 .4rem}
p{margin:0 0 1rem}ul,ol{margin:0 0 1rem;padding-left:1.3rem}li{margin:.3rem 0}
.clair{font-size:1.2rem;line-height:1.5}
.suite{margin-top:2rem;padding:1.1rem 1.3rem;background:#e6efec}
blockquote{margin:1.2rem 0;padding-left:1.2rem;border-left:1px solid var(--encre);font-style:italic}
.tableau{overflow-x:auto;margin:1.2rem 0}
table{border-collapse:collapse;width:100%;font-size:.88rem;line-height:1.45}
th,td{text-align:left;vertical-align:top;padding:.55rem .8rem .55rem 0;border-bottom:1px solid var(--trait);min-width:5.5rem}
th{border-bottom:2px solid var(--encre)}
code,pre{font:.85em/1.5 ui-monospace,Consolas,monospace}pre{white-space:pre-wrap;border:1px solid var(--trait);padding:1rem}
.carte{margin:1.5rem 0}.carte svg{width:100%;height:auto;font:14px Charter,Cambria,serif}
.axe{stroke:var(--encre);fill:none;stroke-width:1.5}.milieu{stroke:var(--trait);fill:none;stroke-dasharray:3 5}
.autre{fill:var(--gris)}.nous{fill:var(--accent)}.nom-nous{font-weight:700;fill:var(--accent)}
@media(max-width:60rem){.page{display:block;padding:1.5rem 1.1rem}nav{position:static;margin-bottom:3rem}h2{font-size:1.7rem}}
@media print{@page{margin:18mm 16mm}body{font-size:10.5pt}.page{display:block;padding:0;max-width:none}nav{display:none}
section+section{margin-top:12mm;padding-top:6mm}section:nth-of-type(2){break-before:page;margin:0;padding:0;border:0}.suite{break-before:avoid}.carte,tr,.suite{break-inside:avoid}h2,h3,h4{break-after:avoid}
.tableau{overflow:visible}td,th{min-width:0}.suite{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
</style></head><body><div class="page"><nav aria-label="Sommaire"><ol>${sommaire}</ol></nav><main>
${corps}
</main></div></body></html>
`
  const sortie = path.join(dossier, 'dossier.html')
  fs.writeFileSync(sortie, page)
  console.log(`${sortie} : ${parties.length} partie(s). À ouvrir dans un navigateur, puis Imprimer pour un PDF.`)
}
