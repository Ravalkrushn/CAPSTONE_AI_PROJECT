import React from 'react';
import { RefreshCw, Users, CheckCircle2, AlertTriangle, Clock, Activity, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

const deptWorkloadData = [
  { name: 'Public Works', Total: 450, Open: 120 },
  { name: 'Water Board', Total: 320, Open: 85 },
  { name: 'Traffic Control', Total: 580, Open: 140 },
  { name: 'Sanitation', Total: 210, Open: 40 },
];

const deptResolutionData = [
  { name: 'Public Works', Resolved: 250, ResolutionRate: 55 },
  { name: 'Water Board', Resolved: 190, ResolutionRate: 59 },
  { name: 'Traffic Control', Resolved: 330, ResolutionRate: 57 },
  { name: 'Sanitation', Resolved: 150, ResolutionRate: 71 },
];

const deptSeverityData = [
  { name: 'Public Works', Critical: 12, High: 45, Medium: 150, Low: 243 },
  { name: 'Water Board', Critical: 8, High: 30, Medium: 120, Low: 162 },
  { name: 'Traffic Control', Critical: 15, High: 65, Medium: 200, Low: 300 },
  { name: 'Sanitation', Critical: 1, High: 15, Medium: 80, Low: 114 },
];

const mockDeptTable = [
  { dept: 'Public Works', assigned: 450, open: 120, inProgress: 80, resolved: 250, criticalHigh: 57, rate: '55%', avgTime: '3.2 Days' },
  { dept: 'Water Board', assigned: 320, open: 85, inProgress: 45, resolved: 190, criticalHigh: 38, rate: '59%', avgTime: '2.5 Days' },
  { dept: 'Traffic Control', assigned: 580, open: 140, inProgress: 110, resolved: 330, criticalHigh: 80, rate: '57%', avgTime: '1.8 Days' },
  { dept: 'Sanitation', assigned: 210, open: 40, inProgress: 20, resolved: 150, criticalHigh: 16, rate: '71%', avgTime: '1.2 Days' },
];

export default function DepartmentReports() {
  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Analytics & Reports</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Department Reports</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Department Reports</h1>
          <p className="page-subtitle">Compare department workload, complaint resolution, and operational performance.</p>
        </div>
        <div className="navbar-actions">
          <select className="form-select" style={{ width: '150px' }}>
            <option>Last 30 Days</option>
            <option>Last Quarter</option>
          </select>
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Departments</h3><Users size={16} className="text-primary"/></div>
          <div className="kpi-value">12</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Assigned</h3><Activity size={16} className="text-primary"/></div>
          <div className="kpi-value">1,560</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Open Complaints</h3><AlertTriangle size={16} className="text-warning"/></div>
          <div className="kpi-value">385</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved</h3><CheckCircle2 size={16} className="text-success"/></div>
          <div className="kpi-value">920</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Avg Res. Time</h3><Clock size={16} className="text-primary"/></div>
          <div className="kpi-value">2.4 Days</div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Workload */}
        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Complaint Workload</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptWorkloadData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} cursor={{ fill: 'var(--bg-secondary)', opacity: 0.4 }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Total" name="Total Assigned" fill="var(--text-muted)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Open" name="Open" fill="var(--accent-warning)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Severity Distribution</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptSeverityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} cursor={{ fill: 'var(--bg-secondary)', opacity: 0.4 }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Critical" stackId="a" fill="var(--accent-danger)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="High" stackId="a" fill="#f97316" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Medium" stackId="a" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Department Performance Table</h3>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Assigned Complaints</th>
                <th>Open Complaints</th>
                <th>In Progress</th>
                <th>Resolved</th>
                <th>Critical / High Open</th>
                <th>Resolution Rate</th>
                <th>Avg Resolution Time</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockDeptTable.map((dpt, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{dpt.dept}</td>
                  <td>{dpt.assigned}</td>
                  <td style={{ color: 'var(--text-primary)' }}>{dpt.open}</td>
                  <td>{dpt.inProgress}</td>
                  <td style={{ color: 'var(--accent-success)' }}>{dpt.resolved}</td>
                  <td style={{ color: dpt.criticalHigh > 50 ? 'var(--accent-danger)' : 'var(--accent-warning)', fontWeight: 600 }}>{dpt.criticalHigh}</td>
                  <td style={{ fontWeight: 600 }}>{dpt.rate}</td>
                  <td>{dpt.avgTime}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>
                      Details <ChevronRight size={14} />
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
