import express from 'express'
import { pool } from './db.js'

export const app = express()
app.use(express.json())

app.get('/cours', async (_req, res) => {
  const { rows } = await pool.query('SELECT id, titre, prix_centimes FROM cours ORDER BY titre')
  res.json(rows)
})
