import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import { cereToken } from './autentificare.js'
import statistici from './rute/statistici.js'
import auth from './rute/auth.js'

const app = express()

app.use(cors())
app.use(express.json())

// Middleware de logare (afișează fiecare cerere în terminal)
app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

// Citirea rămâne publică
app.get('/api/destinatii', async (req, res) => {
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id',
  )
  res.json(
    randuri.map((d) => ({
      ...d,
      id: String(d.id),
      vizitat: Boolean(d.vizitat),
    })),
  )
})

// Adăugarea unei destinații (protejată)
app.post('/api/destinatii', cereToken, async (req, res) => {
  const { oras, tara, zile } = req.body

  if (
    typeof oras !== 'string' ||
    oras.trim() === '' ||
    typeof tara !== 'string' ||
    tara.trim() === '' ||
    !Number.isInteger(zile) ||
    zile < 1 ||
    zile > 30
  ) {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query(
    'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, FALSE)',
    [oras.trim(), tara.trim(), zile],
  )

  res.status(201).json({
    id: String(rezultat.insertId),
    oras: oras.trim(),
    tara: tara.trim(),
    zile,
    vizitat: false,
  })
})

// Marcarea vizitat (protejată)
app.patch('/api/destinatii/:id', cereToken, async (req, res) => {
  const { id } = req.params
  const { vizitat } = req.body

  const [rezultat] = await pool.query(
    'UPDATE destinatii SET vizitat = ? WHERE id = ?',
    [Boolean(vizitat), id],
  )

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
    [id],
  )

  const d = randuri[0]
  res.json({
    ...d,
    id: String(d.id),
    vizitat: Boolean(d.vizitat),
  })
})

// Ștergerea unei destinații (protejată)
app.delete('/api/destinatii/:id', cereToken, async (req, res) => {
  const { id } = req.params

  const [rezultat] = await pool.query(
    'DELETE FROM destinatii WHERE id = ?',
    [id],
  )

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  res.status(204).end()
})

app.use('/api/statistici', statistici)
app.use('/api/auth', auth)

// Exercițiul 1c: Ruta temporară de ecou
app.all('/api/ecou/:id', (req, res) => {
  res.json({ params: req.params, query: req.query, body: req.body })
})

const port = Number(process.env.PORT) || 3000
app.listen(port, () => {
  console.log(`API pornit pe http://localhost:${port}`)
})