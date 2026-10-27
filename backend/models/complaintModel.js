import mongoose from 'mongoose';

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
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  status: { type: String, enum: ['Pending', 'In Progress', 'Resolved', 'Closed'], default: 'Pending' },
  department: { type: String, default: 'General / Unassigned' },
  assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  resolution_notes: { type: String, default: '' },
  updates: [{
    text: { type: String, required: true },
    author: { type: String, default: 'System' },
    status_change: { type: String },
    date: { type: Date, default: Date.now }
  }]
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false });

complaintSchema.pre('save', async function(next) {
  if (!this.complaint_id) {
    const count = await mongoose.model('Complaint').countDocuments();
    this.complaint_id = `CMP-${10000 + count + 1}`;
  }
  next();
});

export const Complaint = mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);
