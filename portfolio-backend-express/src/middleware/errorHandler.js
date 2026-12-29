import { HttpError } from '../utils/httpError.js'
import { env } from '../config/env.js'

/** 404 pour toute route /api inconnue. */
export const notFoundHandler = (req, _res, next) => {
  next(new HttpError(404, `Route introuvable : ${req.method} ${req.originalUrl}`, { error: 'Route introuvable' }))
}

/** Convertit n'importe quelle erreur en réponse JSON uniforme. */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let status = 500
  let error = 'Erreur interne'
  let message = 'Une erreur inattendue est survenue. Veuillez réessayer plus tard.'
  let fieldErrors

  if (err instanceof HttpError) {
    ;({ status, message, fieldErrors } = err)
    error = err.error || error
  } else if (err.type === 'entity.parse.failed') {
    status = 400
    error = 'Requête invalide'
    message = 'Le corps de la requête n’est pas un JSON valide.'
  } else if (err.type === 'entity.too.large') {
    status = 413
    error = 'Requête trop volumineuse'
    message = 'Le corps de la requête dépasse la taille autorisée.'
  } else if (err.name === 'MulterError') {
    status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    error = status === 413 ? 'Fichier trop volumineux' : 'Fichier invalide'
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `La taille maximale autorisée est de ${env.maxUploadMb} Mo.`
        : 'Le fichier envoyé est invalide.'
  } else if (err.code === '23505') {
    status = 409
    error = 'Conflit'
    message = 'Cette valeur existe déjà.'
  }

  if (status >= 500) console.error(`[erreur] ${req.method} ${req.originalUrl}`, err)

  res.status(status).json({
    timestamp: new Date().toISOString(),
    status,
    error,
    message,
    path: req.originalUrl,
    ...(fieldErrors ? { fieldErrors } : {})
  })
}
