import React, { useState } from 'react';
import { Search, Plus, Download, MapPin, CheckCircle2, ShieldAlert, XCircle, Edit2, Map, MoreVertical, X, Save } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const mockZones = [
  { id: 'Z-101', name: 'Downtown Center', ward: 'Ward 1', pop: '45,000', riskLevel: 'Critical Risk', riskScore: 92, status: 'Critical', alerts: 4, complaints: 12, updated: '10 mins ago' },
  { id: 'Z-102', name: 'Westside Residential', ward: 'Ward 3', pop: '28,500', riskLevel: 'Moderate Risk', riskScore: 45, status: 'Active', alerts: 1, complaints: 5, updated: '1 hour ago' },
  { id: 'Z-103', name: 'North Industrial', ward: 'Ward 4', pop: '12,000', riskLevel: 'High Risk', riskScore: 78, status: 'Monitoring', alerts: 3, complaints: 2, updated: '2 hours ago' },
  { id: 'Z-104', name: 'South Park', ward: 'Ward 2', pop: '35,000', riskLevel: 'Low Risk', riskScore: 12, status: 'Active', alerts: 0, complaints: 1, updated: '5 hours ago' },
  { id: 'Z-105', name: 'Old Town Heights', ward: 'Ward 1', pop: '18,200', riskLevel: 'Low Risk', riskScore: 24, status: 'Active', alerts: 0, complaints: 0, updated: '2 days ago' },
];

export default function CityOpsZones() {
  const navigate = useNavigate();
  const [showAddDrawer, setShowAddDrawer] = useState(false);

  const getRiskBadge = (level) => {
    switch(level) {
      case 'Low Risk': return 'badge primary';
      case 'Moderate Risk': return 'badge warning';
      case 'High Risk': return 'badge danger';
      case 'Critical Risk': return 'badge danger';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/city-ops/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <Link to="/city-ops/city" className="breadcrumb-link"> City Management</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Manage Zones</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Zones</h1>
          <p className="page-subtitle">Create, review and maintain city zones.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary">
            <Download size={16} /> Export Zones
          </button>
          <button className="btn btn-primary" onClick={() => setShowAddDrawer(true)}>
            <Plus size={16} /> Add Zone
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Zones</h3>
            <div className="kpi-icon primary"><MapPin size={20} /></div>
          </div>
          <div className="kpi-value">45</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Zones</h3>
            <div className="kpi-icon success"><CheckCircle2 size={20} /></div>
          </div>
          <div className="kpi-value">44</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">High-Risk Zones</h3>
            <div className="kpi-icon danger"><ShieldAlert size={20} /></div>
          </div>
          <div className="kpi-value">8</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Inactive Zones</h3>
            <div className="kpi-icon neutral"><XCircle size={20} /></div>
          </div>
          <div className="kpi-value">1</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="navbar-search" style={{ width: '250px' }}>
          <Search size={16} className="text-muted" />
          <input type="text" placeholder="Search by name, ID or ward..." />
        </div>
        <select className="form-select" style={{ width: '160px' }}>
          <option value="">All Risk Levels</option>
          <option value="Low">Low Risk</option>
          <option value="Moderate">Moderate Risk</option>
          <option value="High">High Risk</option>
          <option value="Critical">Critical Risk</option>
        </select>
        <select className="form-select" style={{ width: '140px' }}>
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <select className="form-select" style={{ width: '140px' }}>
          <option value="">All Wards</option>
          <option value="Ward 1">Ward 1</option>
          <option value="Ward 2">Ward 2</option>
        </select>
        <select className="form-select" style={{ width: '160px', marginLeft: 'auto' }}>
          <option value="name">Sort by Name</option>
          <option value="risk">Sort by Risk Score</option>
          <option value="updated">Sort by Last Updated</option>
        </select>
        <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem' }}>Clear</button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Zone ID</th>
              <th>Zone Name</th>
              <th>Ward / Area</th>
              <th>Population</th>
              <th>Risk Level</th>
              <th>Risk Score</th>
              <th>Active Alerts</th>
              <th>Pending Complaints</th>
              <th>Status</th>
              <th>Last Updated</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mockZones.map(zone => (
              <tr key={zone.id}>
                <td style={{ color: 'var(--text-muted)' }}>{zone.id}</td>
                <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{zone.name}</td>
                <td>{zone.ward}</td>
                <td>{zone.pop}</td>
                <td><span className={getRiskBadge(zone.riskLevel)}>{zone.riskLevel}</span></td>
                <td>
                   <span style={{ fontWeight: 600, color: zone.riskScore > 75 ? 'var(--accent-danger)' : zone.riskScore > 40 ? 'var(--accent-warning)' : 'var(--text-primary)' }}>
                     {zone.riskScore}
                   </span>
                </td>
                <td>{zone.alerts}</td>
                <td>{zone.complaints}</td>
                <td>
                  <span className={`badge ${zone.status === 'Active' ? 'success' : zone.status === 'Critical' ? 'danger' : 'warning'}`}>{zone.status}</span>
                </td>
                <td style={{ color: 'var(--text-muted)' }}>{zone.updated}</td>
                <td style={{ textAlign: 'right' }}>
                  <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                    <button className="action-btn" title="View Details" onClick={() => setShowAddDrawer(true)}><Edit2 size={16} /></button>
                    <button className="action-btn" title="View on Risk Map" onClick={() => navigate('/city-ops/city/risk-map')}><Map size={16} /></button>
                    <button className="action-btn" title="More Options"><MoreVertical size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Zone Drawer */}
      {showAddDrawer && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowAddDrawer(false) }}>
          <div className="drawer" style={{ width: '450px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Add New Zone</h3>
              <button className="action-btn" onClick={() => setShowAddDrawer(false)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <form id="zone-form" onSubmit={(e) => { e.preventDefault(); setShowAddDrawer(false); }}>
                 <div className="form-group">
                   <label className="form-label">Zone Name <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                   <input type="text" className="form-input" placeholder="e.g. Downtown Commercial" required />
                 </div>
                 
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div className="form-group">
                     <label className="form-label">Zone ID <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                     <input type="text" className="form-input" placeholder="Z-XXX" required />
                   </div>
                   <div className="form-group">
                     <label className="form-label">Ward / Area</label>
                     <select className="form-select">
                        <option value="1">Ward 1</option>
                        <option value="2">Ward 2</option>
                        <option value="3">Ward 3</option>
                     </select>
                   </div>
                 </div>

                 <div className="form-group">
                   <label className="form-label">Description</label>
                   <textarea className="form-input" rows="3" placeholder="Brief details about this zone..."></textarea>
                 </div>

                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div className="form-group">
                     <label className="form-label">Population</label>
                     <input type="number" className="form-input" placeholder="0" />
                   </div>
                   <div className="form-group">
                     <label className="form-label">Zone Status</label>
                     <select className="form-select">
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                     </select>
                   </div>
                 </div>

                 <div className="form-group">
                   <label className="form-label">Boundary Coordinates / Map Data</label>
                   <div style={{ padding: '1rem', background: 'var(--bg-secondary)', border: '1px dashed var(--border-color)', borderRadius: '0.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                     [ Map Selector Component Placeholder ]<br/>
                     <span style={{ fontSize: '0.75rem' }}>A real map integration will allow drawing bounds here.</span>
                   </div>
                 </div>
               </form>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddDrawer(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }} type="submit" form="zone-form">
                <Save size={16} /> Save Zone
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
