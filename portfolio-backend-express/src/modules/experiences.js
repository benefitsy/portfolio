import { Router } from 'express'
import { query } from '../config/db.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../utils/validate.js'
import { notFound, validationError } from '../utils/httpError.js'
import { parseId } from '../utils/params.js'
import { toList } from '../utils/csv.js'

const schema = {
  role: { type: 'string', required: true, max: 150, requiredMessage: 'Le rôle est requis.' },
  company: { type: 'string', required: true, max: 200, requiredMessage: "L'entreprise est requise." },
  startDate: { type: 'date' },
  endDate: { type: 'date' },
  description: { type: 'text', max: 5000 },
  tags: { type: 'csv', max: 500 },
  displayOrder: { type: 'int', min: 0, max: 9999 }
}

const toExperience = (r) => ({
  id: r.id,
  role: r.role,
  company: r.company,
  startDate: r.start_date,
  endDate: r.end_date,
  description: r.description,
  tags: toList(r.tags),
  displayOrder: r.display_order
})

const checkDates = ({ startDate, endDate }) => {
  if (startDate && endDate && startDate > endDate) {
    throw validationError({ endDate: 'La date de fin doit être après la date de début.' })
  }
}

const findOr404 = async (id) => {
  const { rows } = await query('SELECT * FROM experience WHERE id = $1', [id])
  if (!rows[0]) throw notFound(`Expérience introuvable avec l'id : ${id}`)
  return rows[0]
}

export const publicRouter = Router()
publicRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const { rows } = await query('SELECT * FROM experience ORDER BY start_date DESC NULLS LAST, id DESC')
    res.json(rows.map(toExperience))
  })
)
publicRouter.get('/:id', asyncHandler(async (req, res) => res.json(toExperience(await findOr404(parseId(req.params.id))))))

export const adminRouter = Router()
adminRouter.post(
  '/',
  validate(schema),
  asyncHandler(async (req, res) => {
    const d = req.body
    checkDates(d)
    const { rows } = await query(
      `INSERT INTO experience (role, company, start_date, end_date, description, tags, display_order)
       VALUES ($1,$2,$3,$4,$5,$6,COALESCE($7,0)) RETURNING *`,
      [d.role, d.company, d.startDate, d.endDate, d.description, d.tags, d.displayOrder]
    )
    res.status(201).json(toExperience(rows[0]))
  })
)
adminRouter.put(
  '/:id',
  validate(schema),
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    await findOr404(id)
    const d = req.body
    checkDates(d)
    const { rows } = await query(
      `UPDATE experience SET role=$1, company=$2, start_date=$3, end_date=$4, description=$5, tags=$6,
         display_order=COALESCE($7, display_order), updated_at=NOW()
       WHERE id=$8 RETURNING *`,
      [d.role, d.company, d.startDate, d.endDate, d.description, d.tags, d.displayOrder, id]
    )
    res.json(toExperience(rows[0]))
  })
)
adminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    await findOr404(id)
    await query('DELETE FROM experience WHERE id = $1', [id])
    res.status(204).end()
  })
)
