import { z } from 'zod'
import { parseCsvToTransactions } from './utils/parseCsv'
import { sendTransactions } from './utils/actualBudget'
import type { RequestHandler } from 'express'

const bodyCodec = z.object({
  base64Csv: z.string(),
  accountId: z.string(),
})

export const importCsv: RequestHandler<{ syncId: string }> = async (
  req,
  res
) => {
  try {
    const body = req.body
    const { accountId, base64Csv } = bodyCodec.parse(body)

    const { syncId } = req.params

    const csvData = Buffer.from(base64Csv, 'base64').toString()
    const transactions = await parseCsvToTransactions(csvData, accountId)

    await sendTransactions(syncId)({ accountId, transactions })

    res.json({ message: 'Success' })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: error instanceof Error ? error.message : 'Unknown Error',
    })
  }
}
