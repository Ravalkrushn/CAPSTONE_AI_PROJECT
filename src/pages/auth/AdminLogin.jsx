import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
export default function AdminLogin() {
  const { user, login } = useAuth(); const navigate = useNavigate(); const [form, setForm] = useState({ email: '', password: '', remember: false }); const [error, setError] = useState(''); const [show, setShow] = useState(false); const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/dashboard" replace />
  async function submit(event) { event.preventDefault(); setError(''); setBusy(true); try { await login(form); navigate('/dashboard', { replace: true }) } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to sign in. Check your connection and try again.') } finally { setBusy(false) } }
  return <AuthLayout title="Welcome back" subtitle="Sign in to continue to your workspace."><form onSubmit={submit} className="auth-form"><label>Email address<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label><label>Password<div className="password-wrap"><input type={show ? 'text' : 'password'} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label><div className="form-row"><label className="checkbox"><input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} /> Remember me</label><Link to="/forgot-password">Forgot password?</Link></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-button" disabled={busy}>{busy ? 'Signing in...' : <>Sign in <ArrowRight size={17} /></>}</button><p className="form-footer">New to UrbanPulse? <Link to="/signup">Create an account</Link></p></form></AuthLayout>
}
