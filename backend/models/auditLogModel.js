import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  event_type: {
    type: String,
    enum: ['AUDIT', 'LOGIN', 'SECURITY'],
    default: 'AUDIT',
    index: true
  },
  action: { type: String, required: true },
  actor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  actor_email: { type: String, default: 'system@urbanpulse.ai' },
  actor_role: { type: String, default: 'SYSTEM' },
  target_resource: { type: String, default: '' },
  status: { type: String, enum: ['SUCCESS', 'FAILED', 'WARNING'], default: 'SUCCESS' },
  ip_address: { type: String, default: '127.0.0.1' },
  details: { type: String, default: '' },
  created_at: { type: Date, default: Date.now, index: true }
}, { versionKey: false });

export const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
