import express from 'express';
import authenticate from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { getSystemHealth, getBackups, triggerBackup } from '../controllers/systemController.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('SUPER_ADMIN'));

router.get('/health', getSystemHealth);
router.get('/backups', getBackups);
router.post('/backups', triggerBackup);

export default router;
