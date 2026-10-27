import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  city: { type: String },
  zone: { type: String },
  status: { type: String, enum: ['Active', 'Resolved', 'Closed'], default: 'Active' },
  instructions: { type: String },
  published_at: { type: Date, default: Date.now },
  expires_at: { type: Date },
  is_public: { type: Boolean, default: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false });

export const Alert = mongoose.models.Alert || mongoose.model('Alert', alertSchema);
