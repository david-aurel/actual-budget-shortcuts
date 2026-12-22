import type { RequestHandler } from 'express'
import { env } from './utils/env'

export const auth: RequestHandler = (req, res, next) => {
  const authHeader = req.get('Authorization')
  const password = env.ACTUAL_BUDGET_SERVER_PASSWORD

  if (authHeader === password) {
    return next()
  }

  res.status(401).json({ message: 'Unauthorized' })
}
