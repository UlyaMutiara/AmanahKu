// Penyimpanan sederhana: seluruh data di memori + disimpan ke data/db.json (tanpa dependensi native).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const isVercel = Boolean(process.env.VERCEL)
const dir = isVercel
  ? path.join('/tmp', 'amanahku', 'data')
  : path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data')
const file = path.join(dir, 'db.json')
export let db
let timer

/** Memuat database. Bila skema berbeda (mis. data lama), file lama dicadangkan dan database baru yang kosong dibuat. */
const ensure = () => { for (const k of ['access', 'consents', 'vault', 'vaultNotes']) db[k] ??= []; return db }
export function loadDb(seed, schema) {
  fs.mkdirSync(dir, { recursive: true })
  if (fs.existsSync(file)) {
    const old = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (old.meta?.schema === schema) { db = old; return ensure() }
    fs.renameSync(file, path.join(dir, `db.lama-${Date.now()}.json`))
    console.log('Skema data berubah: database lama dicadangkan, database baru yang kosong dibuat.')
  }
  db = seed(); ensure(); fs.writeFileSync(file, JSON.stringify(db))
  return db
}
export function save() { clearTimeout(timer); timer = setTimeout(() => fs.writeFile(file, JSON.stringify(db), () => {}), 60) }
export function resetDb(seed) { fs.mkdirSync(dir, { recursive: true }); db = seed(); fs.writeFileSync(file, JSON.stringify(db)) }
