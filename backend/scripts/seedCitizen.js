import 'dotenv/config'
import bcrypt from 'bcrypt'
import { connectDatabase, disconnectDatabase } from '../config/database.js'
import { User } from '../models/userModel.js'

const email = 'krushnraval.rndtechnosoft@gmail.com'.toLowerCase()
const password = 'qwaszx@12345678'

await connectDatabase()
try {
  const existing = await User.findOne({ email }).select('_id')
  if (existing) {
    console.log('Citizen already exists.')
    await User.updateOne({ email }, { password_hash: await bcrypt.hash(password, 12), role: 'CITIZEN' })
    console.log('Password and role updated just in case.')
  } else {
    await User.create({
      full_name: 'Krushn Raval',
      email,
      mobile: '9999999999',
      password_hash: await bcrypt.hash(password, 12),
      role: 'CITIZEN',
      email_verified_at: new Date(),
      is_active: true,
    })
    console.log('Citizen created.')
  }
} finally {
  await disconnectDatabase()
}
