import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { authRouter } from '../modules/auth.js'
import * as profile from '../modules/profile.js'
import * as skills from '../modules/skills.js'
import * as experiences from '../modules/experiences.js'
import * as educations from '../modules/educations.js'
import * as projects from '../modules/projects.js'
import * as messages from '../modules/messages.js'
import * as dashboard from '../modules/dashboard.js'

const api = Router()

// ── Public (aucune authentification) ──────────────────────
api.use('/auth', authRouter)
api.use('/profile', profile.publicRouter)
api.use('/skills', skills.publicRouter)
api.use('/experiences', experiences.publicRouter)
api.use('/educations', educations.publicRouter)
api.use('/projects', projects.publicRouter)
api.use('/messages', messages.publicRouter) // POST : formulaire de contact

// ── Admin (JWT obligatoire) ───────────────────────────────
const admin = Router()
admin.use(requireAuth)
admin.use('/dashboard', dashboard.adminRouter)
admin.use('/profile', profile.adminRouter)
admin.use('/skills', skills.adminRouter)
admin.use('/experiences', experiences.adminRouter)
admin.use('/educations', educations.adminRouter)
admin.use('/projects', projects.adminRouter)
admin.use('/messages', messages.adminRouter)
api.use('/admin', admin)

export default api
