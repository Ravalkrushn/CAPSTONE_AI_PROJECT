import React, { useState } from 'react';
import { Shield, ShieldAlert, ShieldCheck, HelpCircle, Save, CheckSquare, Square } from 'lucide-react';
import { Link } from 'react-router-dom';

const roleCards = [
  { 
    name: 'Super Admin', 
    users: 2,
    icon: ShieldAlert,
    color: 'var(--accent-danger)',
    bullets: [
      'Full administrative access',
      'Manage users and role assignments',
      'Manage system settings',
      'Access audit and security controls'
    ]
  },
  { 
    name: 'City Officer', 
    users: 14,
    icon: ShieldCheck,
    color: 'var(--accent-primary)',
    bullets: [
      'Access assigned city zones',
      'Manage authorized operational alerts',
      'Process assigned complaints',
      'View permitted city reports'
    ]
  },
  { 
    name: 'Data Analyst', 
    users: 8,
    icon: Shield,
    color: 'var(--accent-warning)',
    bullets: [
      'Access authorized datasets',
      'Review AI predictions and anomalies',
      'View and generate permitted reports',
      'Manage models if explicitly authorized'
    ]
  },
  { 
    name: 'Citizen', 
    users: 12426,
    icon: HelpCircle,
    color: 'var(--text-muted)',
    bullets: [
      'View/edit permitted profile fields',
      'Submit complaints',
      'View their own complaint status',
      'Access permitted public information'
    ]
  }
];

const modules = [
  'Dashboard', 'User Management', 'City Management', 'AI & Predictions', 
  'Data Management', 'Alerts & Operations', 'Complaint Management', 
  'Analytics & Reports', 'Anomaly Center', 'Security & Audit', 'System Settings'
];

const initialPermissions = {
  'Dashboard': { super: true, officer: true, analyst: true, citizen: true },
  'User Management': { super: true, officer: false, analyst: false, citizen: false },
  'City Management': { super: true, officer: true, analyst: false, citizen: false },
  'AI & Predictions': { super: true, officer: true, analyst: true, citizen: false },
  'Data Management': { super: true, officer: false, analyst: true, citizen: false },
  'Alerts & Operations': { super: true, officer: true, analyst: false, citizen: false },
  'Complaint Management': { super: true, officer: true, analyst: false, citizen: true },
  'Analytics & Reports': { super: true, officer: true, analyst: true, citizen: false },
  'Anomaly Center': { super: true, officer: false, analyst: true, citizen: false },
  'Security & Audit': { super: true, officer: false, analyst: false, citizen: false },
  'System Settings': { super: true, officer: false, analyst: false, citizen: false },
};

export default function RolesPermissions() {
  const [permissions, setPermissions] = useState(initialPermissions);

  const togglePermission = (mod, roleKey) => {
    setPermissions({
      ...permissions,
      [mod]: {
        ...permissions[mod],
        [roleKey]: !permissions[mod][roleKey]
      }
    });
  };

  const getCheckIcon = (hasPerm, mod, roleKey) => {
    const isSuperAdmin = roleKey === 'super';
    return hasPerm ? (
       <div className="matrix-checkbox" onClick={() => !isSuperAdmin && togglePermission(mod, roleKey)}>
         <CheckSquare size={20} className={isSuperAdmin ? 'text-muted' : 'text-accent-primary'} />
       </div>
    ) : (
       <div className="matrix-checkbox" onClick={() => !isSuperAdmin && togglePermission(mod, roleKey)}>
         <Square size={20} className="text-muted" />
       </div>
    );
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <Link to="/admin/users" className="breadcrumb-link"> User Management</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Roles & Permissions</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Roles & Permissions</h1>
          <p className="page-subtitle">Manage role-based access across UrbanPulse AI.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-primary">
            <Save size={16} /> Save Changes
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {roleCards.map(role => (
          <div key={role.name} className="dashboard-panel" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <role.icon size={24} style={{ color: role.color }} />
                <h3 style={{ margin: 0, fontSize: '1.125rem', color: 'var(--text-primary)' }}>{role.name}</h3>
              </div>
              <span className="badge neutral">{role.users.toLocaleString()} users</span>
            </div>
            
            <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: '1.6' }}>
              {role.bullets.map((bullet, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{bullet}</li>
              ))}
            </ul>

            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '1rem' }}>
              <button className="action-btn" style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--accent-primary)', padding: 0 }}>
                View Users
              </button>
              <button className="action-btn" style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)', padding: 0 }}>
                Edit Permissions
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="table-container" style={{ overflowX: 'auto' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Permission Matrix</h3>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Super Admin permissions are locked to prevent accidental lockouts.
          </p>
        </div>
        <table className="data-table" style={{ minWidth: '700px' }}>
          <thead>
            <tr>
              <th>Module Access (View / Manage)</th>
              <th className="matrix-cell">Super Admin</th>
              <th className="matrix-cell">City Officer</th>
              <th className="matrix-cell">Data Analyst</th>
              <th className="matrix-cell">Citizen</th>
            </tr>
          </thead>
          <tbody>
            {modules.map(mod => (
              <tr key={mod}>
                <td style={{ fontWeight: 500 }}>{mod}</td>
                <td className="matrix-cell">{getCheckIcon(permissions[mod].super, mod, 'super')}</td>
                <td className="matrix-cell">{getCheckIcon(permissions[mod].officer, mod, 'officer')}</td>
                <td className="matrix-cell">{getCheckIcon(permissions[mod].analyst, mod, 'analyst')}</td>
                <td className="matrix-cell">{getCheckIcon(permissions[mod].citizen, mod, 'citizen')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
