import { Router } from 'express'
import { query } from '../config/db.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const adminRouter = Router()

adminRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const { rows } = await query(`
      SELECT
        (SELECT COUNT(*) FROM project)                    AS total_projects,
        (SELECT COUNT(*) FROM skill)                      AS total_skills,
        (SELECT COUNT(*) FROM experience)                 AS total_experiences,
        (SELECT COUNT(*) FROM education)                  AS total_educations,
        (SELECT COUNT(*) FROM message)                    AS total_messages,
        (SELECT COUNT(*) FROM message WHERE lu = FALSE)   AS unread_messages
    `)
    const r = rows[0]
    res.json({
      totalProjects: r.total_projects,
      totalSkills: r.total_skills,
      totalExperiences: r.total_experiences,
      totalEducations: r.total_educations,
      totalMessages: r.total_messages,
      unreadMessages: r.unread_messages
    })
  })
)
