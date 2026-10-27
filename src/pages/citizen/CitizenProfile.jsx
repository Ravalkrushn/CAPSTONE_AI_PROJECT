import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  Lock, 
  Eye, 
  EyeOff, 
  Edit3, 
  Check, 
  X, 
  KeyRound, 
  Clock, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  ArrowRight, 
  Save, 
  Activity, 
  Camera, 
  Loader2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import userService from '../../services/userService';

const AVATAR_PRESETS = [
  { id: 'avatar-1', label: 'Civic Explorer', icon: '🏙️' },
  { id: 'avatar-2', label: 'Eco Citizen', icon: '🌱' },
  { id: 'avatar-3', label: 'Tech Resident', icon: '⚡' },
  { id: 'avatar-4', label: 'Community Guardian', icon: '🛡️' },
  { id: 'avatar-5', label: 'Urban Advocate', icon: '📢' },
  { id: 'avatar-6', label: 'Metro Commuter', icon: '🚆' },
];

export default function CitizenProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [stats, setStats] = useState({
    totalComplaints: 0,
    pendingComplaints: 0,
    inProgressComplaints: 0,
    resolvedComplaints: 0,
  });

  // Edit Profile States
  const [isEditing, setIsEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [editForm, setEditForm] = useState({
    fullName: '',
    mobile: '',
    city: '',
    area: '',
    avatar: '',
  });

  // Change Password States
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await userService.getProfile();
      if (res.data.success) {
        const u = res.data.user;
        setProfileData(u);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
        setEditForm({
          fullName: u.fullName || u.full_name || '',
          mobile: u.mobile || '',
          city: u.city || 'Ahmedabad',
          area: u.area || 'Central Zone',
          avatar: u.avatar || '',
        });
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      if (user) {
        setProfileData(user);
        setEditForm({
          fullName: user.fullName || user.full_name || '',
          mobile: user.mobile || '',
          city: user.city || 'Ahmedabad',
          area: user.area || 'Central Zone',
          avatar: user.avatar || '',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
    if (profileErrors[name]) {
      setProfileErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateEditForm = () => {
    const errors = {};
    if (!editForm.fullName || !/^[A-Za-z][A-Za-z ]{1,99}$/.test(editForm.fullName.trim())) {
      errors.fullName = 'Full name must contain 2-100 characters and contain only letters and spaces.';
    }
    if (!editForm.mobile || !/^[6-9]\d{9}$/.test(editForm.mobile.trim())) {
      errors.mobile = 'Mobile number must be a valid 10-digit Indian number.';
    }
    return errors;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const errors = validateEditForm();
    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      return;
    }

    try {
      setSavingProfile(true);
      setProfileErrors({});
      const res = await userService.updateProfile({
        fullName: editForm.fullName.trim(),
        mobile: editForm.mobile.trim(),
        city: editForm.city.trim(),
        area: editForm.area.trim(),
        avatar: editForm.avatar,
      });

      if (res.data.success) {
        setProfileData(res.data.user);
        updateUser(res.data.user);
        setIsEditing(false);
        Swal.fire({
          icon: 'success',
          title: 'Profile Updated',
          text: 'Your profile changes have been saved successfully.',
          timer: 2000,
          showConfirmButton: false,
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
        });
      }
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      const message = err.response?.data?.message || 'Failed to update profile. Please check the inputs.';
      if (serverErrors) {
        setProfileErrors(serverErrors);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: message,
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
        });
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    if (profileData) {
      setEditForm({
        fullName: profileData.fullName || profileData.full_name || '',
        mobile: profileData.mobile || '',
        city: profileData.city || 'Ahmedabad',
        area: profileData.area || 'Central Zone',
        avatar: profileData.avatar || '',
      });
    }
    setProfileErrors({});
    setIsEditing(false);
  };

  // Password Complexity Verification
  const newPassword = passwordForm.newPassword;
  const passwordCriteria = {
    length: newPassword.length >= 8,
    upper: /[A-Z]/.test(newPassword),
    lower: /[a-z]/.test(newPassword),
    number: /\d/.test(newPassword),
    matches: newPassword && newPassword === passwordForm.confirmPassword,
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordForm.currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }

    if (!passwordCriteria.length || !passwordCriteria.upper || !passwordCriteria.lower || !passwordCriteria.number) {
      setPasswordError('New password must be at least 8 characters with uppercase, lowercase, and a number.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    try {
      setSavingPassword(true);
      const res = await userService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      if (res.data.success) {
        setPasswordSuccess('Password changed successfully.');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        Swal.fire({
          icon: 'success',
          title: 'Password Updated',
          text: 'Your security password has been changed successfully.',
          timer: 2500,
          showConfirmButton: false,
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
        });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update password. Verify your current password.';
      setPasswordError(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  const userDisplayName = profileData?.fullName || profileData?.full_name || user?.fullName || user?.full_name || 'Citizen';
  const userInitials = userDisplayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'C';

  const memberSinceFormatted = profileData?.createdAt
    ? new Date(profileData.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'October 2026';

  if (loading && !profileData) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader2 className="animate-spin text-accent-primary" size={40} style={{ margin: '0 auto 1rem' }} />
          <p className="text-muted">Loading citizen profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Breadcrumb & Header */}
      <div className="breadcrumb" style={{ marginBottom: '1rem' }}>
        <Link to="/citizen/dashboard" className="breadcrumb-link">Citizen Portal</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> My Profile</span>
      </div>

      <div className="page-header" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Citizen Profile</h1>
          <p className="page-subtitle">View and manage your personal account details, civic location, and security credentials.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={() => navigate('/citizen/settings')}
            title="Open Preferences and Settings"
          >
            Preferences & Settings
          </button>
          {!isEditing && (
            <button 
              type="button" 
              className="btn btn-primary" 
              onClick={() => setIsEditing(true)}
              id="btn-edit-profile"
            >
              <Edit3 size={16} /> Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="dashboard-grid">
        {/* Profile Card Header Banner */}
        <div className="col-span-12 dashboard-panel" style={{ padding: '2rem', background: 'linear-gradient(135deg, var(--bg-card), var(--bg-secondary))', border: '1px solid var(--border-color)', position: 'relative', overflow: 'hidden' }}>
          {/* Subtle Accent Glow */}
          <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            {/* Avatar */}
            <div style={{ position: 'relative' }}>
              <div 
                style={{ 
                  width: '96px', 
                  height: '96px', 
                  borderRadius: '50%', 
                  background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', 
                  color: '#000', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '2.25rem', 
                  fontWeight: 700,
                  boxShadow: '0 0 20px rgba(56, 189, 248, 0.25)',
                  overflow: 'hidden'
                }}
              >
                {editForm.avatar && editForm.avatar.startsWith('http') ? (
                  <img src={editForm.avatar} alt="Profile Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : editForm.avatar ? (
                  <span>{editForm.avatar}</span>
                ) : (
                  <span>{userInitials}</span>
                )}
              </div>
              {isEditing && (
                <div style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--bg-card)', border: '1px solid var(--accent-primary)', borderRadius: '50%', padding: '0.4rem', color: 'var(--accent-primary)', display: 'flex' }}>
                  <Camera size={14} />
                </div>
              )}
            </div>

            {/* Profile Info Details */}
            <div style={{ flex: 1, minWidth: '260px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {userDisplayName}
                </h2>
                <span className="badge primary" style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem' }}>
                  Citizen
                </span>
                <span className="badge success" style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <ShieldCheck size={12} /> Active Citizen Account
                </span>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.75rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Mail size={15} className="text-accent-primary" /> {profileData?.email || user?.email}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Phone size={15} className="text-accent-primary" /> {profileData?.mobile || user?.mobile || 'Not provided'}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <MapPin size={15} className="text-accent-primary" /> {profileData?.city || 'Ahmedabad'}, {profileData?.area || 'Central Zone'}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Calendar size={15} className="text-accent-primary" /> Member Since: {memberSinceFormatted}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Civic Engagement Statistics Cards */}
        <div className="col-span-12">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div className="kpi-card cursor-pointer" onClick={() => navigate('/citizen/complaints')}>
              <div className="kpi-card-header">
                <h3 className="kpi-title">Civic Complaints Filed</h3>
                <div className="kpi-icon neutral"><Activity size={18} /></div>
              </div>
              <div className="kpi-value">{stats.totalComplaints}</div>
              <span className="kpi-trend neutral" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                View all complaints <ArrowRight size={12} />
              </span>
            </div>

            <div className="kpi-card cursor-pointer" onClick={() => navigate('/citizen/complaints/pending')}>
              <div className="kpi-card-header">
                <h3 className="kpi-title">Pending Resolution</h3>
                <div className="kpi-icon warning"><Clock size={18} /></div>
              </div>
              <div className="kpi-value text-warning">{stats.pendingComplaints}</div>
              <span className="kpi-trend" style={{ color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                Awaiting review <ArrowRight size={12} />
              </span>
            </div>

            <div className="kpi-card cursor-pointer" onClick={() => navigate('/citizen/complaints/in-progress')}>
              <div className="kpi-card-header">
                <h3 className="kpi-title">In Progress / Assigned</h3>
                <div className="kpi-icon primary"><RefreshCw size={18} /></div>
              </div>
              <div className="kpi-value text-primary">{stats.inProgressComplaints}</div>
              <span className="kpi-trend" style={{ color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                Active city field team <ArrowRight size={12} />
              </span>
            </div>

            <div className="kpi-card cursor-pointer" onClick={() => navigate('/citizen/complaints/resolved')}>
              <div className="kpi-card-header">
                <h3 className="kpi-title">Successfully Resolved</h3>
                <div className="kpi-icon success"><CheckCircle size={18} /></div>
              </div>
              <div className="kpi-value text-success">{stats.resolvedComplaints}</div>
              <span className="kpi-trend" style={{ color: 'var(--accent-success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                Civic issues resolved <ArrowRight size={12} />
              </span>
            </div>
          </div>
        </div>

        {/* Edit Profile Section / Profile Details */}
        <div className="col-span-7">
          <div className="dashboard-panel" style={{ height: '100%' }}>
            <div className="panel-header">
              <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={18} className="text-accent-primary" />
                {isEditing ? 'Edit Profile Information' : 'Personal & Civic Information'}
              </h3>
              {!isEditing && (
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                  onClick={() => setIsEditing(true)}
                >
                  <Edit3 size={14} /> Edit
                </button>
              )}
            </div>

            <div className="panel-content">
              {isEditing ? (
                <form onSubmit={handleSaveProfile}>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label className="form-label" htmlFor="edit-avatar">Avatar Selection / Emblem</label>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      {AVATAR_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setEditForm((prev) => ({ ...prev, avatar: preset.icon }))}
                          style={{
                            background: editForm.avatar === preset.icon ? 'var(--accent-primary)' : 'var(--bg-primary)',
                            color: editForm.avatar === preset.icon ? '#000' : 'var(--text-primary)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '0.5rem',
                            padding: '0.5rem 0.75rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            fontSize: '0.85rem'
                          }}
                        >
                          <span>{preset.icon}</span>
                          <span>{preset.label}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setEditForm((prev) => ({ ...prev, avatar: '' }))}
                        style={{
                          background: !editForm.avatar ? 'var(--accent-primary)' : 'var(--bg-primary)',
                          color: !editForm.avatar ? '#000' : 'var(--text-primary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '0.5rem',
                          padding: '0.5rem 0.75rem',
                          cursor: 'pointer',
                          fontSize: '0.85rem'
                        }}
                      >
                        Initials Avatar
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="edit-fullName">Full Name *</label>
                    <input
                      id="edit-fullName"
                      name="fullName"
                      type="text"
                      className="form-input"
                      value={editForm.fullName}
                      onChange={handleEditChange}
                      placeholder="e.g. Krushn Raval"
                      disabled={savingProfile}
                      required
                    />
                    {profileErrors.fullName && (
                      <p style={{ color: 'var(--accent-danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                        {profileErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="edit-mobile">Mobile Number *</label>
                    <input
                      id="edit-mobile"
                      name="mobile"
                      type="tel"
                      className="form-input"
                      value={editForm.mobile}
                      onChange={handleEditChange}
                      placeholder="10-digit Indian mobile number"
                      maxLength={10}
                      disabled={savingProfile}
                      required
                    />
                    {profileErrors.mobile && (
                      <p style={{ color: 'var(--accent-danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                        {profileErrors.mobile}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="edit-city">Assigned City</label>
                      <input
                        id="edit-city"
                        name="city"
                        type="text"
                        className="form-input"
                        value={editForm.city}
                        onChange={handleEditChange}
                        placeholder="e.g. Ahmedabad"
                        disabled={savingProfile}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="edit-area">Residential Zone / Ward</label>
                      <input
                        id="edit-area"
                        name="area"
                        type="text"
                        className="form-input"
                        value={editForm.area}
                        onChange={handleEditChange}
                        placeholder="e.g. West Zone, Ward 12"
                        disabled={savingProfile}
                      />
                    </div>
                  </div>

                  {/* Read-Only Non-Editable Security Fields Notice */}
                  <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                      <Lock size={14} /> Security-Locked Fields (Cannot be changed directly)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.8rem' }}>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>Email Address: </span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{profileData?.email || user?.email}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>Account Role: </span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Citizen</span>
                      </div>
                    </div>
                  </div>

                  {/* Form Action Buttons */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleCancelEdit}
                      disabled={savingProfile}
                    >
                      <X size={16} /> Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={savingProfile}
                      id="btn-save-profile"
                    >
                      {savingProfile ? (
                        <>
                          <Loader2 size={16} className="animate-spin" /> Saving Changes...
                        </>
                      ) : (
                        <>
                          <Save size={16} /> Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                /* Read-Only Profile View */
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem', marginBottom: '1.5rem' }}>
                    <div>
                      <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Full Legal Name</span>
                      <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{userDisplayName}</strong>
                    </div>

                    <div>
                      <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Registered Email Address</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{profileData?.email || user?.email}</strong>
                        <span title="Email is locked for account security" style={{ color: 'var(--text-muted)' }}><Lock size={13} /></span>
                      </div>
                    </div>

                    <div>
                      <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Contact Mobile Number</span>
                      <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{profileData?.mobile || user?.mobile || 'Not provided'}</strong>
                    </div>

                    <div>
                      <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Portal Access Role</span>
                      <strong style={{ fontSize: '1rem', color: 'var(--accent-primary)' }}>Citizen (Public Urban Member)</strong>
                    </div>

                    <div>
                      <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>City Jurisdiction</span>
                      <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{profileData?.city || 'Ahmedabad'}</strong>
                    </div>

                    <div>
                      <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Civic Zone / Ward</span>
                      <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{profileData?.area || 'Central Zone'}</strong>
                    </div>

                    <div>
                      <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Account Registered</span>
                      <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{memberSinceFormatted}</strong>
                    </div>

                    <div>
                      <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Email Verification</span>
                      <span className="badge success" style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                        Verified
                      </span>
                    </div>
                  </div>

                  <div style={{ padding: '1rem', background: 'rgba(56, 189, 248, 0.05)', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <h4 style={{ margin: '0 0 0.25rem', fontSize: '0.9rem', color: 'var(--accent-primary)' }}>Need to report a new urban issue in your area?</h4>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Submit road repairs, water supply issues, sanitation, or streetlights.</p>
                    </div>
                    <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', flexShrink: 0 }} onClick={() => navigate('/citizen/report-issue')}>
                      Report Civic Issue
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Account Security / Change Password */}
        <div className="col-span-5">
          <div className="dashboard-panel" style={{ height: '100%' }}>
            <div className="panel-header">
              <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <KeyRound size={18} className="text-accent-primary" />
                Account Security & Password
              </h3>
            </div>

            <div className="panel-content">
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                Ensure your account is protected with a strong password. You will need your current password to confirm changes.
              </p>

              {passwordError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--accent-danger)', padding: '0.75rem 1rem', borderRadius: '0.5rem', fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertTriangle size={16} />
                  <span>{passwordError}</span>
                </div>
              )}

              {passwordSuccess && (
                <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: 'var(--accent-success)', padding: '0.75rem 1rem', borderRadius: '0.5rem', fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle size={16} />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword}>
                {/* Current Password */}
                <div className="form-group">
                  <label className="form-label" htmlFor="currentPassword">Current Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="currentPassword"
                      type={showCurrentPass ? 'text' : 'password'}
                      className="form-input"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      placeholder="Enter current password"
                      required
                      disabled={savingPassword}
                      style={{ paddingRight: '2.5rem' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                      aria-label={showCurrentPass ? 'Hide current password' : 'Show current password'}
                    >
                      {showCurrentPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="form-group">
                  <label className="form-label" htmlFor="newPassword">New Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="newPassword"
                      type={showNewPass ? 'text' : 'password'}
                      className="form-input"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="Enter new strong password"
                      required
                      disabled={savingPassword}
                      style={{ paddingRight: '2.5rem' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                      aria-label={showNewPass ? 'Hide new password' : 'Show new password'}
                    >
                      {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirm New Password */}
                <div className="form-group">
                  <label className="form-label" htmlFor="confirmPassword">Confirm New Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="confirmPassword"
                      type={showConfirmPass ? 'text' : 'password'}
                      className="form-input"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      placeholder="Repeat new password"
                      required
                      disabled={savingPassword}
                      style={{ paddingRight: '2.5rem' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                      aria-label={showConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Password Criteria Checklist */}
                {passwordForm.newPassword && (
                  <div style={{ background: 'var(--bg-primary)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.75rem' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Password Strength Requirements:</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem' }}>
                      <div style={{ color: passwordCriteria.length ? 'var(--accent-success)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        {passwordCriteria.length ? <Check size={12} /> : <X size={12} />} At least 8 characters
                      </div>
                      <div style={{ color: passwordCriteria.upper ? 'var(--accent-success)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        {passwordCriteria.upper ? <Check size={12} /> : <X size={12} />} Uppercase letter (A-Z)
                      </div>
                      <div style={{ color: passwordCriteria.lower ? 'var(--accent-success)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        {passwordCriteria.lower ? <Check size={12} /> : <X size={12} />} Lowercase letter (a-z)
                      </div>
                      <div style={{ color: passwordCriteria.number ? 'var(--accent-success)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        {passwordCriteria.number ? <Check size={12} /> : <X size={12} />} Number (0-9)
                      </div>
                      <div style={{ color: passwordCriteria.matches ? 'var(--accent-success)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', gridColumn: 'span 2' }}>
                        {passwordCriteria.matches ? <Check size={12} /> : <X size={12} />} Passwords match
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={savingPassword || !passwordForm.currentPassword || !passwordForm.newPassword}
                  id="btn-change-password"
                >
                  {savingPassword ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Updating Password...
                    </>
                  ) : (
                    <>
                      <Lock size={16} /> Update Password
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
