import React, { useState } from 'react';
import { 
  Activity, RefreshCw, AlertTriangle, Search, Filter, ChevronRight, X, MapPin, 
  Clock, ShieldAlert, CheckCircle2, MessageSquare, AlertCircle, Info, Link as LinkIcon 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, LineChart, Line, Legend
} from 'recharts';

const mockAnomalies = [
  { id: 'ANM-9001', title: 'Unusual Traffic Spike', category: 'Traffic Pattern Anomaly', zone: 'Downtown Center', severity: 'High', detectedAt: '10 mins ago', expected: '850 vehicles/hr', observed: '1420 vehicles/hr', status: 'New', relatedAlert: 'ALT-1052', desc: 'Sudden unexpected volume of traffic outside normal rush hour patterns.', notes: '' },
  { id: 'ANM-9002', title: 'Sudden Pressure Drop', category: 'Infrastructure Sensor Anomaly', zone: 'North Sector', severity: 'Critical', detectedAt: '1 hour ago', expected: '45 PSI', observed: '12 PSI', status: 'Investigating', relatedAlert: 'ALT-1055', desc: 'Water main pressure sensor reported rapid loss of pressure.', notes: 'Maintenance crew dispatched to investigate possible burst.' },
  { id: 'ANM-9003', title: 'Abnormal AQI Reading', category: 'Pollution Data Anomaly', zone: 'Industrial Park', severity: 'Medium', detectedAt: '3 hours ago', expected: 'AQI 55', observed: 'AQI 145', status: 'Under Review', relatedAlert: 'None', desc: 'Sensor grid shows localized spike in PM2.5 levels.', notes: '' },
  { id: 'ANM-9004', title: 'High Complaint Volume', category: 'Unusual Complaint Volume', zone: 'University Area', severity: 'Low', detectedAt: '1 day ago', expected: '2/day', observed: '15/day', status: 'Dismissed', relatedAlert: 'None', desc: 'Spike in noise complaints.', notes: 'Correlated with an approved outdoor student event. False positive for structural risk.' },
  { id: 'ANM-9005', title: 'Unexpected Water Level', category: 'Flood-Risk Pattern Anomaly', zone: 'Riverside District', severity: 'High', detectedAt: '5 mins ago', expected: '1.2m', observed: '2.1m', status: 'New', relatedAlert: 'None', desc: 'River gauge showing rapid increase despite no rain.', notes: '' }
];

const categoryData = [
  { name: 'Traffic', count: 12 },
  { name: 'Infrastructure', count: 8 },
  { name: 'Pollution', count: 5 },
  { name: 'Complaints', count: 3 },
  { name: 'Flood Risk', count: 2 }
];

const mockBaselineData = [
  { time: '10:00', baseline: 800, observed: 820 },
  { time: '10:15', baseline: 810, observed: 830 },
  { time: '10:30', baseline: 805, observed: 950 },
  { time: '10:45', baseline: 815, observed: 1300 },
  { time: '11:00', baseline: 820, observed: 1420 }
];

