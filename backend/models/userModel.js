import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  full_name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
  mobile: { type: String, required: true, trim: true, maxlength: 15 },
  password_hash: { type: String, required: true, select: false },
  role: { type: String, enum: ['SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER', 'DATA_ANALYST', 'CITIZEN'], default: 'CITIZEN' },
  avatar: { type: String, default: '' },
  city: { type: String, default: 'Ahmedabad' },
  area: { type: String, default: 'Central Zone' },
  preferences: {
    notifications: {
      complaint_status: { type: Boolean, default: true },
      complaint_resolution: { type: Boolean, default: true },
      department_progress: { type: Boolean, default: true },
      city_alerts: { type: Boolean, default: true },
      civic_announcements: { type: Boolean, default: true },
      email_alerts: { type: Boolean, default: false },
    },
    appearance: {
      theme: { type: String, enum: ['dark', 'light', 'system'], default: 'dark' },
    },
    regional: {
      language: { type: String, default: 'en' },
      dateFormat: { type: String, default: 'DD/MM/YYYY' },
      timezone: { type: String, default: 'Asia/Kolkata' },
    },
  },
  email_verified_at: { type: Date, default: null },
  is_active: { type: Boolean, default: true },
  session_version: { type: Number, default: 0, min: 0 },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false })

export const User = mongoose.models.User || mongoose.model('User', userSchema)

export async function findByEmail(email, includePassword = true) {
  let query = User.findOne({ email })
  if (includePassword) query = query.select('+password_hash')
  return query.exec()
}

export async function findById(id, includePassword = false) {
  let query = User.findById(id)
  query = includePassword
    ? query.select('+password_hash')
    : query.select('full_name email mobile role email_verified_at is_active session_version created_at updated_at avatar city area preferences')
  return query.exec()
}

export async function createUser({ fullName, email, mobile, passwordHash, city, area, avatar }) {
  return User.create({
    full_name: fullName,
    email,
    mobile,
    password_hash: passwordHash,
    city: city || 'Ahmedabad',
    area: area || 'Central Zone',
    avatar: avatar || '',
  })
}
