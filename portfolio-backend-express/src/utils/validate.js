import { validationError } from './httpError.js'
import { normalizeCsv } from './csv.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL_RE = /^https?:\/\/[^\s]+$/i

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** Retourne un message d'erreur, ou null si la valeur respecte la règle. */
function check(rule, value) {
  switch (rule.type) {
    case 'string':
    case 'text':
    case 'csv': {
      if (typeof value !== 'string') return 'Doit être du texte.'
      if (rule.min && value.length < rule.min) return rule.minMessage || `Minimum ${rule.min} caractères.`
      if (rule.max && value.length > rule.max) return `Maximum ${rule.max} caractères.`
      return null
    }
    case 'email':
      if (typeof value !== 'string' || !EMAIL_RE.test(value)) return "Format d'email invalide."
      return value.length > 150 ? 'Maximum 150 caractères.' : null
    case 'url':
      if (typeof value !== 'string' || !URL_RE.test(value)) return "Le lien doit commencer par http:// ou https://."
      return value.length > 255 ? 'Maximum 255 caractères.' : null
    case 'int': {
      const n = Number(value)
      if (!Number.isInteger(n)) return 'Doit être un nombre entier.'
      if (rule.min !== undefined && n < rule.min) return `Le minimum est ${rule.min}.`
      if (rule.max !== undefined && n > rule.max) return `Le maximum est ${rule.max}.`
      return null
    }
    case 'enum':
      return rule.values.includes(value) ? null : `Valeur autorisée : ${rule.values.join(', ')}.`
    case 'date':
      return typeof value === 'string' && isRealDate(value) ? null : 'Date invalide (format AAAA-MM-JJ).'
    default:
      return null
  }
}

/**
 * Valide et nettoie `input` selon `schema`.
 * Champ optionnel vide → null. Retourne { data, errors } (errors vide si tout est valide).
 */
export function validateData(schema, input = {}) {
  const data = {}
  const errors = {}

  for (const [field, rule] of Object.entries(schema)) {
    let value = input?.[field]
    if (typeof value === 'string') value = value.trim()
    if (rule.type === 'csv' && Array.isArray(value)) value = value.map(String).join(',')

    if (value === undefined || value === null || value === '') {
      if (rule.required) errors[field] = rule.requiredMessage || 'Ce champ est requis.'
      else data[field] = null
      continue
    }

    const message = check(rule, value)
    if (message) {
      errors[field] = message
      continue
    }

    if (rule.type === 'int') data[field] = Number(value)
    else if (rule.type === 'csv') data[field] = normalizeCsv(value)
    else data[field] = value
  }

  return { data, errors }
}

/** Middleware Express : remplace req.body par les données validées, sinon répond 400. */
export const validate = (schema) => (req, _res, next) => {
  const { data, errors } = validateData(schema, req.body)
  if (Object.keys(errors).length > 0) return next(validationError(errors))
  req.body = data
  return next()
}
