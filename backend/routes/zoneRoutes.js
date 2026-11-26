import express from 'express';
import { getZones, getZoneById, updateZoneRisk } from '../controllers/zoneController.js';
import authenticate from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = express.Router();

// Public / Authenticated read routes
router.get('/', getZones);
router.get('/:id', getZoneById);

// Admin & Officer protected update route
router.patch('/:id/risk', authenticate, authorize('SUPER_ADMIN', 'CITY_OFFICER'), updateZoneRisk);

export default router;
