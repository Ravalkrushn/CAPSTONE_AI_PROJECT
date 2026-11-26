import express from 'express';
import jwt from 'jsonwebtoken';
import { findById } from '../models/userModel.js';
import {
  handleWaterloggingPrediction,
  handleNlpTriage,
  getPredictionHistory,
  getPredictionMetrics,
  getZonePredictions,
  handleModelRetrain
} from '../controllers/predictionController.js';

const router = express.Router();

/**
 * Optional authentication helper: populates req.user if session cookie exists,
 * but allows public/citizen requests without blocking.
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
    // Session token invalid or expired; proceed unauthenticated
  }
  next();
};

// Waterlogging risk prediction endpoints
router.post('/waterlogging', optionalAuth, handleWaterloggingPrediction);
router.post('/predict-risk', optionalAuth, handleWaterloggingPrediction);

// NLP triage and categorization endpoints (handles all frontend service route variants)
router.post('/suggest-category', optionalAuth, handleNlpTriage);
router.post('/nlp/classify', optionalAuth, handleNlpTriage);
router.post('/nlp-triage', optionalAuth, handleNlpTriage);
router.post('/classify', optionalAuth, handleNlpTriage);

// Prediction monitoring, history and zone endpoints
router.get('/history', optionalAuth, getPredictionHistory);
router.get('/metrics', optionalAuth, getPredictionMetrics);
router.get('/zones', optionalAuth, getZonePredictions);
router.post('/retrain', optionalAuth, handleModelRetrain);

export default router;
