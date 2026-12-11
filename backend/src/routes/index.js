import { Router } from 'express'
import authRoutes from './auth.routes.js'
import categoryRoutes from './category.routes.js'
import transactionRoutes from './transaction.routes.js'
import analyticsRoutes from './analytics.routes.js'
import { pool } from '../config/db.js'

const router = Router()

router.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    return res.json({ status: 'ok', db: 'up', timestamp: new Date().toISOString() })
  } catch (err) {
    return res.status(503).json({ status: 'error', db: 'down', error: err.message })
  }
})

router.use('/auth', authRoutes)
router.use('/categories', categoryRoutes)
router.use('/transactions', transactionRoutes)
router.use('/analytics', analyticsRoutes)

export default router
