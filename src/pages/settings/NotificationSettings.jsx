import React, { useState } from 'react';
import { Save, BellRing, Mail, MessageSquare, Globe, Send, CheckCircle2, AlertTriangle, AlertCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotificationSettings() {
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [lastSaved, setLastSaved] = useState('2026-10-10 12:05:00');
  const [showSuccess, setShowSuccess] = useState(false);
  
  const [channels, setChannels] = useState({
    inApp: { enabled: true, priority: 'All' },
    email: { enabled: true, recipients: 'admin_group@urbanpulse.ai' },
    sms: { enabled: false }, // Pretend SMS is not configured
    webhook: { enabled: true, url: 'https://api.external-monitor.com/webhook' }
  });

  const [preferences, setPreferences] = useState({
    criticalRisk: { inApp: true, email: true, sms: false },
    highAlert: { inApp: true, email: true, sms: false },
    newComplaint: { inApp: true, email: false, sms: false },
    jobFailed: { inApp: true, email: true, sms: false }
  });

  const [rules, setRules] = useState({
    minSeverity: 'Medium',
    quietHoursStart: '22:00',
    quietHoursEnd: '06:00',
    quietTimezone: 'UTC',
    digestFrequency: 'Daily'
  });

  const handleChangeChannel = (channel, field, value) => {
    setChannels(prev => ({ ...prev, [channel]: { ...prev[channel], [field]: value } }));
    setIsDirty(true);
    setShowSuccess(false);
  };

  const handleChangePref = (event, channel, value) => {
    setPreferences(prev => ({ ...prev, [event]: { ...prev[event], [channel]: value } }));
    setIsDirty(true);
    setShowSuccess(false);
  };

  const handleChangeRule = (e) => {
    setRules(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setIsDirty(true);
    setShowSuccess(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setIsDirty(false);
      setShowSuccess(true);
      const now = new Date();
      setLastSaved(now.toISOString().replace('T', ' ').substring(0, 19));
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const handleTestNotification = () => {
    setIsTesting(true);
    setTimeout(() => {
      setIsTesting(false);
      alert('Test notification sent successfully to configured channels.');
    }, 1500);
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> System Settings</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Notification Settings</span>
      </div>

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h1 className="page-title" style={{ margin: 0 }}>Notification Settings</h1>
            {isDirty && <span className="badge warning" style={{ marginLeft: '0.5rem' }}>Unsaved Changes</span>}
          </div>
          <p className="page-subtitle">Configure operational notification channels and alert delivery preferences.</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Last updated: {lastSaved}
          </div>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={handleTestNotification} disabled={isTesting}>
            {isTesting ? 'Sending...' : <><Send size={16} /> Send Test</>}
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!isDirty || isSaving}>
            {isSaving ? 'Saving...' : <><Save size={16} /> Save Changes</>}
          </button>
        </div>
      </div>

      {showSuccess && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-success)', padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid var(--accent-success)' }}>
          <CheckCircle2 size={18} />
          <span style={{ fontWeight: 500 }}>Notification settings successfully saved.</span>
        </div>
      )}

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* Notification Channels */}
        <div className="col-span-12 dashboard-panel" style={{ height: 'auto' }}>
          <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h3 className="panel-title" style={{ margin: 0 }}>Notification Channels</h3>
          </div>
          <div className="panel-content" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
            
            {/* In-App */}
            <div style={{ border: '1px solid var(--border-color)', borderRadius: '0.5rem', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <BellRing size={18} className="text-primary" /> In-App
                </div>
                <label className="switch">
                  <input type="checkbox" checked={channels.inApp.enabled} onChange={(e) => handleChangeChannel('inApp', 'enabled', e.target.checked)} />
                  <span className="slider round"></span>
                </label>
              </div>
              <div className="form-group" style={{ margin: 0, opacity: channels.inApp.enabled ? 1 : 0.5 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Priority Filter</label>
                <select className="form-select" value={channels.inApp.priority} onChange={(e) => handleChangeChannel('inApp', 'priority', e.target.value)} disabled={!channels.inApp.enabled}>
                  <option value="All">All Alerts</option>
                  <option value="High">High Priority Only</option>
                </select>
              </div>
            </div>

            {/* Email */}
            <div style={{ border: '1px solid var(--border-color)', borderRadius: '0.5rem', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <Mail size={18} className="text-primary" /> Email
                </div>
                <label className="switch">
                  <input type="checkbox" checked={channels.email.enabled} onChange={(e) => handleChangeChannel('email', 'enabled', e.target.checked)} />
                  <span className="slider round"></span>
                </label>
              </div>
              <div className="form-group" style={{ margin: 0, opacity: channels.email.enabled ? 1 : 0.5 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Admin Group Recipient</label>
                <input type="email" className="form-input" value={channels.email.recipients} onChange={(e) => handleChangeChannel('email', 'recipients', e.target.value)} disabled={!channels.email.enabled} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--accent-success)', marginTop: '0.5rem' }}>SMTP Provider Configured</div>
            </div>

            {/* SMS */}
            <div style={{ border: '1px solid var(--border-color)', borderRadius: '0.5rem', padding: '1.25rem', background: 'rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                  <MessageSquare size={18} /> SMS
                </div>
                <label className="switch">
                  <input type="checkbox" checked={channels.sms.enabled} disabled />
                  <span className="slider round"></span>
                </label>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>SMS Gateway Provider not configured in backend.</div>
            </div>

            {/* Webhook */}
            <div style={{ border: '1px solid var(--border-color)', borderRadius: '0.5rem', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <Globe size={18} className="text-primary" /> Webhook
                </div>
                <label className="switch">
                  <input type="checkbox" checked={channels.webhook.enabled} onChange={(e) => handleChangeChannel('webhook', 'enabled', e.target.checked)} />
                  <span className="slider round"></span>
                </label>
              </div>
              <div className="form-group" style={{ margin: 0, opacity: channels.webhook.enabled ? 1 : 0.5 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Endpoint URL</label>
                <input type="url" className="form-input" value={channels.webhook.url} onChange={(e) => handleChangeChannel('webhook', 'url', e.target.value)} disabled={!channels.webhook.enabled} />
              </div>
            </div>

          </div>
        </div>

        {/* Event Preferences & Rules */}
        <div className="col-span-8 dashboard-panel" style={{ height: 'auto' }}>
          <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h3 className="panel-title" style={{ margin: 0 }}>Event Routing Preferences</h3>
          </div>
          <div className="panel-content">
            <table className="data-table" style={{ width: '100%', textAlign: 'left' }}>
              <thead>
                <tr>
                  <th style={{ paddingBottom: '1rem' }}>Event Type</th>
                  <th style={{ paddingBottom: '1rem', textAlign: 'center' }}>In-App</th>
                  <th style={{ paddingBottom: '1rem', textAlign: 'center' }}>Email</th>
                  <th style={{ paddingBottom: '1rem', textAlign: 'center' }}>SMS</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: '0.75rem 0', fontWeight: 500, color: 'var(--accent-danger)' }}>Critical Urban Risk Detected</td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.criticalRisk.inApp} onChange={(e) => handleChangePref('criticalRisk', 'inApp', e.target.checked)} /></td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.criticalRisk.email} onChange={(e) => handleChangePref('criticalRisk', 'email', e.target.checked)} /></td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.criticalRisk.sms} disabled /></td>
                </tr>
                <tr>
                  <td style={{ padding: '0.75rem 0', fontWeight: 500, color: 'var(--accent-warning)' }}>High-Priority Alert Created</td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.highAlert.inApp} onChange={(e) => handleChangePref('highAlert', 'inApp', e.target.checked)} /></td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.highAlert.email} onChange={(e) => handleChangePref('highAlert', 'email', e.target.checked)} /></td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.highAlert.sms} disabled /></td>
                </tr>
                <tr>
                  <td style={{ padding: '0.75rem 0', fontWeight: 500 }}>New Complaint Received</td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.newComplaint.inApp} onChange={(e) => handleChangePref('newComplaint', 'inApp', e.target.checked)} /></td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.newComplaint.email} onChange={(e) => handleChangePref('newComplaint', 'email', e.target.checked)} /></td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.newComplaint.sms} disabled /></td>
                </tr>
                <tr>
                  <td style={{ padding: '0.75rem 0', fontWeight: 500, color: 'var(--accent-danger)' }}>Background Job Failed</td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.jobFailed.inApp} onChange={(e) => handleChangePref('jobFailed', 'inApp', e.target.checked)} /></td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.jobFailed.email} onChange={(e) => handleChangePref('jobFailed', 'email', e.target.checked)} /></td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={preferences.jobFailed.sms} disabled /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Rules */}
        <div className="col-span-4 dashboard-panel" style={{ height: 'auto' }}>
          <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h3 className="panel-title" style={{ margin: 0 }}>Notification Rules</h3>
          </div>
          <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Minimum Severity</label>
              <select className="form-select" name="minSeverity" value={rules.minSeverity} onChange={handleChangeRule}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="form-group" style={{ margin: 0, flex: 1 }}>
                <label className="form-label">Quiet Hrs Start</label>
                <input type="time" className="form-input" name="quietHoursStart" value={rules.quietHoursStart} onChange={handleChangeRule} />
              </div>
              <div className="form-group" style={{ margin: 0, flex: 1 }}>
                <label className="form-label">Quiet Hrs End</label>
                <input type="time" className="form-input" name="quietHoursEnd" value={rules.quietHoursEnd} onChange={handleChangeRule} />
              </div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Quiet Hours Timezone</label>
              <select className="form-select" name="quietTimezone" value={rules.quietTimezone} onChange={handleChangeRule}>
                <option value="UTC">UTC</option>
                <option value="Local">Server Local Time</option>
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Digest Frequency</label>
              <select className="form-select" name="digestFrequency" value={rules.digestFrequency} onChange={handleChangeRule}>
                <option value="Never">Never (Immediate)</option>
                <option value="Hourly">Hourly</option>
                <option value="Daily">Daily</option>
              </select>
            </div>
          </div>
        </div>

        {/* Delivery History */}
        <div className="col-span-12 dashboard-panel" style={{ height: 'auto' }}>
          <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h3 className="panel-title" style={{ margin: 0 }}>Recent Delivery History</h3>
          </div>
          <div className="panel-content">
            <table className="data-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Event Type</th>
                  <th>Channel</th>
                  <th>Recipient</th>
                  <th>Status</th>
                  <th>Attempts</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ color: 'var(--text-muted)' }}>2026-10-10 12:01:45</td>
                  <td style={{ fontWeight: 500 }}>High-Priority Alert</td>
                  <td>Email</td>
                  <td style={{ fontFamily: 'monospace' }}>admin_group@urbanpulse.ai</td>
                  <td><span className="badge success">Delivered</span></td>
                  <td>1</td>
                </tr>
                <tr>
                  <td style={{ color: 'var(--text-muted)' }}>2026-10-10 11:30:22</td>
                  <td style={{ fontWeight: 500 }}>New Complaint</td>
                  <td>Webhook</td>
                  <td style={{ fontFamily: 'monospace' }}>api.external-monitor.com</td>
                  <td><span className="badge danger">Failed</span></td>
                  <td>3 (Max)</td>
                </tr>
                <tr>
                  <td style={{ color: 'var(--text-muted)' }}>2026-10-10 09:15:00</td>
                  <td style={{ fontWeight: 500 }}>Critical Urban Risk</td>
                  <td>In-App</td>
                  <td style={{ fontFamily: 'monospace' }}>System Wide</td>
                  <td><span className="badge success">Delivered</span></td>
                  <td>1</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
