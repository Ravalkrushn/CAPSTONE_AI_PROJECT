import express from 'express';
import authenticate from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { getAuditLogs, getLoginHistory, getSecurityEvents } from '../controllers/securityController.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('SUPER_ADMIN'));

router.get('/audit-logs', getAuditLogs);
router.get('/login-history', getLoginHistory);
router.get('/events', getSecurityEvents);

export default router;
