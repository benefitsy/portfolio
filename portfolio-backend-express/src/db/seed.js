import { pathToFileURL } from 'node:url'
import bcrypt from 'bcryptjs'
import { pool, query } from '../config/db.js'
import { env, DEFAULT_ADMIN_PASSWORD } from '../config/env.js'
import { DEFAULT_PROFILE, SKILLS, EXPERIENCES, EDUCATIONS, PROJECTS } from './seedData.js'

const isEmpty = async (table) => (await query(`SELECT COUNT(*) AS n FROM ${table}`)).rows[0].n === 0

/** Crée le compte admin s'il n'en existe aucun. */
async function seedAdmin() {
  if (!(await isEmpty('admin'))) return
  if (env.isProd && (!env.admin.passwordWasProvided || env.admin.password === DEFAULT_ADMIN_PASSWORD)) {
    throw new Error('Définissez ADMIN_PASSWORD (différent du mot de passe par défaut) avant le premier démarrage en production.')
  }
  const hash = await bcrypt.hash(env.admin.password, 12)
  await query(
    'INSERT INTO admin (username, password_hash, email, full_name) VALUES ($1, $2, $3, $4)',
    [env.admin.username, hash, env.admin.email, env.admin.fullName]
  )
  console.log(`[seed] Compte administrateur créé : "${env.admin.username}". Changez ce mot de passe en production.`)
}

/** Insère le contenu initial dans chaque table encore vide. */
async function seedContent() {
  const p = DEFAULT_PROFILE
  await query(
    `INSERT INTO profile (full_name, title, quote, bio, address, phone, email)
     VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (singleton) DO NOTHING`,
    [p.fullName, p.title, p.quote, p.bio, p.address, p.phone, p.email]
  )

  if (await isEmpty('skill')) {
    for (const s of SKILLS) {
      await query('INSERT INTO skill (name, category, level, display_order) VALUES ($1,$2,$3,$4)', [s.name, s.category, s.level, s.displayOrder])
    }
  }
  if (await isEmpty('experience')) {
    for (const e of EXPERIENCES) {
      await query(
        'INSERT INTO experience (role, company, start_date, end_date, description, tags) VALUES ($1,$2,$3,$4,$5,$6)',
        [e.role, e.company, e.startDate, e.endDate, e.description, e.tags]
      )
    }
  }
  if (await isEmpty('education')) {
    for (const e of EDUCATIONS) {
      await query('INSERT INTO education (period, title, school) VALUES ($1,$2,$3)', [e.period, e.title, e.school])
    }
  }
  if (await isEmpty('project')) {
    for (const pr of PROJECTS) {
      await query(
        'INSERT INTO project (title, subtitle, description, stack, features, display_order) VALUES ($1,$2,$3,$4,$5,$6)',
        [pr.title, pr.subtitle, pr.description, pr.stack, pr.features, pr.displayOrder]
      )
    }
  }
}

export async function seed() {
  await seedAdmin()
  await seedContent()
}

// Exécution directe : `npm run db:seed`
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed()
    .then(() => pool.end())
    .then(() => console.log('[seed] Terminé.'))
    .catch((err) => {
      console.error('[seed] Échec :', err.message)
      process.exit(1)
    })
}
