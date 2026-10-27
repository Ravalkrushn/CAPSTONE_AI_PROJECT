import { Link } from 'react-router-dom'
export default function SessionExpired() { return <main className="message-page"><p className="eyebrow">SESSION</p><h1>Your session has expired</h1><p>Sign in again to securely continue.</p><Link className="primary-button inline-button" to="/login">Sign in</Link></main> }
