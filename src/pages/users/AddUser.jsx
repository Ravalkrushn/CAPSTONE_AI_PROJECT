import React, { useState } from 'react';
import { Save, X, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function AddUser() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setShowSuccess(true);
      setTimeout(() => {
        navigate('/admin/users');
      }, 1500);
    }, 1200);
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <Link to="/admin/users" className="breadcrumb-link"> User Management</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Add New User</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Add New User</h1>
          <p className="page-subtitle">Create a user account and assign appropriate access.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/admin/users')}>
            <ArrowLeft size={16} /> Back to All Users
          </button>
        </div>
      </div>

      {showSuccess && (
        <div style={{ padding: '1rem', marginBottom: '1.5rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--accent-success)', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-success)' }}>
          <CheckCircle2 size={20} />
          <span>User successfully created! Redirecting...</span>
        </div>
      )}

      <form className="form-card" onSubmit={handleSubmit}>
        <h3 className="form-section-title">Personal Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Full Name <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
            <input type="text" className="form-input" placeholder="e.g. John Doe" required />
          </div>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Email Address <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
            <input type="email" className="form-input" placeholder="john.doe@example.com" required />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Phone Number</label>
            <input type="tel" className="form-input" placeholder="+1 (555) 000-0000" />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Department</label>
            <select className="form-select">
              <option value="">Select Department...</option>
              <option value="system">System Administration</option>
              <option value="public_works">Public Works</option>
              <option value="traffic">Traffic Management</option>
              <option value="data_science">Data Science</option>
              <option value="none">Not Applicable</option>
            </select>
          </div>
        </div>

        <h3 className="form-section-title">Account Configuration</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">User Role <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
            <select className="form-select" required>
              <option value="">Select a role...</option>
              <option value="superadmin">Super Admin</option>
              <option value="cityofficer">City Officer</option>
              <option value="dataanalyst">Data Analyst</option>
              <option value="citizen">Citizen</option>
            </select>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Only authorized administrators may assign privileged roles.</p>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Account Status</label>
            <select className="form-select">
              <option value="pending">Pending Verification</option>
              <option value="active">Active</option>
            </select>
          </div>
        </div>

        <div className="form-group" style={{ marginTop: '1.5rem' }}>
          <label className="checkbox-label">
            <input type="checkbox" className="checkbox-input" defaultChecked />
            Send Invitation Email with Setup Instructions
          </label>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.5rem 0 0 1.875rem' }}>
             Prefer a secure invitation and account-setup workflow over manually choosing a user's password.
          </p>
        </div>

        <div className="form-group" style={{ marginTop: '1.5rem' }}>
           <label className="form-label">Internal Notes (Optional)</label>
           <textarea className="form-input" rows="3" placeholder="Restricted to authorized administrators..." style={{ resize: 'vertical' }}></textarea>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/users')} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="button" className="btn btn-secondary" disabled={isSubmitting}>
            Create & Add Another
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Processing...</> : <><Save size={16} /> Create User</>}
          </button>
        </div>
      </form>
    </div>
  );
}
