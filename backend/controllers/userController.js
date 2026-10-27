import bcrypt from 'bcrypt'
import { findById } from '../models/userModel.js'
import { Complaint } from '../models/complaintModel.js'
import { publicUser } from './authController.js'
import { mobilePattern } from '../utils/validators.js'

export async function getProfile(request, response) {
  const user = await findById(request.user._id)
  if (!user || !user.is_active) {
    return response.status(404).json({ success: false, message: 'User not found or account inactive.' })
  }

  // Calculate citizen civic stats
  const [totalComplaints, pendingComplaints, inProgressComplaints, resolvedComplaints] = await Promise.all([
    Complaint.countDocuments({ user: user._id }),
    Complaint.countDocuments({ user: user._id, status: 'Pending' }),
    Complaint.countDocuments({ user: user._id, status: 'In Progress' }),
    Complaint.countDocuments({ user: user._id, status: 'Resolved' }),
  ])

  response.json({
    success: true,
    user: publicUser(user),
    stats: {
      totalComplaints,
      pendingComplaints,
      inProgressComplaints,
      resolvedComplaints,
    },
  })
}

export async function updateProfile(request, response) {
  const user = await findById(request.user._id)
  if (!user || !user.is_active) {
    return response.status(404).json({ success: false, message: 'User not found or account inactive.' })
  }

  const { fullName, mobile, city, area, avatar } = request.body
  const errors = {}

  if (fullName !== undefined) {
    const trimmedName = String(fullName).trim()
    if (!/^[A-Za-z][A-Za-z ]{1,99}$/.test(trimmedName)) {
      errors.fullName = 'Full name must contain 2-100 characters and contain only letters and spaces.'
    } else {
      user.full_name = trimmedName
    }
  }

  if (mobile !== undefined) {
    const trimmedMobile = String(mobile).trim()
    if (!mobilePattern.test(trimmedMobile)) {
      errors.mobile = 'Mobile number must be a valid 10-digit Indian number.'
    } else {
      user.mobile = trimmedMobile
    }
  }

  if (city !== undefined) {
    user.city = String(city).trim().slice(0, 100) || 'Ahmedabad'
  }

  if (area !== undefined) {
    user.area = String(area).trim().slice(0, 100) || 'Central Zone'
  }

  if (avatar !== undefined) {
    user.avatar = String(avatar).trim().slice(0, 500)
  }

  if (Object.keys(errors).length > 0) {
    return response.status(422).json({ success: false, errors })
  }

  await user.save()

  response.json({
    success: true,
    message: 'Profile updated successfully.',
    user: publicUser(user),
  })
}

export async function getSettings(request, response) {
  const user = await findById(request.user._id)
  if (!user) {
    return response.status(404).json({ success: false, message: 'User not found.' })
  }

  const defaults = {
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
  }

  const preferences = user.preferences ? {
    notifications: { ...defaults.notifications, ...(user.preferences.notifications || {}) },
    appearance: { ...defaults.appearance, ...(user.preferences.appearance || {}) },
    regional: { ...defaults.regional, ...(user.preferences.regional || {}) },
  } : defaults

  response.json({
    success: true,
    preferences,
  })
}

export async function updateSettings(request, response) {
  const user = await findById(request.user._id)
  if (!user) {
    return response.status(404).json({ success: false, message: 'User not found.' })
  }

  const { notifications, appearance, regional } = request.body

  if (!user.preferences) {
    user.preferences = {}
  }

  if (notifications && typeof notifications === 'object') {
    user.preferences.notifications = {
      ...(user.preferences.notifications || {}),
      complaint_status: notifications.complaint_status !== undefined ? Boolean(notifications.complaint_status) : true,
      complaint_resolution: notifications.complaint_resolution !== undefined ? Boolean(notifications.complaint_resolution) : true,
      department_progress: notifications.department_progress !== undefined ? Boolean(notifications.department_progress) : true,
      city_alerts: notifications.city_alerts !== undefined ? Boolean(notifications.city_alerts) : true,
      civic_announcements: notifications.civic_announcements !== undefined ? Boolean(notifications.civic_announcements) : true,
      email_alerts: notifications.email_alerts !== undefined ? Boolean(notifications.email_alerts) : false,
    }
  }

  if (appearance && typeof appearance === 'object') {
    const validThemes = ['dark', 'light', 'system']
    const theme = validThemes.includes(appearance.theme) ? appearance.theme : 'dark'
    user.preferences.appearance = {
      ...(user.preferences.appearance || {}),
      theme,
    }
  }

  if (regional && typeof regional === 'object') {
    user.preferences.regional = {
      ...(user.preferences.regional || {}),
      language: regional.language ? String(regional.language).slice(0, 10) : 'en',
      dateFormat: regional.dateFormat ? String(regional.dateFormat).slice(0, 20) : 'DD/MM/YYYY',
      timezone: regional.timezone ? String(regional.timezone).slice(0, 50) : 'Asia/Kolkata',
    }
  }

  user.markModified('preferences')
  await user.save()

  response.json({
    success: true,
    message: 'Settings saved successfully.',
    preferences: user.preferences,
  })
}

export async function deactivateAccount(request, response) {
  const { password } = request.body
  if (!password) {
    return response.status(400).json({ success: false, message: 'Current password is required to deactivate your account.' })
  }

  const user = await findById(request.user._id, true)
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return response.status(401).json({ success: false, message: 'Incorrect password. Deactivation cancelled.' })
  }

  user.is_active = false
  user.session_version += 1
  await user.save()

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  }
  response.clearCookie('urbanpulse_session', cookieOptions)

  response.json({
    success: true,
    message: 'Your account has been deactivated successfully.',
  })
}
