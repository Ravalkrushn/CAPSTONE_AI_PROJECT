import React, { useState } from 'react';
import { Search, Filter, Plus, Download, Users, UserCheck, Clock, UserX, X, MoreVertical, Edit2, ShieldAlert, Activity, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const mockUsers = [
  { id: 'USR-1042', name: 'Alex Mercer', email: 'alex.m@urbanpulse.ai', role: 'Super Admin', dept: 'System Admin', status: 'Active', lastLogin: '10 mins ago', joined: '2025-01-15', verified: true },
  { id: 'USR-1043', name: 'Sarah Connor', email: 's.connor@city.gov', role: 'City Officer', dept: 'Public Works', status: 'Active', lastLogin: '2 hours ago', joined: '2025-02-01', verified: true },
  { id: 'USR-1044', name: 'Marcus Chen', email: 'm.chen@analytics.io', role: 'Data Analyst', dept: 'Data Science', status: 'Pending Verification', lastLogin: 'Never', joined: '2025-10-08', verified: false },
  { id: 'USR-1045', name: 'Elena Rostova', email: 'elena.r@public.org', role: 'Citizen', dept: 'N/A', status: 'Active', lastLogin: '1 day ago', joined: '2025-05-22', verified: true },
  { id: 'USR-1046', name: 'David Kim', email: 'd.kim@city.gov', role: 'City Officer', dept: 'Traffic', status: 'Suspended', lastLogin: '2 weeks ago', joined: '2025-03-10', verified: true },
];

export default function AllUsers() {
  const navigate = useNavigate();
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRows, setSelectedRows] = useState([]);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Active': return 'badge success';
      case 'Pending Verification': return 'badge warning';
      case 'Suspended': return 'badge danger';
      default: return 'badge neutral';
    }
  };

  const getRoleBadge = (role) => {
    switch(role) {
      case 'Super Admin': return 'badge primary';
      case 'City Officer': return 'badge secondary';
      case 'Data Analyst': return 'badge warning';
      case 'Citizen': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  const toggleRow = (id) => {
    if (selectedRows.includes(id)) setSelectedRows(selectedRows.filter(r => r !== id));
    else setSelectedRows([...selectedRows, id]);
  };

  const toggleAll = (e) => {
    if (e.target.checked) setSelectedRows(mockUsers.map(u => u.id));
    else setSelectedRows([]);
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> User Management </span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> All Users</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">All Users</h1>
          <p className="page-subtitle">Manage registered users, roles and account status.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary">
            <Download size={16} /> Export CSV
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/admin/users/add')}>
            <Plus size={16} /> Add New User
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Users</h3>
            <div className="kpi-icon primary"><Users size={20} /></div>
          </div>
          <div className="kpi-value">12,450</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Users</h3>
            <div className="kpi-icon success"><UserCheck size={20} /></div>
          </div>
          <div className="kpi-value">12,100</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Pending Verification</h3>
            <div className="kpi-icon warning"><Clock size={20} /></div>
          </div>
          <div className="kpi-value">245</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Suspended Users</h3>
            <div className="kpi-icon danger"><UserX size={20} /></div>
          </div>
          <div className="kpi-value">105</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="navbar-search" style={{ width: '250px' }}>
          <Search size={16} className="text-muted" />
          <input type="text" placeholder="Search by name, email or ID..." />
        </div>
        <select className="form-select" style={{ width: '180px' }}>
          <option value="">All Roles</option>
          <option value="Super Admin">Super Admin</option>
          <option value="City Officer">City Officer</option>
          <option value="Data Analyst">Data Analyst</option>
          <option value="Citizen">Citizen</option>
        </select>
        <select className="form-select" style={{ width: '180px' }}>
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Pending Verification">Pending Verification</option>
          <option value="Suspended">Suspended</option>
        </select>
        <select className="form-select" style={{ width: '180px' }}>
          <option value="">All Departments</option>
        </select>
        <select className="form-select" style={{ width: '160px', marginLeft: 'auto' }}>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="az">Name A-Z</option>
        </select>
        <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem' }}>Clear Filters</button>
      </div>

      <div className="table-container" style={{ marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>
                <input type="checkbox" className="checkbox-input" onChange={toggleAll} checked={selectedRows.length === mockUsers.length && mockUsers.length > 0} />
              </th>
              <th>User</th>
              <th>User ID</th>
              <th>Role</th>
              <th>Department</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Joined Date</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mockUsers.map(user => (
              <tr key={user.id}>
                <td>
                  <input type="checkbox" className="checkbox-input" checked={selectedRows.includes(user.id)} onChange={() => toggleRow(user.id)} />
                </td>
                <td>
                  <div className="user-info-cell" style={{ cursor: 'pointer' }} onClick={() => setSelectedUser(user)}>
                    <div className="user-avatar-small">{user.name.split(' ').map(n=>n[0]).join('')}</div>
                    <div className="user-details">
                      <span style={{ fontWeight: 500, color: 'var(--accent-primary)' }}>{user.name}</span>
                      <span className="user-email">{user.email}</span>
                    </div>
                  </div>
                </td>
                <td style={{ color: 'var(--text-muted)' }}>{user.id}</td>
                <td><span className={getRoleBadge(user.role)}>{user.role}</span></td>
                <td>{user.dept}</td>
                <td><span className={getStatusBadge(user.status)}>{user.status}</span></td>
                <td style={{ color: 'var(--text-muted)' }}>{user.lastLogin}</td>
                <td style={{ color: 'var(--text-muted)' }}>{user.joined}</td>
                <td style={{ textAlign: 'right' }}>
                  <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                    <button className="action-btn" title="Edit"><Edit2 size={16} /></button>
                    <button className="action-btn" title="More Options"><MoreVertical size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Showing 1 to 5 of 12,450 records {selectedRows.length > 0 && `(${selectedRows.length} selected)`}</span>
        <div className="pagination-controls">
          <select className="form-select" style={{ width: '80px', padding: '0.2rem 0.5rem', height: '30px' }}>
             <option>10</option>
             <option>25</option>
             <option>50</option>
          </select>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginRight: '1rem' }}>per page</span>
          <button className="page-btn" disabled><ChevronLeft size={16} /></button>
          <button className="page-btn"><ChevronRight size={16} /></button>
        </div>
      </div>

      {/* User Details Drawer */}
      {selectedUser && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedUser(null) }}>
          <div className="drawer">
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>User Details</h3>
              <button className="action-btn" onClick={() => setSelectedUser(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--bg-hover), var(--border-color))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                    {selectedUser.name.split(' ').map(n=>n[0]).join('')}
                  </div>
                  <div>
                    <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedUser.name}</h2>
                    <span className={getStatusBadge(selectedUser.status)}>{selectedUser.status}</span>
                  </div>
               </div>

               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Email Address</label>
                    <div style={{ fontSize: '0.875rem' }}>{selectedUser.email}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>User ID</label>
                    <div style={{ fontSize: '0.875rem' }}>{selectedUser.id}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Role</label>
                    <div><span className={getRoleBadge(selectedUser.role)}>{selectedUser.role}</span></div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Department</label>
                    <div style={{ fontSize: '0.875rem' }}>{selectedUser.dept}</div>
                  </div>
               </div>

               <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginBottom: '2rem' }}>
                 <h4 style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)' }}>Security & Activity</h4>
                 <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                     <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Email Verification</span>
                     <span style={{ fontSize: '0.875rem', color: selectedUser.verified ? 'var(--accent-success)' : 'var(--accent-warning)' }}>{selectedUser.verified ? 'Verified' : 'Pending'}</span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                     <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Registration Date</span>
                     <span style={{ fontSize: '0.875rem' }}>{selectedUser.joined}</span>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                     <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Last Successful Login</span>
                     <span style={{ fontSize: '0.875rem' }}>{selectedUser.lastLogin}</span>
                   </div>
                 </div>
               </div>
               
               <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem' }}>
                 <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <Activity size={16} className="text-accent-primary" /> Recent Activity
                 </h4>
                 <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Logged in from IP 192.168.1.5 (10 mins ago)</p>
               </div>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }}><Edit2 size={16} /> Edit User</button>
              {selectedUser.status === 'Suspended' ? (
                 <button className="btn btn-primary" style={{ flex: 1 }}>Activate Account</button>
              ) : (
                 <button className="btn btn-danger" style={{ flex: 1 }}><ShieldAlert size={16} /> Suspend</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
