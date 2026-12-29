import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { query } from '../config/db.js'
import { env } from '../config/env.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../utils/validate.js'
import { HttpError, notFound } from '../utils/httpError.js'
import { parseId } from '../utils/params.js'
import { parsePaging, toPage } from '../utils/pagination.js'

const schema = {
  nom: { type: 'string', required: true, max: 150, requiredMessage: 'Le nom est requis.' },
  email: { type: 'email', required: true, requiredMessage: "L'email est requis." },
  sujet: { type: 'string', required: true, max: 200, requiredMessage: 'Le sujet est requis.' },
  message: {
    type: 'text',
    required: true,
    min: 10,
    max: 5000,
    minMessage: 'Le message doit contenir au moins 10 caractères.',
    requiredMessage: 'Le message est requis.'
  }
}

const toMessage = (r) => ({
  id: r.id,
  nom: r.nom,
  email: r.email,
  sujet: r.sujet,
  message: r.message,
  lu: r.lu,
  createdAt: r.created_at
})

const findOr404 = async (id) => {
  const { rows } = await query('SELECT * FROM message WHERE id = $1', [id])
  if (!rows[0]) throw notFound(`Message introuvable avec l'id : ${id}`)
  return rows[0]
}

// Anti-spam du formulaire de contact : 8 messages par heure et par adresse IP.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: env.isTest ? 1000 : 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(new HttpError(429, 'Trop de messages envoyés. Réessayez plus tard.', { error: 'Trop de requêtes' }))
})

export const publicRouter = Router()
publicRouter.post(
  '/',
  contactLimiter,
  validate(schema),
  asyncHandler(async (req, res) => {
    const d = req.body
    const { rows } = await query(
      'INSERT INTO message (nom, email, sujet, message) VALUES ($1,$2,$3,$4) RETURNING *',
      [d.nom, d.email, d.sujet, d.message]
    )
    res.status(201).json(toMessage(rows[0]))
  })
)

export const adminRouter = Router()

adminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const paging = parsePaging(req.query, { defaultSize: 10, maxSize: 50 })
    const filter = req.query.lu === 'true' ? true : req.query.lu === 'false' ? false : null
    const where = filter === null ? '' : 'WHERE lu = $1'
    const params = filter === null ? [] : [filter]

    const count = await query(`SELECT COUNT(*) AS n FROM message ${where}`, params)
    const { rows } = await query(
      `SELECT * FROM message ${where} ORDER BY created_at DESC, id DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, paging.size, paging.offset]
    )
    res.json(toPage(rows.map(toMessage), count.rows[0].n, paging))
  })
)

adminRouter.get('/:id', asyncHandler(async (req, res) => res.json(toMessage(await findOr404(parseId(req.params.id))))))

adminRouter.patch(
  '/:id/read',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    await findOr404(id)
    const { rows } = await query('UPDATE message SET lu = TRUE WHERE id = $1 RETURNING *', [id])
    res.json(toMessage(rows[0]))
  })
)

adminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    await findOr404(id)
    await query('DELETE FROM message WHERE id = $1', [id])
    res.status(204).end()
  })
)
