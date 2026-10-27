import React from 'react';
import { RefreshCw, Download, MapPin, AlertTriangle, BellRing, MessageSquareWarning, Activity, ShieldAlert, CheckCircle2, Search, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

const riskDistribution = [
  { name: 'Low Risk', value: 24, color: 'var(--accent-primary)' },
  { name: 'Moderate Risk', value: 12, color: 'var(--accent-warning)' },
  { name: 'High Risk', value: 6, color: 'var(--accent-danger)' },
  { name: 'Critical Risk', value: 2, color: '#991b1b' },
];

const mockZones = [
  { id: 'Z-101', name: 'Downtown Center', ward: 'Ward 1', riskLevel: 'Critical Risk', riskScore: 92, alerts: 4, complaints: 12, updated: '10 mins ago' },
  { id: 'Z-102', name: 'Westside Residential', ward: 'Ward 3', riskLevel: 'Moderate Risk', riskScore: 45, alerts: 1, complaints: 5, updated: '1 hour ago' },
  { id: 'Z-103', name: 'North Industrial', ward: 'Ward 4', riskLevel: 'High Risk', riskScore: 78, alerts: 3, complaints: 2, updated: '2 hours ago' },
  { id: 'Z-104', name: 'South Park', ward: 'Ward 2', riskLevel: 'Low Risk', riskScore: 12, alerts: 0, complaints: 1, updated: '5 hours ago' },
];

const mockEvents = [
  { id: 1, type: 'danger', icon: ShieldAlert, title: 'New Critical Risk Zone Detected', desc: 'Downtown Center escalated to critical due to multiple anomalies.', time: '10 mins ago' },
  { id: 2, type: 'warning', icon: MessageSquareWarning, title: 'Complaint Spike Registered', desc: '15 new sanitation complaints in Westside Residential.', time: '1 hour ago' },
  { id: 3, type: 'primary', icon: CheckCircle2, title: 'Department Action Completed', desc: 'Traffic congestion resolved in North Industrial.', time: '3 hours ago' },
];

export default function CityOverview() {
  const navigate = useNavigate();

  const getRiskBadge = (level) => {
    switch(level) {
      case 'Low Risk': return 'badge primary';
      case 'Moderate Risk': return 'badge warning';
      case 'High Risk': return 'badge danger';
      case 'Critical Risk': return 'badge danger'; // Could be darker red
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> City Management </span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> City Overview</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">City Overview</h1>
          <p className="page-subtitle">Monitor city zones, urban risks, incidents and operational conditions.</p>
        </div>
        <div className="navbar-actions">
          <select className="form-select" style={{ width: '180px' }}>
            <option>Metropolis City</option>
            <option>Gotham District</option>
          </select>
          <input type="date" className="form-input" style={{ width: '140px' }} title="Date Range" />
          <button className="btn btn-secondary">
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="btn btn-secondary">
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-2 kpi-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/city/zones')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Zones</h3>
            <div className="kpi-icon primary"><MapPin size={20} /></div>
          </div>
          <div className="kpi-value">44</div>
          <div className="kpi-trend neutral">Click to manage</div>
        </div>
        <div className="col-span-2 kpi-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/city/risk-map')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">High-Risk Zones</h3>
            <div className="kpi-icon danger"><ShieldAlert size={20} /></div>
          </div>
          <div className="kpi-value">8</div>
          <div className="kpi-trend danger">+2 since yesterday</div>
        </div>
        <div className="col-span-2 kpi-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/alerts')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Alerts</h3>
            <div className="kpi-icon warning"><BellRing size={20} /></div>
          </div>
          <div className="kpi-value">24</div>
          <div className="kpi-trend neutral">4 critical</div>
        </div>
        <div className="col-span-2 kpi-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/complaints')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Open Complaints</h3>
            <div className="kpi-icon secondary"><MessageSquareWarning size={20} /></div>
          </div>
          <div className="kpi-value">156</div>
          <div className="kpi-trend danger">+12% this week</div>
        </div>
        <div className="col-span-2 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Incidents</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">3</div>
          <div className="kpi-trend neutral">2 traffic, 1 utility</div>
        </div>
        <div className="col-span-2 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Avg Risk Score</h3>
            <div className="kpi-icon primary"><Activity size={20} /></div>
          </div>
          <div className="kpi-value">42.5</div>
          <div className="kpi-trend success">-1.2 points</div>
        </div>

        {/* Risk Distribution Chart */}
        <div className="col-span-4 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">City Risk Distribution</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value" stroke="none">
                  {riskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} cursor="pointer" onClick={() => navigate('/admin/city/risk-map')} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* City Health Status */}
        <div className="col-span-4 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">City Health & Data Status</h3>
          </div>
          <div className="panel-content">
             <div className="health-item">
               <div className="health-item-header">
                 <span className="health-item-title">IoT Sensor Network</span>
                 <span className="health-item-status" style={{ color: 'var(--accent-success)' }}>98% Online</span>
               </div>
               <div className="health-bar-container">
                 <div className="health-bar-fill" style={{ width: '98%', backgroundColor: 'var(--accent-success)' }}></div>
               </div>
             </div>
             
             <div className="health-item">
               <div className="health-item-header">
                 <span className="health-item-title">Data Freshness</span>
                 <span className="health-item-status" style={{ color: 'var(--accent-primary)' }}>&lt; 5 mins delayed</span>
               </div>
               <div className="health-bar-container">
                 <div className="health-bar-fill" style={{ width: '95%', backgroundColor: 'var(--accent-primary)' }}></div>
               </div>
             </div>

             <div className="health-item">
               <div className="health-item-header">
                 <span className="health-item-title">Zone Coverage</span>
                 <span className="health-item-status" style={{ color: 'var(--text-primary)' }}>44 / 44 Zones</span>
               </div>
               <div className="health-bar-container">
                 <div className="health-bar-fill" style={{ width: '100%', backgroundColor: 'var(--text-primary)' }}></div>
               </div>
             </div>

             <div className="health-item">
               <div className="health-item-header">
                 <span className="health-item-title">AI Prediction Engine</span>
                 <span className="health-item-status" style={{ color: 'var(--accent-warning)' }}>Processing</span>
               </div>
               <div className="health-bar-container">
                 <div className="health-bar-fill" style={{ width: '70%', backgroundColor: 'var(--accent-warning)' }}></div>
               </div>
             </div>
          </div>
        </div>

        {/* Recent Events Timeline */}
        <div className="col-span-4 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Recent City Events</h3>
          </div>
          <div className="panel-content">
            <div className="timeline">
              {mockEvents.map(evt => (
                <div key={evt.id} className="timeline-item">
                  <div className={`timeline-icon text-accent-${evt.type}`} style={{ borderColor: `rgba(var(--accent-${evt.type}), 0.2)` }}>
                    <evt.icon size={16} />
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-time">{evt.time}</div>
                    <h4 className="timeline-title">{evt.title}</h4>
                    <p className="timeline-desc">{evt.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Zone Overview Table */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">City Zone Overview</h3>
            <div className="navbar-search" style={{ width: '250px' }}>
              <Search size={16} className="text-muted" />
              <input type="text" placeholder="Search zones..." />
            </div>
          </div>
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Zone ID</th>
                  <th>Zone Name</th>
                  <th>Ward / Area</th>
                  <th>Risk Level</th>
                  <th>Risk Score</th>
                  <th>Active Alerts</th>
                  <th>Open Complaints</th>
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
                    <td><span className={getRiskBadge(zone.riskLevel)}>{zone.riskLevel}</span></td>
                    <td>
                       <span style={{ fontWeight: 600, color: zone.riskScore > 75 ? 'var(--accent-danger)' : zone.riskScore > 40 ? 'var(--accent-warning)' : 'var(--text-primary)' }}>
                         {zone.riskScore}
                       </span>
                    </td>
                    <td>{zone.alerts}</td>
                    <td>{zone.complaints}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{zone.updated}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => navigate('/admin/city/zones')}>
                        View Details <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
