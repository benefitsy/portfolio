/** URL de base de l'API (relative en dev grâce au proxy Vite, absolue en production si définie). */
export const API_URL = import.meta.env.VITE_API_URL || '/api'

/** Origine de l'API, utile pour les fichiers (/api/files/...) quand l'API est sur un autre domaine. */
export const API_ORIGIN = /^https?:\/\//.test(API_URL) ? new URL(API_URL).origin : ''

/** Transforme un chemin renvoyé par l'API ("/api/files/…") en URL utilisable dans <img src> ou <a href>. */
export const assetUrl = (path) => {
  if (!path) return null
  return /^https?:\/\//.test(path) ? path : `${API_ORIGIN}${path}`
}
