import React, { useState } from 'react';
import { RefreshCw, Play, TrendingUp, BrainCircuit, Activity, Clock, Search, ChevronRight, X, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const trendData = [
  { time: '08:00', risk: 32 }, { time: '10:00', risk: 45 }, { time: '12:00', risk: 65 },
  { time: '14:00', risk: 82 }, { time: '16:00', risk: 78 }, { time: '18:00', risk: 62 }, { time: '20:00', risk: 55 }
];

const riskDistribution = [
  { name: 'Low Risk', value: 45, color: 'var(--accent-primary)' },
  { name: 'Moderate Risk', value: 30, color: 'var(--accent-warning)' },
  { name: 'High Risk', value: 15, color: 'var(--accent-danger)' },
  { name: 'Critical Risk', value: 10, color: '#991b1b' },
];

const mockPredictions = [
  { id: 'PRD-9001', zone: 'Downtown Center', type: 'Traffic Congestion', score: 88, level: 'Critical Risk', model: 'TrafficNet v2.1', generated: '10 mins ago', status: 'Active' },
  { id: 'PRD-9002', zone: 'Westside Residential', type: 'Waste Overflow', score: 45, level: 'Moderate Risk', model: 'WastePredict v1.0', generated: '1 hour ago', status: 'Active' },
  { id: 'PRD-9003', zone: 'North Industrial', type: 'Air Quality', score: 72, level: 'High Risk', model: 'AirSafe v3.0', generated: '3 hours ago', status: 'Active' },
  { id: 'PRD-9004', zone: 'South Park', type: 'Noise Pollution', score: 15, level: 'Low Risk', model: 'AcousticAI v1.2', generated: '5 hours ago', status: 'Active' },
];

export default function PredictionOverview() {
  const [selectedPrediction, setSelectedPrediction] = useState(null);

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
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> AI & Predictions </span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Prediction Overview</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Prediction Overview</h1>
          <p className="page-subtitle">Monitor urban risk predictions and AI forecasting activity.</p>
        </div>
        <div className="navbar-actions">
          <select className="form-select" style={{ width: '160px' }}>
            <option>All Categories</option>
            <option>Traffic</option>
            <option>Sanitation</option>
          </select>
          <input type="date" className="form-input" style={{ width: '140px' }} title="Date Range" />
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
          <button className="btn btn-primary"><Play size={16} /> Generate</button>
        </div>
      </div>

      {/* KPI Cards: 5 items */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card" style={{ marginBottom: 0 }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Predictions</h3>
            <div className="kpi-icon primary"><Activity size={20} /></div>
          </div>
          <div className="kpi-value">1,245</div>
        </div>
        <div className="kpi-card" style={{ marginBottom: 0 }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">High-Risk (24h)</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">25</div>
        </div>
        <div className="kpi-card" style={{ marginBottom: 0 }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Avg Accuracy</h3>
            <div className="kpi-icon success"><TrendingUp size={20} /></div>
          </div>
          <div className="kpi-value">92.4%</div>
        </div>
        <div className="kpi-card" style={{ marginBottom: 0 }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Models</h3>
            <div className="kpi-icon secondary"><BrainCircuit size={20} /></div>
          </div>
          <div className="kpi-value">6</div>
        </div>
        <div className="kpi-card" style={{ marginBottom: 0 }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Last Generated</h3>
            <div className="kpi-icon neutral"><Clock size={20} /></div>
          </div>
          <div className="kpi-value" style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>10 mins ago</div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Risk Prediction Trends */}
        <div className="col-span-8 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Average Risk Score Trends (Today)</h3>
          </div>
          <div className="panel-content" style={{ height: '320px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Line type="monotone" dataKey="risk" stroke="var(--accent-primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--accent-primary)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Predicted Risk Distribution */}
        <div className="col-span-4 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Current Risk Distribution</h3>
          </div>
          <div className="panel-content" style={{ height: '320px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistribution} cx="50%" cy="45%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value" stroke="none">
                  {riskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latest Predictions Table */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Latest Predictions</h3>
            <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
               <div className="navbar-search" style={{ width: '200px' }}>
                 <Search size={16} className="text-muted" />
                 <input type="text" placeholder="Search zone or ID..." />
               </div>
               <select className="form-select"><option>All Risk Levels</option></select>
            </div>
          </div>
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Prediction ID</th>
                  <th>Zone Name</th>
                  <th>Prediction Type</th>
                  <th>Risk Score</th>
                  <th>Risk Level</th>
                  <th>Model Name</th>
                  <th>Generated At</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockPredictions.map(pred => (
                  <tr key={pred.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{pred.id}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{pred.zone}</td>
                    <td>{pred.type}</td>
                    <td>
                      <span style={{ fontWeight: 600, color: pred.score > 75 ? 'var(--accent-danger)' : pred.score > 40 ? 'var(--accent-warning)' : 'var(--text-primary)' }}>
                        {pred.score}
                      </span>
                    </td>
                    <td><span className={getRiskBadge(pred.level)}>{pred.level}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{pred.model}</td>
                    <td>{pred.generated}</td>
                    <td><span className="badge success">{pred.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedPrediction(pred)}>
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

      {/* Prediction Details Drawer */}
      {selectedPrediction && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedPrediction(null) }}>
          <div className="drawer">
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Prediction Details</h3>
              <button className="action-btn" onClick={() => setSelectedPrediction(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Prediction ID: {selectedPrediction.id}</div>
                   <h2 style={{ margin: '0 0 0.5rem 0' }}>{selectedPrediction.type}</h2>
                   <div style={{ color: 'var(--accent-primary)', fontWeight: 500 }}>{selectedPrediction.zone}</div>
                 </div>
                 <span className={getRiskBadge(selectedPrediction.level)}>{selectedPrediction.level}</span>
               </div>

               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                 <div className="metric-box">
                   <div className="metric-label">Risk Score</div>
                   <div className="metric-value" style={{ color: selectedPrediction.score > 75 ? 'var(--accent-danger)' : 'var(--accent-warning)' }}>{selectedPrediction.score} / 100</div>
                 </div>
                 <div className="metric-box">
                   <div className="metric-label">Status</div>
                   <div className="metric-value" style={{ fontSize: '1.125rem', color: 'var(--accent-success)' }}>{selectedPrediction.status}</div>
                 </div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)' }}>Model Information</h4>
               <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '2rem' }}>
                 <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                   <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Model & Version</span>
                   <span style={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>{selectedPrediction.model}</span>
                 </div>
                 <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                   <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Generated At</span>
                   <span style={{ fontSize: '0.875rem' }}>{selectedPrediction.generated}</span>
                 </div>
                 <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                   <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Forecast Horizon</span>
                   <span style={{ fontSize: '0.875rem' }}>Next 24 Hours</span>
                 </div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)' }}>Input Data Summary</h4>
               <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6, background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                 • Live traffic density: 85% capacity<br/>
                 • Weather condition: Heavy Rain (Confidence 92%)<br/>
                 • Roadwork ongoing in adjacent ward<br/>
                 <br/>
                 <em>Note: Feature importance explanations are currently being processed by the ML service.</em>
               </div>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }}>Compare Outcome</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
