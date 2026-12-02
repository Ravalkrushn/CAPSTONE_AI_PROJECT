import { AuditLog } from '../models/auditLogModel.js';

export const getAuditLogs = async (req, res, next) => {
  try {
    const limit = Math.min(100, Number(req.query.limit) || 50);
    const logs = await AuditLog.find({ event_type: 'AUDIT' })
      .sort({ created_at: -1 })
      .limit(limit)
      .lean()
      .catch(() => []);
    res.status(200).json({ success: true, count: logs.length, logs });
  } catch (error) {
    next(error);
  }
};

export const getLoginHistory = async (req, res, next) => {
  try {
    const limit = Math.min(100, Number(req.query.limit) || 50);
    const logs = await AuditLog.find({ event_type: 'LOGIN' })
      .sort({ created_at: -1 })
      .limit(limit)
      .lean()
      .catch(() => []);
    res.status(200).json({ success: true, count: logs.length, logs });
  } catch (error) {
    next(error);
  }
};

export const getSecurityEvents = async (req, res, next) => {
  try {
    const limit = Math.min(100, Number(req.query.limit) || 50);
    const events = await AuditLog.find({ event_type: 'SECURITY' })
      .sort({ created_at: -1 })
      .limit(limit)
      .lean()
      .catch(() => []);
    res.status(200).json({ success: true, count: events.length, events });
  } catch (error) {
    next(error);
  }
};
