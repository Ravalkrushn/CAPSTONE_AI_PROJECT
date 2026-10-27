import React, { useState } from 'react';
import { 
  BrainCircuit, Calendar, RefreshCw, AlertTriangle, ShieldAlert, AlertCircle, 
  Search, Filter, ChevronRight, X, MapPin, TrendingUp, Info, ArrowRight,
  Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, Legend, BarChart, Bar, Cell 
} from 'recharts';

const mockForecastData = [
  { time: '00:00', historical: 25, predicted: null },
  { time: '04:00', historical: 28, predicted: null },
  { time: '08:00', historical: 45, predicted: null },
  { time: '12:00', historical: 65, predicted: null },
  { time: '16:00', historical: 60, predicted: 60 },
  { time: '20:00', historical: null, predicted: 75 },
  { time: '00:00 (+1)', historical: null, predicted: 40 },
  { time: '04:00 (+1)', historical: null, predicted: 35 },
  { time: '08:00 (+1)', historical: null, predicted: 85 }
];

const mockZonePredictions = [
  { id: 'Z-101', name: 'Downtown Center', currentRisk: 'Medium', predictedRisk: 'High', score: 78, category: 'Traffic Congestion', period: 'Next 24h', factors: ['Major event at stadium', 'Road closure on 5th Ave'] },
  { id: 'Z-105', name: 'North Sector', currentRisk: 'Low', predictedRisk: 'Medium', score: 45, category: 'Infrastructure', period: 'Next 7 Days', factors: ['Aging water mains', 'Predicted heavy rainfall'] },
  { id: 'Z-204', name: 'Industrial Park', currentRisk: 'High', predictedRisk: 'Critical', score: 92, category: 'Air Pollution', period: 'Next 24h', factors: ['Factory emissions', 'Stagnant wind conditions'] },
  { id: 'Z-302', name: 'Riverside District', currentRisk: 'Medium', predictedRisk: 'Medium', score: 55, category: 'Flood Risk', period: 'Next 30 Days', factors: ['River levels rising slowly', 'Seasonal changes'] },
  { id: 'Z-401', name: 'University Area', currentRisk: 'Low', predictedRisk: 'Low', score: 20, category: 'Traffic Congestion', period: 'Next 24h', factors: ['Holiday period', 'Low commuter volume'] }
];

const categoryPredictions = [
  { category: 'Traffic Risk', current: 'Medium', predicted: 'High', affectedZones: ['Downtown Center', 'Westside Highway'], factors: 'Upcoming city marathon, planned roadwork' },
  { category: 'Air Pollution Risk', current: 'High', predicted: 'Critical', affectedZones: ['Industrial Park', 'East Port'], factors: 'Industrial output spike, specific weather patterns' },
  { category: 'Infrastructure Risk', current: 'Low', predicted: 'Medium', affectedZones: ['North Sector'], factors: 'Scheduled maintenance overdue, structural aging' }
];

