import app from './app.js'
import { env } from './config/env.js'
import { pool } from './config/db.js'
import { migrate } from './db/migrate.js'
import { seed } from './db/seed.js'

async function main() {
  if (env.autoMigrate) {
    await migrate()
    await seed()
  }

  const server = app.listen(env.port, () => {
    console.log(`[api] Portfolio API prête sur http://localhost:${env.port} (${env.nodeEnv})`)
  })

  // Arrêt propre : on termine les requêtes en cours puis on ferme le pool PostgreSQL.
  const shutdown = (signal) => {
    console.log(`[api] ${signal} reçu, arrêt en cours…`)
    server.close(async () => {
      await pool.end()
      process.exit(0)
    })
    setTimeout(() => process.exit(1), 10_000).unref()
  }
  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

main().catch((err) => {
  console.error('[api] Démarrage impossible :', err.message)
  process.exit(1)
})
