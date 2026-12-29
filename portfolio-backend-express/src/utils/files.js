import fs from 'node:fs/promises'
import path from 'node:path'
import { env } from '../config/env.js'

/** Chemin relatif stocké en base ("images/x.png") → URL publique. */
export const toFileUrl = (relativePath) => (relativePath ? `/api/files/${relativePath}` : null)

/** Chemin relatif (séparateur "/") d'un fichier tout juste enregistré par multer. */
export const storedPath = (file) =>
  file ? path.relative(env.uploadDir, file.path).split(path.sep).join('/') : null

/** Supprime un fichier uploadé, sans jamais sortir du dossier d'upload. */
export async function removeStoredFile(relativePath) {
  if (!relativePath) return
  const full = path.resolve(env.uploadDir, relativePath)
  if (!full.startsWith(env.uploadDir + path.sep)) return
  try {
    await fs.unlink(full)
  } catch (err) {
    if (err.code !== 'ENOENT') console.warn(`[files] Suppression impossible (${relativePath}) : ${err.message}`)
  }
}
