import 'dotenv/config'
import bcrypt from 'bcrypt'
import { connectDatabase, disconnectDatabase } from '../config/database.js'
import { User } from '../models/userModel.js'

const email = 'City_Operations_Officer@gmail.com'.toLowerCase()
const password = 'qwaszx@12345678'

await connectDatabase()
try {
  const existing = await User.findOne({ email }).select('_id')
  if (existing) {
    console.log('Officer already exists.')
    await User.updateOne({ email }, { password_hash: await bcrypt.hash(password, 12), role: 'CITY_OFFICER' })
    console.log('Password updated just in case.')
  } else {
    await User.create({
      full_name: 'City Operations Officer',
      email,
      mobile: '1111111111',
      password_hash: await bcrypt.hash(password, 12),
      role: 'CITY_OFFICER',
      email_verified_at: new Date(),
      is_active: true,
    })
    console.log('Officer created.')
  }
} finally {
  await disconnectDatabase()
}
