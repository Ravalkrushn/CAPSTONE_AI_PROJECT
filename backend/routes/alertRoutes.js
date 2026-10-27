import express from 'express';
import { getPublicAlerts } from '../controllers/alertController.js';
import authenticate from '../middleware/authenticate.js';

const router = express.Router();

router.get('/public', authenticate, getPublicAlerts);

export default router;
