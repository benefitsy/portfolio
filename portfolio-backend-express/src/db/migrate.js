import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { pool } from '../config/db.js'

const schemaFile = path.join(path.dirname(fileURLToPath(import.meta.url)), 'schema.sql')

/** Applique schema.sql (idempotent). */
export async function migrate() {
  await pool.query(await fs.readFile(schemaFile, 'utf8'))
  console.log('[db] Schéma à jour.')
}

// Exécution directe : `npm run db:migrate`
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  migrate()
    .then(() => pool.end())
    .catch((err) => {
      console.error('[db] Migration impossible :', err.message)
      process.exit(1)
    })
}
