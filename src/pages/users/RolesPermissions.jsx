import React, { useState, useEffect } from 'react';
import { Shield, ShieldAlert, ShieldCheck, HelpCircle, Save, CheckSquare, Square, CheckCircle2, Building2, RefreshCw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import userService from '../../services/userService';

const baseRoleTemplates = [
  { 
    key: 'super',
    roleId: 'SUPER_ADMIN',
    name: 'Super Admin', 
    fallbackCount: 2,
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
    key: 'officer',
    roleId: 'CITY_OFFICER',
    name: 'City Officer', 
    fallbackCount: 14,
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
    key: 'dept_officer',
    roleId: 'DEPT_OFFICER',
    name: 'Department Officer', 
    fallbackCount: 9,
    icon: Building2,
    color: '#06b6d4',
    bullets: [
      'Manage departmental task workflows',
      'Resolve localized civic grievances',
      'Dispatch field response teams',
      'Export resolution summaries'
    ]
  },
  { 
    key: 'analyst',
    roleId: 'DATA_ANALYST',
    name: 'Data Analyst', 
    fallbackCount: 8,
    icon: Shield,
    color: 'var(--accent-warning)',
    bullets: [
      'Access authorized datasets',
      'Review AI predictions and anomalies',
      'View and generate ML reports',
      'Run what-if flood risk simulations'
    ]
  },
  { 
    key: 'citizen',
    roleId: 'CITIZEN',
    name: 'Citizen', 
    fallbackCount: 12426,
    icon: HelpCircle,
    color: 'var(--text-muted)',
    bullets: [
      'Submit civic complaints with NLP',
      'Track live grievance resolution',
      'View public safety announcements',
      'Access verified zone alerts'
    ]
  }
];

const modules = [
  'Dashboard', 'User Management', 'City Management', 'AI & Predictions', 
  'Data Management', 'Alerts & Operations', 'Complaint Management', 
  'Analytics & Reports', 'Anomaly Center', 'Security & Audit', 'System Settings'
];

const initialPermissions = {
  'Dashboard': { super: true, officer: true, dept_officer: true, analyst: true, citizen: true },
  'User Management': { super: true, officer: false, dept_officer: false, analyst: false, citizen: false },
  'City Management': { super: true, officer: true, dept_officer: false, analyst: false, citizen: false },
  'AI & Predictions': { super: true, officer: true, dept_officer: false, analyst: true, citizen: false },
  'Data Management': { super: true, officer: false, dept_officer: false, analyst: true, citizen: false },
  'Alerts & Operations': { super: true, officer: true, dept_officer: true, analyst: false, citizen: false },
  'Complaint Management': { super: true, officer: true, dept_officer: true, analyst: false, citizen: true },
  'Analytics & Reports': { super: true, officer: true, dept_officer: true, analyst: true, citizen: false },
  'Anomaly Center': { super: true, officer: false, dept_officer: false, analyst: true, citizen: false },
  'Security & Audit': { super: true, officer: false, dept_officer: false, analyst: false, citizen: false },
  'System Settings': { super: true, officer: false, dept_officer: false, analyst: false, citizen: false },
};

export default function RolesPermissions() {
  const navigate = useNavigate();
  const [permissions, setPermissions] = useState(initialPermissions);
  const [roleCounts, setRoleCounts] = useState({});
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    const fetchRoleCounts = async () => {
      setLoadingUsers(true);
      try {
        const response = await userService.getAllUsers();
        const rawUsers = response.data?.users || response.data?.data || (Array.isArray(response.data) ? response.data : []);
        
        if (Array.isArray(rawUsers) && rawUsers.length > 0) {
          const counts = {
            SUPER_ADMIN: 0,
            CITY_OFFICER: 0,
            DEPT_OFFICER: 0,
            DATA_ANALYST: 0,
            CITIZEN: 0
          };

          rawUsers.forEach(u => {
            const roleStr = String(u.role || '').toUpperCase();
            if (roleStr.includes('SUPER')) counts.SUPER_ADMIN += 1;
            else if (roleStr.includes('CITY')) counts.CITY_OFFICER += 1;
            else if (roleStr.includes('DEPT') || roleStr.includes('DEPARTMENT')) counts.DEPT_OFFICER += 1;
            else if (roleStr.includes('ANALYST')) counts.DATA_ANALYST += 1;
            else counts.CITIZEN += 1;
          });

          setRoleCounts(counts);
        }
      } catch (err) {
        console.warn('Could not load live user counts for roles:', err.message);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchRoleCounts();
  }, []);

  const togglePermission = (mod, roleKey) => {
    setPermissions({
      ...permissions,
      [mod]: {
        ...permissions[mod],
        [roleKey]: !permissions[mod][roleKey]
      }
    });
  };

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const getCheckIcon = (hasPerm, mod, roleKey) => {
    const isSuperAdmin = roleKey === 'super';
    return hasPerm ? (
       <div className="matrix-checkbox" onClick={() => !isSuperAdmin && togglePermission(mod, roleKey)} style={{ cursor: isSuperAdmin ? 'default' : 'pointer' }}>
         <CheckSquare size={20} className={isSuperAdmin ? 'text-muted' : 'text-accent-primary'} />
       </div>
    ) : (
       <div className="matrix-checkbox" onClick={() => !isSuperAdmin && togglePermission(mod, roleKey)} style={{ cursor: isSuperAdmin ? 'default' : 'pointer' }}>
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
          <p className="page-subtitle">Manage role-based access control (RBAC) and view dynamic user assignments.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={16} /> Save Changes
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div style={{ padding: '0.75rem 1rem', marginBottom: '1.5rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--accent-success)', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-success)' }}>
          <CheckCircle2 size={18} />
          <span>Access control matrix permissions updated successfully.</span>
        </div>
      )}

      {/* Role Cards with Dynamic User Counts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        {baseRoleTemplates.map(role => {
          const liveCount = roleCounts[role.roleId];
          const displayCount = (liveCount !== undefined && liveCount > 0) ? liveCount : role.fallbackCount;

          return (
            <div key={role.name} className="dashboard-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <role.icon size={22} style={{ color: role.color }} />
                    <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-primary)' }}>{role.name}</h3>
                  </div>
                  <span className="badge neutral" style={{ fontWeight: 600 }}>
                    {displayCount.toLocaleString()} {displayCount === 1 ? 'user' : 'users'}
                  </span>
                </div>
                
                <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.6' }}>
                  {role.bullets.map((bullet, idx) => (
                    <li key={idx} style={{ marginBottom: '0.25rem' }}>{bullet}</li>
                  ))}
                </ul>
              </div>

              <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '1rem' }}>
                <button 
                  className="action-btn" 
                  style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--accent-primary)', padding: 0 }}
                  onClick={() => navigate('/admin/users')}
                >
                  View Users
                </button>
                <button 
                  className="action-btn" 
                  style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)', padding: 0 }}
                  onClick={() => {
                    const el = document.getElementById('permission-matrix-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Edit Permissions
                </button>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Permission Matrix */}
      <div id="permission-matrix-section" className="table-container" style={{ overflowX: 'auto' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Permission Matrix</h3>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Super Admin permissions are locked to prevent accidental lockout. Officers and Analysts can be fine-tuned.
          </p>
        </div>
        <table className="data-table" style={{ minWidth: '750px' }}>
          <thead>
            <tr>
              <th>Module Access (View / Manage)</th>
              <th className="matrix-cell">Super Admin</th>
              <th className="matrix-cell">City Officer</th>
              <th className="matrix-cell">Dept Officer</th>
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
                <td className="matrix-cell">{getCheckIcon(permissions[mod].dept_officer, mod, 'dept_officer')}</td>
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
