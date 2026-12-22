import type { RequestHandler } from 'express'
import * as actualBudget from './utils/actualBudget'

export const getAccounts: RequestHandler<{ syncId: string }> = async (
  req,
  res
) => {
  const { syncId } = req.params

  try {
    const accounts = await actualBudget.getAccounts(syncId)()
    res.json(accounts)
  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: error instanceof Error ? error.message : 'Unknown Error',
    })
  }
}
