import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { env } from './config/env.js'
import { query } from './config/db.js'
import routes from './routes/index.js'
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js'
import { asyncHandler } from './utils/asyncHandler.js'

const app = express()

app.disable('x-powered-by')
if (env.trustProxy) app.set('trust proxy', 1)

// Les images/PDF sont chargés depuis le site React (autre origine) : on autorise la lecture cross-origin.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin: env.corsOrigins }))
if (!env.isTest) app.use(morgan(env.isProd ? 'combined' : 'dev'))
app.use(express.json({ limit: '100kb' }))

app.use(
  '/api',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: env.isTest ? 100_000 : 600, standardHeaders: 'draft-7', legacyHeaders: false })
)

app.get(
  '/api/health',
  asyncHandler(async (_req, res) => {
    await query('SELECT 1')
    res.json({ status: 'ok', uptime: Math.round(process.uptime()) })
  })
)

// Fichiers uploadés (photo, CV, images de projets) : GET /api/files/images/<uuid>.png
app.use('/api/files', express.static(env.uploadDir, { index: false, dotfiles: 'deny', maxAge: '1d' }))

app.use('/api', routes)
app.use('/api', notFoundHandler)
app.use(errorHandler)

export default app
