import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import { query } from '../config/db.js'
import { env } from '../config/env.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { validate } from '../utils/validate.js'
import { HttpError } from '../utils/httpError.js'

// Hash factice : on compare toujours un mot de passe, même si l'utilisateur n'existe pas,
// pour que le temps de réponse ne révèle pas quels noms d'utilisateur existent.
const DUMMY_HASH = bcrypt.hashSync('dummy-password', 12)

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 1000 : 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(new HttpError(429, 'Trop de tentatives. Réessayez dans quelques minutes.', { error: 'Trop de requêtes' }))
})

const loginSchema = {
  username: { type: 'string', required: true, max: 50, requiredMessage: "Le nom d'utilisateur est requis." },
  password: { type: 'string', required: true, max: 200, requiredMessage: 'Le mot de passe est requis.' }
}

export const authRouter = Router()

authRouter.post(
  '/login',
  loginLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { username, password } = req.body
    const { rows } = await query('SELECT * FROM admin WHERE username = $1', [username])
    const admin = rows[0]

    const valid = await bcrypt.compare(password, admin ? admin.password_hash : DUMMY_HASH)
    if (!admin || !admin.enabled || !valid) {
      throw new HttpError(401, "Nom d'utilisateur ou mot de passe incorrect.", { error: 'Identifiants invalides' })
    }

    const token = jwt.sign({ username: admin.username }, env.jwtSecret, {
      algorithm: 'HS256',
      subject: String(admin.id),
      expiresIn: env.jwtExpiresIn
    })
    const { iat, exp } = jwt.decode(token)

    res.json({
      token,
      tokenType: 'Bearer',
      expiresInMs: (exp - iat) * 1000,
      username: admin.username,
      email: admin.email,
      fullName: admin.full_name
    })
  })
)
