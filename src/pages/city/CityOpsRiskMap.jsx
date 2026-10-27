import React, { useState } from 'react';
import { RefreshCw, Filter, ShieldAlert, AlertTriangle, MessageSquareWarning, ChevronRight, Activity, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { MapContainer, TileLayer } from 'react-leaflet';
import CurrentLocationMarker from '../../components/map/CurrentLocationMarker.jsx';
const trendData = [
  { name: 'Mon', score: 45 }, { name: 'Tue', score: 52 }, { name: 'Wed', score: 68 },
  { name: 'Thu', score: 85 }, { name: 'Fri', score: 92 }, { name: 'Sat', score: 88 }, { name: 'Sun', score: 92 }
];

export default function CityOpsRiskMap() {
  const [selectedZone, setSelectedZone] = useState(true); // Simulate a zone being selected by default for demo

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      <div className="breadcrumb">
        <Link to="/city-ops/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <Link to="/city-ops/city" className="breadcrumb-link"> City Management</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Risk Map</span>
      </div>

      <div className="page-header" style={{ marginBottom: '1rem' }}>
        <div>
          <h1 className="page-title">City Risk Map</h1>
          <p className="page-subtitle">Explore geographic risk levels and identify zones requiring attention.</p>
        </div>
        <div className="navbar-actions">
          <select className="form-select" style={{ width: '180px' }}>
            <option>Metropolis City</option>
          </select>
          <select className="form-select" style={{ width: '160px' }}>
            <option>All Risk Levels</option>
            <option>Low Risk</option>
            <option>Medium Risk</option>
            <option>High Risk</option>
            <option>Critical Risk</option>
          </select>
          <select className="form-select" style={{ width: '160px' }}>
            <option>All Risk Layers</option>
            <option>Flood Risk</option>
            <option>Traffic Risk</option>
            <option>Pollution Risk</option>
            <option>Infrastructure Risk</option>
          </select>
          <button className="btn btn-secondary">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      <div className="map-container" style={{ flexGrow: 1, minHeight: '500px', height: 'auto', position: 'relative', overflow: 'hidden' }}>
        
        {/* Mock Top-Left Overlay: Summary Panel */}
        <div className="map-overlay-panel top-left">
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: 'var(--text-primary)' }}>Risk Summary</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Zones on Map</span>
            <span style={{ fontWeight: 600 }}>44</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Critical-Risk Zones</span>
            <span style={{ fontWeight: 600, color: 'var(--accent-danger)' }}>2</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>High-Risk Zones</span>
            <span style={{ fontWeight: 600, color: 'var(--accent-warning)' }}>6</span>
          </div>
          <hr style={{ border: 0, borderTop: '1px solid var(--border-color)', margin: '1rem 0' }} />
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Latest AI Prediction: <br/>
            <span style={{ color: 'var(--text-primary)' }}>Today at 09:45 AM</span>
          </p>
        </div>

        {/* Mock Bottom-Left Overlay: Legend */}
        <div className="map-overlay-panel bottom-left" style={{ width: 'auto', padding: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>Legend</h4>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--accent-primary)' }}></div> Low
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--accent-warning)' }}></div> Mod
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--accent-danger)' }}></div> High
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#991b1b' }}></div> Crit
            </div>
          </div>
        </div>

        {/* Real Leaflet Map */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 }}>
          <MapContainer center={[23.0225, 72.5714]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <CurrentLocationMarker />
          </MapContainer>
        </div>

        {/* Selected Zone Details Overlay (Right Side) */}
        {selectedZone && (
          <div className="map-overlay-panel top-right">
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
               <div>
                 <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '1.25rem' }}>Downtown Center</h2>
                 <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Z-101 • Ward 1</p>
               </div>
               <span className="badge danger">Critical Risk</span>
             </div>

             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
               <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                 <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Risk Score</div>
                 <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--accent-danger)' }}>92</div>
               </div>
               <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                 <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Prediction</div>
                 <div style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-primary)', marginTop: '0.25rem' }}>Escalating</div>
               </div>
             </div>

             <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Risk Trend (Last 7 Days)</h4>
             <div style={{ height: '150px', marginBottom: '1.5rem', width: '100%', marginLeft: '-15px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', fontSize: '12px' }} />
                    <Line type="monotone" dataKey="score" stroke="var(--accent-danger)" strokeWidth={2} dot={{ r: 3, fill: 'var(--accent-danger)' }} />
                  </LineChart>
                </ResponsiveContainer>
             </div>

             <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
               <button className="btn btn-secondary" style={{ justifyContent: 'space-between', padding: '0.75rem 1rem' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertTriangle size={16} className="text-accent-warning"/> Active Alerts (4)</div>
                 <ChevronRight size={16} className="text-muted"/>
               </button>
               <button className="btn btn-secondary" style={{ justifyContent: 'space-between', padding: '0.75rem 1rem' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MessageSquareWarning size={16} className="text-accent-primary"/> Open Complaints (12)</div>
                 <ChevronRight size={16} className="text-muted"/>
               </button>
             </div>

             <div style={{ display: 'flex', gap: '0.75rem' }}>
               <Link to="/city-ops/city/zones" className="btn btn-secondary" style={{ flex: 1, textDecoration: 'none' }}>View Details</Link>
             </div>
          </div>
        )}

      </div>
    </div>
  );
}
