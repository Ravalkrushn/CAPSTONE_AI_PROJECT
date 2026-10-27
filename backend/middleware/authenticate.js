import jwt from 'jsonwebtoken'
import { findById } from '../models/userModel.js'

export default async function authenticate(request, response, next) {
  const token = request.cookies?.urbanpulse_session
  if (!token) return response.status(401).json({ success: false, message: 'Authentication required.' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await findById(payload.sub)
    if (!user || !user.is_active || user.session_version !== payload.sessionVersion) {
      return response.status(401).json({ success: false, message: 'Session expired.' })
    }
    request.user = user
    next()
  } catch {
    response.status(401).json({ success: false, message: 'Session expired.' })
  }
}
