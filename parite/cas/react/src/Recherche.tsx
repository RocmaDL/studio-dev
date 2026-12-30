import { useEffect, useState } from 'react'

type Produit = { id: string; nom: string; prix: number; description: string }

export function Recherche({ categorie, onChoix }: { categorie: string; onChoix: (p: Produit) => void }) {
  const [texte, setTexte] = useState('')
  const [produits, setProduits] = useState<Produit[]>([])
  const [filtres, setFiltres] = useState<Produit[]>([])
  const [secondes, setSecondes] = useState(0)

  useEffect(() => {
    fetch(`/api/produits?categorie=${categorie}&q=${texte}`)
      .then(r => r.json())
      .then(setProduits)
  }, [categorie, texte])

  useEffect(() => {
    setFiltres(produits.filter(p => p.prix > 0))
  }, [produits])

  useEffect(() => {
    setInterval(() => setSecondes(secondes + 1), 1000)
  }, [])

  return (
    <section>
      <input placeholder="Chercher" value={texte} onChange={e => setTexte(e.target.value)} />
      <p>Page ouverte depuis {secondes} s</p>
      {filtres.length && <p>{filtres.length} produits</p>}
      <ul>
        {filtres.map((p, i) => (
          <li key={i} onClick={() => onChoix(p)}>
            <input type="checkbox" /> {p.nom}
            <div dangerouslySetInnerHTML={{ __html: p.description }} />
          </li>
        ))}
      </ul>
    </section>
  )
}
