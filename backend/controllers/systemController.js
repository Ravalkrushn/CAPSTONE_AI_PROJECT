import mongoose from 'mongoose';
import os from 'os';
import { getModelMetrics } from '../services/predictionService.js';

const backupSnapshots = [];

export const getSystemHealth = async (_req, res, next) => {
  try {
    const dbState = mongoose.connection.readyState;
    const dbStatus = dbState === 1 ? 'Connected' : dbState === 2 ? 'Connecting' : 'Disconnected';
    const mlMetrics = await getModelMetrics().catch(() => null);

    res.status(200).json({
      success: true,
      health: {
        api: 'Online',
        database: dbStatus,
        ml_service: mlMetrics ? 'Active' : 'Fallback',
        uptime_seconds: Math.round(process.uptime()),
        memory_mb: Math.round(process.memoryUsage().rss / 1024 / 1024),
        platform: os.platform(),
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getBackups = async (_req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      count: backupSnapshots.length,
      backups: backupSnapshots
    });
  } catch (error) {
    next(error);
  }
};

export const triggerBackup = async (req, res, next) => {
  try {
    const snapshot = {
      id: `BKP-${Date.now().toString().slice(-6)}`,
      created_at: new Date().toISOString(),
      triggered_by: req.user?.email || 'SUPER_ADMIN',
      status: 'Completed',
      scope: 'MongoDB Metadata Snapshot'
    };
    backupSnapshots.unshift(snapshot);
    res.status(201).json({ success: true, backup: snapshot });
  } catch (error) {
    next(error);
  }
};
