import React, { useState } from 'react';
import { 
  User, Mail, Phone, MapPin, Shield, Bell, Lock, LogOut, CheckCircle2,
  AlertCircle, Edit2, Save, X, Briefcase
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function CityOpsProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [isEditing, setIsEditing] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  
  const [profileData, setProfileData] = useState({
    name: 'Metropolis Ops Officer',
    email: user?.email || 'City_Operations_Officer@gmail.com',
    phone: '+1 (555) 123-4567',
    department: 'Urban Operations',
    city: 'Metropolis City',
    zones: 'All Authorized Zones'
  });

  const [editData, setEditData] = useState({ ...profileData });

  const handleSave = () => {
    setProfileData(editData);
    setIsEditing(false);
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div className="breadcrumb">
        <Link to="/city-ops/dashboard" className="breadcrumb-link">City Operations</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Account</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> My Profile</span>
      </div>

      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal account information, preferences, and view your operational responsibilities.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={handleLogout} style={{ color: 'var(--accent-danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {showSaveSuccess && (
        <div style={{ padding: '1rem', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--accent-success)', borderRadius: '0.5rem', color: 'var(--accent-success)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} />
          <span>Demo Update: Profile information updated successfully. (Changes will not be saved to a backend).</span>
        </div>
      )}

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
        
        {/* Left Column - Summary & Quick Actions */}
        <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="dashboard-panel" style={{ padding: '2rem 1.5rem', textAlign: 'center' }}>
            <div style={{ width: '96px', height: '96px', background: 'var(--accent-primary)', borderRadius: '50%', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '2.5rem', fontWeight: 'bold' }}>
              {profileData.name.charAt(0)}
            </div>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.25rem 0' }}>{profileData.name}</h2>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>{profileData.email}</div>
            
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0.75rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-primary)', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600, marginBottom: '1.5rem' }}>
              <Shield size={12} /> City Operations Officer
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', textAlign: 'left', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Assigned City</span>
                <span style={{ fontWeight: 500 }}>{profileData.city}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Account Status</span>
                <span className="text-success" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle2 size={14}/> Active</span>
              </div>
            </div>
          </div>

          <div className="dashboard-panel">
            <div className="panel-header" style={{ paddingBottom: '0.5rem' }}>
              <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Briefcase size={16} className="text-primary"/> Role & Responsibilities</h3>
            </div>
            <div className="panel-content">
              <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: '1rem', lineHeight: 1.5 }}>
                As a City Operations Officer, your primary objective is to maintain operational integrity across your assigned city.
              </p>
              <ul style={{ paddingLeft: '1.25rem', margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <li>Review and manage city-wide operational alerts.</li>
                <li>Monitor urban risks and coordinate anomaly investigations.</li>
                <li>Inspect citizen complaints and route them to relevant departments.</li>
                <li>Analyze AI predictions to preemptively mitigate structural or environmental risks.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column - Forms & Details */}
        <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Personal Information */}
          <div className="dashboard-panel">
            <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
              <h3 className="panel-title">Personal Information</h3>
              {!isEditing ? (
                <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} onClick={() => setIsEditing(true)}>
                  <Edit2 size={14} /> Edit Details
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} onClick={() => { setIsEditing(false); setEditData(profileData); }}>
                    <X size={14} /> Cancel
                  </button>
                  <button className="btn btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} onClick={handleSave}>
                    <Save size={14} /> Save Changes
                  </button>
                </div>
              )}
            </div>
            <div className="panel-content">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><User size={14}/> Full Name</label>
                  {isEditing ? (
                    <input type="text" className="form-control" value={editData.name} onChange={(e) => setEditData({...editData, name: e.target.value})} style={{ width: '100%' }} />
                  ) : (
                    <div style={{ padding: '0.5rem 0', fontWeight: 500 }}>{profileData.name}</div>
                  )}
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><Mail size={14}/> Email Address</label>
                  <div style={{ padding: '0.5rem 0', fontWeight: 500, color: 'var(--text-muted)' }} title="Email cannot be changed">{profileData.email}</div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><Phone size={14}/> Phone Number</label>
                  {isEditing ? (
                    <input type="text" className="form-control" value={editData.phone} onChange={(e) => setEditData({...editData, phone: e.target.value})} style={{ width: '100%' }} />
                  ) : (
                    <div style={{ padding: '0.5rem 0', fontWeight: 500 }}>{profileData.phone}</div>
                  )}
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><Briefcase size={14}/> Department</label>
                  <div style={{ padding: '0.5rem 0', fontWeight: 500, color: 'var(--text-muted)' }}>{profileData.department}</div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><MapPin size={14}/> Assigned City</label>
                  <div style={{ padding: '0.5rem 0', fontWeight: 500, color: 'var(--text-muted)' }}>{profileData.city}</div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><MapPin size={14}/> Assigned Zones</label>
                  <div style={{ padding: '0.5rem 0', fontWeight: 500, color: 'var(--text-muted)' }}>{profileData.zones}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Preferences & Security Container */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="dashboard-panel">
              <div className="panel-header" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem' }}>
                <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Bell size={16}/> Account Preferences</h3>
              </div>
              <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>Email Notifications for Critical Alerts</span>
                  <input type="checkbox" defaultChecked style={{ width: '1rem', height: '1rem' }} />
                </label>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>Daily Operations Summary</span>
                  <input type="checkbox" defaultChecked style={{ width: '1rem', height: '1rem' }} />
                </label>
                <div style={{ marginTop: '0.5rem' }}>
                  <button className="btn btn-secondary" style={{ width: '100%', fontSize: '0.75rem' }} onClick={() => alert('Demo: Preferences saved.')}>Save Preferences</button>
                </div>
              </div>
            </div>

            <div className="dashboard-panel">
              <div className="panel-header" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem' }}>
                <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Lock size={16}/> Security Options</h3>
              </div>
              <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                 <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                   Password last changed: <strong>45 days ago</strong>
                 </div>
                 <input type="password" placeholder="Current Password" disabled className="form-control" style={{ width: '100%', fontSize: '0.875rem', background: 'var(--bg-secondary)' }} />
                 <input type="password" placeholder="New Password" disabled className="form-control" style={{ width: '100%', fontSize: '0.875rem', background: 'var(--bg-secondary)' }} />
                 <div>
                   <button className="btn btn-secondary" disabled style={{ width: '100%', fontSize: '0.75rem', opacity: 0.5, cursor: 'not-allowed' }}>Update Password (Demo Disabled)</button>
                 </div>
              </div>
            </div>
          </div>

          <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-start', marginTop: '0.5rem' }}>
            <AlertCircle size={20} className="text-primary" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}>Profile Access Restriction</h4>
              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                This is your individual City Operations Officer profile. You do not have access to platform-wide Super Admin settings or User Management capabilities. The profile details you see are strictly scoped to your operational identity.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
