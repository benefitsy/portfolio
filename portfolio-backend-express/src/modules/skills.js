import { Router } from 'express'
import { query } from '../config/db.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../utils/validate.js'
import { notFound } from '../utils/httpError.js'
import { parseId } from '../utils/params.js'

const schema = {
  name: { type: 'string', required: true, max: 100, requiredMessage: 'Le nom de la compétence est requis.' },
  category: {
    type: 'enum',
    values: ['FRONTEND', 'BACKEND', 'DATABASE', 'TOOLS'],
    required: true,
    requiredMessage: 'La catégorie est requise.'
  },
  level: { type: 'int', required: true, min: 0, max: 100, requiredMessage: 'Le niveau est requis.' },
  displayOrder: { type: 'int', min: 0, max: 9999 }
}

const toSkill = (r) => ({
  id: r.id,
  name: r.name,
  category: r.category,
  level: r.level,
  displayOrder: r.display_order
})

const findOr404 = async (id) => {
  const { rows } = await query('SELECT * FROM skill WHERE id = $1', [id])
  if (!rows[0]) throw notFound(`Compétence introuvable avec l'id : ${id}`)
  return rows[0]
}

export const publicRouter = Router()
publicRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const { rows } = await query('SELECT * FROM skill ORDER BY category, display_order, id')
    res.json(rows.map(toSkill))
  })
)
publicRouter.get('/:id', asyncHandler(async (req, res) => res.json(toSkill(await findOr404(parseId(req.params.id))))))

export const adminRouter = Router()
adminRouter.post(
  '/',
  validate(schema),
  asyncHandler(async (req, res) => {
    const d = req.body
    const { rows } = await query(
      'INSERT INTO skill (name, category, level, display_order) VALUES ($1,$2,$3,COALESCE($4,0)) RETURNING *',
      [d.name, d.category, d.level, d.displayOrder]
    )
    res.status(201).json(toSkill(rows[0]))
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
      `UPDATE skill SET name=$1, category=$2, level=$3, display_order=COALESCE($4, display_order), updated_at=NOW()
       WHERE id=$5 RETURNING *`,
      [d.name, d.category, d.level, d.displayOrder, id]
    )
    res.json(toSkill(rows[0]))
  })
)
adminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    await findOr404(id)
    await query('DELETE FROM skill WHERE id = $1', [id])
    res.status(204).end()
  })
)
