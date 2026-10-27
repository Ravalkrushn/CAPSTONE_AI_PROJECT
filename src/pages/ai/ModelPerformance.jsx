import React from 'react';
import { RefreshCw, Search, Target, PieChart as PieChartIcon, TrendingUp, AlertOctagon, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

const perfTrendData = [
  { date: '2025-10-01', accuracy: 88, precision: 85, recall: 90 },
  { date: '2025-10-02', accuracy: 89, precision: 86, recall: 91 },
  { date: '2025-10-03', accuracy: 87, precision: 84, recall: 89 },
  { date: '2025-10-04', accuracy: 91, precision: 89, recall: 92 },
  { date: '2025-10-05', accuracy: 92, precision: 90, recall: 93 },
  { date: '2025-10-06', accuracy: 92, precision: 89, recall: 94 },
  { date: '2025-10-07', accuracy: 93, precision: 91, recall: 94 },
];

const mockEvals = [
  { id: 'EVAL-001', model: 'TrafficNet', version: 'v2.1', dataset: 'Oct-CityWide-Test', date: '2025-10-07', summary: 'Accuracy: 93%', status: 'Passed' },
  { id: 'EVAL-002', model: 'TrafficNet', version: 'v2.0', dataset: 'Oct-CityWide-Test', date: '2025-10-07', summary: 'Accuracy: 89%', status: 'Passed' },
  { id: 'EVAL-003', model: 'WastePredict', version: 'v1.0', dataset: 'Q3-Historical', date: '2025-10-05', summary: 'F1: 0.85', status: 'Passed' },
  { id: 'EVAL-004', model: 'AirSafe', version: 'v3.0', dataset: 'Air-Quality-Test-A', date: '2025-10-01', summary: 'RMSE: 14.5', status: 'Failed' },
];

export default function ModelPerformance() {
  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <Link to="/admin/ai" className="breadcrumb-link"> AI & Predictions</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Model Performance</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Model Performance</h1>
          <p className="page-subtitle">Evaluate model quality using recorded evaluation metrics.</p>
        </div>
        <div className="navbar-actions">
          <select className="form-select" style={{ width: '160px' }}>
            <option>TrafficNet</option>
            <option>WastePredict</option>
            <option>AirSafe</option>
          </select>
          <select className="form-select" style={{ width: '120px' }}>
            <option>v2.1 (Active)</option>
            <option>v2.0</option>
          </select>
          <input type="date" className="form-input" style={{ width: '140px' }} />
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Accuracy</h3>
            <div className="kpi-icon success"><Target size={20} /></div>
          </div>
          <div className="kpi-value">93.0%</div>
          <div className="kpi-trend success">Latest evaluation</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Precision</h3>
            <div className="kpi-icon primary"><PieChartIcon size={20} /></div>
          </div>
          <div className="kpi-value">91.0%</div>
          <div className="kpi-trend neutral">False positives: Low</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Recall</h3>
            <div className="kpi-icon warning"><TrendingUp size={20} /></div>
          </div>
          <div className="kpi-value">94.0%</div>
          <div className="kpi-trend neutral">Missed anomalies: Very Low</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">F1 Score</h3>
            <div className="kpi-icon secondary"><AlertOctagon size={20} /></div>
          </div>
          <div className="kpi-value">0.92</div>
          <div className="kpi-trend success">+0.03 vs previous</div>
        </div>

        {/* Performance Trend Chart */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Model Performance Trend (Classification Metrics)</h3>
          </div>
          <div className="panel-content chart-container-large">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={perfTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={[80, 100]} stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Legend verticalAlign="top" height={36} />
                <Line type="monotone" dataKey="accuracy" name="Accuracy (%)" stroke="var(--accent-success)" strokeWidth={2} />
                <Line type="monotone" dataKey="precision" name="Precision (%)" stroke="var(--accent-primary)" strokeWidth={2} />
                <Line type="monotone" dataKey="recall" name="Recall (%)" stroke="var(--accent-warning)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Evaluation Results Table */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Evaluation Results History</h3>
            <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
               <div className="navbar-search" style={{ width: '200px' }}>
                 <Search size={16} className="text-muted" />
                 <input type="text" placeholder="Search dataset or ID..." />
               </div>
            </div>
          </div>
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Eval ID</th>
                  <th>Model Name</th>
                  <th>Version</th>
                  <th>Dataset</th>
                  <th>Evaluation Date</th>
                  <th>Metric Summary</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockEvals.map(evalu => (
                  <tr key={evalu.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{evalu.id}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{evalu.model}</td>
                    <td style={{ fontFamily: 'monospace' }}>{evalu.version}</td>
                    <td>{evalu.dataset}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{evalu.date}</td>
                    <td style={{ fontWeight: 500 }}>{evalu.summary}</td>
                    <td>
                      <span className={`badge ${evalu.status === 'Passed' ? 'success' : 'danger'}`}>{evalu.status}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>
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
