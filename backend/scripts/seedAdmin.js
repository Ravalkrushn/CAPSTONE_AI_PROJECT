import 'dotenv/config'
import bcrypt from 'bcrypt'
import { connectDatabase, disconnectDatabase } from '../config/database.js'
import { User } from '../models/userModel.js'

const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase()
const password = String(process.env.ADMIN_PASSWORD || '')
if (!email || !password) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required in backend\\.env.')
if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters.')

await connectDatabase()
try {
  const existing = await User.findOne({ email }).select('_id')
  if (existing) {
    console.log('Administrator already exists; no password was changed.')
  } else {
    await User.create({
      full_name: 'UrbanPulse Administrator',
      email,
      mobile: '0000000000',
      password_hash: await bcrypt.hash(password, 12),
      role: 'SUPER_ADMIN',
      email_verified_at: new Date(),
      is_active: true,
    })
    console.log('Initial administrator created.')
  }
} finally {
  await disconnectDatabase()
}