export default function CityOpsAIPredictions() {
  const [selectedPeriod, setSelectedPeriod] = useState('Next 24 Hours');
  const [selectedZone, setSelectedZone] = useState(null);
  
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
        <span style={{ color: 'var(--text-muted)' }}> AI & Predictions</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> AI Predictions</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">AI Predictions</h1>
          <p className="page-subtitle">Forecast urban risks and identify zones requiring preventive action based on AI models.</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Assigned City: Metropolis City | Data source: Demo AI Model | Last updated: 5 mins ago
          </div>
        </div>
        <div className="navbar-actions">
          <select 
            className="form-select" 
            value={selectedPeriod} 
            onChange={(e) => setSelectedPeriod(e.target.value)}
            style={{ fontWeight: 500 }}
          >
            <option>Next 24 Hours</option>
            <option>Next 7 Days</option>
            <option>Next 30 Days</option>
          </select>
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Overall Predicted Risk</h3><BrainCircuit size={16} className="text-primary"/></div>
          <div className="kpi-value text-warning">Medium-High</div>
          <div className="kpi-trend trend-up"><TrendingUp size={12}/> Trending up</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Predicted High Risk Zones</h3><AlertTriangle size={16} className="text-warning"/></div>
          <div className="kpi-value">4</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Predicted Critical Zones</h3><ShieldAlert size={16} className="text-danger"/></div>
          <div className="kpi-value">1</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Highest Risk Category</h3><Activity size={16} className="text-primary"/></div>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>Air Pollution</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Model Coverage</h3><Info size={16} className="text-muted"/></div>
          <div className="kpi-value">92%</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>City zones mapped</div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* City Risk Forecast Chart */}
        <div className="dashboard-panel" style={{ gridColumn: 'span 8' }}>
          <div className="panel-header">
            <div>
              <h3 className="panel-title">City Risk Forecast ({selectedPeriod})</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Historical vs AI Predicted Risk Score (0-100)</p>
            </div>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockForecastData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHist" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--text-muted)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--text-muted)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPred" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-warning)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--accent-warning)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Legend verticalAlign="top" height={36} iconType="plainline" />
                <Area type="monotone" dataKey="historical" name="Historical Observed" stroke="var(--text-muted)" fillOpacity={1} fill="url(#colorHist)" strokeWidth={2} />
                <Area type="monotone" dataKey="predicted" name="AI Forecast" stroke="var(--accent-warning)" strokeDasharray="5 5" fillOpacity={1} fill="url(#colorPred)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Highest-Risk Zones Spotlight */}
        <div className="dashboard-panel" style={{ gridColumn: 'span 4' }}>
          <div className="panel-header">
            <h3 className="panel-title">Highest-Risk Zones Spotlight</h3>
          </div>
          <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {mockZonePredictions.filter(z => z.predictedRisk === 'Critical' || z.predictedRisk === 'High').map(zone => (
              <div key={zone.id} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem', borderLeft: `4px solid ${zone.predictedRisk === 'Critical' ? 'var(--accent-danger)' : 'var(--accent-warning)'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.875rem' }}>{zone.name}</h4>
                  <span className={getRiskBadge(zone.predictedRisk)}>{zone.predictedRisk}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Risk:</strong> {zone.category} ({selectedPeriod})
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Suggested Action:</strong> Review immediate alerts and schedule preventive inspection.
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk Category Predictions */}
      <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Risk Category Breakdown</h3>
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {categoryPredictions.map((cat, idx) => (
          <div key={idx} className="dashboard-panel" style={{ margin: 0 }}>
            <div className="panel-header" style={{ paddingBottom: '0.5rem' }}>
              <h4 style={{ margin: 0, fontSize: '1rem' }}>{cat.category}</h4>
              <span className={getRiskBadge(cat.predicted)}>{cat.predicted} Forecast</span>
            </div>
            <div className="panel-content">
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', fontSize: '0.875rem' }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Current:</span> <span className={getRiskBadge(cat.current)} style={{ padding: '0.1rem 0.4rem', fontSize: '0.7rem' }}>{cat.current}</span></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Period:</span> {selectedPeriod}</div>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                <strong>Key Factors:</strong> {cat.factors}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <strong>Highly Affected:</strong> {cat.affectedZones.join(', ')}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Zone-Wise Predictions Table */}
      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Zone-Wise Predictions</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '220px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search zone name or ID..." />
             </div>
             <select className="form-select"><option>Predicted Risk: All</option><option>Critical</option><option>High</option></select>
             <select className="form-select"><option>Category: All</option><option>Traffic Congestion</option></select>
             <button className="btn btn-secondary" style={{ padding: '0.4rem 0.5rem' }}><Filter size={16}/></button>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Zone ID</th>
                <th>Zone Name</th>
                <th>Current Risk</th>
                <th>Predicted Risk</th>
                <th>Predicted Score</th>
                <th>Risk Category</th>
                <th>Forecast Period</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockZonePredictions.map(zone => (
                <tr key={zone.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{zone.id}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{zone.name}</td>
                  <td><span className={getRiskBadge(zone.currentRisk)}>{zone.currentRisk}</span></td>
                  <td>
                    <span className={getRiskBadge(zone.predictedRisk)} style={zone.predictedRisk === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                      {zone.predictedRisk}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: '40px', height: '4px', background: 'var(--bg-secondary)', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ width: `${zone.score}%`, height: '100%', background: zone.score > 80 ? 'var(--accent-danger)' : zone.score > 60 ? 'var(--accent-warning)' : 'var(--accent-primary)' }} />
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{zone.score}</span>
                    </div>
                  </td>
                  <td>{zone.category}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{zone.period}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedZone(zone)}>
                      Details <ChevronRight size={14} />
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
          <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}>Data Quality & Limitations (Demo)</h4>
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            These predictions use mocked demo data for illustrative purposes. Real connected ML models would display verified risk scores, historical drift, and uncertainty bounds. Traffic and Air Pollution data sources were last synced 5 minutes ago. Flood forecasting currently relies on seasonal estimations.
          </p>
        </div>
      </div>

      {/* Details Drawer */}
      {selectedZone && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedZone(null) }}>
          <div className="drawer" style={{ width: '500px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Prediction Details</h3>
              <button className="action-btn" onClick={() => setSelectedZone(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedZone.name}</h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedZone.id}</div>
                 </div>
                 <span className={getRiskBadge(selectedZone.predictedRisk)}>{selectedZone.predictedRisk} Forecast</span>
               </div>
               
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Current Risk</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{selectedZone.currentRisk}</div>
                  </div>
                  <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: `1px solid ${selectedZone.predictedRisk === 'Critical' ? 'var(--accent-danger)' : selectedZone.predictedRisk === 'High' ? 'var(--accent-warning)' : 'var(--border-color)'}` }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Predicted Score</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 600, color: selectedZone.predictedRisk === 'Critical' ? 'var(--accent-danger)' : selectedZone.predictedRisk === 'High' ? 'var(--accent-warning)' : 'var(--text-primary)', marginTop: '0.25rem' }}>{selectedZone.score} / 100</div>
                  </div>
               </div>

               <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Risk Category</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedZone.category}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><Calendar size={12} style={{display:'inline'}}/> Forecast Period</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedZone.period}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Contributing Factors</label>
                     <ul style={{ margin: '0.25rem 0 0 0', paddingLeft: '1.25rem', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                       {selectedZone.factors.map((f, i) => <li key={i}>{f}</li>)}
                     </ul>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Model Confidence</label>
                     <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>85% (Demo Estimate)</div>
                   </div>
                 </div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Preventive Recommendations</h4>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(34, 197, 94, 0.05)', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                   <div style={{ background: 'var(--accent-success)', color: 'white', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>1</div>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>Review traffic conditions in {selectedZone.name}.</div>
                 </div>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(59, 130, 246, 0.05)', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                   <div style={{ background: 'var(--accent-primary)', color: 'white', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>2</div>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>Check related alerts and infrastructure complaints.</div>
                 </div>
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                 <Link to="/city-ops/alerts" className="btn btn-secondary" style={{ flex: '1 1 calc(50% - 0.5rem)', display: 'flex', justifyContent: 'center' }}>View Alerts <ArrowRight size={14} /></Link>
                 <Link to="/city-ops/city/zones" className="btn btn-primary" style={{ flex: '1 1 calc(50% - 0.5rem)', display: 'flex', justifyContent: 'center' }}>Manage Zone</Link>
                 <div style={{ width: '100%', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>Recommendations are demo rule-based suggestions.</div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