export default function CityOpsAnomalyCenter() {
  const [selectedAnomaly, setSelectedAnomaly] = useState(null);
  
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
      case 'Under Review': return 'badge warning';
      case 'Investigating': return 'badge primary';
      case 'Confirmed': return 'badge success';
      case 'Dismissed': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/city-ops/dashboard" className="breadcrumb-link">City Operations</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Operations & Intelligence</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Anomaly Center</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Anomaly Center</h1>
          <p className="page-subtitle">Investigate unusual urban data patterns, determine their validity, and take action.</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Assigned City: Metropolis City | Data source: Demo Detection Service | Last updated: Just now
          </div>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Anomalies</h3><Activity size={16} className="text-primary"/></div>
          <div className="kpi-value">30</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">New / Unreviewed</h3><AlertCircle size={16} className="text-danger"/></div>
          <div className="kpi-value">12</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">High/Critical Severity</h3><AlertTriangle size={16} className="text-warning"/></div>
          <div className="kpi-value">5</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Investigations In Progress</h3><Search size={16} className="text-primary"/></div>
          <div className="kpi-value">8</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Confirmed Incidents</h3><ShieldAlert size={16} className="text-danger"/></div>
          <div className="kpi-value">3</div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="dashboard-panel" style={{ gridColumn: 'span 12', height: '100%' }}>
          <div className="panel-header">
            <h3 className="panel-title">Anomaly Category Distribution</h3>
          </div>
          <div className="panel-content" style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip cursor={{fill: 'var(--bg-secondary)', opacity: 0.4}} contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Bar dataKey="count" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Anomaly Investigation Log</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '220px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search ID, title, zone..." />
             </div>
             <select className="form-select"><option>Category: All</option><option>Traffic Pattern Anomaly</option></select>
             <select className="form-select"><option>Severity: All</option><option>Critical</option></select>
             <select className="form-select"><option>Status: All</option><option>New</option></select>
             <button className="btn btn-secondary" style={{ padding: '0.4rem 0.5rem' }}><Filter size={16}/></button>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Anomaly ID</th>
                <th>Title & Category</th>
                <th>Affected Zone</th>
                <th>Severity</th>
                <th>Expected vs Observed</th>
                <th>Detected At</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockAnomalies.map(anm => (
                <tr key={anm.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{anm.id}</td>
                  <td>
                    <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{anm.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{anm.category}</div>
                  </td>
                  <td>{anm.zone}</td>
                  <td>
                    <span className={getSeverityBadge(anm.severity)} style={anm.severity === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                      {anm.severity}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.75rem' }}><span style={{ color: 'var(--text-muted)' }}>Exp:</span> {anm.expected}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--accent-danger)' }}><span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Obs:</span> {anm.observed}</div>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{anm.detectedAt}</td>
                  <td><span className={getStatusBadge(anm.status)}>{anm.status}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedAnomaly(anm)}>
                      Investigate <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem', marginTop: '2rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
        <Info size={20} className="text-primary" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}>Anomaly Detection vs Confirmed Incidents (Demo)</h4>
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            These anomalies are flagged by automated systems observing deviations from historical baselines. An anomaly is NOT a confirmed incident until reviewed by an officer. Fake data is used for illustrative purposes. Real systems would show actual sensor telemetry here.
          </p>
        </div>
      </div>

      {/* Details Drawer */}
      {selectedAnomaly && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedAnomaly(null) }}>
          <div className="drawer" style={{ width: '600px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Anomaly Investigation</h3>
              <button className="action-btn" onClick={() => setSelectedAnomaly(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedAnomaly.title}</h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedAnomaly.id}</div>
                 </div>
                 <span className={getStatusBadge(selectedAnomaly.status)}>{selectedAnomaly.status}</span>
               </div>
               
               <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                 <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                   {selectedAnomaly.desc}
                 </p>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedAnomaly.category}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><MapPin size={12} style={{display:'inline'}}/> Affected Zone</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedAnomaly.zone}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Severity</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 600 }} className={selectedAnomaly.severity === 'Critical' ? 'text-danger' : selectedAnomaly.severity === 'High' ? 'text-warning' : 'text-primary'}>
                       {selectedAnomaly.severity}
                     </div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><Clock size={12} style={{display:'inline'}}/> Detected At</label>
                     <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{selectedAnomaly.detectedAt}</div>
                   </div>
                 </div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Baseline vs Observed Comparison</h4>
               <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ flex: 1, background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px dashed var(--text-muted)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Expected Baseline</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{selectedAnomaly.expected}</div>
                  </div>
                  <div style={{ flex: 1, background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--accent-danger)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Observed Value</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--accent-danger)', marginTop: '0.25rem' }}>{selectedAnomaly.observed}</div>
                  </div>
               </div>

               {selectedAnomaly.category === 'Traffic Pattern Anomaly' && (
                 <div style={{ height: '200px', marginBottom: '1.5rem' }}>
                   <ResponsiveContainer width="100%" height="100%">
                     <LineChart data={mockBaselineData}>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                       <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} />
                       <YAxis stroke="var(--text-muted)" fontSize={12} />
                       <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)' }} />
                       <Legend />
                       <Line type="monotone" dataKey="baseline" name="Expected" stroke="var(--text-muted)" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                       <Line type="monotone" dataKey="observed" name="Observed" stroke="var(--accent-danger)" strokeWidth={2} dot={{ r: 4 }} />
                     </LineChart>
                   </ResponsiveContainer>
                 </div>
               )}

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Related Records</h4>
               <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                 <Link to="/city-ops/city/zones" className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.75rem', display: 'flex', justifyContent: 'center', gap: '0.25rem' }}>
                   <MapPin size={14} /> Zone {selectedAnomaly.zone}
                 </Link>
                 {selectedAnomaly.relatedAlert !== 'None' ? (
                   <Link to="/city-ops/alerts" className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.75rem', display: 'flex', justifyContent: 'center', gap: '0.25rem', color: 'var(--accent-warning)', borderColor: 'var(--accent-warning)' }}>
                     <AlertTriangle size={14} /> {selectedAnomaly.relatedAlert}
                   </Link>
                 ) : (
                   <div className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.75rem', display: 'flex', justifyContent: 'center', gap: '0.25rem', opacity: 0.5, cursor: 'not-allowed' }}>
                     <LinkIcon size={14} /> No Related Alerts
                   </div>
                 )}
               </div>

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Investigation Actions</h4>
               
               {selectedAnomaly.notes && (
                 <div style={{ background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1rem', borderLeft: '3px solid var(--accent-primary)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MessageSquare size={12}/> Investigation Notes</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{selectedAnomaly.notes}</div>
                 </div>
               )}

               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1rem' }}>
                 <button className="btn btn-secondary">Acknowledge</button>
                 <button className="btn btn-primary" style={{ background: 'var(--accent-primary)', color: 'white', border: 'none' }}>Start Investigation</button>
                 <button className="btn btn-secondary">Add Note</button>
                 <button className="btn btn-primary" style={{ background: 'var(--accent-success)', color: 'white', border: 'none' }}>
                   <CheckCircle2 size={14} style={{ marginRight: '0.25rem' }} /> Mark Confirmed
                 </button>
                 <button className="btn btn-secondary" style={{ gridColumn: 'span 2', color: 'var(--accent-danger)' }}>
                   <X size={14} style={{ marginRight: '0.25rem' }} /> Dismiss as False Positive
                 </button>
               </div>
               <div style={{ width: '100%', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>Demo Actions - Updates are not persisted.</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
