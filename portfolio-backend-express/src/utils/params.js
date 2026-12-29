import { badRequest } from './httpError.js'

/** Convertit un paramètre d'URL en identifiant entier positif (sinon 400). */
export function parseId(value, label = 'Identifiant') {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1 || id > 2_147_483_647) throw badRequest(`${label} invalide.`)
  return id
}
