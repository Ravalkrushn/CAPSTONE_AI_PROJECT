import React, { useState } from 'react';
import { RefreshCw, Plus, BrainCircuit, Activity, AlertCircle, CheckCircle2, X, Upload, Save, ChevronRight, Play, PowerOff, Archive } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockModels = [
  { id: 'MDL-TRF-02', name: 'TrafficNet', task: 'Traffic Congestion Prediction', algo: 'Random Forest', version: 'v2.1', status: 'Deployed', trained: '2 days ago', run: '10 mins ago', accuracy: '92.4%' },
  { id: 'MDL-WST-01', name: 'WastePredict', task: 'Waste Overflow Prediction', algo: 'Gradient Boosting', version: 'v1.0', status: 'Deployed', trained: '1 month ago', run: '1 hour ago', accuracy: '85.2%' },
  { id: 'MDL-AIR-03', name: 'AirSafe', task: 'Air Quality Forecasting', algo: 'LSTM Neural Net', version: 'v3.0', status: 'Training', trained: 'Running...', run: 'N/A', accuracy: 'N/A' },
  { id: 'MDL-NOI-01', name: 'AcousticAI', task: 'Noise Pollution Classification', algo: 'SVM', version: 'v1.2', status: 'Ready', trained: '5 days ago', run: 'Never', accuracy: '89.1%' },
  { id: 'MDL-TRF-01', name: 'TrafficNet (Legacy)', task: 'Traffic Congestion Prediction', algo: 'Decision Tree', version: 'v1.0', status: 'Archived', trained: '1 year ago', run: '2 months ago', accuracy: '74.5%' },
];

export default function ModelManagement() {
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [selectedModel, setSelectedModel] = useState(null);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Deployed': return 'badge success';
      case 'Training': return 'badge warning';
      case 'Ready': return 'badge primary';
      case 'Failed': return 'badge danger';
      case 'Archived': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <Link to="/admin/ai" className="breadcrumb-link"> AI & Predictions</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Model Management</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Model Management</h1>
          <p className="page-subtitle">Review registered forecasting models and manage deployments.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
          <button className="btn btn-primary" onClick={() => setShowRegisterForm(true)}>
            <Plus size={16} /> Register Model
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Registered Models</h3>
            <div className="kpi-icon primary"><BrainCircuit size={20} /></div>
          </div>
          <div className="kpi-value">12</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Deployed Models</h3>
            <div className="kpi-icon success"><CheckCircle2 size={20} /></div>
          </div>
          <div className="kpi-value">6</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Requiring Review</h3>
            <div className="kpi-icon warning"><AlertCircle size={20} /></div>
          </div>
          <div className="kpi-value">2</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Latest Successful Run</h3>
            <div className="kpi-icon secondary"><Activity size={20} /></div>
          </div>
          <div className="kpi-value" style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>10 mins ago</div>
        </div>
      </div>

      {/* Model Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {mockModels.map(model => (
          <div key={model.id} className="model-card">
            <div className="model-header">
              <div>
                <h3 className="model-title">{model.name}</h3>
                <span className="model-version">{model.version}</span>
              </div>
              <span className={getStatusBadge(model.status)}>{model.status}</span>
            </div>
            
            <div style={{ fontSize: '0.875rem', marginBottom: '1.25rem', color: 'var(--text-secondary)' }}>
              <strong>Task:</strong> {model.task}<br/>
              <strong>Algorithm:</strong> {model.algo}
            </div>

            <div className="model-meta">
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase' }}>Last Trained</div>
                <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{model.trained}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase' }}>Avg Accuracy</div>
                <div style={{ color: 'var(--accent-success)', fontWeight: 600 }}>{model.accuracy}</div>
              </div>
            </div>

            <div className="model-actions">
              <button className="btn btn-secondary" style={{ padding: '0.5rem', flex: 1 }} onClick={() => setSelectedModel(model)}>
                 Details
              </button>
              {model.status === 'Ready' && (
                <button className="btn btn-primary" style={{ padding: '0.5rem', flex: 1 }}>
                   <Play size={16} /> Deploy
                </button>
              )}
              {model.status === 'Deployed' && (
                <button className="btn btn-danger" style={{ padding: '0.5rem', flex: 1, backgroundColor: 'transparent', color: 'var(--text-primary)' }}>
                   <PowerOff size={16} /> Deactivate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Register Model Form Drawer */}
      {showRegisterForm && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowRegisterForm(false) }}>
          <div className="drawer" style={{ width: '450px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Register New Model</h3>
              <button className="action-btn" onClick={() => setShowRegisterForm(false)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <form id="register-model-form" onSubmit={(e) => { e.preventDefault(); setShowRegisterForm(false); }}>
                 <div className="form-group">
                   <label className="form-label">Model Name <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                   <input type="text" className="form-input" placeholder="e.g. TrafficNet" required />
                 </div>
                 
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div className="form-group">
                     <label className="form-label">Version <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                     <input type="text" className="form-input" placeholder="v1.0" required />
                   </div>
                   <div className="form-group">
                     <label className="form-label">Algorithm</label>
                     <input type="text" className="form-input" placeholder="e.g. Random Forest" />
                   </div>
                 </div>

                 <div className="form-group">
                   <label className="form-label">Prediction Task</label>
                   <select className="form-select">
                      <option>Classification</option>
                      <option>Regression</option>
                      <option>Time-Series Forecasting</option>
                   </select>
                 </div>

                 <div className="form-group">
                   <label className="form-label">Artifact Reference / URL</label>
                   <div style={{ display: 'flex', gap: '0.5rem' }}>
                     <input type="text" className="form-input" placeholder="s3://models-bucket/..." style={{ flex: 1 }} />
                     <button type="button" className="btn btn-secondary" style={{ padding: '0 1rem' }}><Upload size={16}/></button>
                   </div>
                   <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Only approved model artifacts are supported.</p>
                 </div>

                 <div className="form-group">
                   <label className="form-label">Description</label>
                   <textarea className="form-input" rows="3" placeholder="Model capabilities and limitations..."></textarea>
                 </div>
               </form>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowRegisterForm(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }} type="submit" form="register-model-form">
                <Save size={16} /> Register Model
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Model Details Drawer */}
      {selectedModel && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedModel(null) }}>
          <div className="drawer" style={{ width: '450px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Model Details</h3>
              <button className="action-btn" onClick={() => setSelectedModel(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedModel.name}</h2>
                   <span className="model-version">{selectedModel.version}</span>
                 </div>
                 <span className={getStatusBadge(selectedModel.status)}>{selectedModel.status}</span>
               </div>
               
               <div style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Model ID</label>
                    <div style={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>{selectedModel.id}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Prediction Task</label>
                    <div style={{ fontSize: '0.875rem' }}>{selectedModel.task}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Algorithm</label>
                    <div style={{ fontSize: '0.875rem' }}>{selectedModel.algo}</div>
                  </div>
                  
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                    <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Performance Summary</h4>
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Accuracy</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--accent-success)' }}>{selectedModel.accuracy}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last Run</div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 500, marginTop: '0.25rem' }}>{selectedModel.run}</div>
                      </div>
                    </div>
                  </div>
               </div>
            </div>
            <div className="drawer-footer">
              <Link to="/admin/ai/performance" className="btn btn-secondary" style={{ flex: 1, textDecoration: 'none', textAlign: 'center' }}>View Performance</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
