import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPin, 
  AlertTriangle, 
  BellRing, 
  MessageSquareWarning, 
  Activity,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer
} from 'recharts';
import { MapContainer, TileLayer, Circle, CircleMarker, Popup } from 'react-leaflet';
import CurrentLocationMarker from '../../components/map/CurrentLocationMarker.jsx';
import predictionService from '../../services/predictionService';

function getRiskColor(risk) {
  const r = (risk || '').toLowerCase();
  if (r === 'critical') return '#991b1b';
  if (r === 'high') return '#ef4444';
  if (r === 'medium' || r === 'moderate') return '#f59e0b';
  return '#3b82f6';
}

export default function CityOpsDashboard() {
  const [stats, setStats] = useState(null);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, zonesRes] = await Promise.allSettled([
        predictionService.getDashboardStats(),
        predictionService.getZones()
      ]);

      if (statsRes.status === 'fulfilled' && (statsRes.value?.success || statsRes.value?.data)) {
        setStats(statsRes.value.data);
      }

      if (zonesRes.status === 'fulfilled' && (zonesRes.value?.success || Array.isArray(zonesRes.value?.zones))) {
        setZones(zonesRes.value.zones || zonesRes.value.data || []);
      }

      setLastRefreshed(new Date());
    } catch (err) {
      console.error('Failed to load city ops data:', err);
      setError('Unable to load live municipal operations telemetry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Derived Metrics
  const totalZones = stats?.overview?.totalZones ?? (zones.length > 0 ? zones.length : 7);
  const highRiskZones = stats?.overview?.highRiskZones ?? zones.filter(z => z.current_risk === 'HIGH' || z.current_risk === 'CRITICAL').length;
  const openAlerts = stats?.overview?.activeAlerts ?? 0;
  const pendingComplaints = stats?.overview?.pendingComplaints ?? 0;
  const activeAnomalies = stats?.overview?.highRiskPredictions ?? 0;

  // Dynamic Prediction Trend Data from zones or recent inferences
  const dynamicTrendData = zones.length > 0
    ? zones.slice(0, 7).map(z => ({
        day: z.name ? z.name.replace('Zone - ', '') : 'Zone',
        predictions: Math.round((1 - (z.drainage_capacity_score || 0.6)) * 100)
      }))
    : [
        { day: 'Mon', predictions: 80 },
        { day: 'Tue', predictions: 85 },
        { day: 'Wed', predictions: 88 },
        { day: 'Thu', predictions: 84 },
        { day: 'Fri', predictions: 92 },
        { day: 'Sat', predictions: 95 },
        { day: 'Sun', predictions: 91 }
      ];

  // Dynamic High-Priority Alerts
  const highPriorityAlerts = (stats?.alerts?.recent || []).filter(
    a => a.priority === 'Critical' || a.priority === 'High'
  );

  // Dynamic Recent Activity derived from recent complaints & alerts
  const recentActivities = [
    ...(stats?.alerts?.recent || []).slice(0, 2).map(a => ({
      title: 'Alert Dispatched',
      desc: `${a.title} in ${a.zone || 'Ahmedabad'} (${a.priority || 'Medium'} Priority)`,
      time: a.published_at ? new Date(a.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
      icon: BellRing,
      color: 'var(--accent-danger)'
    })),
    ...(stats?.complaints?.recent || []).slice(0, 2).map(c => ({
      title: `Complaint #${c.complaint_id || 'Triage'}`,
      desc: `${c.title || c.category} (${c.status || 'Pending'}) in ${c.zone || 'General'}`,
      time: c.created_at ? new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
      icon: MessageSquareWarning,
      color: 'var(--accent-primary)'
    }))
  ];

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">City Operations Command</h1>
          <p className="page-subtitle">Real-time monitoring and operational overview for Ahmedabad Municipal Corporation.</p>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted">
          <span>Last updated: {lastRefreshed.toLocaleTimeString()}</span>
          <button 
            className="btn btn-secondary btn-sm flex items-center gap-1"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger mb-4 flex items-center gap-2">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading && !stats ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted">
          <Loader2 size={36} className="animate-spin text-accent-primary mb-3" />
          <p>Connecting to Ahmedabad City Operations telemetry stream...</p>
        </div>
      ) : (
        <div className="dashboard-grid">
          {/* KPI 1: Active Zones */}
          <div className="col-span-2 kpi-card">
            <div className="kpi-card-header">
              <h3 className="kpi-title">Active Zones</h3>
              <div className="kpi-icon primary"><MapPin size={20} /></div>
            </div>
            <div className="kpi-value">{totalZones}</div>
            <div className="kpi-trend up"><TrendingUp size={14} className="mr-1" /> Telemetry active</div>
          </div>

          {/* KPI 2: High Risk Zones */}
          <div className="col-span-2 kpi-card">
            <div className="kpi-card-header">
              <h3 className="kpi-title">High-Risk Zones</h3>
              <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
            </div>
            <div className="kpi-value">{highRiskZones}</div>
            <div className={`kpi-trend ${highRiskZones > 0 ? 'down' : 'up'}`}>
              <TrendingUp size={14} className="mr-1" style={highRiskZones > 0 ? { transform: 'scaleY(-1)' } : {}} /> 
              {highRiskZones > 0 ? 'Urgent attention' : 'All clear'}
            </div>
          </div>

          {/* KPI 3: Open Alerts */}
          <div className="col-span-3 kpi-card">
            <div className="kpi-card-header">
              <h3 className="kpi-title">Open Alerts</h3>
              <div className="kpi-icon warning"><BellRing size={20} /></div>
            </div>
            <div className="kpi-value">{openAlerts}</div>
            <div className="kpi-trend neutral">
              {highPriorityAlerts.length} high/critical priority
            </div>
          </div>

          {/* KPI 4: Pending Complaints */}
          <div className="col-span-3 kpi-card">
            <div className="kpi-card-header">
              <h3 className="kpi-title">Pending Complaints</h3>
              <div className="kpi-icon secondary"><MessageSquareWarning size={20} /></div>
            </div>
            <div className="kpi-value">{pendingComplaints}</div>
            <div className="kpi-trend up">
              <TrendingUp size={14} className="mr-1" /> Live citizen queue
            </div>
          </div>

          {/* KPI 5: Active Anomalies */}
          <div className="col-span-2 kpi-card">
            <div className="kpi-card-header">
              <h3 className="kpi-title">Active Anomalies</h3>
              <div className="kpi-icon danger"><Activity size={20} /></div>
            </div>
            <div className="kpi-value">{activeAnomalies}</div>
            <div className="kpi-trend neutral">Requires investigation</div>
          </div>

          {/* Interactive City Risk Map Overview */}
          <div className="col-span-8 dashboard-panel">
            <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="panel-title">City Risk Overview (Ahmedabad Spatial Telemetry)</h3>
              <Link to="/city-ops/city/risk-map" className="text-sm text-accent-primary flex items-center gap-1 hover:underline">
                Full Risk Map <ArrowRight size={14} />
              </Link>
            </div>
            <div className="panel-content" style={{ height: '300px', position: 'relative', padding: 0, overflow: 'hidden', borderRadius: '0.5rem', marginTop: '1rem' }}>
              <MapContainer center={[23.0225, 72.5714]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <CurrentLocationMarker />
                {zones.map((zone, idx) => {
                  const lat = zone.coordinates?.coordinates?.[1] || (23.0225 + (idx % 2 === 0 ? 0.02 * idx : -0.02 * idx));
                  const lng = zone.coordinates?.coordinates?.[0] || (72.5714 + (idx % 2 === 0 ? -0.015 * idx : 0.015 * idx));
                  const color = getRiskColor(zone.current_risk);
                  const drain = zone.drainage_capacity_score ?? zone.drainage_index ?? 0.6;
                  const score = Math.round((1 - drain) * 100);
                  return (
                    <React.Fragment key={zone.zone_id || idx}>
                      <Circle
                        center={[lat, lng]}
                        radius={900 + (score * 14)}
                        pathOptions={{ color, fillColor: color, fillOpacity: 0.18, weight: 1.5 }}
                      />
                      <CircleMarker
                        center={[lat, lng]}
                        radius={8}
                        pathOptions={{ color: '#ffffff', fillColor: color, fillOpacity: 0.9, weight: 2 }}
                      >
                        <Popup>
                          <div style={{ padding: '4px', minWidth: '150px' }}>
                            <h4 style={{ margin: '0 0 4px', fontWeight: 600 }}>{zone.name}</h4>
                            <p style={{ margin: 0, fontSize: '12px' }}>Risk: <b style={{ color }}>{zone.current_risk || 'Medium'}</b> ({score}/100)</p>
                            <p style={{ margin: 0, fontSize: '12px' }}>Elevation: {zone.elevation_avg_m || zone.elevation_m || 50}m</p>
                          </div>
                        </Popup>
                      </CircleMarker>
                    </React.Fragment>
                  );
                })}
              </MapContainer>
            </div>
          </div>

          {/* High Priority Alerts List */}
          <div className="col-span-4 dashboard-panel">
            <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="panel-title">High-Priority Alerts</h3>
              <Link to="/city-ops/alerts/high" className="text-sm text-accent-primary hover:underline">View All</Link>
            </div>
            <div className="panel-content" style={{ overflowY: 'auto', maxHeight: '300px' }}>
              {highPriorityAlerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted text-sm text-center">
                  <CheckCircle2 size={28} className="text-accent-success mb-2" />
                  <p>No critical alerts pending.</p>
                  <p className="text-xs">Municipal emergency operations normal.</p>
                </div>
              ) : (
                <div className="alert-list">
                  {highPriorityAlerts.map((alert, i) => (
                    <div key={alert._id || i} className={`alert-item ${alert.priority === 'Critical' ? 'critical' : 'warning'}`}>
                      {alert.priority === 'Critical' ? (
                        <AlertTriangle size={18} className="text-accent-danger mt-1" />
                      ) : (
                        <BellRing size={18} className="text-accent-warning mt-1" />
                      )}
                      <div className="alert-content">
                        <h4>{alert.title}</h4>
                        <p>{alert.zone || 'Ahmedabad'}</p>
                      </div>
                      <div className="alert-meta">
                        {alert.published_at 
                          ? new Date(alert.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : 'Active'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* AI Prediction Trends Area Chart */}
          <div className="col-span-6 dashboard-panel">
            <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="panel-title">AI Inundation & Risk Score Trends</h3>
              <Link to="/city-ops/ai" className="text-sm text-accent-primary hover:underline">Overview</Link>
            </div>
            <div className="panel-content" style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dynamicTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPredictionsOps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                  />
                  <Area type="monotone" dataKey="predictions" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorPredictionsOps)" name="Risk Score" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Operational Activity Feed */}
          <div className="col-span-6 dashboard-panel">
            <div className="panel-header">
              <h3 className="panel-title">Recent Operational Activity</h3>
            </div>
            <div className="panel-content" style={{ overflowY: 'auto', maxHeight: '300px' }}>
              {recentActivities.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted text-sm text-center">
                  <ShieldCheck size={28} className="text-accent-success mb-2" />
                  <p>All operations synchronized.</p>
                </div>
              ) : (
                <div className="activity-timeline" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {recentActivities.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div key={i} className="timeline-item" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div className="timeline-icon" style={{ backgroundColor: `${item.color}20`, color: item.color, padding: '0.5rem', borderRadius: '50%' }}>
                          <Icon size={16} />
                        </div>
                        <div className="timeline-content" style={{ flex: 1 }}>
                          <div className="timeline-title" style={{ fontWeight: 500 }}>{item.title}</div>
                          <div className="timeline-desc" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.25rem 0' }}>{item.desc}</div>
                          <div className="timeline-time" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.time}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
