/** Erreur applicative convertie en réponse JSON par le middleware errorHandler. */
export class HttpError extends Error {
  constructor(status, message, { error, fieldErrors } = {}) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.error = error
    this.fieldErrors = fieldErrors
  }
}

export const badRequest = (message = 'Requête invalide.', fieldErrors) =>
  new HttpError(400, message, { error: 'Requête invalide', fieldErrors })

export const validationError = (fieldErrors) =>
  new HttpError(400, 'Un ou plusieurs champs sont invalides.', { error: 'Erreur de validation', fieldErrors })

export const unauthorized = (message = 'Authentification requise ou token invalide/expiré.') =>
  new HttpError(401, message, { error: 'Non authentifié' })

export const notFound = (message = 'Ressource introuvable.') =>
  new HttpError(404, message, { error: 'Ressource introuvable' })
