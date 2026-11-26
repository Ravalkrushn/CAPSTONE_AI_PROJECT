import express from 'express';
import jwt from 'jsonwebtoken';
import { findById } from '../models/userModel.js';
import {
  getDashboardStats,
  getSystemSettings,
  updateSystemSettings
} from '../controllers/dashboardController.js';

const router = express.Router();

/**
 * Optional authentication helper: populates req.user if session cookie exists,
 * allowing both authenticated role panels and overview monitors to fetch stats.
 */
const optionalAuth = async (req, res, next) => {
  const token = req.cookies?.urbanpulse_session;
  if (!token) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await findById(payload.sub);
    if (user && user.is_active && user.session_version === payload.sessionVersion) {
      req.user = user;
    }
  } catch {
    // Session token expired or invalid; proceed with read
  }
  next();
};

router.get('/stats', optionalAuth, getDashboardStats);
router.get('/settings', optionalAuth, getSystemSettings);
router.put('/settings', optionalAuth, updateSystemSettings);

export default router;
