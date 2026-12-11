import { Router } from 'express'
import { anomalies, forecast, dashboardSummary } from '../controllers/analytics.controller.js'
import { authRequired } from '../middlewares/auth.middleware.js'

const router = Router()

router.use(authRequired)

router.post('/anomalies', anomalies)
router.post('/forecast', forecast)
router.post('/dashboard-summary', dashboardSummary)

export default router
