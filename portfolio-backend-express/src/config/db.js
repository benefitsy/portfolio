import pg from 'pg'
import { env } from './env.js'

// DATE → chaîne 'YYYY-MM-DD' (évite les décalages de fuseau horaire d'un objet Date).
pg.types.setTypeParser(1082, (value) => value)
// BIGINT (COUNT(*)) → nombre JavaScript.
pg.types.setTypeParser(20, (value) => parseInt(value, 10))

const connection = env.db.url
  ? { connectionString: env.db.url }
  : { host: env.db.host, port: env.db.port, database: env.db.name, user: env.db.user, password: env.db.password }

export const pool = new pg.Pool({
  ...connection,
  ssl: env.db.ssl ? { rejectUnauthorized: env.db.rejectUnauthorized } : undefined,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000
})

pool.on('error', (err) => console.error('[db] Erreur sur un client inactif :', err.message))

export const query = (text, params) => pool.query(text, params)
