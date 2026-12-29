import { Router } from 'express'
import { query } from '../config/db.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../utils/validate.js'
import { badRequest } from '../utils/httpError.js'
import { toFileUrl, storedPath, removeStoredFile } from '../utils/files.js'
import { uploadImage, uploadCv } from '../middleware/upload.js'
import { DEFAULT_PROFILE } from '../db/seedData.js'

const schema = {
  fullName: { type: 'string', required: true, max: 150, requiredMessage: 'Le nom complet est requis.' },
  title: { type: 'string', required: true, max: 150, requiredMessage: 'Le titre est requis.' },
  quote: { type: 'string', max: 500 },
  bio: { type: 'text', max: 5000 },
  address: { type: 'string', max: 255 },
  phone: { type: 'string', max: 30 },
  email: { type: 'email', required: true, requiredMessage: "L'email est requis." },
  githubUrl: { type: 'url' },
  linkedinUrl: { type: 'url' }
}

const toProfile = (r) => ({
  id: r.id,
  fullName: r.full_name,
  title: r.title,
  quote: r.quote,
  bio: r.bio,
  address: r.address,
  phone: r.phone,
  email: r.email,
  githubUrl: r.github_url,
  linkedinUrl: r.linkedin_url,
  photoUrl: toFileUrl(r.photo_path),
  cvUrl: toFileUrl(r.cv_path)
})

/** Le profil est un singleton : on le crée avec les valeurs par défaut s'il n'existe pas encore. */
async function getOrCreate() {
  const found = await query('SELECT * FROM profile WHERE singleton = TRUE')
  if (found.rows[0]) return found.rows[0]
  const d = DEFAULT_PROFILE
  const { rows } = await query(
    `INSERT INTO profile (full_name, title, quote, bio, address, phone, email)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (singleton) DO UPDATE SET singleton = TRUE
     RETURNING *`,
    [d.fullName, d.title, d.quote, d.bio, d.address, d.phone, d.email]
  )
  return rows[0]
}

/** Remplace un fichier du profil (photo ou CV) puis supprime l'ancien. */
function replaceFile(column) {
  return asyncHandler(async (req, res) => {
    if (!req.file) throw badRequest(column === 'photo_path' ? 'Aucun fichier image fourni.' : 'Aucun fichier CV fourni.')
    const newPath = storedPath(req.file)
    try {
      const current = await getOrCreate()
      const { rows } = await query(
        `UPDATE profile SET ${column} = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
        [newPath, current.id]
      )
      await removeStoredFile(current[column])
      res.json(toProfile(rows[0]))
    } catch (err) {
      await removeStoredFile(newPath) // pas de fichier orphelin si la base échoue
      throw err
    }
  })
}

export const publicRouter = Router()
publicRouter.get('/', asyncHandler(async (_req, res) => res.json(toProfile(await getOrCreate()))))

export const adminRouter = Router()
adminRouter.put(
  '/',
  validate(schema),
  asyncHandler(async (req, res) => {
    const d = req.body
    const current = await getOrCreate()
    const { rows } = await query(
      `UPDATE profile SET full_name=$1, title=$2, quote=$3, bio=$4, address=$5, phone=$6,
         email=$7, github_url=$8, linkedin_url=$9, updated_at=NOW()
       WHERE id=$10 RETURNING *`,
      [d.fullName, d.title, d.quote, d.bio, d.address, d.phone, d.email, d.githubUrl, d.linkedinUrl, current.id]
    )
    res.json(toProfile(rows[0]))
  })
)
adminRouter.post('/photo', uploadImage.single('file'), replaceFile('photo_path'))
adminRouter.post('/cv', uploadCv.single('file'), replaceFile('cv_path'))
