import bcrypt from 'bcrypt'
import { User, findById } from '../models/userModel.js'
import { Complaint } from '../models/complaintModel.js'
import { AuditLog } from '../models/auditLogModel.js'
import { buildUrbanPulseEmail, sendEmail } from '../services/emailService.js'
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

/**
 * GET /api/users
 * Fetches all registered users (excluding password_hash), sorted newest first,
 * with optional ?role= and ?search= query filters.
 * Protected: SUPER_ADMIN, CITY_OFFICER
 */
export async function getAllUsers(request, response) {
  const { role, search, page = 1, limit = 50 } = request.query
  const filter = {}

  if (role) {
    const cleanRole = String(role).trim().toUpperCase().replace(/[\s-]/g, '_')
    filter.role = cleanRole
  }

  if (search) {
    const searchRegex = new RegExp(String(search).trim(), 'i')
    filter.$or = [
      { full_name: searchRegex },
      { email: searchRegex },
      { mobile: searchRegex },
      { area: searchRegex },
      { city: searchRegex }
    ]
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1)
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 50))
  const skip = (pageNum - 1) * limitNum

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter)
      .select('full_name email mobile role city area avatar is_active email_verified_at session_version created_at updated_at')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNum)
  ])

  const formattedUsers = users.map(user => ({
    _id: user._id,
    id: user._id.toString(),
    full_name: user.full_name,
    fullName: user.full_name,
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    city: user.city || 'Ahmedabad',
    area: user.area || 'Central Zone',
    avatar: user.avatar || '',
    is_active: user.is_active,
    isActive: user.is_active,
    status: user.is_active ? 'Active' : 'Suspended',
    email_verified_at: user.email_verified_at,
    verified: Boolean(user.email_verified_at),
    session_version: user.session_version,
    created_at: user.created_at,
    createdAt: user.created_at,
    updated_at: user.updated_at
  }))

  response.json({
    success: true,
    count: formattedUsers.length,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1,
    users: formattedUsers
  })
}

/**
 * POST /api/users
 * Creates a new user with bcrypt password hashing and role assignment.
 * Protected: SUPER_ADMIN
 */
export async function createAdminUser(request, response) {
  const body = request.body || {}
  const fullName = body.full_name || body.fullName || body.name || ''
  const email = body.email || ''
  const mobile = body.mobile || body.phone || ''
  const password = body.password || 'UrbanPulse@2026'
  const role = body.role || 'CITIZEN'
  const city = body.city || 'Ahmedabad'
  const area = body.area || 'Central Zone'
  const is_active = body.is_active !== undefined ? body.is_active : (body.isActive !== undefined ? body.isActive : true)

  if (!fullName.trim() || !email.trim()) {
    return response.status(400).json({
      success: false,
      message: 'Full name and email are required.'
    })
  }

  const cleanEmail = email.toLowerCase().trim()
  const existingUser = await User.findOne({ email: cleanEmail })
  if (existingUser) {
    return response.status(409).json({
      success: false,
      message: 'A user with this email address already exists.'
    })
  }

  const validRoles = ['SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER', 'DATA_ANALYST', 'CITIZEN']
  const cleanRole = String(role).trim().toUpperCase().replace(/[\s-]/g, '_')
  const normalizedRole = validRoles.includes(cleanRole) ? cleanRole : 'CITIZEN'

  const passwordHash = await bcrypt.hash(password, 10)

  const newUser = await User.create({
    full_name: fullName.trim(),
    email: cleanEmail,
    mobile: (mobile || '0000000000').trim(),
    password_hash: passwordHash,
    role: normalizedRole,
    city: city.trim(),
    area: area.trim(),
    is_active: Boolean(is_active),
    email_verified_at: new Date()
  })

  if (body.sendInvite !== false) {
    sendEmail({
      to: newUser.email,
      subject: '[UrbanPulse AI] Welcome to UrbanPulse AI',
      html: buildUrbanPulseEmail({
        title: 'Your UrbanPulse AI Account is Ready',
        status: 'Active',
        greeting: `Hello ${newUser.full_name},`,
        message: 'An administrator has created your UrbanPulse AI account. You can now sign in to access your role-based dashboard.',
        details: [
          { label: 'Email', value: newUser.email },
          { label: 'Assigned Role', value: newUser.role },
          { label: 'City / Zone', value: `${newUser.city} (${newUser.area})` }
        ],
        ctaText: 'Sign In Now',
        ctaUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login`
      })
    }).catch(() => {})
  }

  response.status(201).json({
    success: true,
    message: 'User created successfully.',
    user: {
      _id: newUser._id,
      id: newUser._id.toString(),
      full_name: newUser.full_name,
      fullName: newUser.full_name,
      email: newUser.email,
      mobile: newUser.mobile,
      role: newUser.role,
      city: newUser.city,
      area: newUser.area,
      is_active: newUser.is_active,
      isActive: newUser.is_active,
      created_at: newUser.created_at
    }
  })
}

/**
 * PUT /api/users/:id/role
 * Updates a user's role, area, and active status while incrementing session_version.
 * Protected: SUPER_ADMIN
 */
export async function updateUserRole(request, response) {
  const { id } = request.params
  const body = request.body || {}

  const user = await User.findById(id)
  if (!user) {
    return response.status(404).json({
      success: false,
      message: 'User not found.'
    })
  }

  if (body.role !== undefined) {
    const cleanRole = String(body.role).trim().toUpperCase().replace(/[\s-]/g, '_')
    const validRoles = ['SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER', 'DATA_ANALYST', 'CITIZEN']
    if (validRoles.includes(cleanRole)) {
      user.role = cleanRole
    }
  }

  if (body.area !== undefined) {
    user.area = String(body.area).trim().slice(0, 100)
  }

  if (body.city !== undefined) {
    user.city = String(body.city).trim().slice(0, 100)
  }

  if (body.is_active !== undefined || body.isActive !== undefined || body.status !== undefined) {
    if (body.status === 'Suspended' || body.status === 'Inactive') {
      user.is_active = false
    } else if (body.status === 'Active') {
      user.is_active = true
    } else {
      user.is_active = Boolean(body.is_active !== undefined ? body.is_active : body.isActive)
    }
  }

  // Invalidate any active session tokens for this user
  user.session_version = (user.session_version || 0) + 1
  await user.save()

  response.json({
    success: true,
    message: 'User role and account status updated successfully.',
    user: {
      _id: user._id,
      id: user._id.toString(),
      full_name: user.full_name,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      city: user.city,
      area: user.area,
      is_active: user.is_active,
      isActive: user.is_active,
      session_version: user.session_version,
      updated_at: user.updated_at
    }
  })
}

/**
 * DELETE /api/users/:id
 * Deletes a user account, preventing self-deletion of the current admin.
 * Protected: SUPER_ADMIN
 */
export async function deleteUser(request, response) {
  const { id } = request.params

  if (request.user?._id && request.user._id.toString() === id) {
    return response.status(400).json({
      success: false,
      message: 'You cannot delete your own admin account.'
    })
  }

  const user = await User.findById(id)
  if (!user) {
    return response.status(404).json({
      success: false,
      message: 'User not found.'
    })
  }

  await User.findByIdAndDelete(id)

  response.json({
    success: true,
    message: 'User deleted successfully.'
  })
}

export async function getUserActivity(request, response) {
  const limit = Math.min(100, Number(request.query.limit) || 50)
  const activities = await AuditLog.find()
    .sort({ created_at: -1 })
    .limit(limit)
    .lean()
    .catch(() => [])
  response.json({ success: true, count: activities.length, activities })
}
