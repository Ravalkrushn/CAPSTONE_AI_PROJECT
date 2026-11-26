import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Play, TrendingUp, BrainCircuit, Activity, Clock, Search, ChevronRight, X, AlertTriangle, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import predictionService from '../../services/predictionService';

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

const defaultPredictions = [
  { id: 'PRD-9001', zone: 'Central Zone - Jamalpur', type: 'Waterlogging Risk', score: 88, level: 'Critical Risk', model: 'Waterlogging RF v1.2', generated: '10 mins ago', status: 'Active' },
  { id: 'PRD-9002', zone: 'South Zone - Maninagar', type: 'Waterlogging Risk', score: 82, level: 'High Risk', model: 'Waterlogging RF v1.2', generated: '25 mins ago', status: 'Active' },
  { id: 'PRD-9003', zone: 'North West - Bopal', type: 'Drainage Overload', score: 54, level: 'Moderate Risk', model: 'Waterlogging RF v1.2', generated: '1 hour ago', status: 'Active' },
  { id: 'PRD-9004', zone: 'West Zone - Navrangpura', type: 'Runoff Clearance', score: 18, level: 'Low Risk', model: 'Waterlogging RF v1.2', generated: '2 hours ago', status: 'Active' },
];

export default function PredictionOverview() {
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [predictions, setPredictions] = useState(defaultPredictions);
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState({
    totalPredictions: '1,245',
    highRisk24h: '25',
    avgAccuracy: '94.2%',
    activeModels: '2',
    lastGenerated: '10 mins ago'
  });

  const loadPredictions = useCallback(async () => {
    setLoading(true);
    try {
      const [metricsRes, historyRes] = await Promise.allSettled([
        predictionService.getModelMetrics(),
        predictionService.getPredictionHistory()
      ]);

      if (metricsRes.status === 'fulfilled' && (metricsRes.value?.success || metricsRes.value?.metrics)) {
        const m = metricsRes.value.metrics || metricsRes.value;
        setMetrics({
          totalPredictions: (m.total_inferences || 1245).toLocaleString(),
          highRisk24h: m.high_risk_count ? String(m.high_risk_count) : '25',
          avgAccuracy: m.waterlogging_model?.accuracy ? `${m.waterlogging_model.accuracy}%` : '94.2%',
          activeModels: '2',
          lastGenerated: 'Just now'
        });
      }

      if (historyRes.status === 'fulfilled' && (historyRes.value?.success || Array.isArray(historyRes.value?.history))) {
        const list = historyRes.value.history || historyRes.value.data;
        if (Array.isArray(list) && list.length > 0) {
          const mapped = list.map((item, idx) => ({
            id: item.id || `PRD-${9000 + idx}`,
            zone: item.zone || item.zone_name || 'South Zone',
            type: item.type || item.model_type || 'Waterlogging Risk',
            score: Math.round((item.score || item.risk_score || 0.75) * 100),
            level: item.risk_level ? `${item.risk_level.charAt(0).toUpperCase() + item.risk_level.slice(1).toLowerCase()} Risk` : 'High Risk',
            model: item.model || 'Waterlogging RF v1.2',
            generated: item.timestamp || 'Recently',
            status: item.status || 'Active'
          }));
          setPredictions(mapped);
        }
      }
    } catch (err) {
      console.warn('Fallback to baseline prediction overview:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPredictions();
  }, [loadPredictions]);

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
            <option>Waterlogging Risk</option>
            <option>Drainage Overload</option>
          </select>
          <input type="date" className="form-input" style={{ width: '140px' }} title="Date Range" />
          <button className="btn btn-secondary" onClick={loadPredictions} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
          </button>
          <button className="btn btn-primary" onClick={loadPredictions}>
            <Play size={16} /> Re-evaluate
          </button>
        </div>
      </div>

      {/* KPI Cards: 5 items */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card" style={{ marginBottom: 0 }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Predictions</h3>
            <div className="kpi-icon primary"><Activity size={20} /></div>
          </div>
          <div className="kpi-value">{metrics.totalPredictions}</div>
        </div>
        <div className="kpi-card" style={{ marginBottom: 0 }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">High-Risk (24h)</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">{metrics.highRisk24h}</div>
        </div>
        <div className="kpi-card" style={{ marginBottom: 0 }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Avg Accuracy</h3>
            <div className="kpi-icon success"><TrendingUp size={20} /></div>
          </div>
          <div className="kpi-value">{metrics.avgAccuracy}</div>
        </div>
        <div className="kpi-card" style={{ marginBottom: 0 }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Models</h3>
            <div className="kpi-icon secondary"><BrainCircuit size={20} /></div>
          </div>
          <div className="kpi-value">{metrics.activeModels}</div>
        </div>
        <div className="kpi-card" style={{ marginBottom: 0 }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Last Generated</h3>
            <div className="kpi-icon neutral"><Clock size={20} /></div>
          </div>
          <div className="kpi-value" style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>{metrics.lastGenerated}</div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Risk Prediction Trends */}
        <div className="col-span-8 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Average Risk Score Trends (Ahmedabad Zones)</h3>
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
                {predictions.map(pred => (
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
                 • Rainfall last 24h: 72mm<br/>
                 • Forecast rainfall next 6h: 35mm<br/>
                 • Drainage capacity index: 0.55<br/>
                 • Soil saturation index: 0.75<br/>
                 <br/>
                 <em>Validated with Ahmedabad Municipal spatial elevation data.</em>
               </div>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedPrediction(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
