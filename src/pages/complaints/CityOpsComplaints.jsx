import React, { useState } from 'react';
import { RefreshCw, Search, Filter, AlertTriangle, AlertCircle, CheckCircle2, Clock, MapPin, MessageSquare, ChevronRight, X, User, Activity } from 'lucide-react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const mockComplaints = [
  { id: 'CMP-8001', title: 'Pothole on Main St', category: 'Roads and Potholes', zone: 'Downtown Center', severity: 'Medium', status: 'New', dept: 'Roads and Infrastructure', submittedAt: '2 hours ago', updated: '2 hours ago', desc: 'Large pothole near the intersection, causing traffic slowdowns and vehicle damage.', resolutionNotes: '' },
  { id: 'CMP-8002', title: 'Water Main Break', category: 'Water Supply', zone: 'North Sector', severity: 'Critical', status: 'In Progress', dept: 'Water and Drainage', submittedAt: '4 hours ago', updated: '1 hour ago', desc: 'Water flooding the street from a broken main, causing structural risks.', resolutionNotes: 'Crew dispatched, main shut off.' },
  { id: 'CMP-8003', title: 'Illegal Dumping', category: 'Waste Management', zone: 'Industrial Park', severity: 'High', status: 'Assigned', dept: 'Waste Management', submittedAt: '1 day ago', updated: '4 hours ago', desc: 'Hazardous waste dumped near the old factory.', resolutionNotes: '' },
  { id: 'CMP-8004', title: 'Streetlight Outage', category: 'Street Lighting', zone: 'University District', severity: 'Low', status: 'Resolved', dept: 'Public Works', submittedAt: '3 days ago', updated: '1 day ago', desc: 'Entire block is completely dark at night.', resolutionNotes: 'Bulbs replaced.' },
  { id: 'CMP-8005', title: 'Clogged Drain', category: 'Drainage and Flooding', zone: 'Westside Residential', severity: 'Medium', status: 'On Hold', dept: 'Water and Drainage', submittedAt: '2 days ago', updated: '12 hours ago', desc: 'Drain completely blocked by debris, risks flooding during rain.', resolutionNotes: 'Awaiting specialized equipment.' }
];

const statusData = [
  { name: 'New', value: 14, color: 'var(--accent-danger)' },
  { name: 'Assigned', value: 25, color: 'var(--accent-warning)' },
  { name: 'In Progress', value: 45, color: 'var(--accent-primary)' },
  { name: 'On Hold', value: 8, color: '#94a3b8' },
  { name: 'Resolved', value: 120, color: 'var(--accent-success)' }
];

const categoryData = [
  { name: 'Roads', count: 35 },
  { name: 'Water', count: 22 },
  { name: 'Waste', count: 18 },
  { name: 'Lighting', count: 15 },
  { name: 'Traffic', count: 12 },
  { name: 'Other', count: 8 }
];

