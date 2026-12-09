import express from 'express';
import authenticate from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { getDataSources, getDataQuality, getDataSync } from '../controllers/dataController.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('SUPER_ADMIN', 'DATA_ANALYST'));

router.get('/sources', getDataSources);
router.get('/quality', getDataQuality);
router.get('/sync', getDataSync);

export default router;
