import mongoose from 'mongoose';

const normalizePriority = (val) => {
  if (!val) return 'Medium';
  const s = String(val).trim().toLowerCase();
  if (s === 'critical') return 'Critical';
  if (s === 'high') return 'High';
  if (s === 'low') return 'Low';
  return 'Medium';
};

const normalizeStatus = (val) => {
  if (!val) return 'Pending';
  const s = String(val).trim().toLowerCase();
  if (s === 'in progress' || s === 'in_progress') return 'In Progress';
  if (s === 'resolved') return 'Resolved';
  if (s === 'closed') return 'Closed';
  return 'Pending';
};

const complaintSchema = new mongoose.Schema({
  complaint_id: { type: String, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  city: { type: String },
  zone: { type: String },
  location: { type: String, required: true },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  priority: { 
    type: String, 
    enum: ['Low', 'Medium', 'High', 'Critical', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'low', 'medium', 'high', 'critical'], 
    default: 'Medium',
    set: normalizePriority
  },
  status: { 
    type: String, 
    enum: ['Pending', 'In Progress', 'Resolved', 'Closed', 'PENDING', 'IN PROGRESS', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'], 
    default: 'Pending',
    set: normalizeStatus
  },
  department: { type: String, default: 'General / Unassigned' },
  assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  photo_url: { type: String, default: null },
  resolution_notes: { type: String, default: '' },
  updates: [{
    text: { type: String, required: true },
    author: { type: String, default: 'System' },
    status_change: { type: String },
    date: { type: Date, default: Date.now }
  }]
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false });

complaintSchema.pre('validate', function() {
  if (this.priority) {
    this.priority = normalizePriority(this.priority);
  }
  if (this.status) {
    this.status = normalizeStatus(this.status);
  }
});

complaintSchema.pre('save', async function() {
  if (!this.complaint_id) {
    const count = await mongoose.model('Complaint').countDocuments();
    this.complaint_id = `CMP-${10000 + count + 1}`;
  }
});

export const Complaint = mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);
