import React, { useState } from 'react';
import { LogIn, CheckCircle2, AlertCircle, Users, Search, Filter, RefreshCw, ChevronRight, X, Monitor } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockLogins = [
  { id: 'EVT-9921', timestamp: '2026-10-10 15:45:12', user: 'admin@urbanpulse.ai', result: 'Success', method: 'Password + 2FA', ip: '192.168.1.45', device: 'Chrome / Windows', reason: '-', session: 'sess_1a2b3c4d' },
  { id: 'EVT-9920', timestamp: '2026-10-10 14:10:05', user: 'jdoe@urbanpulse.ai', result: 'Failure', method: 'Password', ip: '203.0.113.42', device: 'Safari / macOS', reason: 'Invalid Credentials', session: '-' },
  { id: 'EVT-9919', timestamp: '2026-10-10 14:08:55', user: 'jdoe@urbanpulse.ai', result: 'Failure', method: 'Password', ip: '203.0.113.42', device: 'Safari / macOS', reason: 'Invalid Credentials', session: '-' },
  { id: 'EVT-9918', timestamp: '2026-10-09 09:15:30', user: 'sarah.k@urbanpulse.ai', result: 'Success', method: 'SSO', ip: '10.0.0.55', device: 'Edge / Windows', reason: '-', session: 'sess_9z8y7x' },
  { id: 'EVT-9917', timestamp: '2026-10-09 02:30:11', user: 'unknown_user', result: 'Failure', method: 'Password', ip: '198.51.100.77', device: 'Unknown Browser', reason: 'Account Not Found', session: '-' }
];

export default function LoginHistory() {
  const [selectedLogin, setSelectedLogin] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const getResultBadge = (result) => {
    return result === 'Success' ? 'badge success' : 'badge danger';
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Security & Audit</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Login History</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Login History</h1>
          <p className="page-subtitle">Review recorded authentication attempts and session-related events.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Login Attempts</h3><LogIn size={16} className="text-primary"/></div>
          <div className="kpi-value">5,820</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Successful Logins</h3><CheckCircle2 size={16} className="text-success"/></div>
          <div className="kpi-value">5,140</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Failed Logins</h3><AlertCircle size={16} className="text-danger"/></div>
          <div className="kpi-value text-danger">680</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Unique Accounts</h3><Users size={16} className="text-primary"/></div>
          <div className="kpi-value">124</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
            <input type="text" className="form-input" placeholder="Search user or account..." style={{ paddingLeft: '2.5rem' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="form-select" style={{ width: '150px' }}>
            <option>All Results</option>
            <option>Success</option>
            <option>Failure</option>
          </select>
          <select className="form-select" style={{ width: '150px' }}>
            <option>All Methods</option>
            <option>Password</option>
            <option>Password + 2FA</option>
            <option>SSO</option>
          </select>
          <select className="form-select" style={{ width: '150px' }}>
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
          </select>
          <button className="btn btn-secondary"><Filter size={16} /> More Filters</button>
        </div>
        
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Event ID</th>
                <th>Timestamp</th>
                <th>User / Account</th>
                <th>Result</th>
                <th>Auth Method</th>
                <th>IP Address</th>
                <th>Browser / Device</th>
                <th>Failure Reason</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockLogins.map(login => (
                <tr key={login.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{login.id}</td>
                  <td>{login.timestamp}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{login.user}</td>
                  <td><span className={getResultBadge(login.result)}>{login.result}</span></td>
                  <td>{login.method}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>{login.ip}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Monitor size={14} className="text-muted" />
                      <span style={{ fontSize: '0.875rem' }}>{login.device}</span>
                    </div>
                  </td>
                  <td style={{ color: login.reason !== '-' ? 'var(--accent-danger)' : 'var(--text-muted)' }}>{login.reason}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedLogin(login)}>
                      Details <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Drawer */}
      {selectedLogin && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedLogin(null) }}>
          <div className="drawer" style={{ width: '450px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Login Event Details</h3>
              <button className="action-btn" onClick={() => setSelectedLogin(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ marginBottom: '1.5rem', background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                 <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedLogin.id}</div>
                 <h2 style={{ margin: '0.25rem 0', fontSize: '1.25rem', wordBreak: 'break-all' }}>{selectedLogin.user}</h2>
                 <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                   <span className={getResultBadge(selectedLogin.result)}>{selectedLogin.result}</span>
                   <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{selectedLogin.timestamp}</span>
                 </div>
               </div>

               <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                 <div style={{ display: 'flex', gap: '1rem' }}>
                   <div style={{ flex: 1 }}>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Authentication Method</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedLogin.method}</div>
                   </div>
                   <div style={{ flex: 1 }}>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>IP Address</label>
                     <div style={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>{selectedLogin.ip}</div>
                   </div>
                 </div>
                 
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Browser / Device (User Agent)</label>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{selectedLogin.device}</div>
                 </div>

                 {selectedLogin.result === 'Failure' && (
                   <div style={{ background: 'rgba(239, 68, 68, 0.05)', padding: '0.75rem', borderRadius: '0.25rem', borderLeft: '3px solid var(--accent-danger)' }}>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--accent-danger)' }}>Failure Reason</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedLogin.reason}</div>
                   </div>
                 )}

                 {selectedLogin.session !== '-' && (
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Session Identifier</label>
                     <div style={{ fontSize: '0.875rem', fontFamily: 'monospace', color: 'var(--text-primary)' }}>{selectedLogin.session}</div>
                   </div>
                 )}
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
