import jwt from 'jsonwebtoken'
import { db } from './db.js'

const SECRET = process.env.JWT_SECRET || 'amanahku-dev-secret'
export const signToken = (u) => jwt.sign({ id: u.id, role: u.role }, SECRET, { expiresIn: '7d' })
export const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, title: u.title })

/** Middleware: wajib login, dan (opsional) hanya untuk peran tertentu. */
export const auth = (...roles) => (req, res, next) => {
  try {
    const p = jwt.verify((req.headers.authorization || '').slice(7), SECRET)
    const u = db.users.find((x) => x.id === p.id)
    if (!u || u.status !== 'Aktif') return res.status(401).json({ message: 'Sesi tidak valid. Silakan masuk kembali.' })
    if (roles.length && !roles.includes(u.role)) return res.status(403).json({ message: 'Peran Anda tidak memiliki akses ke layar ini.' })
    req.user = u
    next()
  } catch { res.status(401).json({ message: 'Sesi berakhir. Silakan masuk kembali.' }) }
}
