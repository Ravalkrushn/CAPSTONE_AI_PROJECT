import { Search, Bell, Menu, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminNavbar({ toggleSidebar }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const isCitizen = user?.role === 'CITIZEN';
  const isCityOfficer = user?.role === 'CITY_OFFICER';
  const isDeptOfficer = user?.role === 'DEPT_OFFICER';
  const isDataAnalyst = user?.role === 'DATA_ANALYST';

  let profilePath = '/admin/profile/settings';
  if (isCitizen) profilePath = '/citizen/profile';
  else if (isCityOfficer) profilePath = '/city-ops/profile/settings';
  else if (isDeptOfficer) profilePath = '/department-officer/profile';

  const getRoleLabel = () => {
    if (isCitizen) return 'Citizen';
    if (isCityOfficer) return 'City Operations';
    if (isDeptOfficer) return 'Dept Officer';
    if (isDataAnalyst) return 'Data Analyst';
    return 'Super Admin';
  };

  const displayName = user?.fullName || user?.full_name || 'User';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('') || 'U';

  const handleNotificationsClick = () => {
    if (isCitizen) navigate('/citizen/notifications');
    else if (isCityOfficer) navigate('/city-ops/alerts');
    else navigate('/admin/alerts');
  };

  return (
    <header className="admin-navbar">
      <div className="navbar-left">
        <button className="navbar-icon-btn" onClick={toggleSidebar} aria-label="Toggle Sidebar">
          <Menu size={20} />
        </button>
        <div className="navbar-search">
          <Search size={18} className="text-muted" />
          <input type="text" placeholder="Search resources, users, or settings..." />
        </div>
      </div>
      
      <div className="navbar-actions">
        <button className="navbar-icon-btn" onClick={handleNotificationsClick} aria-label="Notifications" title="View Notifications">
          <Bell size={20} />
          <span className="badge"></span>
        </button>
        
        <div className="navbar-profile" onClick={() => navigate(profilePath)} title="View My Profile" style={{ cursor: 'pointer' }}>
          <div className="profile-avatar" style={{ overflow: 'hidden' }}>
            {user?.avatar?.startsWith('http') ? (
              <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{initials}</span>
            )}
          </div>
          <div className="profile-info">
            <span className="profile-name">{displayName}</span>
            <span className="profile-role">
              {getRoleLabel()}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
