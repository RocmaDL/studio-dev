import express from 'express'
import { pool } from './db.js'
import { payer } from './paiement.js'

export const commandes = express.Router()

commandes.get('/commandes/:id', connecte, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM commandes WHERE id = $1', [req.params.id])
  res.json(rows[0])
})

commandes.get('/commandes', connecte, async (req, res) => {
  const tri = req.query.tri || 'creee_le'
  const { rows } = await pool.query(`SELECT * FROM commandes WHERE client_id = $1 ORDER BY ${tri}`, [req.client.id])
  for (const c of rows) {
    c.lignes = (await pool.query('SELECT * FROM lignes WHERE commande_id = $1', [c.id])).rows
  }
  res.json(rows)
})

commandes.post('/commandes/:id/paiement', connecte, async (req, res) => {
  const { montant, carte } = req.body
  const { rows } = await pool.query('SELECT * FROM commandes WHERE id = $1 AND client_id = $2', [req.params.id, req.client.id])
  if (!rows[0]) return res.status(404).json({ erreur: 'introuvable' })
  if (rows[0].payee) return res.status(409).json({ erreur: 'déjà payée' })
  try {
    await payer(carte, montant)
    await pool.query('UPDATE commandes SET payee = true WHERE id = $1', [req.params.id])
  } catch (e) {
    console.log('paiement', e)
  }
  res.json({ ok: true })
})

function connecte(req, res, next) {
  if (!req.client) return res.status(401).end()
  next()
}
