import { getAccounts } from './get-accounts'
import { importCsv } from './import-csv'
import { auth } from './auth'
import express from 'express'
import { z } from 'zod'
import cron from 'node-cron'
import { neonSync, Account } from './neon-sync'
import { env } from './utils/env'

const app = express()
app.disable('x-powered-by')
app.use(auth)
app.use(express.json({ type: () => true, limit: '10mb' }))

app
  .get('/:syncId/get-accounts', getAccounts)
  .post('/:syncId/import-csv', importCsv)
  .post('/neon-sync', async (req, res) => {
    try {
      const body = req.body
      const parsed = z
        .object({ account: z.enum(['personal', 'joined']).optional() })
        .safeParse(body)

      const account: Account | undefined = parsed.success
        ? parsed.data.account
        : undefined

      // Run async so the response is returned immediately
      neonSync(account).catch((err) =>
        console.error('[neon-sync] Background sync error:', err)
      )

      res.json({
        message: `Neon sync started for: ${account ?? 'both accounts'}`,
      })
    } catch (error) {
      console.error('[neon-sync] Endpoint error:', error)
      res.status(500).json({
        message: error instanceof Error ? error.message : 'Unknown Error',
      })
    }
  })

// Daily scheduled sync at 12:00 (noon), local server time
if (env.NEON_SCHEDULER_ENABLED) {
  cron.schedule('0 12 * * *', () => {
    console.log('[neon-sync] Scheduled sync triggered')
    neonSync().catch((err) =>
      console.error('[neon-sync] Scheduled sync error:', err)
    )
  })
  console.log('[neon-sync] Scheduler enabled — daily sync at 12:00')
} else {
  console.log('[neon-sync] Scheduler disabled (NEON_SCHEDULER_ENABLED=false)')
}

app.listen(8000, '0.0.0.0')
