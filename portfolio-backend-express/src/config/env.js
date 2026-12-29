import 'dotenv/config'
import path from 'node:path'

const nodeEnv = process.env.NODE_ENV || 'development'
const isProd = nodeEnv === 'production'

/** Clé JWT : obligatoire (32 caractères min.) en production, valeur de démo sinon. */
function resolveJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (isProd && (!secret || secret.length < 32)) {
    throw new Error('JWT_SECRET est obligatoire en production (32 caractères minimum).')
  }
  return secret || 'dev-only-secret-change-me-dev-only-secret'
}

export const DEFAULT_ADMIN_PASSWORD = 'ChangeMe123!'

export const env = {
  nodeEnv,
  isProd,
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT) || 8080,
  trustProxy: process.env.TRUST_PROXY === 'true',
  corsOrigins: (process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  db: {
    url: process.env.DATABASE_URL || null,
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    name: process.env.DB_NAME || 'portfolio_db',
    user: process.env.DB_USER || 'portfolio_user',
    password: process.env.DB_PASSWORD || 'Andreo1217',
    ssl: process.env.DB_SSL === 'true',
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
  },
  jwtSecret: resolveJwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  uploadDir: path.resolve(process.env.UPLOAD_DIR || 'uploads'),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB) || 10,
  autoMigrate: process.env.AUTO_MIGRATE !== 'false',
  admin: {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'Andreo',
    email: process.env.ADMIN_EMAIL || 'randriantinaandreo@gmail.com',
    fullName: 'RANDRIANTINA Benefitsy Andréo',
    passwordWasProvided: Boolean(process.env.ADMIN_PASSWORD)
  }
}
