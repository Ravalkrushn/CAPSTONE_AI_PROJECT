import React, { useState } from 'react';
import { RefreshCw, Download, Search, AlertTriangle, AlertCircle, CheckCircle2, HelpCircle, X, ChevronRight, Activity, Filter, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Cell, Legend } from 'recharts';

// Mock Data
const trendData = [
  { time: 'Mon', count: 12 }, { time: 'Tue', count: 19 }, { time: 'Wed', count: 15 },
  { time: 'Thu', count: 25 }, { time: 'Fri', count: 22 }, { time: 'Sat', count: 8 }, { time: 'Sun', count: 5 }
];

const severityDistribution = [
  { name: 'Critical', value: 8, color: 'var(--accent-danger)' },
  { name: 'High', value: 24, color: '#f97316' },
  { name: 'Medium', value: 45, color: 'var(--accent-warning)' },
  { name: 'Low', value: 23, color: 'var(--accent-primary)' },
];

const mockAnomalies = [
  { id: 'ANM-2025-010', title: 'Unusual Traffic Spike', category: 'Traffic Congestion', zone: 'Downtown Center', severity: 'Critical', confidence: '94%', detectedAt: '10 mins ago', status: 'New', assignedTo: 'Unassigned' },
  { id: 'ANM-2025-009', title: 'Suspicious PM2.5 Increase', category: 'Air Pollution', zone: 'North Industrial', severity: 'High', confidence: '88%', detectedAt: '1 hour ago', status: 'Investigating', assignedTo: 'John Doe' },
  { id: 'ANM-2025-008', title: 'Sensor Disconnect', category: 'Sensor Irregularity', zone: 'South Park', severity: 'Medium', confidence: '100%', detectedAt: '3 hours ago', status: 'Resolved', assignedTo: 'Jane Smith' },
  { id: 'ANM-2025-007', title: 'Abnormal Water Pressure', category: 'Water Supply', zone: 'Westside Residential', severity: 'Low', confidence: '72%', detectedAt: '5 hours ago', status: 'Dismissed', assignedTo: 'System' },
];

