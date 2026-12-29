import { Router } from 'express'
import { query } from '../config/db.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../utils/validate.js'
import { badRequest, notFound } from '../utils/httpError.js'
import { parseId } from '../utils/params.js'
import { toList } from '../utils/csv.js'
import { parsePaging, toPage } from '../utils/pagination.js'
import { toFileUrl, storedPath, removeStoredFile } from '../utils/files.js'
import { uploadImage } from '../middleware/upload.js'

const schema = {
  title: { type: 'string', required: true, max: 150, requiredMessage: 'Le titre est requis.' },
  subtitle: { type: 'string', max: 200 },
  description: { type: 'text', max: 5000 },
  stack: { type: 'csv', max: 500 },
  features: { type: 'csv', max: 5000 },
  githubUrl: { type: 'url' },
  demoUrl: { type: 'url' },
  displayOrder: { type: 'int', min: 0, max: 9999 }
}

const toImage = (r) => ({ id: r.id, imageUrl: toFileUrl(r.image_path), displayOrder: r.display_order })

const toProject = (r, images = []) => ({
  id: r.id,
  title: r.title,
  subtitle: r.subtitle,
  description: r.description,
  stack: toList(r.stack),
  features: toList(r.features),
  githubUrl: r.github_url,
  demoUrl: r.demo_url,
  displayOrder: r.display_order,
  images: images.map(toImage)
})

/** Charge les images de plusieurs projets en une seule requête (évite le N+1). */
async function withImages(projectRows) {
  if (projectRows.length === 0) return []
  const { rows } = await query(
    'SELECT * FROM project_image WHERE project_id = ANY($1::int[]) ORDER BY display_order, id',
    [projectRows.map((p) => p.id)]
  )
  const byProject = new Map()
  for (const image of rows) {
    if (!byProject.has(image.project_id)) byProject.set(image.project_id, [])
    byProject.get(image.project_id).push(image)
  }
  return projectRows.map((p) => toProject(p, byProject.get(p.id) || []))
}

const findOr404 = async (id) => {
  const { rows } = await query('SELECT * FROM project WHERE id = $1', [id])
  if (!rows[0]) throw notFound(`Projet introuvable avec l'id : ${id}`)
  return rows[0]
}

const getProject = async (id) => (await withImages([await findOr404(id)]))[0]

// ───────────── Public ─────────────
export const publicRouter = Router()

publicRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const { rows } = await query('SELECT * FROM project ORDER BY display_order ASC, id DESC')
    res.json(await withImages(rows))
  })
)

// Recherche paginée : /api/projects/search?keyword=react&page=0&size=9
publicRouter.get(
  '/search',
  asyncHandler(async (req, res) => {
    const paging = parsePaging(req.query, { defaultSize: 9, maxSize: 50 })
    const keyword = String(req.query.keyword || '').trim()
    const pattern = `%${keyword.replace(/[\\%_]/g, '\\$&')}%`
    const where = keyword ? 'WHERE title ILIKE $1 OR description ILIKE $1 OR stack ILIKE $1' : ''
    const params = keyword ? [pattern] : []

    const count = await query(`SELECT COUNT(*) AS n FROM project ${where}`, params)
    const { rows } = await query(
      `SELECT * FROM project ${where} ORDER BY display_order ASC, id DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, paging.size, paging.offset]
    )
    res.json(toPage(await withImages(rows), count.rows[0].n, paging))
  })
)

publicRouter.get('/:id', asyncHandler(async (req, res) => res.json(await getProject(parseId(req.params.id)))))

// ───────────── Admin ─────────────
export const adminRouter = Router()

adminRouter.post(
  '/',
  validate(schema),
  asyncHandler(async (req, res) => {
    const d = req.body
    const { rows } = await query(
      `INSERT INTO project (title, subtitle, description, stack, features, github_url, demo_url, display_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,COALESCE($8,0)) RETURNING *`,
      [d.title, d.subtitle, d.description, d.stack, d.features, d.githubUrl, d.demoUrl, d.displayOrder]
    )
    res.status(201).json(toProject(rows[0]))
  })
)

adminRouter.put(
  '/:id',
  validate(schema),
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    await findOr404(id)
    const d = req.body
    await query(
      `UPDATE project SET title=$1, subtitle=$2, description=$3, stack=$4, features=$5, github_url=$6,
         demo_url=$7, display_order=COALESCE($8, display_order), updated_at=NOW()
       WHERE id=$9`,
      [d.title, d.subtitle, d.description, d.stack, d.features, d.githubUrl, d.demoUrl, d.displayOrder, id]
    )
    res.json(await getProject(id))
  })
)

adminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    await findOr404(id)
    const { rows: images } = await query('SELECT image_path FROM project_image WHERE project_id = $1', [id])
    await query('DELETE FROM project WHERE id = $1', [id]) // les lignes project_image partent en cascade
    await Promise.all(images.map((img) => removeStoredFile(img.image_path)))
    res.status(204).end()
  })
)

// Vérifie le projet AVANT de recevoir le fichier : pas d'upload inutile si l'id est faux.
const ensureProject = asyncHandler(async (req, _res, next) => {
  await findOr404(parseId(req.params.id))
  next()
})

adminRouter.post(
  '/:id/images',
  ensureProject,
  uploadImage.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw badRequest('Aucun fichier image fourni.')
    const id = parseId(req.params.id)
    const imagePath = storedPath(req.file)
    try {
      await query(
        `INSERT INTO project_image (project_id, image_path, display_order)
         VALUES ($1, $2, (SELECT COALESCE(MAX(display_order) + 1, 0) FROM project_image WHERE project_id = $1))`,
        [id, imagePath]
      )
    } catch (err) {
      await removeStoredFile(imagePath)
      throw err
    }
    res.status(201).json(await getProject(id))
  })
)

adminRouter.delete(
  '/:id/images/:imageId',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    const imageId = parseId(req.params.imageId, 'Identifiant d’image')
    const { rows } = await query(
      'DELETE FROM project_image WHERE id = $1 AND project_id = $2 RETURNING image_path',
      [imageId, id]
    )
    if (!rows[0]) throw notFound(`Image introuvable avec l'id : ${imageId}`)
    await removeStoredFile(rows[0].image_path)
    res.status(204).end()
  })
)
