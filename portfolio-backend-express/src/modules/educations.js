import { Router } from 'express'
import { query } from '../config/db.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../utils/validate.js'
import { notFound } from '../utils/httpError.js'
import { parseId } from '../utils/params.js'

const schema = {
  period: { type: 'string', required: true, max: 50, requiredMessage: 'La période est requise.' },
  title: { type: 'string', required: true, max: 200, requiredMessage: 'Le titre est requis.' },
  school: { type: 'string', required: true, max: 200, requiredMessage: "L'établissement est requis." },
  displayOrder: { type: 'int', min: 0, max: 9999 }
}

const toEducation = (r) => ({
  id: r.id,
  period: r.period,
  title: r.title,
  school: r.school,
  displayOrder: r.display_order
})

const findOr404 = async (id) => {
  const { rows } = await query('SELECT * FROM education WHERE id = $1', [id])
  if (!rows[0]) throw notFound(`Formation introuvable avec l'id : ${id}`)
  return rows[0]
}

export const publicRouter = Router()
publicRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    // Ordre manuel d'abord, puis la période la plus récente en premier ("2024 - 2025" > "2023 - 2024").
    const { rows } = await query('SELECT * FROM education ORDER BY display_order ASC, period DESC, id DESC')
    res.json(rows.map(toEducation))
  })
)
publicRouter.get('/:id', asyncHandler(async (req, res) => res.json(toEducation(await findOr404(parseId(req.params.id))))))

export const adminRouter = Router()
adminRouter.post(
  '/',
  validate(schema),
  asyncHandler(async (req, res) => {
    const d = req.body
    const { rows } = await query(
      'INSERT INTO education (period, title, school, display_order) VALUES ($1,$2,$3,COALESCE($4,0)) RETURNING *',
      [d.period, d.title, d.school, d.displayOrder]
    )
    res.status(201).json(toEducation(rows[0]))
  })
)
adminRouter.put(
  '/:id',
  validate(schema),
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    await findOr404(id)
    const d = req.body
    const { rows } = await query(
      `UPDATE education SET period=$1, title=$2, school=$3, display_order=COALESCE($4, display_order), updated_at=NOW()
       WHERE id=$5 RETURNING *`,
      [d.period, d.title, d.school, d.displayOrder, id]
    )
    res.json(toEducation(rows[0]))
  })
)
adminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    await findOr404(id)
    await query('DELETE FROM education WHERE id = $1', [id])
    res.status(204).end()
  })
)
