import React, { useState, useEffect } from 'react';
import {
  Bell,
  Palette,
  Globe,
  Shield,
  Save,
  RotateCcw,
  CheckCircle,
  AlertTriangle,
  Moon,
  Sun,
  Laptop,
  Check,
  Lock,
  Download,
  AlertOctagon,
  Loader2,
  Eye,
  EyeOff,
  UserCheck
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import userService from '../../services/userService';

export default function CitizenSettings() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('notifications');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Settings State
  const [notifications, setNotifications] = useState({
    complaint_status: true,
    complaint_resolution: true,
    department_progress: true,
    city_alerts: true,
    civic_announcements: true,
    email_alerts: false,
  });

  const [appearance, setAppearance] = useState({
    theme: 'dark',
  });

  const [regional, setRegional] = useState({
    language: 'en',
    dateFormat: 'DD/MM/YYYY',
    timezone: 'Asia/Kolkata',
  });

  // Original snapshot to detect dirty state / reset changes
  const [initialSettings, setInitialSettings] = useState(null);

  // Deactivation Modal State
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [deactivatePassword, setDeactivatePassword] = useState('');
  const [showDeactivatePass, setShowDeactivatePass] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [deactivateError, setDeactivateError] = useState('');

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await userService.getSettings();
      if (res.data.success && res.data.preferences) {
        const prefs = res.data.preferences;
        if (prefs.notifications) setNotifications(prefs.notifications);
        if (prefs.appearance) setAppearance(prefs.appearance);
        if (prefs.regional) setRegional(prefs.regional);

        setInitialSettings(JSON.parse(JSON.stringify(prefs)));
      }
    } catch (err) {
      console.error('Failed to load user settings:', err);
      if (user?.preferences) {
        if (user.preferences.notifications) setNotifications(user.preferences.notifications);
        if (user.preferences.appearance) setAppearance(user.preferences.appearance);
        if (user.preferences.regional) setRegional(user.preferences.regional);
        setInitialSettings(JSON.parse(JSON.stringify(user.preferences)));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const checkDirty = (newNotifs, newApp, newReg) => {
    if (!initialSettings) return;
    const current = {
      notifications: newNotifs || notifications,
      appearance: newApp || appearance,
      regional: newReg || regional,
    };
    const isDirty = JSON.stringify(current) !== JSON.stringify(initialSettings);
    setHasUnsavedChanges(isDirty);
  };

  const handleNotificationToggle = (key) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    checkDirty(updated, null, null);
  };

  const handleThemeChange = (newTheme) => {
    const updated = { ...appearance, theme: newTheme };
    setAppearance(updated);
    checkDirty(null, updated, null);
  };

  const handleRegionalChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...regional, [name]: value };
    setRegional(updated);
    checkDirty(null, null, updated);
  };

  const handleResetChanges = () => {
    if (!initialSettings) return;
    if (initialSettings.notifications) setNotifications(initialSettings.notifications);
    if (initialSettings.appearance) setAppearance(initialSettings.appearance);
    if (initialSettings.regional) setRegional(initialSettings.regional);
    setHasUnsavedChanges(false);
    Swal.fire({
      icon: 'info',
      title: 'Changes Discarded',
      text: 'Settings have been reset to your saved preferences.',
      timer: 1500,
      showConfirmButton: false,
      background: 'var(--bg-card)',
      color: 'var(--text-primary)',
    });
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      const payload = {
        notifications,
        appearance,
        regional,
      };

      const res = await userService.updateSettings(payload);
      if (res.data.success) {
        setInitialSettings(JSON.parse(JSON.stringify(res.data.preferences || payload)));
        setHasUnsavedChanges(false);
        if (updateUser) {
          updateUser({ preferences: res.data.preferences || payload });
        }
        Swal.fire({
          icon: 'success',
          title: 'Settings Saved',
          text: 'Your portal preferences have been persistently updated.',
          timer: 2000,
          showConfirmButton: false,
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
        });
      }
    } catch (err) {
      console.error('Failed to save settings:', err);
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: err.response?.data?.message || 'Could not save settings. Please try again.',
        background: 'var(--bg-card)',
        color: 'var(--text-primary)',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = () => {
    const citizenData = {
      user: {
        id: user?.id,
        fullName: user?.fullName || user?.full_name,
        email: user?.email,
        mobile: user?.mobile,
        role: user?.role,
        city: user?.city,
        area: user?.area,
      },
      preferences: {
        notifications,
        appearance,
        regional,
      },
      exportedAt: new Date().toISOString(),
      platform: 'UrbanPulse AI Predictive Urban Management',
    };

    const blob = new Blob([JSON.stringify(citizenData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `urbanpulse_citizen_profile_${user?.id || 'export'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    Swal.fire({
      icon: 'success',
      title: 'Data Exported',
      text: 'Your citizen activity and preference summary has been downloaded.',
      timer: 2000,
      showConfirmButton: false,
      background: 'var(--bg-card)',
      color: 'var(--text-primary)',
    });
  };

  const handleConfirmDeactivation = async (e) => {
    e.preventDefault();
    setDeactivateError('');

    if (!deactivatePassword) {
      setDeactivateError('Please enter your password to confirm deactivation.');
      return;
    }

    try {
      setDeactivating(true);
      const res = await userService.deactivateAccount({ password: deactivatePassword });
      if (res.data.success) {
        setShowDeactivateModal(false);
        Swal.fire({
          icon: 'success',
          title: 'Account Deactivated',
          text: 'Your account has been deactivated. You will now be redirected to the login page.',
          confirmButtonColor: 'var(--accent-primary)',
        }).then(async () => {
          await logout();
          navigate('/login');
        });
      }
    } catch (err) {
      setDeactivateError(err.response?.data?.message || 'Incorrect password. Deactivation cancelled.');
    } finally {
      setDeactivating(false);
    }
  };

  if (loading && !initialSettings) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader2 className="animate-spin text-accent-primary" size={40} style={{ margin: '0 auto 1rem' }} />
          <p className="text-muted">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container" style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Breadcrumb & Header */}
      <div className="breadcrumb" style={{ marginBottom: '1rem' }}>
        <Link to="/citizen/dashboard" className="breadcrumb-link">Citizen Portal</Link> / 
        <Link to="/citizen/profile" className="breadcrumb-link"> My Profile</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Settings</span>
      </div>

      <div className="page-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Citizen Portal Settings</h1>
          <p className="page-subtitle">Configure notifications, display appearance, regional preferences, and privacy controls.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {hasUnsavedChanges && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetChanges}
              disabled={saving}
            >
              <RotateCcw size={16} /> Discard Changes
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSaveSettings}
            disabled={saving || !hasUnsavedChanges}
            id="btn-save-settings"
          >
            {saving ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Saving Settings...
              </>
            ) : (
              <>
                <Save size={16} /> Save Settings
              </>
            )}
          </button>
        </div>
      </div>

      {/* Unsaved Changes Banner */}
      {hasUnsavedChanges && (
        <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: '0.5rem', padding: '0.85rem 1.25rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-warning)', fontSize: '0.875rem' }}>
            <AlertTriangle size={18} />
            <span>You have unsaved changes in your settings. Remember to save before navigating away.</span>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}
            onClick={handleSaveSettings}
            disabled={saving}
          >
            Save Now
          </button>
        </div>
      )}

      {/* Tabs Navigation */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.75rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
        <button
          type="button"
          onClick={() => setActiveTab('notifications')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'notifications' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            color: activeTab === 'notifications' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            fontWeight: activeTab === 'notifications' ? 600 : 500,
            cursor: 'pointer',
            fontSize: '0.9rem',
            whiteSpace: 'nowrap'
          }}
        >
          <Bell size={18} /> Notification Preferences
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('appearance')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'appearance' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            color: activeTab === 'appearance' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            fontWeight: activeTab === 'appearance' ? 600 : 500,
            cursor: 'pointer',
            fontSize: '0.9rem',
            whiteSpace: 'nowrap'
          }}
        >
          <Palette size={18} /> Appearance & Theme
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('regional')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'regional' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            color: activeTab === 'regional' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            fontWeight: activeTab === 'regional' ? 600 : 500,
            cursor: 'pointer',
            fontSize: '0.9rem',
            whiteSpace: 'nowrap'
          }}
        >
          <Globe size={18} /> Language & Regional
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('security')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'security' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            color: activeTab === 'security' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            fontWeight: activeTab === 'security' ? 600 : 500,
            cursor: 'pointer',
            fontSize: '0.9rem',
            whiteSpace: 'nowrap'
          }}
        >
          <Shield size={18} /> Privacy & Account Security
        </button>
      </div>

      {/* TAB 1: NOTIFICATION PREFERENCES */}
      {activeTab === 'notifications' && (
        <div className="dashboard-panel" style={{ padding: '2rem' }}>
          <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bell size={20} className="text-accent-primary" /> Civic Notification Preferences
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Choose which civic events, ticket progress updates, and city alerts trigger in-app updates and notifications.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Toggle 1: Complaint Status Updates */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ maxWidth: '80%' }}>
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem', color: 'var(--text-primary)' }}>Complaint Status Updates</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Receive real-time notifications when your civic complaints transition from Pending to In Progress or under municipal evaluation.
                </p>
              </div>
              <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={notifications.complaint_status}
                  onChange={() => handleNotificationToggle('complaint_status')}
                  style={{ opacity: 0, width: 0, height: 0 }}
                  aria-label="Toggle complaint status updates"
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: notifications.complaint_status ? 'var(--accent-primary)' : 'var(--bg-hover)',
                    borderRadius: '24px',
                    transition: '0.2s',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: notifications.complaint_status ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: notifications.complaint_status ? '#000' : 'var(--text-muted)',
                      borderRadius: '50%',
                      transition: '0.2s',
                    }}
                  />
                </span>
              </label>
            </div>

            {/* Toggle 2: Complaint Resolution */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ maxWidth: '80%' }}>
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem', color: 'var(--text-primary)' }}>Complaint Resolution Notifications</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Get alerted immediately when a civic issue you reported has been resolved, completed, or closed by the field department.
                </p>
              </div>
              <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={notifications.complaint_resolution}
                  onChange={() => handleNotificationToggle('complaint_resolution')}
                  style={{ opacity: 0, width: 0, height: 0 }}
                  aria-label="Toggle complaint resolution notifications"
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: notifications.complaint_resolution ? 'var(--accent-primary)' : 'var(--bg-hover)',
                    borderRadius: '24px',
                    transition: '0.2s',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: notifications.complaint_resolution ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: notifications.complaint_resolution ? '#000' : 'var(--text-muted)',
                      borderRadius: '50%',
                      transition: '0.2s',
                    }}
                  />
                </span>
              </label>
            </div>

            {/* Toggle 3: Department Progress Updates */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ maxWidth: '80%' }}>
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem', color: 'var(--text-primary)' }}>Department Progress Updates</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Stay informed when municipal departments (Roads, Water, Electricity, Sanitation) post work updates or field notes.
                </p>
              </div>
              <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={notifications.department_progress}
                  onChange={() => handleNotificationToggle('department_progress')}
                  style={{ opacity: 0, width: 0, height: 0 }}
                  aria-label="Toggle department progress updates"
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: notifications.department_progress ? 'var(--accent-primary)' : 'var(--bg-hover)',
                    borderRadius: '24px',
                    transition: '0.2s',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: notifications.department_progress ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: notifications.department_progress ? '#000' : 'var(--text-muted)',
                      borderRadius: '50%',
                      transition: '0.2s',
                    }}
                  />
                </span>
              </label>
            </div>

            {/* Toggle 4: Public City Alerts */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ maxWidth: '80%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h4 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem', color: 'var(--text-primary)' }}>Public City Emergency Alerts</h4>
                  <span className="badge warning" style={{ fontSize: '0.7rem' }}>Recommended</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Emergency urban advisories including weather warnings, civic disruptions, water cutoffs, and municipal emergency broadcasts.
                </p>
              </div>
              <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={notifications.city_alerts}
                  onChange={() => handleNotificationToggle('city_alerts')}
                  style={{ opacity: 0, width: 0, height: 0 }}
                  aria-label="Toggle public city alerts"
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: notifications.city_alerts ? 'var(--accent-primary)' : 'var(--bg-hover)',
                    borderRadius: '24px',
                    transition: '0.2s',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: notifications.city_alerts ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: notifications.city_alerts ? '#000' : 'var(--text-muted)',
                      borderRadius: '50%',
                      transition: '0.2s',
                    }}
                  />
                </span>
              </label>
            </div>

            {/* Toggle 5: Important Civic Announcements */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ maxWidth: '80%' }}>
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem', color: 'var(--text-primary)' }}>Important Civic Announcements</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Information on neighborhood community drives, public town halls, scheduled municipal maintenance, and new civic initiatives.
                </p>
              </div>
              <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={notifications.civic_announcements}
                  onChange={() => handleNotificationToggle('civic_announcements')}
                  style={{ opacity: 0, width: 0, height: 0 }}
                  aria-label="Toggle civic announcements"
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: notifications.civic_announcements ? 'var(--accent-primary)' : 'var(--bg-hover)',
                    borderRadius: '24px',
                    transition: '0.2s',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: notifications.civic_announcements ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: notifications.civic_announcements ? '#000' : 'var(--text-muted)',
                      borderRadius: '50%',
                      transition: '0.2s',
                    }}
                  />
                </span>
              </label>
            </div>

            {/* Toggle 6: Email Alerts Digest */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ maxWidth: '80%' }}>
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem', color: 'var(--text-primary)' }}>Email Notifications & Summary</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Receive email copies of critical notifications and resolution receipts at <span style={{ color: 'var(--text-primary)' }}>{user?.email}</span>.
                </p>
              </div>
              <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={notifications.email_alerts}
                  onChange={() => handleNotificationToggle('email_alerts')}
                  style={{ opacity: 0, width: 0, height: 0 }}
                  aria-label="Toggle email notifications"
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: notifications.email_alerts ? 'var(--accent-primary)' : 'var(--bg-hover)',
                    borderRadius: '24px',
                    transition: '0.2s',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: notifications.email_alerts ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: notifications.email_alerts ? '#000' : 'var(--text-muted)',
                      borderRadius: '50%',
                      transition: '0.2s',
                    }}
                  />
                </span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPEARANCE & THEME */}
      {activeTab === 'appearance' && (
        <div className="dashboard-panel" style={{ padding: '2rem' }}>
          <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Palette size={20} className="text-accent-primary" /> Appearance & Theme Settings
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Select your interface color theme. Preferences are saved persistently to your citizen profile.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            {/* Dark Theme Card */}
            <div
              onClick={() => handleThemeChange('dark')}
              style={{
                background: 'var(--bg-secondary)',
                border: appearance.theme === 'dark' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                borderRadius: '0.75rem',
                padding: '1.5rem',
                cursor: 'pointer',
                position: 'relative',
                boxShadow: appearance.theme === 'dark' ? 'var(--shadow-neon)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              {appearance.theme === 'dark' && (
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'var(--accent-primary)', color: '#000', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={14} />
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ padding: '0.5rem', borderRadius: '0.5rem', background: 'rgba(56, 189, 248, 0.1)', color: 'var(--accent-primary)' }}>
                  <Moon size={22} />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)' }}>Dark Theme</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)' }}>Active Default</span>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                UrbanPulse signature dark palette with deep slate tones, cyber cyan accents, and high-contrast typography.
              </p>
            </div>

            {/* Light Theme Card */}
            <div
              onClick={() => handleThemeChange('light')}
              style={{
                background: 'var(--bg-secondary)',
                border: appearance.theme === 'light' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                borderRadius: '0.75rem',
                padding: '1.5rem',
                cursor: 'pointer',
                position: 'relative',
                boxShadow: appearance.theme === 'light' ? 'var(--shadow-neon)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              {appearance.theme === 'light' && (
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'var(--accent-primary)', color: '#000', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={14} />
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ padding: '0.5rem', borderRadius: '0.5rem', background: 'rgba(245, 158, 11, 0.1)', color: 'var(--accent-warning)' }}>
                  <Sun size={22} />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)' }}>Light Theme</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>High Luminance</span>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Clean day mode with soft white surfaces and dark text, optimized for brightly lit outdoor environments.
              </p>
            </div>

            {/* System Default Card */}
            <div
              onClick={() => handleThemeChange('system')}
              style={{
                background: 'var(--bg-secondary)',
                border: appearance.theme === 'system' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                borderRadius: '0.75rem',
                padding: '1.5rem',
                cursor: 'pointer',
                position: 'relative',
                boxShadow: appearance.theme === 'system' ? 'var(--shadow-neon)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              {appearance.theme === 'system' && (
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'var(--accent-primary)', color: '#000', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={14} />
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ padding: '0.5rem', borderRadius: '0.5rem', background: 'rgba(129, 140, 248, 0.1)', color: 'var(--accent-secondary)' }}>
                  <Laptop size={22} />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)' }}>System Default</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sync with OS</span>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Automatically synchronizes appearance with your device or operating system preferences.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REGIONAL & LANGUAGE */}
      {activeTab === 'regional' && (
        <div className="dashboard-panel" style={{ padding: '2rem' }}>
          <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Globe size={20} className="text-accent-primary" /> Language & Regional Localization
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Configure your municipal regional settings, date display preferences, and active time standard.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="regional-language">Portal Interface Language</label>
              <select
                id="regional-language"
                name="language"
                className="form-select"
                value={regional.language}
                onChange={handleRegionalChange}
              >
                <option value="en">English (Official Platform Language)</option>
                <option value="hi" disabled>Hindi (Localization in progress)</option>
                <option value="gu" disabled>Gujarati (Localization in progress)</option>
              </select>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                English is currently the certified operational language for civic notifications and AI prediction models.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="regional-dateFormat">Civic Date Display Format</label>
              <select
                id="regional-dateFormat"
                name="dateFormat"
                className="form-select"
                value={regional.dateFormat}
                onChange={handleRegionalChange}
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 12/10/2026 - Standard)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-10-12 - ISO)</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 10/12/2026 - US)</option>
              </select>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                Applied across complaint filing timestamps and alert notifications.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="regional-timezone">Timezone & Urban Clock</label>
              <select
                id="regional-timezone"
                name="timezone"
                className="form-select"
                value={regional.timezone}
                onChange={handleRegionalChange}
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST - UTC+05:30)</option>
                <option value="UTC">UTC (Universal Coordinated Time)</option>
              </select>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                All prediction windows and municipal field dispatch timelines adhere to this standard.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PRIVACY & ACCOUNT SECURITY */}
      {activeTab === 'security' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Active Session & Security Overview */}
          <div className="dashboard-panel" style={{ padding: '2rem' }}>
            <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Shield size={20} className="text-accent-primary" /> Privacy & Active Session Details
              </h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Overview of your current authenticated portal session, cookie encryption, and citizen privacy policy.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
              <div style={{ background: 'var(--bg-secondary)', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-success)', marginBottom: '0.5rem' }}>
                  <UserCheck size={18} />
                  <strong style={{ fontSize: '0.9rem' }}>Authenticated Citizen Session</strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span>Device: Windows / Web Browser Client</span>
                  <span>Session Type: Secure HttpOnly Cookie (JWT)</span>
                  <span>Status: <span className="badge success" style={{ fontSize: '0.7rem' }}>Active & Protected</span></span>
                </div>
              </div>

              <div style={{ background: 'var(--bg-secondary)', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>
                  <Lock size={18} />
                  <strong style={{ fontSize: '0.9rem' }}>Data Encryption & Access</strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span>Credentials: Bcrypt salted 12-round hash</span>
                  <span>Session Expiry: 8-hour rolling renewal</span>
                  <span>Role Boundary: Citizen-isolated dataset</span>
                </div>
              </div>
            </div>

            {/* Export Personal Data */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem', background: 'rgba(56, 189, 248, 0.05)', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '0.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem', color: 'var(--text-primary)' }}>Export Personal Civic Data</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Download a comprehensive JSON archive containing your citizen profile, preferences, and civic tracking history.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleExportData}
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Download size={16} /> Export Data Archive
              </button>
            </div>
          </div>

          {/* Danger Zone: Account Deactivation */}
          <div className="dashboard-panel" style={{ padding: '2rem', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--accent-danger)' }}>
              <AlertOctagon size={20} />
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Account Deactivation Zone</h3>
            </div>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Deactivating your citizen portal account will disable your ability to track active complaints, submit civic reports, and receive localized emergency city alerts.
            </p>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                setDeactivatePassword('');
                setDeactivateError('');
                setShowDeactivateModal(true);
              }}
              id="btn-deactivate-account"
            >
              Deactivate My Account
            </button>
          </div>
        </div>
      )}

      {/* Account Deactivation Modal */}
      {showDeactivateModal && (
        <div className="drawer-overlay" style={{ opacity: 1, alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '0.75rem',
              padding: '2rem',
              maxWidth: '480px',
              width: '90%',
              boxShadow: 'var(--shadow-lg)',
              animation: 'fadeIn 0.2s ease-in-out'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-danger)', marginBottom: '1rem' }}>
              <AlertOctagon size={26} />
              <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>Confirm Account Deactivation</h3>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Are you sure you want to deactivate your citizen account? For security verification, please enter your current password.
            </p>

            {deactivateError && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--accent-danger)', padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.8rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <AlertTriangle size={15} />
                <span>{deactivateError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmDeactivation}>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="deactivatePassword">Current Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="deactivatePassword"
                    type={showDeactivatePass ? 'text' : 'password'}
                    className="form-input"
                    value={deactivatePassword}
                    onChange={(e) => setDeactivatePassword(e.target.value)}
                    placeholder="Enter password to confirm"
                    required
                    disabled={deactivating}
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowDeactivatePass(!showDeactivatePass)}
                    style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                  >
                    {showDeactivatePass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDeactivateModal(false)}
                  disabled={deactivating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-danger"
                  disabled={deactivating || !deactivatePassword}
                >
                  {deactivating ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Deactivating...
                    </>
                  ) : (
                    'Confirm Deactivation'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
