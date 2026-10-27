import React, { useState } from 'react';
import { Save, Bell, Lock, MonitorSmartphone, Activity, ShieldAlert, CheckCircle2, AlertTriangle, Key, LogIn, Edit, Globe, Monitor } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockSessions = [
  { id: 'sess_1', device: 'Windows 11 / Chrome 118', location: 'Metropolis, NY', ip: '192.168.1.45', lastActive: 'Current Session', status: 'Active' },
  { id: 'sess_2', device: 'iPhone 14 / Safari', location: 'Metropolis, NY', ip: '198.51.100.22', lastActive: '2 days ago', status: 'Active' }
];

export default function MySettings() {
  const [activeTab, setActiveTab] = useState('preferences');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // A: Personal Preferences
  const [preferences, setPreferences] = useState({
    language: 'English',
    timezone: 'UTC',
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '24-hour',
    theme: 'System Default'
  });

  // B: Notification Preferences
  const [notifications, setNotifications] = useState({
    inApp: true,
    email: true,
    securityAlerts: true, // required
    accountActivity: true,
    predictions: false
  });

  // C: Password Form
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    newPass: '',
    confirm: ''
  });
  const [passwordError, setPasswordError] = useState('');

  const handleSavePreferences = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const handleSaveNotifications = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (passwordForm.newPass !== passwordForm.confirm) {
      setPasswordError('New passwords do not match.');
      return;
    }
    if (passwordForm.newPass.length < 8) {
      setPasswordError('Password must be at least 8 characters.');
      return;
    }
    setPasswordError('');
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      setPasswordForm({ current: '', newPass: '', confirm: '' });
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const handleRevokeSession = (id) => {
    if (window.confirm('Are you sure you want to revoke this session? The device will be logged out.')) {
      alert(`Session ${id} revoked successfully.`);
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <Link to="/admin/profile" className="breadcrumb-link"> Admin Profile</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> My Settings</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">My Settings</h1>
          <p className="page-subtitle">Manage your personal preferences, security, and account settings.</p>
        </div>
      </div>

      {showSuccess && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-success)', padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid var(--accent-success)' }}>
          <CheckCircle2 size={18} />
          <span style={{ fontWeight: 500 }}>Settings saved successfully.</span>
        </div>
      )}

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* Navigation Tabs */}
        <div className="col-span-3 dashboard-panel" style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button className={`btn ${activeTab === 'preferences' ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'flex-start', border: 'none', background: activeTab === 'preferences' ? 'var(--accent-primary)' : 'transparent', color: activeTab === 'preferences' ? 'white' : 'var(--text-primary)' }} onClick={() => setActiveTab('preferences')}>
              <Globe size={18} /> Personal Preferences
            </button>
            <button className={`btn ${activeTab === 'notifications' ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'flex-start', border: 'none', background: activeTab === 'notifications' ? 'var(--accent-primary)' : 'transparent', color: activeTab === 'notifications' ? 'white' : 'var(--text-primary)' }} onClick={() => setActiveTab('notifications')}>
              <Bell size={18} /> Notification Preferences
            </button>
            <button className={`btn ${activeTab === 'security' ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'flex-start', border: 'none', background: activeTab === 'security' ? 'var(--accent-primary)' : 'transparent', color: activeTab === 'security' ? 'white' : 'var(--text-primary)' }} onClick={() => setActiveTab('security')}>
              <Lock size={18} /> Security & Passwords
            </button>
            <button className={`btn ${activeTab === 'sessions' ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'flex-start', border: 'none', background: activeTab === 'sessions' ? 'var(--accent-primary)' : 'transparent', color: activeTab === 'sessions' ? 'white' : 'var(--text-primary)' }} onClick={() => setActiveTab('sessions')}>
              <MonitorSmartphone size={18} /> Active Sessions
            </button>
            <button className={`btn ${activeTab === 'account' ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'flex-start', border: 'none', background: activeTab === 'account' ? 'var(--accent-primary)' : 'transparent', color: activeTab === 'account' ? 'white' : 'var(--text-primary)' }} onClick={() => setActiveTab('account')}>
              <ShieldAlert size={18} /> Account Management
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="col-span-9">
          
          {/* SECTION A: Personal Preferences */}
          {activeTab === 'preferences' && (
            <form onSubmit={handleSavePreferences} className="dashboard-panel">
              <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <h3 className="panel-title" style={{ margin: 0 }}>Personal Preferences</h3>
              </div>
              <div className="panel-content" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Language</label>
                  <select className="form-select" value={preferences.language} onChange={e => setPreferences({...preferences, language: e.target.value})}>
                    <option>English</option>
                    <option>Spanish</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Time Zone</label>
                  <select className="form-select" value={preferences.timezone} onChange={e => setPreferences({...preferences, timezone: e.target.value})}>
                    <option>UTC</option>
                    <option>America/New_York</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Date Format</label>
                  <select className="form-select" value={preferences.dateFormat} onChange={e => setPreferences({...preferences, dateFormat: e.target.value})}>
                    <option>YYYY-MM-DD</option>
                    <option>MM/DD/YYYY</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Time Format</label>
                  <select className="form-select" value={preferences.timeFormat} onChange={e => setPreferences({...preferences, timeFormat: e.target.value})}>
                    <option>24-hour</option>
                    <option>12-hour</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0, gridColumn: 'span 2' }}>
                  <label className="form-label">Theme</label>
                  <select className="form-select" value={preferences.theme} onChange={e => setPreferences({...preferences, theme: e.target.value})}>
                    <option>System Default</option>
                    <option>Light Mode</option>
                    <option>Dark Mode</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Preferences'}</button>
              </div>
            </form>
          )}

          {/* SECTION B: Notification Preferences */}
          {activeTab === 'notifications' && (
            <form onSubmit={handleSaveNotifications} className="dashboard-panel">
              <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <h3 className="panel-title" style={{ margin: 0 }}>Notification Preferences</h3>
              </div>
              <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }}>
                  <div>
                    <div style={{ fontWeight: 500 }}>In-App Notifications</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Receive notifications within the dashboard</div>
                  </div>
                  <input type="checkbox" checked={notifications.inApp} onChange={e => setNotifications({...notifications, inApp: e.target.checked})} />
                </label>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }}>
                  <div>
                    <div style={{ fontWeight: 500 }}>Email Notifications</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Receive daily digests and critical alerts via email</div>
                  </div>
                  <input type="checkbox" checked={notifications.email} onChange={e => setNotifications({...notifications, email: e.target.checked})} />
                </label>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '0.5rem', background: 'var(--bg-secondary)', opacity: 0.8 }}>
                  <div>
                    <div style={{ fontWeight: 500 }}>Security Alerts</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--accent-warning)' }}>Mandatory for Admin accounts</div>
                  </div>
                  <input type="checkbox" checked={notifications.securityAlerts} disabled />
                </label>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }}>
                  <div>
                    <div style={{ fontWeight: 500 }}>Account Activity</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Get notified on new logins from unknown devices</div>
                  </div>
                  <input type="checkbox" checked={notifications.accountActivity} onChange={e => setNotifications({...notifications, accountActivity: e.target.checked})} />
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Preferences'}</button>
              </div>
            </form>
          )}

          {/* SECTION C: Security & Passwords */}
          {activeTab === 'security' && (
            <form onSubmit={handleChangePassword} className="dashboard-panel">
              <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <h3 className="panel-title" style={{ margin: 0 }}>Change Password</h3>
              </div>
              <div className="panel-content" style={{ maxWidth: '400px', marginBottom: '2rem' }}>
                {passwordError && (
                  <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-danger)', padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.875rem', marginBottom: '1rem' }}>
                    {passwordError}
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input type="password" className="form-input" required value={passwordForm.current} onChange={e => setPasswordForm({...passwordForm, current: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input type="password" className="form-input" required value={passwordForm.newPass} onChange={e => setPasswordForm({...passwordForm, newPass: e.target.value})} />
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Must be at least 8 characters.</div>
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input type="password" className="form-input" required value={passwordForm.confirm} onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-start', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? 'Updating...' : 'Update Password'}</button>
              </div>
            </form>
          )}

          {/* SECTION D: Active Sessions */}
          {activeTab === 'sessions' && (
            <div className="dashboard-panel">
              <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="panel-title" style={{ margin: 0 }}>Active Sessions & Devices</h3>
                <button className="btn btn-secondary" style={{ color: 'var(--accent-danger)' }}>Revoke All Other Sessions</button>
              </div>
              <div className="panel-content">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {mockSessions.map(sess => (
                    <div key={sess.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ color: 'var(--text-muted)' }}><Monitor size={24} /></div>
                        <div>
                          <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {sess.device} 
                            {sess.lastActive === 'Current Session' && <span className="badge success" style={{ fontSize: '0.65rem' }}>This Device</span>}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{sess.location} • {sess.ip}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last active: {sess.lastActive}</div>
                        </div>
                      </div>
                      {sess.lastActive !== 'Current Session' && (
                        <button className="btn btn-secondary" style={{ fontSize: '0.75rem' }} onClick={() => handleRevokeSession(sess.id)}>Revoke</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION F: Account Management */}
          {activeTab === 'account' && (
            <div className="dashboard-panel">
              <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <h3 className="panel-title" style={{ margin: 0, color: 'var(--accent-danger)' }}>Account Management</h3>
              </div>
              <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                
                <div style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>Email Verification</h4>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 1rem 0' }}>Your email address (admin@urbanpulse.ai) is already verified.</p>
                  <button className="btn btn-secondary" disabled>Request Verification Link</button>
                </div>

                <div style={{ padding: '1rem', border: '1px solid var(--accent-danger)', borderRadius: '0.5rem', background: 'rgba(239, 68, 68, 0.02)' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--accent-danger)' }}>Deactivate Account</h4>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 1rem 0' }}>Deactivating your account will suspend your access to UrbanPulse AI. This action requires confirmation and an administrator's approval.</p>
                  <button className="btn btn-primary" style={{ background: 'var(--accent-danger)', borderColor: 'var(--accent-danger)' }} onClick={() => window.confirm('Are you sure you want to request account deactivation?')}>
                    Request Deactivation
                  </button>
                </div>

              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
