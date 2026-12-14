import { resetDb } from './db.js'
import { buildSeed } from './seed.js'
resetDb(buildSeed)
console.log('Database dikosongkan (hanya 4 akun demo yang tersisa).')
