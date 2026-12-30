import { ajouterMois } from './dates.js'

export function echeances(debut, nombre) {
  return Array.from({ length: nombre }, (_, i) => ajouterMois(debut, i + 1))
}

export function finEssai(debut) {
  return ajouterMois(debut, 1)
}
