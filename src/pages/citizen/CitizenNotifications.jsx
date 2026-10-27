import React, { useState, useEffect } from 'react';
import { Search, Bell, Check, CheckCircle, Activity, AlertTriangle, MessageSquareWarning, ArrowRight, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function CitizenNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [activeTab, setActiveTab] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/notifications/my');
      if (res.data.success) {
        setNotifications(res.data.notifications);
      }
    } catch (err) {
      setError('Failed to load notifications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      const res = await api.patch(`/notifications/${id}/read`);
      if (res.data.success) {
        setNotifications(notifications.map(n => n._id === id ? { ...n, is_read: true } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const res = await api.patch('/notifications/read-all');
      if (res.data.success) {
        setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (type) => {
    if (type?.includes('resolved')) return <CheckCircle size={20} className="text-accent-success" />;
    if (type?.includes('alert')) return <AlertTriangle size={20} className="text-accent-danger" />;
    if (type?.includes('progress')) return <Activity size={20} className="text-accent-primary" />;
    return <Bell size={20} className="text-accent-primary" />;
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'Unread' && n.is_read) return false;
    if (activeTab === 'Read' && !n.is_read) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return n.title.toLowerCase().includes(term) || n.message.toLowerCase().includes(term);
    }
    return true;
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="dashboard-container" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">View updates about your complaints and important civic announcements.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="kpi-card" style={{ padding: '0.75rem 1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total</div>
              <div style={{ fontWeight: 600 }}>{notifications.length}</div>
            </div>
            <div style={{ width: '1px', height: '30px', background: 'var(--border-color)' }}></div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unread</div>
              <div style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{unreadCount}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', width: 'fit-content' }}>
            {['All', 'Unread', 'Read'].map(tab => (
              <button 
                key={tab} 
                className={`sidebar-link ${activeTab === tab ? 'active' : ''}`} 
                style={{ background: 'transparent', padding: '0.5rem 1rem', borderBottom: activeTab === tab ? '2px solid var(--accent-primary)' : 'none', borderRadius: 0, outline: 'none' }}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="navbar-search" style={{ width: '250px' }}>
              <Search size={16} className="text-muted" />
              <input type="text" placeholder="Search notifications..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            {unreadCount > 0 && (
              <button className="btn btn-secondary" onClick={handleMarkAllAsRead}>
                <Check size={16} /> Mark All as Read
              </button>
            )}
          </div>
        </div>
        
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Loader2 size={32} className="animate-spin mx-auto mb-2 text-accent-primary" />
            <p>Loading notifications...</p>
          </div>
        ) : error ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <AlertTriangle size={32} className="mx-auto mb-2 text-accent-danger" />
            <p>{error}</p>
            <button className="btn btn-secondary mt-2" onClick={fetchNotifications}>Retry</button>
          </div>
        ) : (
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            {filteredNotifications.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {filteredNotifications.map(n => (
                  <div key={n._id} style={{ display: 'flex', gap: '1rem', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)', background: n.is_read ? 'transparent' : 'var(--bg-secondary)', transition: 'background 0.2s ease' }}>
                    <div style={{ marginTop: '0.25rem' }}>{getIcon(n.type)}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: n.is_read ? 500 : 600, color: 'var(--text-primary)' }}>{n.title}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', marginLeft: '1rem' }}>{new Date(n.created_at).toLocaleString()}</span>
                      </div>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{n.message}</p>
                      
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        {n.related_complaint_id && (
                          <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => navigate('/citizen/complaints')}>
                            View Complaint <ArrowRight size={12} />
                          </button>
                        )}
                        {!n.is_read && (
                          <button className="text-accent-primary" style={{ fontSize: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }} onClick={() => handleMarkAsRead(n._id)}>
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)' }}>
                  <Bell size={48} style={{ opacity: 0.2 }} />
                  <p style={{ margin: 0 }}>No notifications found.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
