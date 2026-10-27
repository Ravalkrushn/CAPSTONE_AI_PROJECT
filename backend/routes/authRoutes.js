import { Router } from 'express'
import authenticate from '../middleware/authenticate.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import { changePassword, forgotPassword, login, logout, me, register, resetPassword } from '../controllers/authController.js'

const router = Router()
router.post('/register', asyncHandler(register))
router.post('/login', asyncHandler(login))
router.post('/logout', logout)
router.get('/me', authenticate, me)
router.post('/forgot-password', asyncHandler(forgotPassword))
router.post('/reset-password', asyncHandler(resetPassword))
router.post('/change-password', authenticate, asyncHandler(changePassword))
export default router
