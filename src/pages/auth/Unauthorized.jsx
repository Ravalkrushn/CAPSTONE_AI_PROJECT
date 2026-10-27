import { Link } from 'react-router-dom'
export default function Unauthorized() { return <main className="message-page"><p className="eyebrow">403</p><h1>Access denied</h1><p>Your account does not have permission to view this page.</p><Link className="primary-button inline-button" to="/login">Return to sign in</Link></main> }
