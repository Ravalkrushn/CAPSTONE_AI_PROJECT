import React, { useState } from 'react';
import { Download, Play, CheckCircle2, AlertTriangle, FileWarning, HelpCircle, Activity, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

const qualityData = [
  { name: 'Completeness', score: 98, missing: 2 },
  { name: 'Validity', score: 94, missing: 6 },
  { name: 'Uniqueness', score: 99, missing: 1 },
  { name: 'Consistency', score: 92, missing: 8 },
  { name: 'Freshness', score: 96, missing: 4 },
];

const mockDatasets = [
  { id: 'DS-TRF-01', name: 'Q3 Traffic History', checked: '450,210', missing: '0.2%', dupe: '0.01%', invalid: '0.5%', freshness: 'On Time', score: 98, lastChecked: '2 hrs ago' },
  { id: 'DS-WTH-01', name: 'Q3 Weather Data', checked: '2,184', missing: '5.2%', dupe: '0.0%', invalid: '1.2%', freshness: 'Delayed', score: 85, lastChecked: '1 day ago' },
  { id: 'DS-AQI-01', name: 'Air Quality Sensors', checked: '124,000', missing: '12.5%', dupe: '2.1%', invalid: '8.4%', freshness: 'Stale', score: 72, lastChecked: '3 days ago' },
];

const mockIssues = [
  { id: 'ISS-001', col: 'temperature_c', type: 'Missing Values', rowCount: 114, severity: 'High' },
  { id: 'ISS-002', col: 'sensor_id', type: 'Invalid Format', rowCount: 26, severity: 'Medium' },
];

export default function DataQuality() {
  const [selectedDataset, setSelectedDataset] = useState(null);

  const getScoreColor = (score) => {
    if (score >= 95) return 'var(--accent-success)';
    if (score >= 80) return 'var(--accent-warning)';
    return 'var(--accent-danger)';
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Data Management</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Data Quality</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Data Quality</h1>
          <p className="page-subtitle">Review completeness, consistency, validity and freshness of datasets.</p>
        </div>
        <div className="navbar-actions">
          <select className="form-select" style={{ width: '180px' }}>
            <option>All Datasets</option>
            <option>Q3 Traffic History</option>
          </select>
          <input type="date" className="form-input" style={{ width: '140px' }} />
          <button className="btn btn-secondary"><Download size={16} /> Export Report</button>
          <button className="btn btn-primary"><Play size={16} /> Run Quality Check</button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-12 dashboard-panel" style={{ padding: '1.5rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
           <div style={{ textAlign: 'center', padding: '1rem', borderRight: '1px solid var(--border-color)', minWidth: '150px' }}>
             <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase' }}>Overall Score</h3>
             <div style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--accent-success)', lineHeight: 1 }}>94<span style={{ fontSize: '1.5rem' }}>/100</span></div>
           </div>
           
           <div style={{ display: 'flex', gap: '2rem', flex: 1, justifyContent: 'space-around' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <HelpCircle size={16} /> Missing Values
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>1.2%</div>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <AlertTriangle size={16} /> Duplicate Records
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>0.4%</div>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <FileWarning size={16} /> Invalid Records
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>2.1%</div>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <Activity size={16} /> Stale Datasets
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>1</div>
              </div>
           </div>
        </div>

        {/* Quality Chart */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Quality Dimensions Breakdown</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={qualityData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--border-color)" />
                <XAxis type="number" domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={12} width={100} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Legend />
                <Bar dataKey="score" name="Passed (%)" stackId="a" fill="var(--accent-success)" />
                <Bar dataKey="missing" name="Issues (%)" stackId="a" fill="var(--bg-card)" stroke="var(--border-color)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Table */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Dataset Quality Overview</h3>
          </div>
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Dataset Name</th>
                  <th>Records Checked</th>
                  <th>Missing</th>
                  <th>Duplicates</th>
                  <th>Invalid</th>
                  <th>Freshness</th>
                  <th>Score</th>
                  <th>Last Checked</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockDatasets.map(ds => (
                  <tr key={ds.id}>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{ds.name}</td>
                    <td>{ds.checked}</td>
                    <td style={{ color: ds.missing !== '0.0%' ? 'var(--accent-warning)' : 'inherit' }}>{ds.missing}</td>
                    <td style={{ color: ds.dupe !== '0.0%' ? 'var(--accent-warning)' : 'inherit' }}>{ds.dupe}</td>
                    <td style={{ color: ds.invalid !== '0.0%' ? 'var(--accent-warning)' : 'inherit' }}>{ds.invalid}</td>
                    <td>
                      <span className={`badge ${ds.freshness === 'On Time' ? 'success' : ds.freshness === 'Delayed' ? 'warning' : 'danger'}`}>
                        {ds.freshness}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: getScoreColor(ds.score) }}>
                        {ds.score}
                        <div className="quality-meter" style={{ width: '50px', background: 'var(--bg-secondary)' }}>
                           <div className="quality-fill" style={{ width: `${ds.score}%`, backgroundColor: getScoreColor(ds.score) }}></div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{ds.lastChecked}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedDataset(ds)}>
                        View Issues <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Issues Drawer */}
      {selectedDataset && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedDataset(null) }}>
          <div className="drawer" style={{ width: '550px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Data Quality Issues</h3>
              <button className="action-btn" onClick={() => setSelectedDataset(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ marginBottom: '1.5rem' }}>
                 <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedDataset.name}</h2>
                 <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Score: <strong style={{ color: getScoreColor(selectedDataset.score)}}>{selectedDataset.score}/100</strong></div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Detected Issues</h4>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                 {mockIssues.map(issue => (
                   <div key={issue.id} className="data-card" style={{ padding: '1rem' }}>
                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
                         <AlertTriangle size={16} className="text-danger" /> {issue.type}
                       </div>
                       <span className={`badge ${issue.severity === 'High' ? 'danger' : 'warning'}`}>{issue.severity}</span>
                     </div>
                     <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                       Column: <code style={{ background: 'var(--bg-secondary)', padding: '0.1rem 0.3rem', borderRadius: '4px' }}>{issue.col}</code>
                     </div>
                     <div style={{ fontSize: '0.875rem' }}>
                       <strong>{issue.rowCount}</strong> rows affected.
                     </div>
                     <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
                       <button className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}>View Rows</button>
                       <button className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: 'var(--accent-primary)', color: 'white' }}>Auto-Repair</button>
                     </div>
                   </div>
                 ))}
               </div>

               <div className="alert-item warning" style={{ marginTop: '1.5rem', padding: '1rem' }}>
                 <div className="alert-content">
                   <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}>Note on Resolution</h4>
                   <p style={{ margin: 0 }}>Modifying data here will log an audit trail. Original dataset records are never silently overwritten.</p>
                 </div>
               </div>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }}>Export Report</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
