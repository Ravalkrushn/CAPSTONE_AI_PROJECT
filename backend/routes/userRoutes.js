import { Router } from 'express'
import authenticate from '../middleware/authenticate.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import {
  getProfile,
  updateProfile,
  getSettings,
  updateSettings,
  deactivateAccount,
} from '../controllers/userController.js'
import { changePassword } from '../controllers/authController.js'

const router = Router()

router.get('/profile', authenticate, asyncHandler(getProfile))
router.put('/profile', authenticate, asyncHandler(updateProfile))
router.get('/settings', authenticate, asyncHandler(getSettings))
router.put('/settings', authenticate, asyncHandler(updateSettings))
router.post('/change-password', authenticate, asyncHandler(changePassword))
router.post('/deactivate', authenticate, asyncHandler(deactivateAccount))

export default router
