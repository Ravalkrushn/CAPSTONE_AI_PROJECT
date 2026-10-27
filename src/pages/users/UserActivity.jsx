import React, { useState } from 'react';
import { Download, Search, Activity, LogIn, LogOut, Edit, AlertTriangle, ShieldCheck, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockActivity = [
  { id: 'EVT-001', time: '2025-10-09 09:42:10', user: 'Alex Mercer (ID: USR-1042)', eventType: 'Permission Changed', desc: 'Modified Role for User ID USR-1044', module: 'User Management', result: 'Success', source: 'IP 192.168.1.5 (Chrome, Windows)', type: 'warning', icon: Edit },
  { id: 'EVT-002', time: '2025-10-09 08:15:00', user: 'Sarah Connor (ID: USR-1043)', eventType: 'Alert Resolved', desc: 'Resolved Critical Alert #120A', module: 'Alerts & Operations', result: 'Success', source: 'IP 10.0.0.42 (App, iOS)', type: 'success', icon: ShieldCheck },
  { id: 'EVT-003', time: '2025-10-09 07:30:12', user: 'Alex Mercer (ID: USR-1042)', eventType: 'Login', desc: 'Logged into Admin Portal', module: 'Authentication', result: 'Success', source: 'IP 192.168.1.5 (Chrome, Windows)', type: 'primary', icon: LogIn },
  { id: 'EVT-004', time: '2025-10-08 23:45:00', user: 'Unknown', eventType: 'Failed Login', desc: 'Failed login attempt (Invalid Password)', module: 'Authentication', result: 'Failed', source: 'IP 45.33.22.11 (Unknown)', type: 'danger', icon: AlertTriangle },
  { id: 'EVT-005', time: '2025-10-08 14:20:00', user: 'Marcus Chen (ID: USR-1044)', eventType: 'Report Exported', desc: 'Exported Risk Analysis PDF', module: 'Analytics', result: 'Success', source: 'IP 10.0.0.55 (Firefox, Mac)', type: 'secondary', icon: Download },
];

export default function UserActivity() {
  const [selectedEvent, setSelectedEvent] = useState(null);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <Link to="/admin/users" className="breadcrumb-link"> User Management</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> User Activity</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">User Activity</h1>
          <p className="page-subtitle">Review recorded account activity and user events.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary">
            <Download size={16} /> Export Activity
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Successful Logins (24h)</h3>
            <div className="kpi-icon success"><LogIn size={20} /></div>
          </div>
          <div className="kpi-value">1,432</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Failed Login Attempts</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">45</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Profile/Record Changes</h3>
            <div className="kpi-icon warning"><Edit size={20} /></div>
          </div>
          <div className="kpi-value">128</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Recent Security Events</h3>
            <div className="kpi-icon secondary"><ShieldCheck size={20} /></div>
          </div>
          <div className="kpi-value">12</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="navbar-search" style={{ width: '220px' }}>
          <Search size={16} className="text-muted" />
          <input type="text" placeholder="Search user or email..." />
        </div>
        <input type="date" className="form-input" style={{ width: '160px' }} title="Date Range Start" />
        <span style={{ color: 'var(--text-muted)' }}>to</span>
        <input type="date" className="form-input" style={{ width: '160px' }} title="Date Range End" />
        
        <select className="form-select" style={{ width: '160px' }}>
          <option value="">All Event Types</option>
          <option value="Login">Login / Logout</option>
          <option value="Profile">Profile Updated</option>
          <option value="Role">Role/Permission Changed</option>
          <option value="Security">Account Suspension</option>
        </select>
        
        <select className="form-select" style={{ width: '150px' }}>
          <option value="">All Modules</option>
          <option value="Auth">Authentication</option>
          <option value="User">User Management</option>
        </select>

        <select className="form-select" style={{ width: '140px' }}>
          <option value="">All Results</option>
          <option value="Success">Success</option>
          <option value="Failed">Failed</option>
        </select>

        <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem', marginLeft: 'auto' }}>Clear Filters</button>
      </div>

      <div className="table-container" style={{ marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Event Type</th>
              <th>Description</th>
              <th>Module</th>
              <th>Result</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mockActivity.map(log => (
              <tr key={log.id}>
                <td style={{ color: 'var(--text-muted)' }}>{log.time}</td>
                <td>{log.user}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                     <log.icon size={14} className={`text-accent-${log.type === 'primary' ? 'primary' : log.type === 'danger' ? 'danger' : log.type === 'success' ? 'success' : log.type === 'warning' ? 'warning' : 'secondary'}`} />
                     {log.eventType}
                  </div>
                </td>
                <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{log.desc}</td>
                <td>{log.module}</td>
                <td>
                  <span className={`badge ${log.result === 'Success' ? 'success' : 'danger'}`}>{log.result}</span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button className="action-btn" style={{ fontSize: '0.875rem', color: 'var(--accent-primary)', fontWeight: 500 }} onClick={() => setSelectedEvent(log)}>
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="pagination">
        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Showing 1 to 5 of 2,450 events</span>
        <div className="pagination-controls">
          <select className="form-select" style={{ width: '80px', padding: '0.2rem 0.5rem', height: '30px' }}>
             <option>10</option>
             <option>50</option>
             <option>100</option>
          </select>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginRight: '1rem' }}>per page</span>
          <button className="page-btn" disabled><ChevronLeft size={16} /></button>
          <button className="page-btn"><ChevronRight size={16} /></button>
        </div>
      </div>

      {/* Event Details Drawer */}
      {selectedEvent && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedEvent(null) }}>
          <div className="drawer">
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Event Details</h3>
              <button className="action-btn" onClick={() => setSelectedEvent(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'grid', gap: '1.25rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Event ID</label>
                    <div style={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>{selectedEvent.id}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Timestamp</label>
                    <div style={{ fontSize: '0.875rem' }}>{selectedEvent.time}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Actor (User ID)</label>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--accent-primary)' }}>{selectedEvent.user}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Event Type</label>
                    <div>
                      <span className={`badge neutral`}>
                         <selectedEvent.icon size={12} className="mr-1" />
                         {selectedEvent.eventType}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Module</label>
                    <div style={{ fontSize: '0.875rem' }}>{selectedEvent.module}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Action Description</label>
                    <div style={{ fontSize: '0.875rem', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                      {selectedEvent.desc}
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Result</label>
                    <div><span className={`badge ${selectedEvent.result === 'Success' ? 'success' : 'danger'}`}>{selectedEvent.result}</span></div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Source Information</label>
                    <div style={{ fontSize: '0.875rem', fontFamily: 'monospace', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                      {selectedEvent.source}
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
