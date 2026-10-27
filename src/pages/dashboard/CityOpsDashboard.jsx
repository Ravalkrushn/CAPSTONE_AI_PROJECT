import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPin, 
  AlertTriangle, 
  BellRing, 
  MessageSquareWarning, 
  Activity,
  ArrowRight,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { MapContainer, TileLayer } from 'react-leaflet';
import CurrentLocationMarker from '../../components/map/CurrentLocationMarker.jsx';

// Demo Data
const aiTrendData = [
  { day: 'Mon', predictions: 80 },
  { day: 'Tue', predictions: 85 },
  { day: 'Wed', predictions: 88 },
  { day: 'Thu', predictions: 84 },
  { day: 'Fri', predictions: 92 },
  { day: 'Sat', predictions: 95 },
  { day: 'Sun', predictions: 91 },
];

const riskData = [
  { zone: 'North', high: 4, medium: 8, low: 15 },
  { zone: 'South', high: 2, medium: 5, low: 22 },
  { zone: 'East', high: 7, medium: 12, low: 8 },
  { zone: 'West', high: 1, medium: 4, low: 18 },
  { zone: 'Central', high: 12, medium: 15, low: 3 },
];

export default function CityOpsDashboard() {
  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">City Operations Command</h1>
          <p className="page-subtitle">Real-time monitoring and operational overview for your assigned city.</p>
        </div>
        <div className="text-sm text-muted">
          Last updated: Just now
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-2 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Zones</h3>
            <div className="kpi-icon primary"><MapPin size={20} /></div>
          </div>
          <div className="kpi-value">12</div>
          <div className="kpi-trend up"><TrendingUp size={14} className="mr-1" /> All zones online</div>
        </div>

        <div className="col-span-2 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">High-Risk Zones</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">3</div>
          <div className="kpi-trend down"><TrendingUp size={14} className="mr-1" style={{ transform: 'scaleY(-1)' }} /> +1 since yesterday</div>
        </div>

        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Open Alerts</h3>
            <div className="kpi-icon warning"><BellRing size={20} /></div>
          </div>
          <div className="kpi-value">18</div>
          <div className="kpi-trend down"><TrendingUp size={14} className="mr-1" style={{ transform: 'scaleY(-1)' }} /> 5 critical alerts</div>
        </div>

        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Pending Complaints</h3>
            <div className="kpi-icon secondary"><MessageSquareWarning size={20} /></div>
          </div>
          <div className="kpi-value">45</div>
          <div className="kpi-trend up"><TrendingUp size={14} className="mr-1" /> -12% this week</div>
        </div>

        <div className="col-span-2 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Anomalies</h3>
            <div className="kpi-icon danger"><Activity size={20} /></div>
          </div>
          <div className="kpi-value">7</div>
          <div className="kpi-trend neutral">Requires investigation</div>
        </div>

        <div className="col-span-8 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title">City Risk Overview</h3>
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
            <h3 className="panel-title">High-Priority Alerts</h3>
            <Link to="/city-ops/alerts/high" className="text-sm text-accent-primary hover:underline">View All</Link>
          </div>
          <div className="panel-content" style={{ overflowY: 'auto', maxHeight: '300px' }}>
            <div className="alert-list">
              {[
                { title: 'Severe Traffic Congestion', zone: 'Central Zone', time: '10 mins ago', type: 'critical' },
                { title: 'Water Main Break', zone: 'North Zone', time: '1 hour ago', type: 'critical' },
                { title: 'Air Quality Alert', zone: 'East Zone', time: '2 hours ago', type: 'warning' },
                { title: 'Unauthorized Construction', zone: 'South Zone', time: '3 hours ago', type: 'warning' }
              ].map((alert, i) => (
                <div key={i} className={`alert-item ${alert.type}`}>
                  {alert.type === 'critical' ? <AlertTriangle size={18} className="text-accent-danger mt-1" /> : <BellRing size={18} className="text-accent-warning mt-1" />}
                  <div className="alert-content">
                    <h4>{alert.title}</h4>
                    <p>{alert.zone}</p>
                  </div>
                  <div className="alert-meta">{alert.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-6 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title">AI Prediction Trends</h3>
            <Link to="/city-ops/ai" className="text-sm text-accent-primary hover:underline">Overview</Link>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={aiTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPredictionsOps" x1="0" y1="0" x2="0" y2="1">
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
                <Area type="monotone" dataKey="predictions" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorPredictionsOps)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Recent Operational Activity</h3>
          </div>
          <div className="panel-content" style={{ overflowY: 'auto', maxHeight: '300px' }}>
            <div className="activity-timeline" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { title: 'Alert Acknowledged', desc: 'Traffic issue in Central Zone acknowledged by Dept of Transport', time: '15 mins ago', icon: ShieldCheck, color: 'var(--accent-success)' },
                { title: 'Complaint Assigned', desc: 'Water leak complaint #4421 assigned to Water Dept', time: '1 hour ago', icon: MessageSquareWarning, color: 'var(--accent-primary)' },
                { title: 'Anomaly Investigated', desc: 'Power fluctuation in North Zone marked as resolved', time: '2 hours ago', icon: Activity, color: '#8b5cf6' },
                { title: 'Zone Status Updated', desc: 'East Zone risk level decreased to Low', time: '4 hours ago', icon: TrendingUp, color: 'var(--accent-success)' }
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
              )})}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
