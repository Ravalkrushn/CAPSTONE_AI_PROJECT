import express from 'express';
import {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  assignComplaint,
  addComplaintRemark
} from '../controllers/complaintController.js';
import authenticate from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = express.Router();

// Citizen routes
router.post('/', authenticate, authorize('CITIZEN', 'SUPER_ADMIN'), createComplaint);
router.get('/my', authenticate, authorize('CITIZEN'), getMyComplaints);

// Admin & Officer shared complaint routes
router.get('/', authenticate, authorize('SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER'), getAllComplaints);
router.get('/:id', authenticate, getComplaintById);
router.put('/:id/status', authenticate, authorize('SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER'), updateComplaintStatus);
router.put('/:id/assign', authenticate, authorize('SUPER_ADMIN', 'CITY_OFFICER'), assignComplaint);
router.post('/:id/remarks', authenticate, authorize('SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER'), addComplaintRemark);

export default router;
