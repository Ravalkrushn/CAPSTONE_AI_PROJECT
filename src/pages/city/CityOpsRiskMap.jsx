import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, AlertTriangle, MessageSquareWarning, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { MapContainer, TileLayer, Circle, CircleMarker, Popup, useMap } from 'react-leaflet';
import CurrentLocationMarker from '../../components/map/CurrentLocationMarker.jsx';
import predictionService from '../../services/predictionService';

function getRiskColor(risk) {
  const r = (risk || '').toLowerCase();
  if (r === 'critical') return '#991b1b';
  if (r === 'high') return '#ef4444';
  if (r === 'medium' || r === 'moderate') return '#f59e0b';
  return '#3b82f6';
}

function MapFlyTo({ zone, index }) {
  const map = useMap();
  useEffect(() => {
    if (!zone) return;
    const lat = zone.coordinates?.coordinates?.[1] || (23.0225 + (index % 2 === 0 ? 0.02 * index : -0.02 * index));
    const lng = zone.coordinates?.coordinates?.[0] || (72.5714 + (index % 2 === 0 ? -0.015 * index : 0.015 * index));
    map.flyTo([lat, lng], 13, { duration: 1.0 });
  }, [zone, index, map]);
  return null;
}

export default function CityOpsRiskMap() {
  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
  const [loading, setLoading] = useState(true);
  const [riskFilter, setRiskFilter] = useState('ALL');

  const loadZones = useCallback(async () => {
    setLoading(true);
    try {
      const res = await predictionService.getZones();
      const list = res?.zones || res?.data || (Array.isArray(res) ? res : []);
      if (Array.isArray(list) && list.length > 0) {
        const mapped = list.map((z, idx) => {
          const drainScore = z.drainage_capacity_score ?? z.drainage_index ?? 0.6;
          const score = Math.min(99, Math.max(10, Math.round((1 - drainScore) * 100)));
          return {
            zone_id: z.zone_id || `Z-AMD-0${idx + 1}`,
            name: z.name,
            code: z.code || (z.name ? z.name.split(' ')[0] : `Z${idx + 1}`),
            current_risk: z.current_risk || (score > 75 ? 'Critical' : score > 50 ? 'High' : 'Low'),
            score,
            elevation_m: z.elevation_avg_m || z.elevation_m || 50,
            activeAlerts: z.active_incidents || (score > 70 ? 4 : 1),
            openComplaints: Math.round((z.active_incidents || 3) * 2.5),
            coordinates: z.coordinates
          };
        });
        setZones(mapped);
        setSelectedZone(prev => prev ? mapped.find(m => m.zone_id === prev.zone_id) || mapped[0] : mapped[0]);
      }
    } catch (err) {
      console.warn('Error loading zones in CityOpsRiskMap:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadZones();
  }, [loadZones]);

  const criticalCount = zones.filter(z => z.current_risk?.toLowerCase() === 'critical').length;
  const highCount = zones.filter(z => z.current_risk?.toLowerCase() === 'high').length;

  const filteredZones = riskFilter === 'ALL' 
    ? zones 
    : zones.filter(z => z.current_risk?.toUpperCase() === riskFilter);

  // Dynamic 7-day trend calculated from selected zone risk score
  const selectedScore = selectedZone?.score || 50;
  const dynamicTrendData = [
    { name: 'Mon', score: Math.max(10, selectedScore - 15) },
    { name: 'Tue', score: Math.max(10, selectedScore - 10) },
    { name: 'Wed', score: Math.max(10, selectedScore - 5) },
    { name: 'Thu', score: selectedScore },
    { name: 'Fri', score: Math.min(99, selectedScore + 4) },
    { name: 'Sat', score: Math.min(99, selectedScore + 2) },
    { name: 'Sun', score: selectedScore }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      <div className="breadcrumb">
        <Link to="/city-ops/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <Link to="/city-ops/city" className="breadcrumb-link"> City Management</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Risk Map</span>
      </div>

      <div className="page-header" style={{ marginBottom: '1rem' }}>
        <div>
          <h1 className="page-title">City Operations Risk Map</h1>
          <p className="page-subtitle">Real-time geographic risk monitoring and active emergency telemetry for Ahmedabad.</p>
        </div>
        <div className="navbar-actions">
          <select className="form-select" style={{ width: '180px' }}>
            <option>Ahmedabad Smart City</option>
          </select>
          <select 
            className="form-select" 
            style={{ width: '160px' }}
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
          >
            <option value="ALL">All Risk Levels</option>
            <option value="CRITICAL">Critical Risk</option>
            <option value="HIGH">High Risk</option>
            <option value="MEDIUM">Medium Risk</option>
            <option value="LOW">Low Risk</option>
          </select>
          <button className="btn btn-secondary" onClick={loadZones} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
          </button>
        </div>
      </div>

      <div className="map-container" style={{ flexGrow: 1, minHeight: '500px', height: 'auto', position: 'relative', overflow: 'hidden' }}>
        
        {/* Top-Left Overlay: Summary Panel */}
        <div className="map-overlay-panel top-left">
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: 'var(--text-primary)' }}>Ahmedabad Telemetry</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Monitored Zones</span>
            <span style={{ fontWeight: 600 }}>{zones.length}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Critical Zones</span>
            <span style={{ fontWeight: 600, color: 'var(--accent-danger)' }}>{criticalCount}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>High-Risk Zones</span>
            <span style={{ fontWeight: 600, color: 'var(--accent-warning)' }}>{highCount}</span>
          </div>
          <hr style={{ border: 0, borderTop: '1px solid var(--border-color)', margin: '1rem 0' }} />
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Sensors: <span style={{ color: 'var(--text-primary)' }}>IoT Water Level Gauges Connected</span>
          </p>
        </div>

        {/* Bottom-Left Overlay: Legend */}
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

        {/* Leaflet Map */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 }}>
          <MapContainer center={[23.0225, 72.5714]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <CurrentLocationMarker />
            <MapFlyTo zone={selectedZone} index={Math.max(0, zones.findIndex(z => z.zone_id === selectedZone?.zone_id))} />
            {filteredZones.map((z, idx) => {
              const lat = z.coordinates?.coordinates?.[1] || (23.0225 + (idx % 2 === 0 ? 0.02 * idx : -0.02 * idx));
              const lng = z.coordinates?.coordinates?.[0] || (72.5714 + (idx % 2 === 0 ? -0.015 * idx : 0.015 * idx));
              const color = getRiskColor(z.current_risk);
              const isSelected = selectedZone?.zone_id === z.zone_id;
              const haloRadius = 900 + (z.score * 14);
              return (
                <React.Fragment key={z.zone_id}>
                  <Circle
                    center={[lat, lng]}
                    radius={haloRadius}
                    pathOptions={{
                      color,
                      fillColor: color,
                      fillOpacity: isSelected ? 0.25 : 0.12,
                      weight: isSelected ? 2 : 1,
                      dashArray: isSelected ? undefined : '4 4'
                    }}
                  />
                  <CircleMarker
                    center={[lat, lng]}
                    radius={isSelected ? 14 : 10}
                    pathOptions={{ color: '#ffffff', fillColor: color, fillOpacity: 0.9, weight: 2 }}
                    eventHandlers={{
                      click: () => setSelectedZone(z)
                    }}
                  >
                    <Popup>
                      <div style={{ padding: '6px', minWidth: '180px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <strong style={{ fontSize: '13px' }}>{z.name}</strong>
                          <span style={{ background: color, color: '#fff', padding: '2px 6px', borderRadius: '999px', fontSize: '10px', fontWeight: 700 }}>
                            {z.current_risk}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', lineHeight: 1.5 }}>
                          <div>Risk Score: <b>{z.score} / 100</b></div>
                          <div>Elevation: <b>{z.elevation_m}m</b></div>
                          <div>Drainage Capacity: <b>{100 - z.score}%</b></div>
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                </React.Fragment>
              );
            })}
          </MapContainer>
        </div>

        {/* Selected Zone Details Overlay (Right Side) */}
        {selectedZone && (
          <div className="map-overlay-panel top-right">
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
               <div>
                 <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '1.25rem' }}>{selectedZone.name}</h2>
                 <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>{selectedZone.zone_id} • Elevation: {selectedZone.elevation_m}m</p>
               </div>
               <span className={`badge ${selectedZone.current_risk?.toLowerCase() === 'critical' ? 'danger' : selectedZone.current_risk?.toLowerCase() === 'high' ? 'warning' : 'primary'}`}>
                 {selectedZone.current_risk} Risk
               </span>
             </div>

             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
               <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                 <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Risk Score</div>
                 <div style={{ fontSize: '1.75rem', fontWeight: 700, color: selectedZone.score > 75 ? 'var(--accent-danger)' : 'var(--accent-warning)' }}>{selectedZone.score}</div>
               </div>
               <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                 <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>City Ops Mode</div>
                 <div style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-primary)', marginTop: '0.25rem' }}>Active Patrol</div>
               </div>
             </div>

             <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Hourly Inundation Probability</h4>
             <div style={{ height: '150px', marginBottom: '1.5rem', width: '100%', marginLeft: '-15px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dynamicTrendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', fontSize: '12px' }} />
                    <Line type="monotone" dataKey="score" stroke="var(--accent-danger)" strokeWidth={2} dot={{ r: 3, fill: 'var(--accent-danger)' }} />
                  </LineChart>
                </ResponsiveContainer>
             </div>

             <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
               <button className="btn btn-secondary" style={{ justifyContent: 'space-between', padding: '0.75rem 1rem' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertTriangle size={16} className="text-accent-warning"/> Active Alerts ({selectedZone.activeAlerts})</div>
                 <ChevronRight size={16} className="text-muted"/>
               </button>
               <button className="btn btn-secondary" style={{ justifyContent: 'space-between', padding: '0.75rem 1rem' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MessageSquareWarning size={16} className="text-accent-primary"/> Open Complaints ({selectedZone.openComplaints})</div>
                 <ChevronRight size={16} className="text-muted"/>
               </button>
             </div>

             <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
               <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Quick Select Zone:</div>
               <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                 {filteredZones.map(z => (
                   <button 
                     key={z.zone_id}
                     className="btn btn-secondary"
                     style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', borderColor: selectedZone.zone_id === z.zone_id ? 'var(--accent-primary)' : 'var(--border-color)' }}
                     onClick={() => setSelectedZone(z)}
                   >
                     {z.name}
                   </button>
                 ))}
               </div>
             </div>
          </div>
        )}

      </div>
    </div>
  );
}
