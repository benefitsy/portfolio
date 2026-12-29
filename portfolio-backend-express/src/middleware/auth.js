import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { query } from '../config/db.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { unauthorized } from '../utils/httpError.js'

/** Exige un JWT valide (en-tête Authorization: Bearer …) et un compte admin actif. */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.get('authorization') || '').split(' ')
  if (scheme !== 'Bearer' || !token) throw unauthorized()

  let payload
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] })
  } catch {
    throw unauthorized()
  }

  const { rows } = await query(
    'SELECT id, username, email, full_name, enabled FROM admin WHERE id = $1',
    [payload.sub]
  )
  if (!rows[0] || !rows[0].enabled) throw unauthorized()

  req.admin = rows[0]
  next()
})
