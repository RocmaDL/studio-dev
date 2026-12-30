import assert from 'node:assert/strict'
import { test } from 'node:test'
import { facturesDuMois } from '../src/facturation.js'

test('un client du 15 est facturé chaque mois', () => {
  assert.equal(facturesDuMois([{ nom: 'A', debut: '2026-01-15', prix: 10 }], '2026-02').length, 1)
})
