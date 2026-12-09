import { Router } from 'express'
import authenticate from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import {
  getProfile,
  updateProfile,
  getSettings,
  updateSettings,
  deactivateAccount,
  getAllUsers,
  createAdminUser,
  updateUserRole,
  deleteUser,
  getUserActivity,
} from '../controllers/userController.js'
import { changePassword } from '../controllers/authController.js'

const router = Router()

// Specific user profile and self-service account routes
router.get('/profile', authenticate, asyncHandler(getProfile))
router.put('/profile', authenticate, asyncHandler(updateProfile))
router.get('/settings', authenticate, asyncHandler(getSettings))
router.put('/settings', authenticate, asyncHandler(updateSettings))
router.post('/change-password', authenticate, asyncHandler(changePassword))
router.post('/deactivate', authenticate, asyncHandler(deactivateAccount))

// Admin & Officer User Management CRUD routes
router.get('/activity', authenticate, authorize('SUPER_ADMIN'), asyncHandler(getUserActivity))
router.get('/', authenticate, authorize('SUPER_ADMIN', 'CITY_OFFICER'), asyncHandler(getAllUsers))
router.post('/', authenticate, authorize('SUPER_ADMIN'), asyncHandler(createAdminUser))
router.put('/:id/role', authenticate, authorize('SUPER_ADMIN'), asyncHandler(updateUserRole))
router.delete('/:id', authenticate, authorize('SUPER_ADMIN'), asyncHandler(deleteUser))

export default router
