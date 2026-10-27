import React, { useState } from 'react';
import { User, Mail, Phone, Briefcase, MapPin, Building, Calendar, ShieldCheck, Activity, Key, LogIn, Edit, Settings } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const mockActivity = [
  { id: 1, action: 'Successful login', desc: 'Logged in from 192.168.1.45 (Chrome/Windows)', time: '2 mins ago', icon: LogIn, color: 'var(--accent-success)' },
  { id: 2, action: 'Profile information updated', desc: 'Updated phone number.', time: '2 days ago', icon: Edit, color: 'var(--accent-primary)' },
  { id: 3, action: 'Password changed', desc: 'Successfully changed account password.', time: '1 month ago', icon: Key, color: 'var(--accent-warning)' },
  { id: 4, action: 'Security settings changed', desc: 'Enabled Two-Factor Authentication.', time: '2 months ago', icon: ShieldCheck, color: 'var(--accent-success)' }
];

export default function AdminProfile() {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@urbanpulse.ai',
    phone: '+1 (555) 123-4567',
    jobTitle: 'Senior Operations Manager',
    department: 'Urban Planning',
    zone: 'Metropolis',
    role: 'Super Admin',
    status: 'Active',
    memberSince: '2024-01-15',
    lastLogin: '2026-10-10 15:45:12'
  });

  const [editForm, setEditForm] = useState({
    firstName: profile.firstName,
    lastName: profile.lastName,
    phone: profile.phone,
    jobTitle: profile.jobTitle
  });

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfile({ ...profile, ...editForm });
    setIsEditing(false);
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Admin Profile</span>
      </div>

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Admin Profile</h1>
          <p className="page-subtitle">Manage your account information and view your activity.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/admin/profile/settings')}>
            <Settings size={16} /> My Settings
          </button>
          <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
            <Edit size={16} /> Edit Profile
          </button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Profile Header Card */}
        <div className="col-span-12 dashboard-panel" style={{ display: 'flex', alignItems: 'center', gap: '2rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--accent-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 600 }}>
            {profile.firstName[0]}{profile.lastName[0]}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {profile.firstName} {profile.lastName}
              <span className="badge primary" style={{ fontSize: '0.75rem' }}>{profile.role}</span>
              <span className="badge success" style={{ fontSize: '0.75rem' }}>{profile.status}</span>
            </h2>
            <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Mail size={14} /> {profile.email}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Building size={14} /> {profile.department}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MapPin size={14} /> {profile.zone}</span>
            </div>
          </div>
        </div>

        {/* Account Overview Cards */}
        <div className="col-span-12">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
            <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
              <div className="kpi-card-header"><h3 className="kpi-title">Account Status</h3><User size={16} className="text-primary"/></div>
              <div className="kpi-value text-success">{profile.status}</div>
            </div>
            <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
              <div className="kpi-card-header"><h3 className="kpi-title">Member Since</h3><Calendar size={16} className="text-primary"/></div>
              <div className="kpi-value" style={{ fontSize: '1.25rem' }}>{profile.memberSince}</div>
            </div>
            <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
              <div className="kpi-card-header"><h3 className="kpi-title">Last Login</h3><LogIn size={16} className="text-primary"/></div>
              <div className="kpi-value" style={{ fontSize: '1.25rem' }}>{profile.lastLogin.split(' ')[0]}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{profile.lastLogin.split(' ')[1]}</div>
            </div>
            <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
              <div className="kpi-card-header"><h3 className="kpi-title">Security Status</h3><ShieldCheck size={16} className="text-success"/></div>
              <div className="kpi-value" style={{ fontSize: '1.25rem' }}>Verified</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Email & 2FA Enabled</div>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="col-span-7 dashboard-panel" style={{ height: 'auto' }}>
          <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h3 className="panel-title" style={{ margin: 0 }}>Personal Information</h3>
          </div>
          <div className="panel-content" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Full Name</label>
              <div style={{ fontWeight: 500 }}>{profile.firstName} {profile.lastName}</div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Email Address <span className="badge success" style={{ fontSize: '0.6rem', padding: '0.1rem 0.3rem', marginLeft: '0.25rem' }}>Verified</span></label>
              <div style={{ fontWeight: 500 }}>{profile.email}</div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Phone Number</label>
              <div style={{ fontWeight: 500 }}>{profile.phone}</div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Job Title</label>
              <div style={{ fontWeight: 500 }}>{profile.jobTitle}</div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Department</label>
              <div style={{ fontWeight: 500 }}>{profile.department}</div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Assigned Zone / City</label>
              <div style={{ fontWeight: 500 }}>{profile.zone}</div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="col-span-5 dashboard-panel" style={{ height: 'auto' }}>
          <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h3 className="panel-title" style={{ margin: 0 }}>Recent Account Activity</h3>
          </div>
          <div className="panel-content">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {mockActivity.map(act => {
                const Icon = act.icon;
                return (
                  <div key={act.id} style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ marginTop: '0.25rem', color: act.color }}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{act.action}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.1rem 0' }}>{act.desc}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{act.time}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setIsEditing(false) }}>
          <div className="dashboard-panel" style={{ width: '400px', margin: 'auto', marginTop: '10vh', padding: '2rem' }}>
            <h2 style={{ marginTop: 0, marginBottom: '1.5rem' }}>Edit Profile</h2>
            <form onSubmit={handleSaveProfile}>
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input type="text" className="form-input" name="firstName" value={editForm.firstName} onChange={handleEditChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input type="text" className="form-input" name="lastName" value={editForm.lastName} onChange={handleEditChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="text" className="form-input" name="phone" value={editForm.phone} onChange={handleEditChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input type="text" className="form-input" name="jobTitle" value={editForm.jobTitle} onChange={handleEditChange} required />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setIsEditing(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
