import React, { useState } from 'react';
import { RefreshCw, Search, Plus, Filter, FolderTree, Activity, AlertTriangle, Edit2, Play, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockCategories = [
  { id: 'CAT-01', name: 'Traffic and Road Safety', desc: 'Issues regarding potholes, signals, signage.', total: 3200, open: 140, severity: 'Medium', dept: 'Traffic Control', status: 'Active' },
  { id: 'CAT-02', name: 'Water Supply', desc: 'Pipe breaks, contaminated water, low pressure.', total: 1800, open: 85, severity: 'Critical', dept: 'Water Board', status: 'Active' },
  { id: 'CAT-03', name: 'Waste Management', desc: 'Illegal dumping, missed pickups.', total: 2450, open: 60, severity: 'Low', dept: 'Sanitation', status: 'Active' },
  { id: 'CAT-04', name: 'Electricity and Street Lighting', desc: 'Outages, broken street lights, sparking wires.', total: 1900, open: 45, severity: 'Medium', dept: 'Energy Dept', status: 'Active' },
  { id: 'CAT-05', name: 'Noise Pollution', desc: 'Loud parties, construction noise off-hours.', total: 850, open: 12, severity: 'Low', dept: 'Police Dept', status: 'Active' },
  { id: 'CAT-06', name: 'Drainage and Flooding', desc: 'Blocked drains, flooded streets.', total: 1100, open: 110, severity: 'High', dept: 'Public Works', status: 'Active' }
];

export default function ComplaintCategories() {
  const [showForm, setShowForm] = useState(false);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Complaint Management</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Categories</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Complaint Categories</h1>
          <p className="page-subtitle">Manage categories used to classify and route citizen complaints.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> Add Category</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Categories</h3><FolderTree size={18} className="text-primary"/></div>
          <div className="kpi-value">14</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Active Categories</h3><Activity size={18} className="text-success"/></div>
          <div className="kpi-value">12</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Uncategorized</h3><AlertTriangle size={18} className="text-warning"/></div>
          <div className="kpi-value">28</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Most Used</h3><Activity size={18} className="text-primary"/></div>
          <div className="kpi-value" style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>Traffic and Road Safety</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Category List</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '200px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search categories..." />
             </div>
             <select className="form-select"><option>Status: All</option><option>Active</option></select>
             <button className="btn btn-secondary" style={{ padding: '0.4rem 0.5rem' }}><Filter size={16}/></button>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Cat ID</th>
                <th>Category Name</th>
                <th>Description</th>
                <th>Total Complaints</th>
                <th>Open Complaints</th>
                <th>Default Severity</th>
                <th>Assigned Dept</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockCategories.map(cat => (
                <tr key={cat.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{cat.id}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{cat.name}</td>
                  <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-muted)' }}>{cat.desc}</td>
                  <td style={{ fontWeight: 600 }}>{cat.total.toLocaleString()}</td>
                  <td style={{ color: cat.open > 100 ? 'var(--accent-warning)' : 'inherit', fontWeight: 500 }}>{cat.open}</td>
                  <td>
                    <span className={cat.severity === 'Critical' ? 'badge danger' : cat.severity === 'High' ? 'badge warning' : cat.severity === 'Medium' ? 'badge primary' : 'badge neutral'} style={cat.severity === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                      {cat.severity}
                    </span>
                  </td>
                  <td>{cat.dept}</td>
                  <td><span className="badge success">{cat.status}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', marginRight: '0.5rem' }}>
                      <Edit2 size={14} />
                    </button>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>
                      View <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Form Drawer */}
      {showForm && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false) }}>
          <div className="drawer" style={{ width: '450px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Add Category</h3>
              <button className="action-btn" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <form>
                 <div className="form-group">
                   <label className="form-label">Category Name *</label>
                   <input type="text" className="form-input" placeholder="e.g. Stray Animals" required />
                 </div>
                 <div className="form-group">
                   <label className="form-label">Description</label>
                   <textarea className="form-input" rows="3" placeholder="Brief description of the category..." />
                 </div>
                 <div className="form-group">
                   <label className="form-label">Default Severity</label>
                   <select className="form-select">
                     <option>Low</option>
                     <option>Medium</option>
                     <option>High</option>
                     <option>Critical</option>
                   </select>
                 </div>
                 <div className="form-group">
                   <label className="form-label">Default Department</label>
                   <select className="form-select">
                     <option>Select Department...</option>
                     <option>Traffic Control</option>
                     <option>Public Works</option>
                     <option>Animal Control</option>
                   </select>
                 </div>
                 <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <input type="checkbox" id="cat-active" defaultChecked />
                   <label htmlFor="cat-active" style={{ fontSize: '0.875rem' }}>Active</label>
                 </div>
               </form>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }}>Save Category</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
