import React from 'react';
import { User, Mail, MapPin, ShieldCheck, Building } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminProfile() {
  const { user } = useAuth();

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Admin Profile</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Administrator Profile</h1>
          <p className="page-subtitle">Authenticated account details from active session.</p>
        </div>
      </div>

      <div className="dashboard-panel" style={{ maxWidth: '640px' }}>
        <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <User size={18} className="text-primary" />
            <div><strong>Full Name:</strong> {user?.full_name || 'Super Admin'}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Mail size={18} className="text-primary" />
            <div><strong>Email:</strong> {user?.email || 'N/A'}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ShieldCheck size={18} className="text-success" />
            <div><strong>Role:</strong> <span className="badge primary">{user?.role || 'SUPER_ADMIN'}</span></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <MapPin size={18} className="text-primary" />
            <div><strong>City / Area:</strong> {user?.city || 'Ahmedabad'} ({user?.area || 'All Zones'})</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Building size={18} className="text-primary" />
            <div><strong>Status:</strong> <span className="badge success">Active</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
