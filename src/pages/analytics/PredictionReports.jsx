import React, { useState } from 'react';
import { RefreshCw, BrainCircuit, CheckCircle2, AlertTriangle, Clock, ChevronRight, X, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

const predictionTrend = [
  { name: 'Mon', Total: 120, Successful: 115 },
  { name: 'Tue', Total: 150, Successful: 140 },
  { name: 'Wed', Total: 140, Successful: 135 },
  { name: 'Thu', Total: 180, Successful: 170 },
  { name: 'Fri', Total: 175, Successful: 160 },
  { name: 'Sat', Total: 110, Successful: 105 },
  { name: 'Sun', Total: 95, Successful: 90 },
];

const mockPredictions = [
  { id: 'PRD-1001', type: 'Traffic Congestion', zone: 'Downtown', model: 'TrafficNet-v2.1', result: 'High Congestion (75%)', confidence: '92%', generatedAt: '10 mins ago', status: 'Evaluated' },
  { id: 'PRD-1002', type: 'Flood Risk', zone: 'East Side', model: 'AquaPredict-v1', result: 'Low Risk', confidence: '85%', generatedAt: '1 hour ago', status: 'Pending Data' },
  { id: 'PRD-1003', type: 'Power Demand', zone: 'Industrial Park', model: 'EnergyForecast-v3', result: 'Peak Demand Exceeded', confidence: '98%', generatedAt: '2 hours ago', status: 'Evaluated' },
  { id: 'PRD-1004', type: 'Air Quality', zone: 'North Sector', model: 'AeroSense-v1.5', result: 'AQI > 150 (Unhealthy)', confidence: '88%', generatedAt: '5 hours ago', status: 'Evaluated' }
];

export default function PredictionReports() {
  const [selectedPrediction, setSelectedPrediction] = useState(null);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Evaluated': return 'badge success';
      case 'Pending Data': return 'badge warning';
      case 'Failed': return 'badge danger';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Analytics & Reports</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Prediction Reports</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Prediction Reports</h1>
          <p className="page-subtitle">Review prediction history, model outputs, and forecast performance.</p>
        </div>
        <div className="navbar-actions">
          <select className="form-select" style={{ width: '150px' }}>
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
          </select>
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Predictions</h3><BrainCircuit size={16} className="text-primary"/></div>
          <div className="kpi-value">970</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Successful</h3><CheckCircle2 size={16} className="text-success"/></div>
          <div className="kpi-value">915</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>94.3% Success Rate</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Failed / Error</h3><AlertTriangle size={16} className="text-danger"/></div>
          <div className="kpi-value text-danger">12</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Avg Inference Time</h3><Clock size={16} className="text-primary"/></div>
          <div className="kpi-value">124 ms</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Global F1-Score</h3><Activity size={16} className="text-primary"/></div>
          <div className="kpi-value">0.89</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-success)', marginTop: '0.25rem' }}>+0.02 improvement</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Prediction Generation Trend</h3>
          <select className="form-select" style={{ width: 'auto' }}><option>All Models</option></select>
        </div>
        <div className="panel-content" style={{ height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={predictionTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              <Line type="monotone" dataKey="Total" stroke="var(--accent-primary)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Successful" stroke="var(--accent-success)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Prediction History</h3>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Prediction ID</th>
                <th>Type</th>
                <th>Zone</th>
                <th>Model Name</th>
                <th>Prediction Result</th>
                <th>Confidence</th>
                <th>Generated At</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockPredictions.map(prd => (
                <tr key={prd.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{prd.id}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{prd.type}</td>
                  <td>{prd.zone}</td>
                  <td>{prd.model}</td>
                  <td style={{ color: prd.result.includes('High') || prd.result.includes('Exceeded') || prd.result.includes('Unhealthy') ? 'var(--accent-danger)' : 'inherit' }}>{prd.result}</td>
                  <td style={{ fontWeight: 600 }}>{prd.confidence}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{prd.generatedAt}</td>
                  <td><span className={getStatusBadge(prd.status)}>{prd.status}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedPrediction(prd)}>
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
      {selectedPrediction && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedPrediction(null) }}>
          <div className="drawer" style={{ width: '450px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Prediction Details</h3>
              <button className="action-btn" onClick={() => setSelectedPrediction(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ marginBottom: '1.5rem', background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                 <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedPrediction.id}</div>
                 <h2 style={{ margin: '0.25rem 0' }}>{selectedPrediction.type}</h2>
                 <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                   <span className="badge primary">{selectedPrediction.model}</span>
                   <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{selectedPrediction.generatedAt}</span>
                 </div>
               </div>

               <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Input Data Reference</label>
                   <div style={{ fontSize: '0.875rem', fontFamily: 'monospace', color: 'var(--text-primary)' }}>s3://urbanpulse-data/{selectedPrediction.zone.toLowerCase()}_features.parquet</div>
                 </div>
                 <div style={{ display: 'flex', gap: '1rem' }}>
                   <div style={{ flex: 1 }}>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Predicted Output</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 600, color: selectedPrediction.result.includes('High') || selectedPrediction.result.includes('Exceeded') || selectedPrediction.result.includes('Unhealthy') ? 'var(--accent-danger)' : 'var(--text-primary)' }}>{selectedPrediction.result}</div>
                   </div>
                   <div style={{ flex: 1 }}>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Confidence Score</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{selectedPrediction.confidence}</div>
                   </div>
                 </div>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Actual Observed Value</label>
                   <div style={{ fontSize: '0.875rem', fontStyle: selectedPrediction.status === 'Pending Data' ? 'italic' : 'normal', color: selectedPrediction.status === 'Pending Data' ? 'var(--text-muted)' : 'inherit' }}>
                     {selectedPrediction.status === 'Pending Data' ? 'Waiting for ground truth data...' : selectedPrediction.result}
                   </div>
                 </div>
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '2rem' }}>
                 <button className="btn btn-primary" style={{ flex: '1 1 100%' }}>View Related Alerts</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
