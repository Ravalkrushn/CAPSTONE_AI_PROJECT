import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import { createUser, findByEmail, findById } from '../models/userModel.js'
import { PasswordReset } from '../models/passwordResetModel.js'
import { AuditLog } from '../models/auditLogModel.js'
import { validatePassword, validateRegistration } from '../utils/validators.js'

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  maxAge: 1000 * 60 * 60 * 8,
}

export function publicUser(user) {
  return {
    id: user._id.toString(),
    fullName: user.full_name,
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    emailVerifiedAt: user.email_verified_at,
    createdAt: user.created_at,
    avatar: user.avatar || '',
    city: user.city || '',
    area: user.area || '',
    preferences: user.preferences || {
      notifications: {
        complaint_status: true,
        complaint_resolution: true,
        department_progress: true,
        city_alerts: true,
        civic_announcements: true,
        email_alerts: false,
      },
      appearance: {
        theme: 'dark',
      },
      regional: {
        language: 'en',
        dateFormat: 'DD/MM/YYYY',
        timezone: 'Asia/Kolkata',
      },
    },
  }
}

function issueSession(response, user) {
  const token = jwt.sign(
    { sub: user._id.toString(), sessionVersion: user.session_version || 0 },
    process.env.JWT_SECRET,
    { expiresIn: '8h' },
  )
  response.cookie('urbanpulse_session', token, cookieOptions)
}

export async function register(request, response) {
  const errors = validateRegistration(request.body)
  if (Object.keys(errors).length) return response.status(422).json({ success: false, errors })

  const email = request.body.email.trim().toLowerCase()
  if (await findByEmail(email, false)) {
    return response.status(409).json({ success: false, message: 'An account with that email already exists.' })
  }

  const user = await createUser({
    fullName: request.body.fullName.trim(),
    email,
    mobile: request.body.mobile,
    passwordHash: await bcrypt.hash(request.body.password, 12),
  })
  response.status(201).json({ success: true, user: publicUser(user) })
}

export async function login(request, response) {
  const email = String(request.body.email || '').trim().toLowerCase()
  const ip = request.ip || request.headers['x-forwarded-for'] || '127.0.0.1'
  const user = await findByEmail(email)
  if (!user || !(await bcrypt.compare(String(request.body.password || ''), user.password_hash))) {
    AuditLog.create({ event_type: 'LOGIN', action: 'LOGIN_FAILED', actor_email: email || 'unknown', status: 'FAILED', ip_address: ip }).catch(() => {})
    AuditLog.create({ event_type: 'SECURITY', action: 'FAILED_LOGIN_ATTEMPT', actor_email: email || 'unknown', status: 'WARNING', ip_address: ip }).catch(() => {})
    return response.status(401).json({ success: false, message: 'Invalid email or password.' })
  }
  if (!user.is_active) return response.status(403).json({ success: false, message: 'This account is disabled.' })

  AuditLog.create({ event_type: 'LOGIN', action: 'USER_LOGIN', actor_id: user._id, actor_email: user.email, actor_role: user.role, status: 'SUCCESS', ip_address: ip }).catch(() => {})
  AuditLog.create({ event_type: 'AUDIT', action: 'SESSION_ISSUED', actor_id: user._id, actor_email: user.email, actor_role: user.role, status: 'SUCCESS', ip_address: ip }).catch(() => {})
  issueSession(response, user)
  response.json({ success: true, user: publicUser(user) })
}

export function logout(_request, response) {
  response.clearCookie('urbanpulse_session', cookieOptions)
  response.status(204).end()
}

export function me(request, response) {
  response.json({ success: true, user: publicUser(request.user) })
}

export async function changePassword(request, response) {
  const { currentPassword, newPassword } = request.body
  if (!validatePassword(newPassword)) {
    return response.status(422).json({ success: false, message: 'New password does not meet complexity requirements.' })
  }

  const user = await findByEmail(request.user.email)
  if (!user || !(await bcrypt.compare(currentPassword, user.password_hash))) {
    return response.status(401).json({ success: false, message: 'Current password is incorrect.' })
  }

  user.password_hash = await bcrypt.hash(newPassword, 12)
  user.session_version += 1
  await user.save()
  issueSession(response, user)
  response.json({ success: true, message: 'Password changed successfully.' })
}

export async function forgotPassword(request, response) {
  const email = String(request.body.email || '').trim().toLowerCase()
  const user = email ? await findByEmail(email, false) : null

  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex')
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')
    await PasswordReset.updateMany({ user_id: user._id, used_at: null }, { $set: { used_at: new Date() } })
    await PasswordReset.create({
      user_id: user._id,
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 30 * 60 * 1000),
    })
    if (process.env.NODE_ENV !== 'production') response.setHeader('X-Development-Reset-Token', rawToken)
  }

  response.json({ success: true, message: 'If an account exists for that email, a reset link has been sent.' })
}

export async function resetPassword(request, response) {
  const { token, password, confirmPassword } = request.body
  if (!token || password !== confirmPassword || !validatePassword(password)) {
    return response.status(422).json({ success: false, message: 'Invalid password reset details.' })
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
  const reset = await PasswordReset.findOne({
    token_hash: tokenHash,
    used_at: null,
    expires_at: { $gt: new Date() },
  })
  if (!reset) return response.status(400).json({ success: false, message: 'This reset link is invalid or expired.' })

  const user = await findById(reset.user_id, true)
  if (!user) return response.status(400).json({ success: false, message: 'This reset link is invalid or expired.' })
  user.password_hash = await bcrypt.hash(password, 12)
  user.session_version += 1
  await user.save()
  reset.used_at = new Date()
  await reset.save()
  await PasswordReset.updateMany({ user_id: user._id, used_at: null }, { $set: { used_at: new Date() } })
  response.json({ success: true, message: 'Password reset successfully.' })
}
