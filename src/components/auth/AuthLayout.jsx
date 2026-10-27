import { Activity, ShieldCheck } from 'lucide-react'
import '../../styles/auth/auth.css'
export default function AuthLayout({ title, subtitle, children }) {
  return <div className="auth-shell"><aside className="auth-brand"><div className="brand-mark"><Activity size={24} /></div><p className="eyebrow">URBANPULSE AI</p><h2>Predict the city.<br /><span>Improve every day.</span></h2><p className="brand-copy">AI-powered urban intelligence for safer, smarter, more resilient communities.</p><div className="trust"><ShieldCheck size={18} /> Secure, role-based access</div></aside><section className="auth-panel"><div className="auth-card"><p className="eyebrow mobile-brand">URBANPULSE AI</p><h1>{title}</h1><p className="subtitle">{subtitle}</p>{children}</div></section></div>
}
