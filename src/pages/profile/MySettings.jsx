import React from 'react';
import { Settings, User, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function MySettings() {
  const { user } = useAuth();

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>My Settings</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Account Settings</h1>
          <p className="page-subtitle">Manage your personal session and preferences.</p>
        </div>
      </div>
      <div className="dashboard-panel" style={{ maxWidth: '640px' }}>
        <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div><User size={16} className="inline mr-2 text-primary" /><strong>Account:</strong> {user?.full_name || 'User'} ({user?.email || 'N/A'})</div>
          <div><Settings size={16} className="inline mr-2 text-primary" /><strong>Role:</strong> {user?.role || 'N/A'}</div>
          <div className="text-muted text-sm pt-2 border-t border-color">
            <AlertTriangle size={14} className="inline mr-1 text-warning" />
            Active session management API (`/api/auth/sessions`) is not yet implemented on the backend.
          </div>
        </div>
      </div>
    </div>
  );
}
