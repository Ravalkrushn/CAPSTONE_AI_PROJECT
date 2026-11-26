import mongoose from 'mongoose';

const systemSettingSchema = new mongoose.Schema(
  {
    platform_name: {
      type: String,
      default: 'UrbanPulse AI',
      trim: true
    },
    city: {
      type: String,
      default: 'Ahmedabad',
      trim: true
    },
    maintenance_mode: {
      type: Boolean,
      default: false
    },
    auto_triage_enabled: {
      type: Boolean,
      default: true
    },
    sla_hours_critical: {
      type: Number,
      default: 4
    },
    sla_hours_high: {
      type: Number,
      default: 12
    },
    email_alerts_enabled: {
      type: Boolean,
      default: true
    },
    updated_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false
  }
);

export const SystemSetting =
  mongoose.models.SystemSetting || mongoose.model('SystemSetting', systemSettingSchema);
export default SystemSetting;

