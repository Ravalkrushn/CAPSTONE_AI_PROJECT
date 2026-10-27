export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const mobilePattern = /^[6-9]\d{9}$/

export function validateRegistration(body) {
  const errors = {}
  const fullName = String(body.fullName || '').trim()
  const email = String(body.email || '').trim().toLowerCase()
  const mobile = String(body.mobile || '').trim()
  const password = String(body.password || '')
  if (!/^[A-Za-z][A-Za-z ]{1,99}$/.test(fullName)) errors.fullName = 'Enter a valid name using letters and spaces.'
  if (!emailPattern.test(email)) errors.email = 'Enter a valid email address.'
  if (!mobilePattern.test(mobile)) errors.mobile = 'Enter a valid 10-digit Indian mobile number.'
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Use at least 8 characters with uppercase, lowercase, and a number.'
  }
  if (body.password !== body.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  if (body.acceptTerms !== true) errors.acceptTerms = 'Accept the terms to continue.'
  return errors
}

export function validatePassword(password) {
  return typeof password === 'string' && password.length >= 8 && /[A-Z]/.test(password) &&
    /[a-z]/.test(password) && /\d/.test(password)
}
