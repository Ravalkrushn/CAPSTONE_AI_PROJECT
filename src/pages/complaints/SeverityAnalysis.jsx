import React from 'react';
import { RefreshCw, Search, Filter, AlertTriangle, Activity, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

const severityTrendData = [
  { name: 'Mon', Critical: 2, High: 8, Medium: 25, Low: 40 },
  { name: 'Tue', Critical: 4, High: 10, Medium: 22, Low: 45 },
  { name: 'Wed', Critical: 1, High: 5, Medium: 28, Low: 50 },
  { name: 'Thu', Critical: 5, High: 12, Medium: 24, Low: 42 },
  { name: 'Fri', Critical: 2, High: 7, Medium: 30, Low: 48 },
  { name: 'Sat', Critical: 3, High: 9, Medium: 26, Low: 55 },
  { name: 'Sun', Critical: 1, High: 4, Medium: 20, Low: 38 },
];

const severityByCategoryData = [
  { name: 'Traffic', Critical: 5, High: 15, Medium: 40 },
  { name: 'Water', Critical: 8, High: 10, Medium: 20 },
  { name: 'Waste', Critical: 1, High: 5, Medium: 50 },
  { name: 'Power', Critical: 4, High: 12, Medium: 25 },
];

const severityDistribution = [
  { name: 'Critical', value: 18, color: 'var(--accent-danger)' },
  { name: 'High', value: 55, color: '#f97316' },
  { name: 'Medium', value: 175, color: 'var(--accent-primary)' },
  { name: 'Low', value: 318, color: 'var(--text-muted)' },
];

const mockSeverityComplaints = [
  { id: 'CMP-8002', title: 'Water Main Break', category: 'Water Supply', zone: 'North Sector', severity: 'Critical', status: 'In Progress', dept: 'Water Board', submittedAt: '4 hours ago' },
  { id: 'CMP-8009', title: 'Major Traffic Accident', category: 'Traffic', zone: 'Downtown', severity: 'Critical', status: 'Submitted', dept: 'Police', submittedAt: '1 hour ago' },
  { id: 'CMP-8012', title: 'Flooded Underpass', category: 'Drainage', zone: 'East Side', severity: 'High', status: 'Assigned', dept: 'Public Works', submittedAt: '2 hours ago' },
];

export default function SeverityAnalysis() {
  const getSeverityBadge = (severity) => {
    return severity === 'Critical' ? 'badge danger' : severity === 'High' ? 'badge warning' : 'badge primary';
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Complaint Management</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Severity Analysis</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Severity Analysis</h1>
          <p className="page-subtitle">Analyze complaint severity patterns and identify critical areas.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1', border: '1px solid var(--accent-danger)' }}>
          <div className="kpi-card-header"><h3 className="kpi-title" style={{color:'var(--accent-danger)'}}>Critical</h3><AlertTriangle size={18} className="text-danger"/></div>
          <div className="kpi-value text-danger">18</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">High Severity</h3><Activity size={18} className="text-warning"/></div>
          <div className="kpi-value">55</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Medium Severity</h3><Activity size={18} className="text-primary"/></div>
          <div className="kpi-value">175</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Low Severity</h3><Activity size={18} className="text-muted"/></div>
          <div className="kpi-value">318</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Unresolved Critical</h3><AlertTriangle size={18} className="text-danger"/></div>
          <div className="kpi-value text-danger">7</div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Severity Trend */}
        <div className="col-span-8 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Severity Trend (Last 7 Days)</h3>
            <select className="form-select" style={{ width: 'auto' }}><option>Last 7 Days</option></select>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={severityTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="Critical" stroke="var(--accent-danger)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="High" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Medium" stroke="var(--accent-primary)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="col-span-4 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Distribution</h3>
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
        
        {/* Severity By Category */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Severity by Category</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityByCategoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} cursor={{ fill: 'var(--bg-secondary)', opacity: 0.4 }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Critical" stackId="a" fill="var(--accent-danger)" radius={[0, 0, 0, 0]} barSize={40} />
                <Bar dataKey="High" stackId="a" fill="#f97316" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Medium" stackId="a" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Critical & High Complaints Table</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <select className="form-select"><option>Zone: All</option></select>
             <select className="form-select"><option>Status: Unresolved</option></select>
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
                <th>Zone</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Submitted At</th>
                <th>Assigned Dept</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockSeverityComplaints.map(cmp => (
                <tr key={cmp.id} style={cmp.severity === 'Critical' ? { backgroundColor: 'rgba(239, 68, 68, 0.05)' } : {}}>
                  <td style={{ color: 'var(--text-muted)' }}>{cmp.id}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{cmp.title}</td>
                  <td>{cmp.category}</td>
                  <td>{cmp.zone}</td>
                  <td>
                    <span className={getSeverityBadge(cmp.severity)} style={cmp.severity === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                      {cmp.severity}
                    </span>
                  </td>
                  <td><span className="badge neutral">{cmp.status}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{cmp.submittedAt}</td>
                  <td>{cmp.dept}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>
                      Open <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
