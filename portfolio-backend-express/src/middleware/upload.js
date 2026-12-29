import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import multer from 'multer'
import { env } from '../config/env.js'
import { badRequest } from '../utils/httpError.js'

/** Crée un uploader multer limité à certaines extensions et types MIME. */
function createUploader({ subDir, extensions, mimeTypes, label }) {
  const directory = path.join(env.uploadDir, subDir)
  fs.mkdirSync(directory, { recursive: true })

  return multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, directory),
      // Nom aléatoire : jamais celui du client (évite collisions et chemins piégés).
      filename: (_req, file, cb) =>
        cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
    }),
    limits: { fileSize: env.maxUploadMb * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => {
      const extension = path.extname(file.originalname).toLowerCase()
      if (!extensions.has(extension) || !mimeTypes.has(file.mimetype)) {
        return cb(badRequest(`Format non supporté. ${label}`))
      }
      return cb(null, true)
    }
  })
}

export const uploadImage = createUploader({
  subDir: 'images',
  extensions: new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']),
  mimeTypes: new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  label: 'Formats acceptés : JPG, PNG, WEBP, GIF.'
})

export const uploadCv = createUploader({
  subDir: 'cv',
  extensions: new Set(['.pdf']),
  mimeTypes: new Set(['application/pdf']),
  label: 'Le CV doit être un fichier PDF.'
})
