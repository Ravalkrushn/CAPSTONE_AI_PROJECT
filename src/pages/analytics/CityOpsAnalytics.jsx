import React, { useState } from 'react';
import { 
  BarChart3, RefreshCw, Calendar, Download, MapPin, AlertTriangle, MessageSquare, 
  CheckCircle2, Clock, ShieldAlert, ArrowRight, Info
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';

const mockRiskDistribution = [
  { name: 'Low', value: 12, color: 'var(--accent-success)' },
  { name: 'Medium', value: 8, color: 'var(--accent-primary)' },
  { name: 'High', value: 4, color: 'var(--accent-warning)' },
  { name: 'Critical', value: 1, color: 'var(--accent-danger)' }
];

const mockRiskTrend = [
  { date: 'Mon', riskScore: 42 },
  { date: 'Tue', riskScore: 45 },
  { date: 'Wed', riskScore: 40 },
  { date: 'Thu', riskScore: 55 },
  { date: 'Fri', riskScore: 65 },
  { date: 'Sat', riskScore: 58 },
  { date: 'Sun', riskScore: 50 }
];

const mockAlertsByCategory = [
  { name: 'Traffic', count: 45 },
  { name: 'Weather', count: 32 },
  { name: 'Infrastructure', count: 28 },
  { name: 'Public Safety', count: 15 }
];

const mockComplaintStatus = [
  { name: 'New/Pending', value: 33, color: 'var(--accent-warning)' },
  { name: 'In Progress', value: 45, color: 'var(--accent-primary)' },
  { name: 'Resolved', value: 120, color: 'var(--accent-success)' }
];

const mockZoneComparison = [
  { name: 'Downtown Center', risk: 'Medium', alerts: 12, complaints: 45, anomalies: 3 },
  { name: 'North Sector', risk: 'Low', alerts: 4, complaints: 18, anomalies: 1 },
  { name: 'Industrial Park', risk: 'High', alerts: 25, complaints: 32, anomalies: 5 },
  { name: 'Riverside District', risk: 'Medium', alerts: 8, complaints: 22, anomalies: 2 },
  { name: 'University Area', risk: 'Low', alerts: 2, complaints: 15, anomalies: 0 },
];

const mockDepartmentPerformance = [
  { name: 'Roads & Infrastructure', assigned: 65, pending: 15, resolved: 50 },
  { name: 'Water & Drainage', assigned: 42, pending: 12, resolved: 30 },
  { name: 'Waste Management', assigned: 38, pending: 5, resolved: 33 },
  { name: 'Public Works', assigned: 25, pending: 8, resolved: 17 }
];

export default function CityOpsAnalytics() {
  const [dateRange, setDateRange] = useState('Last 7 Days');
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert('Demo: CSV report generated and downloaded successfully!');
    }, 1500);
  };

  const getRiskBadge = (risk) => {
    switch(risk) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning'; 
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/city-ops/dashboard" className="breadcrumb-link">City Operations</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Analytics & Reports</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> City Analytics</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">City Analytics & Reports</h1>
          <p className="page-subtitle">Analyze operational trends, risk distribution, and performance metrics for your assigned city.</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Assigned City: Metropolis City | Data source: Demo Analytics | Last updated: Just now
          </div>
        </div>
        <div className="navbar-actions">
          <select 
            className="form-select" 
            value={dateRange} 
            onChange={(e) => setDateRange(e.target.value)}
            style={{ fontWeight: 500 }}
          >
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
            <option>Last 90 Days</option>
          </select>
          <button className="btn btn-primary" onClick={handleExport} disabled={isExporting}>
            {isExporting ? <RefreshCw size={16} className="spin" /> : <Download size={16} />} 
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Zones Monitored</h3><MapPin size={16} className="text-primary"/></div>
          <div className="kpi-value">25</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Active Alerts</h3><AlertTriangle size={16} className="text-warning"/></div>
          <div className="kpi-value">120</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">High/Critical Risk</h3><ShieldAlert size={16} className="text-danger"/></div>
          <div className="kpi-value">5</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Zones currently at risk</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Complaints</h3><MessageSquare size={16} className="text-primary"/></div>
          <div className="kpi-value">198</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Pending Complaints</h3><Clock size={16} className="text-warning"/></div>
          <div className="kpi-value">33</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved Complaints</h3><CheckCircle2 size={16} className="text-success"/></div>
          <div className="kpi-value">120</div>
        </div>
      </div>

      {/* City Risk & Alert Analytics */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="dashboard-panel" style={{ gridColumn: 'span 7' }}>
          <div className="panel-header">
            <div>
              <h3 className="panel-title">City Risk Trend</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Average risk score across all zones ({dateRange})</p>
            </div>
          </div>
          <div className="panel-content" style={{ height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockRiskTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-danger)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--accent-danger)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Area type="monotone" dataKey="riskScore" name="Risk Score" stroke="var(--accent-danger)" fillOpacity={1} fill="url(#colorRisk)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="dashboard-panel" style={{ gridColumn: 'span 5' }}>
          <div className="panel-header">
            <h3 className="panel-title">Current Risk Distribution</h3>
          </div>
          <div className="panel-content" style={{ height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={mockRiskDistribution} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={2} dataKey="value">
                  {mockRiskDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Alerts & Complaints Detailed Analytics */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="dashboard-panel" style={{ gridColumn: 'span 6' }}>
          <div className="panel-header">
            <h3 className="panel-title">Alerts by Category ({dateRange})</h3>
            <Link to="/city-ops/alerts" className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>View Alerts <ArrowRight size={14} /></Link>
          </div>
          <div className="panel-content" style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockAlertsByCategory} layout="vertical" margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--border-color)" />
                <XAxis type="number" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} width={80} />
                <RechartsTooltip cursor={{fill: 'var(--bg-secondary)', opacity: 0.4}} contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Bar dataKey="count" name="Total Alerts" fill="var(--accent-warning)" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="dashboard-panel" style={{ gridColumn: 'span 6' }}>
          <div className="panel-header">
            <h3 className="panel-title">Complaint Status Resolution ({dateRange})</h3>
            <Link to="/city-ops/complaints" className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>View Complaints <ArrowRight size={14} /></Link>
          </div>
          <div className="panel-content" style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={mockComplaintStatus} cx="50%" cy="50%" innerRadius={0} outerRadius={90} dataKey="value">
                  {mockComplaintStatus.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Zone Comparison & Department Performance */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="dashboard-panel" style={{ gridColumn: 'span 7' }}>
          <div className="panel-header">
            <h3 className="panel-title">Zone Performance Comparison</h3>
          </div>
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Zone Name</th>
                  <th>Current Risk</th>
                  <th style={{ textAlign: 'center' }}>Active Alerts</th>
                  <th style={{ textAlign: 'center' }}>Pending Complaints</th>
                  <th style={{ textAlign: 'center' }}>Recent Anomalies</th>
                </tr>
              </thead>
              <tbody>
                {mockZoneComparison.map((zone, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{zone.name}</td>
                    <td><span className={getRiskBadge(zone.risk)}>{zone.risk}</span></td>
                    <td style={{ textAlign: 'center', color: zone.alerts > 20 ? 'var(--accent-danger)' : 'var(--text-muted)' }}>{zone.alerts}</td>
                    <td style={{ textAlign: 'center', color: zone.complaints > 30 ? 'var(--accent-warning)' : 'var(--text-muted)' }}>{zone.complaints}</td>
                    <td style={{ textAlign: 'center', color: zone.anomalies > 3 ? 'var(--accent-danger)' : 'var(--text-muted)' }}>{zone.anomalies}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-panel" style={{ gridColumn: 'span 5' }}>
          <div className="panel-header">
            <h3 className="panel-title">Department Issue Resolution</h3>
          </div>
          <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {mockDepartmentPerformance.map((dept, idx) => (
              <div key={idx} style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>{dept.name}</h4>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <div>Assigned: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{dept.assigned}</span></div>
                  <div>Pending: <span style={{ color: 'var(--accent-warning)', fontWeight: 500 }}>{dept.pending}</span></div>
                  <div>Resolved: <span style={{ color: 'var(--accent-success)', fontWeight: 500 }}>{dept.resolved}</span></div>
                </div>
                <div style={{ marginTop: '0.75rem', width: '100%', height: '4px', background: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: `${(dept.resolved / dept.assigned) * 100}%`, height: '100%', background: 'var(--accent-success)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
        <Info size={20} className="text-primary" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}>Data Scope & Demo Indication</h4>
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            These analytics are strictly scoped to Metropolis City and your authorized zones. Global platform analytics are not shown here. The data displayed is demo data for illustrative purposes. CSV Export functionality generates a sample payload locally and does not contact a backend service.
          </p>
        </div>
      </div>
    </div>
  );
}
