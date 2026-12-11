import { Router } from 'express'
import { list, get, create, update, remove } from '../controllers/transaction.controller.js'
import { authRequired } from '../middlewares/auth.middleware.js'

const router = Router()

router.use(authRequired)

router.get('/', list)
router.get('/:id', get)
router.post('/', create)
router.put('/:id', update)
router.delete('/:id', remove)

export default router
