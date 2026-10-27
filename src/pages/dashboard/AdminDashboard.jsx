import React from 'react';
import { 
  Users, 
  MapPin, 
  BellRing, 
  MessageSquareWarning, 
  BrainCircuit,
  TrendingUp,
  AlertTriangle,
  Info
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

const predictionData = [
  { name: 'Mon', accuracy: 82, anomalies: 4 },
  { name: 'Tue', accuracy: 85, anomalies: 3 },
  { name: 'Wed', accuracy: 88, anomalies: 5 },
  { name: 'Thu', accuracy: 84, anomalies: 2 },
  { name: 'Fri', accuracy: 91, anomalies: 7 },
  { name: 'Sat', accuracy: 94, anomalies: 1 },
  { name: 'Sun', accuracy: 93, anomalies: 2 },
];

const complaintData = [
  { name: 'Infrastructure', low: 20, medium: 15, high: 5 },
  { name: 'Sanitation', low: 30, medium: 25, high: 10 },
  { name: 'Traffic', low: 15, medium: 30, high: 12 },
  { name: 'Safety', low: 5, medium: 10, high: 15 },
];

const recentAlerts = [
  { id: 1, type: 'critical', title: 'Multiple Potholes Detected', location: 'Zone B - Main St.', time: '10 mins ago' },
  { id: 2, type: 'warning', title: 'High Traffic Congestion', location: 'Zone A - Downtown', time: '1 hour ago' },
  { id: 3, type: 'critical', title: 'Water Leak Suspected', location: 'Zone C - Westside', time: '2 hours ago' },
  { id: 4, type: 'info', title: 'Garbage Collection Delayed', location: 'Zone B - North', time: '3 hours ago' },
];

export default function AdminDashboard() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">City Command Center</h1>
          <p className="page-subtitle">Real-time AI monitoring and urban pulse overview.</p>
        </div>
        <div className="navbar-actions">
           <span className="text-muted text-sm">Last updated: Just now</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Users</h3>
            <div className="kpi-icon primary"><Users size={20} /></div>
          </div>
          <div className="kpi-value">12,450</div>
          <div className="kpi-trend up"><TrendingUp size={14} className="mr-1" /> +12% this month</div>
        </div>
        
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Zones</h3>
            <div className="kpi-icon success"><MapPin size={20} /></div>
          </div>
          <div className="kpi-value">48</div>
          <div className="kpi-trend up"><TrendingUp size={14} className="mr-1" /> +3 new zones</div>
        </div>

        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Open Alerts</h3>
            <div className="kpi-icon danger"><BellRing size={20} /></div>
          </div>
          <div className="kpi-value">24</div>
          <div className="kpi-trend down"><TrendingUp size={14} className="mr-1" style={{ transform: 'scaleY(-1)' }} /> -5% this week</div>
        </div>

        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Prediction Accuracy</h3>
            <div className="kpi-icon secondary"><BrainCircuit size={20} /></div>
          </div>
          <div className="kpi-value">92.8%</div>
          <div className="kpi-trend up"><TrendingUp size={14} className="mr-1" /> +1.2% optimization</div>
        </div>

        <div className="col-span-8 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">AI Prediction Trends</h3>
          </div>
          <div className="panel-content" style={{ height: '350px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={predictionData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis domain={['auto', 100]} />
                <Tooltip />
                <Area type="monotone" dataKey="accuracy" stroke="var(--accent-primary)" fillOpacity={1} fill="url(#colorAccuracy)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-4 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Recent Critical Alerts</h3>
          </div>
          <div className="panel-content" style={{ overflowY: 'auto', maxHeight: '350px' }}>
            <div className="alert-list">
              {recentAlerts.map(alert => (
                <div key={alert.id} className={`alert-item ${alert.type}`}>
                  {alert.type === 'critical' ? <AlertTriangle size={18} className="text-accent-danger mt-1" /> :
                   alert.type === 'warning' ? <AlertTriangle size={18} className="text-accent-warning mt-1" /> :
                   <Info size={18} className="text-accent-primary mt-1" />}
                  <div className="alert-content">
                    <h4>{alert.title}</h4>
                    <p>{alert.location}</p>
                  </div>
                  <div className="alert-meta">{alert.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Complaint Severity by Category</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={complaintData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="high" stackId="a" fill="var(--accent-danger)" name="High Severity" radius={[0,0,4,4]} />
                <Bar dataKey="medium" stackId="a" fill="var(--accent-warning)" name="Medium Severity" />
                <Bar dataKey="low" stackId="a" fill="var(--accent-primary)" name="Low Severity" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">System Health & Sync Status</h3>
          </div>
          <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             <div>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-sm font-medium">IoT Sensors Data Sync</span>
                  <span className="text-sm text-accent-success">98%</span>
               </div>
               <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                 <div style={{ width: '98%', height: '100%', background: 'var(--accent-success)' }}></div>
               </div>
             </div>
             
             <div>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-sm font-medium">AI Model Inference Load</span>
                  <span className="text-sm text-accent-warning">76%</span>
               </div>
               <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                 <div style={{ width: '76%', height: '100%', background: 'var(--accent-warning)' }}></div>
               </div>
             </div>

             <div>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-sm font-medium">Database Storage Capacity</span>
                  <span className="text-sm text-accent-primary">42%</span>
               </div>
               <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                 <div style={{ width: '42%', height: '100%', background: 'var(--accent-primary)' }}></div>
               </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}
