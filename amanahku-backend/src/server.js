import express from 'express'
import cors from 'cors'
import { loadDb } from './db.js'
import { buildSeed, SCHEMA } from './seed.js'
import authRoutes from './routes/auth.js'
import profil from './routes/profil.js'
import donasi from './routes/donasi.js'
import penyaluran from './routes/penyaluran.js'
import laporan from './routes/laporan.js'
import admin from './routes/admin.js'
import privasi from './routes/privasi.js'
import { encryptAtRest } from './crypto.js'
import { applyRetention, KEBIJAKAN } from './policy.js'

loadDb(buildSeed, SCHEMA)
encryptAtRest()                                   // enkripsi data pribadi lama yang masih teks biasa
applyRetention()                                  // terapkan kebijakan retensi saat start
setInterval(applyRetention, 24 * 3600e3).unref()  // dan setiap 24 jam
const app = express()
app.set('trust proxy', true)
app.use(cors({ exposedHeaders: ['Content-Disposition'] }))
app.use(express.json())
app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'AmanahKu API' }))
app.use('/api/auth', authRoutes)
app.use('/api/profil', profil)
app.use('/api/donasi', donasi)
app.use('/api/penyaluran', penyaluran)
app.use('/api/laporan', laporan)
app.use('/api/admin', admin)
app.use('/api/privasi', privasi)
app.get('/api/kebijakan', (_req, res) => res.json(KEBIJAKAN))   // publik: ditampilkan saat mendaftar
app.use('/api', (_req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan.' }))
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.status) return res.status(err.status).json({ message: err.message })
  console.error(err); res.status(500).json({ message: 'Terjadi kesalahan pada server.' })
})
const PORT = process.env.PORT || 4000
app.listen(PORT, '0.0.0.0', () => console.log(`AmanahKu API berjalan di http://localhost:${PORT}/api`))