export default function AnomalyCenter() {
  const [selectedAnomaly, setSelectedAnomaly] = useState(null);

  const getSeverityBadge = (severity) => {
    switch(severity) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge' /* will use inline styles for orange */;
      case 'Medium': return 'badge warning';
      case 'Low': return 'badge primary';
      default: return 'badge neutral';
    }
  };
  
  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'Critical': return 'var(--accent-danger)';
      case 'High': return '#f97316';
      case 'Medium': return 'var(--accent-warning)';
      case 'Low': return 'var(--accent-primary)';
      default: return 'var(--text-muted)';
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'New': return 'badge danger';
      case 'Investigating': return 'badge warning';
      case 'Resolved': return 'badge success';
      case 'Dismissed': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Anomaly Center</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Anomaly Center</h1>
          <p className="page-subtitle">Detect, investigate, and monitor unusual patterns across urban data.</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
             Last updated: Just now (Demo Data Mode)
          </div>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><Download size={16} /> Export</button>
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Anomalies</h3>
            <div className="kpi-icon secondary"><Activity size={20} /></div>
          </div>
          <div className="kpi-value">104</div>
          <div className="kpi-trend success">-12% vs last week</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Critical Anomalies</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">8</div>
          <div className="kpi-trend danger">+2 vs last week</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Unresolved</h3>
            <div className="kpi-icon warning"><AlertCircle size={20} /></div>
          </div>
          <div className="kpi-value">32</div>
          <div className="kpi-trend neutral">Requires investigation</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Resolved</h3>
            <div className="kpi-icon success"><CheckCircle2 size={20} /></div>
          </div>
          <div className="kpi-value">72</div>
          <div className="kpi-trend success">68% resolution rate</div>
        </div>

        {/* Anomaly Trend Chart */}
        <div className="col-span-8 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Anomaly Trend (Last 7 Days)</h3>
            <select className="form-select" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>
              <option>Last 7 Days</option>
              <option>Last 24 Hours</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Line type="monotone" dataKey="count" name="Anomalies" stroke="var(--accent-primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--accent-primary)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="col-span-4 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Severity Distribution</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityDistribution} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--border-color)" />
                <XAxis type="number" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} width={70} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }}
                  cursor={{ fill: 'var(--bg-secondary)', opacity: 0.4 }} 
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                  {severityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Table */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Anomaly Records</h3>
            <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
               <div className="navbar-search" style={{ width: '220px' }}>
                 <Search size={16} className="text-muted" />
                 <input type="text" placeholder="Search ID, title, zone..." />
               </div>
               <select className="form-select">
                 <option>All Severities</option>
                 <option>Critical</option>
                 <option>High</option>
               </select>
               <select className="form-select">
                 <option>All Statuses</option>
                 <option>New</option>
                 <option>Investigating</option>
                 <option>Resolved</option>
               </select>
               <button className="btn btn-secondary" style={{ padding: '0.4rem 0.5rem' }} title="Filters">
                  <Filter size={16} />
               </button>
            </div>
          </div>
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Anomaly ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Zone / Location</th>
                  <th>Severity</th>
                  <th>Confidence</th>
                  <th>Detected At</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockAnomalies.map(anm => (
                  <tr key={anm.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{anm.id}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{anm.title}</td>
                    <td>{anm.category}</td>
                    <td>{anm.zone}</td>
                    <td>
                      <span className={getSeverityBadge(anm.severity)} style={anm.severity === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                        {anm.severity}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{anm.confidence}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{anm.detectedAt}</td>
                    <td><span className={getStatusBadge(anm.status)}>{anm.status}</span></td>
                    <td style={{ color: anm.assignedTo === 'Unassigned' ? 'var(--text-muted)' : 'inherit', fontStyle: anm.assignedTo === 'Unassigned' ? 'italic' : 'normal' }}>
                      {anm.assignedTo}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedAnomaly(anm)}>
                        View <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Details Drawer */}
      {selectedAnomaly && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedAnomaly(null) }}>
          <div className="drawer" style={{ width: '550px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Anomaly Details</h3>
              <button className="action-btn" onClick={() => setSelectedAnomaly(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0', color: getSeverityColor(selectedAnomaly.severity) }}>
                     {selectedAnomaly.title}
                   </h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                     {selectedAnomaly.id} • {selectedAnomaly.detectedAt}
                   </div>
                 </div>
                 <span className={getStatusBadge(selectedAnomaly.status)}>{selectedAnomaly.status}</span>
               </div>
               
               <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                 <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                   <strong>Detection Reason:</strong> Anomaly detection model flagged this event due to a sudden deviation from the 30-day historical baseline.
                 </p>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedAnomaly.category}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Zone / Location</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedAnomaly.zone}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Confidence Score</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{selectedAnomaly.confidence}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Severity</label>
                     <div style={{ fontSize: '0.875rem', color: getSeverityColor(selectedAnomaly.severity), fontWeight: 600 }}>{selectedAnomaly.severity}</div>
                   </div>
                   <div style={{ gridColumn: 'span 2', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.25rem', marginTop: '0.5rem' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Observed vs Expected</div>
                      <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>Observed value <strong>42% higher</strong> than expected range [200 - 250].</div>
                   </div>
                 </div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Investigation Info</h4>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                 <div className="form-group" style={{ margin: 0 }}>
                   <label className="form-label">Assigned Investigator</label>
                   <select className="form-select" defaultValue={selectedAnomaly.assignedTo}>
                     <option>Unassigned</option>
                     <option>System</option>
                     <option>John Doe</option>
                     <option>Jane Smith</option>
                   </select>
                 </div>
                 <div className="form-group" style={{ margin: 0 }}>
                   <label className="form-label">Investigation Notes</label>
                   <textarea className="form-input" rows="3" placeholder="Add resolution notes or findings here..."></textarea>
                 </div>
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                 <button className="btn btn-secondary" style={{ flex: '1 1 calc(50% - 0.5rem)' }} disabled={selectedAnomaly.status === 'Investigating'}>Mark as Investigating</button>
                 <button className="btn btn-primary" style={{ flex: '1 1 calc(50% - 0.5rem)' }} disabled={selectedAnomaly.status === 'Resolved'}>Mark as Resolved</button>
                 <button className="btn btn-danger" style={{ flex: '1 1 100%', background: 'transparent', color: 'var(--text-primary)' }}>Dismiss Anomaly</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
