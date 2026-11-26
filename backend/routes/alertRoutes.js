import express from 'express';
import {
  getPublicAlerts,
  getAllAlerts,
  createAlert,
  updateAlertStatus
} from '../controllers/alertController.js';
import authenticate from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = express.Router();

// Publicly accessible alerts (with active session token)
router.get('/public', authenticate, getPublicAlerts);

// Municipal Alerts CRUD endpoints
router.get('/', authenticate, getAllAlerts);
router.post('/', authenticate, authorize('SUPER_ADMIN', 'CITY_OFFICER'), createAlert);
router.patch('/:id/status', authenticate, authorize('SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER'), updateAlertStatus);

export default router;
