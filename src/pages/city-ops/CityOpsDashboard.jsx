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
  Database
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
import { MapContainer, TileLayer } from 'react-leaflet';
import CurrentLocationMarker from '../../components/map/CurrentLocationMarker.jsx';
import predictionService from '../../services/predictionService';

const fallbackAiTrend = [
  { day: 'Mon', predictions: 80 },
  { day: 'Tue', predictions: 85 },
  { day: 'Wed', predictions: 88 },
  { day: 'Thu', predictions: 84 },
  { day: 'Fri', predictions: 92 },
  { day: 'Sat', predictions: 95 },
  { day: 'Sun', predictions: 91 },
];

export default function CityOpsDashboard() {
  const [stats, setStats] = useState({
    activeZones: 12,
    highRiskZones: 3,
    openAlerts: 18,
    pendingComplaints: 45,
    activeAnomalies: 7
  });
  const [recentAlerts, setRecentAlerts] = useState([
    { title: 'Severe Traffic Congestion', zone: 'Central Zone', time: '10 mins ago', type: 'critical' },
    { title: 'Water Main Break', zone: 'North Zone', time: '1 hour ago', type: 'critical' },
    { title: 'Air Quality Alert', zone: 'East Zone', time: '2 hours ago', type: 'warning' },
    { title: 'Unauthorized Construction', zone: 'South Zone', time: '3 hours ago', type: 'warning' }
  ]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('Just now');
  const [isLiveConnected, setIsLiveConnected] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await predictionService.getDashboardStats();
      const overview = res?.data?.overview || res?.overview;
      if (overview) {
        setStats({
          activeZones: overview.totalZones || 12,
          highRiskZones: overview.highRiskZones !== undefined ? overview.highRiskZones : 3,
          openAlerts: overview.activeAlerts !== undefined ? overview.activeAlerts : 18,
          pendingComplaints: overview.pendingComplaints !== undefined ? overview.pendingComplaints : 45,
          activeAnomalies: overview.highRiskPredictions !== undefined ? overview.highRiskPredictions : 7
        });
        setIsLiveConnected(true);
      }

      const recentAlertsData = res?.data?.alerts?.recent;
      if (Array.isArray(recentAlertsData) && recentAlertsData.length > 0) {
        setRecentAlerts(recentAlertsData.map(a => ({
          title: a.title || 'Operational Alert',
          zone: a.zone || 'Metropolis Center',
          time: a.published_at ? new Date(a.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
          type: (a.priority === 'Critical' || a.priority === 'High') ? 'critical' : 'warning'
        })));
      }
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      console.warn('Live municipal stats unavailable, using baseline operational cache:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <div className="dashboard-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <h1 className="page-title" style={{ margin: 0 }}>City Operations Command</h1>
            {isLiveConnected && (
              <span className="badge success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}>
                <Database size={11} /> MongoDB Live Telemetry
              </span>
            )}
          </div>
          <p className="page-subtitle">Real-time municipal monitoring and operational overview for Ahmedabad & Metropolis zones.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="text-sm text-muted">
            Last updated: {lastUpdated}
          </div>
          <button 
            className="btn btn-secondary" 
            onClick={fetchStats} 
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.8rem' }}
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
            <span>Refresh Stats</span>
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-2 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Zones</h3>
            <div className="kpi-icon primary"><MapPin size={20} /></div>
          </div>
          <div className="kpi-value">{stats.activeZones}</div>
          <div className="kpi-trend up"><TrendingUp size={14} className="mr-1" /> All municipal wards online</div>
        </div>

        <div className="col-span-2 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">High-Risk Zones</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">{stats.highRiskZones}</div>
          <div className="kpi-trend down"><TrendingUp size={14} className="mr-1" style={{ transform: 'scaleY(-1)' }} /> Hydraulic flood monitoring</div>
        </div>

        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Open Alerts</h3>
            <div className="kpi-icon warning"><BellRing size={20} /></div>
          </div>
          <div className="kpi-value">{stats.openAlerts}</div>
          <div className="kpi-trend down"><TrendingUp size={14} className="mr-1" style={{ transform: 'scaleY(-1)' }} /> Active operational broadcasts</div>
        </div>

        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Pending Complaints</h3>
            <div className="kpi-icon secondary"><MessageSquareWarning size={20} /></div>
          </div>
          <div className="kpi-value">{stats.pendingComplaints}</div>
          <div className="kpi-trend up"><TrendingUp size={14} className="mr-1" /> Citizen grievances in triage</div>
        </div>

        <div className="col-span-2 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Anomalies</h3>
            <div className="kpi-icon danger"><Activity size={20} /></div>
          </div>
          <div className="kpi-value">{stats.activeAnomalies}</div>
          <div className="kpi-trend neutral">High/Critical AI flags</div>
        </div>

        <div className="col-span-8 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title">City Risk & Hazard Overview</h3>
            <Link to="/city-ops/city/risk-map" className="text-sm text-accent-primary flex items-center gap-1 hover:underline">
              View Risk Map <ArrowRight size={14} />
            </Link>
          </div>
          <div className="panel-content" style={{ height: '300px', position: 'relative', padding: 0, overflow: 'hidden', borderRadius: '0.5rem', marginTop: '1rem' }}>
            <MapContainer center={[23.0225, 72.5714]} zoom={11} style={{ height: '100%', width: '100%' }} zoomControl={false}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <CurrentLocationMarker />
            </MapContainer>
          </div>
        </div>

        <div className="col-span-4 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title">High-Priority Operational Alerts</h3>
            <Link to="/city-ops/alerts" className="text-sm text-accent-primary hover:underline">View All Alerts</Link>
          </div>
          <div className="panel-content" style={{ overflowY: 'auto', maxHeight: '300px' }}>
            <div className="alert-list">
              {recentAlerts.map((alert, i) => (
                <div key={i} className={`alert-item ${alert.type}`} style={{ display: 'flex', gap: '0.75rem', padding: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                  {alert.type === 'critical' ? (
                    <AlertTriangle size={18} className="text-accent-danger" style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <BellRing size={18} className="text-accent-warning" style={{ flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <div className="alert-content" style={{ flex: 1 }}>
                    <h4 style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600 }}>{alert.title}</h4>
                    <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{alert.zone}</p>
                  </div>
                  <div className="alert-meta" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{alert.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-6 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title">AI Prediction Inferences (7-Day Trend)</h3>
            <Link to="/city-ops/ai" className="text-sm text-accent-primary hover:underline">Inspect AI Hub</Link>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={fallbackAiTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPredictionsOpsLive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 10', 'dataMax + 10']} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                />
                <Area type="monotone" dataKey="predictions" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorPredictionsOpsLive)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Recent Operational Incident Log</h3>
          </div>
          <div className="panel-content" style={{ overflowY: 'auto', maxHeight: '300px' }}>
            <div className="activity-timeline" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { title: 'Hydraulic Model Calibrated', desc: 'Waterlogging RF/XGB v1.3 executed citywide inference pass', time: '5 mins ago', icon: ShieldCheck, color: 'var(--accent-success)' },
                { title: 'Alert Dispatched', desc: 'Inundation advisory sent to Central & South Zone field officers', time: '20 mins ago', icon: BellRing, color: 'var(--accent-warning)' },
                { title: 'Grievance Auto-Triaged', desc: 'Complaint #5512 classified as Water & Drainage (High Priority)', time: '45 mins ago', icon: MessageSquareWarning, color: 'var(--accent-primary)' },
                { title: 'Sensor Stream Synchronized', desc: 'Telemetry ingested from 25 IoT water level monitoring stations', time: '1 hour ago', icon: Activity, color: '#8b5cf6' }
              ].map((item, i) => {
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
          </div>
        </div>
      </div>
    </div>
  );
}