export default function CityOpsComplaints() {
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const getSeverityBadge = (severity) => {
    switch(severity) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning'; 
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'New': return 'badge danger';
      case 'Assigned': return 'badge warning';
      case 'In Progress': return 'badge primary';
      case 'On Hold': return 'badge neutral';
      case 'Resolved': return 'badge success';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/city-ops/dashboard" className="breadcrumb-link">City Operations</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Operations & Intelligence</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Complaint Management</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Complaint Management</h1>
          <p className="page-subtitle">Review citizens' complaints, assess severity, coordinate departments, and monitor resolution.</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Assigned City: Metropolis City | Last updated: Just now (Demo Data)</div>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Complaints</h3><MessageSquare size={16} className="text-primary"/></div>
          <div className="kpi-value">212</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">New Complaints</h3><AlertCircle size={16} className="text-danger"/></div>
          <div className="kpi-value">14</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Pending Complaints</h3><Clock size={16} className="text-warning"/></div>
          <div className="kpi-value">33</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">High/Critical Severity</h3><AlertTriangle size={16} className="text-danger"/></div>
          <div className="kpi-value">12</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">In-Progress</h3><Activity size={16} className="text-primary"/></div>
          <div className="kpi-value">45</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved</h3><CheckCircle2 size={16} className="text-success"/></div>
          <div className="kpi-value">120</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="dashboard-panel" style={{ gridColumn: 'span 5', height: '100%' }}>
          <div className="panel-header">
            <h3 className="panel-title">Complaint Status Overview</h3>
          </div>
          <div className="panel-content" style={{ height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                  {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="dashboard-panel" style={{ gridColumn: 'span 7', height: '100%' }}>
          <div className="panel-header">
            <h3 className="panel-title">Complaints by Category</h3>
          </div>
          <div className="panel-content" style={{ height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip cursor={{fill: 'var(--bg-secondary)', opacity: 0.4}} contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Bar dataKey="count" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Complaints Register</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '220px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search ID, title, category..." />
             </div>
             <select className="form-select"><option>Zone: All</option><option>Downtown Center</option></select>
             <select className="form-select"><option>Severity: All</option><option>Critical</option></select>
             <select className="form-select"><option>Status: All</option><option>New</option></select>
             <select className="form-select"><option>Dept: All</option><option>Roads and Infrastructure</option></select>
             <button className="btn btn-secondary" style={{ padding: '0.4rem 0.5rem' }}><Filter size={16}/></button>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Affected Zone</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Assigned Dept</th>
                <th>Submitted At</th>
                <th>Last Updated</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockComplaints.map(cmp => (
                <tr key={cmp.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{cmp.id}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{cmp.title}</td>
                  <td>{cmp.category}</td>
                  <td>{cmp.zone}</td>
                  <td>
                    <span className={getSeverityBadge(cmp.severity)} style={cmp.severity === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                      {cmp.severity}
                    </span>
                  </td>
                  <td><span className={getStatusBadge(cmp.status)}>{cmp.status}</span></td>
                  <td>{cmp.dept}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{cmp.submittedAt}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{cmp.updated}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedComplaint(cmp)}>
                      Details <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Drawer */}
      {selectedComplaint && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedComplaint(null) }}>
          <div className="drawer" style={{ width: '550px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Complaint Details</h3>
              <button className="action-btn" onClick={() => setSelectedComplaint(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedComplaint.title}</h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedComplaint.id}</div>
                 </div>
                 <span className={getStatusBadge(selectedComplaint.status)}>{selectedComplaint.status}</span>
               </div>
               
               <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                 <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                   {selectedComplaint.desc}
                 </p>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedComplaint.category}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><MapPin size={12} style={{display:'inline'}}/> Affected Zone</label>
                     <div style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>{selectedComplaint.zone}</div>
                     <div style={{ height: '100px', width: '100%', borderRadius: '0.25rem', overflow: 'hidden' }}>
                       <MapContainer center={[23.0225, 72.5714]} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false} attributionControl={false}>
                         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                       </MapContainer>
                     </div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Severity</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 600 }} className={selectedComplaint.severity === 'Critical' ? 'text-danger' : selectedComplaint.severity === 'High' ? 'text-warning' : 'text-primary'}>
                       {selectedComplaint.severity}
                     </div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><User size={12} style={{display:'inline'}}/> Submitter</label>
                     <div style={{ fontSize: '0.875rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>Private Citizen (Demo)</div>
                   </div>
                 </div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Department Assignment & Status</h4>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                 <div className="form-group" style={{ margin: 0 }}>
                   <label className="form-label">Assigned Department</label>
                   <select className="form-select" defaultValue={selectedComplaint.dept}>
                     <option>Unassigned</option>
                     <option>Roads and Infrastructure</option>
                     <option>Water and Drainage</option>
                     <option>Waste Management</option>
                     <option>Traffic Management</option>
                     <option>Public Works</option>
                   </select>
                 </div>
                 
                 <div className="form-group" style={{ margin: 0 }}>
                   <label className="form-label">Update Status</label>
                   <select className="form-select" defaultValue={selectedComplaint.status}>
                     <option>New</option>
                     <option>Assigned</option>
                     <option>In Progress</option>
                     <option>On Hold</option>
                     <option>Resolved</option>
                   </select>
                 </div>

                 {selectedComplaint.resolutionNotes && (
                   <div style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '0.75rem', borderRadius: '0.25rem', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--accent-success)', fontWeight: 600, marginBottom: '0.25rem' }}>Resolution Notes</div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{selectedComplaint.resolutionNotes}</div>
                   </div>
                 )}
               </div>

               <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                 <div><Clock size={14} style={{display:'inline'}}/> Submitted: {selectedComplaint.submittedAt}</div>
                 <div><RefreshCw size={14} style={{display:'inline'}}/> Updated: {selectedComplaint.updated}</div>
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                 <button className="btn btn-primary" style={{ flex: '1 1 100%' }}>Save Changes</button>
                 <div style={{ width: '100%', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>Demo Actions - Updates are not persisted.</div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
