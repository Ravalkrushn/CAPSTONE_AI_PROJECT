import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Swal from 'sweetalert2';
import { 
  LayoutDashboard, 
  Users, 
  MapPin, 
  BrainCircuit, 
  Database, 
  BellRing, 
  MessageSquareWarning, 
  BarChart3, 
  Activity, 
  ShieldCheck, 
  Settings,
  ChevronDown,
  ChevronRight,
  UserCircle,
  LogOut,
  ClipboardList,
  FileText,
  AlertTriangle
} from 'lucide-react';

const menuItems = [
  {
    title: 'Main',
    items: [
      { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard }
    ]
  },
  {
    title: 'Management',
    items: [
      {
        name: 'User Management',
        icon: Users,
        subItems: [
          { name: 'All Users', path: '/admin/users' },
          { name: 'Add New User', path: '/admin/users/add' },
          { name: 'Roles & Permissions', path: '/admin/users/roles' },
          { name: 'User Activity', path: '/admin/users/activity' }
        ]
      },
      {
        name: 'City Management',
        icon: MapPin,
        subItems: [
          { name: 'City Overview', path: '/admin/city' },
          { name: 'Manage Zones', path: '/admin/city/zones' },
          { name: 'Risk Map', path: '/admin/city/risk-map' }
        ]
      }
    ]
  },
  {
    title: 'Intelligence',
    items: [
      {
        name: 'AI & Predictions',
        icon: BrainCircuit,
        subItems: [
          { name: 'Prediction Overview', path: '/admin/ai' },
          { name: 'Prediction History', path: '/admin/ai/history' },
          { name: 'Model Management', path: '/admin/ai/models' },
          { name: 'Model Performance', path: '/admin/ai/performance' }
        ]
      },
      {
        name: 'Data Management',
        icon: Database,
        subItems: [
          { name: 'Data Sources', path: '/admin/data/sources' },
          { name: 'Historical Data', path: '/admin/data/history' },
          { name: 'Data Quality', path: '/admin/data/quality' },
          { name: 'Data Sync Status', path: '/admin/data/sync' }
        ]
      },
      { name: 'Anomaly Center', path: '/admin/anomalies', icon: Activity }
    ]
  },
  {
    title: 'Operations',
    items: [
      {
        name: 'Alerts & Operations',
        icon: BellRing,
        subItems: [
          { name: 'All Alerts', path: '/admin/alerts' },
          { name: 'High-Priority Alerts', path: '/admin/alerts/high' },
          { name: 'Recommendations', path: '/admin/alerts/recommendations' },
          { name: 'Actions Taken', path: '/admin/alerts/actions' },
          { name: 'Alert History', path: '/admin/alerts/history' }
        ]
      },
      {
        name: 'Complaint Management',
        icon: MessageSquareWarning,
        subItems: [
          { name: 'All Complaints', path: '/admin/complaints' },
          { name: 'Complaint Categories', path: '/admin/complaints/categories' },
          { name: 'Severity Analysis', path: '/admin/complaints/severity' },
          { name: 'Department Assignment', path: '/admin/complaints/departments' }
        ]
      }
    ]
  },
  {
    title: 'Insights & System',
    items: [
      {
        name: 'Analytics & Reports',
        icon: BarChart3,
        subItems: [
          { name: 'City Analytics', path: '/admin/analytics/city' },
          { name: 'Risk Analysis', path: '/admin/analytics/risk' },
          { name: 'Prediction Reports', path: '/admin/analytics/predictions' },
          { name: 'Department Reports', path: '/admin/analytics/departments' },
          { name: 'Export Reports', path: '/admin/analytics/export' }
        ]
      },
      {
        name: 'Security & Audit',
        icon: ShieldCheck,
        subItems: [
          { name: 'Audit Logs', path: '/admin/security/audit' },
          { name: 'Login History', path: '/admin/security/logins' },
          { name: 'Security Events', path: '/admin/security/events' }
        ]
      },
      {
        name: 'System Settings',
        icon: Settings,
        subItems: [
          { name: 'General Settings', path: '/admin/settings/general' },
          { name: 'Notification Settings', path: '/admin/settings/notifications' },
          { name: 'System Health', path: '/admin/settings/health' },
          { name: 'Backup & Recovery', path: '/admin/settings/backup' }
        ]
      },
      {
        name: 'Admin Profile',
        icon: UserCircle,
        subItems: [
          { name: 'Admin Profile', path: '/admin/profile' },
          { name: 'My Settings', path: '/admin/profile/settings' }
        ]
      }
    ]
  },
  {
    title: '',
    items: [
      {
        name: 'Logout',
        icon: LogOut,
        action: 'logout'
      }
    ]
  }
];

const cityOfficerMenuItems = [
  {
    title: 'Main',
    items: [
      { name: 'Dashboard', path: '/city-ops/dashboard', icon: LayoutDashboard }
    ]
  },
  {
    title: 'City Management',
    items: [
      { name: 'City Overview', path: '/city-ops/city', icon: MapPin },
      { name: 'Zone Management', path: '/city-ops/city/zones', icon: MapPin },
      { name: 'Risk Map', path: '/city-ops/city/risk-map', icon: MapPin }
    ]
  },
  {
    title: 'Operations & Intelligence',
    items: [
      { name: 'Alerts & Anomalies', path: '/city-ops/alerts', icon: BellRing },
      { name: 'Complaint Management', path: '/city-ops/complaints', icon: MessageSquareWarning },
      { name: 'AI Predictions', path: '/city-ops/ai', icon: BrainCircuit },
      { name: 'Anomaly Center', path: '/city-ops/anomalies', icon: Activity },
      { name: 'City Analytics & Reports', path: '/city-ops/analytics/city', icon: BarChart3 }
    ]
  },
  {
    title: 'Account',
    items: [
      {
        name: 'My Profile',
        icon: UserCircle,
        subItems: [
          { name: 'My Profile', path: '/city-ops/profile' },
          { name: 'My Settings', path: '/city-ops/profile/settings' }
        ]
      }
    ]
  },
  {
    title: '',
    items: [
      { name: 'Logout', icon: LogOut, action: 'logout' }
    ]
  }
];

const deptOfficerMenuItems = [
  {
    title: 'Main',
    items: [
      { name: 'Dashboard', path: '/department-officer/dashboard', icon: LayoutDashboard }
    ]
  },
  {
    title: 'Operations',
    items: [
      {
        name: 'Complaint Management',
        icon: MessageSquareWarning,
        subItems: [
          { name: 'All Complaints', path: '/department-officer/complaints' },
          { name: 'Pending Complaints', path: '/department-officer/complaints/pending' },
          { name: 'In Progress', path: '/department-officer/complaints/in-progress' },
          { name: 'Resolved Complaints', path: '/department-officer/complaints/resolved' }
        ]
      },
      {
        name: 'Task Management',
        icon: ClipboardList,
        subItems: [
          { name: 'All Tasks', path: '/department-officer/tasks' },
          { name: 'Assigned Tasks', path: '/department-officer/tasks/assigned' },
          { name: 'In Progress', path: '/department-officer/tasks/in-progress' },
          { name: 'Completed Tasks', path: '/department-officer/tasks/completed' }
        ]
      },
      {
        name: 'Department Alerts',
        icon: BellRing,
        subItems: [
          { name: 'All Alerts', path: '/department-officer/alerts' },
          { name: 'High Priority', path: '/department-officer/alerts/high-priority' },
          { name: 'Action Required', path: '/department-officer/alerts/action-required' },
          { name: 'Alert History', path: '/department-officer/alerts/history' }
        ]
      }
    ]
  },
  {
    title: 'Tracking & Reports',
    items: [
      {
        name: 'Work Progress',
        icon: Activity,
        subItems: [
          { name: 'Task Progress', path: '/department-officer/progress/tasks' },
          { name: 'Complaint Progress', path: '/department-officer/progress/complaints' },
          { name: 'Resolution Tracking', path: '/department-officer/progress/resolution-tracking' }
        ]
      },
      {
        name: 'Resolution Reports',
        icon: FileText,
        subItems: [
          { name: 'Resolution Summary', path: '/department-officer/reports/resolution-summary' },
          { name: 'Monthly Reports', path: '/department-officer/reports/monthly' },
          { name: 'Export Reports', path: '/department-officer/reports/export' }
        ]
      }
    ]
  },
  {
    title: 'Account',
    items: [
      { name: 'My Profile', path: '/department-officer/profile', icon: UserCircle },
      { name: 'My Settings', path: '/department-officer/settings', icon: Settings }
    ]
  },
  {
    title: '',
    items: [
      { name: 'Logout', icon: LogOut, action: 'logout' }
    ]
  }
];

const citizenMenuItems = [
  {
    title: 'Main',
    items: [
      { name: 'Dashboard', path: '/citizen/dashboard', icon: LayoutDashboard }
    ]
  },
  {
    title: 'Actions',
    items: [
      { name: 'Report a Civic Issue', path: '/citizen/report-issue', icon: MessageSquareWarning }
    ]
  },
  {
    title: 'My Complaints',
    items: [
      {
        name: 'Complaints',
        icon: ClipboardList,
        subItems: [
          { name: 'All My Complaints', path: '/citizen/complaints' },
          { name: 'Pending', path: '/citizen/complaints/pending' },
          { name: 'In Progress', path: '/citizen/complaints/in-progress' },
          { name: 'Resolved', path: '/citizen/complaints/resolved' }
        ]
      }
    ]
  },
  {
    title: 'Updates',
    items: [
      { name: 'Notifications', path: '/citizen/notifications', icon: BellRing },
      { name: 'Public City Alerts', path: '/citizen/alerts', icon: AlertTriangle }
    ]
  },
  {
    title: 'Account',
    items: [
      { name: 'My Profile', path: '/citizen/profile', icon: UserCircle },
      { name: 'My Settings', path: '/citizen/settings', icon: Settings }
    ]
  },
  {
    title: '',
    items: [
      { name: 'Logout', icon: LogOut, action: 'logout' }
    ]
  }
];

const analystMenuItems = [
  {
    title: 'Main',
    items: [
      { name: 'Analyst Hub', path: '/analyst/dashboard', icon: LayoutDashboard }
    ]
  },
  {
    title: 'Predictive Models',
    items: [
      { name: 'Model Performance', path: '/analyst/models', icon: BrainCircuit },
      { name: 'Prediction History', path: '/analyst/history', icon: Activity }
    ]
  },
  {
    title: 'Spatial & Datasets',
    items: [
      { name: 'Zone Risk Analysis', path: '/analyst/zones', icon: MapPin },
      { name: 'Data Quality & Logs', path: '/analyst/data/quality', icon: Database }
    ]
  },
  {
    title: '',
    items: [
      { name: 'Logout', icon: LogOut, action: 'logout' }
    ]
  }
];

const SidebarItem = ({ item, isCollapsed }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const Icon = item.icon;
  
  const hasSubItems = item.subItems && item.subItems.length > 0;
  const isActive = hasSubItems 
    ? item.subItems.some(sub => location.pathname.startsWith(sub.path))
    : location.pathname === item.path;

  // Auto-expand if active child
  useState(() => {
    if (isActive && hasSubItems) setIsOpen(true);
  }, [isActive, hasSubItems]);

  if (!hasSubItems) {
    if (item.action === 'logout') {
      return (
        <div 
          className="sidebar-link"
          style={{ cursor: 'pointer', color: 'var(--accent-danger)' }}
          onClick={(e) => {
            e.preventDefault();
            Swal.fire({
              title: 'Are you sure?',
              text: "You will be logged out of your session.",
              icon: 'warning',
              showCancelButton: true,
              confirmButtonColor: 'var(--accent-danger)',
              cancelButtonColor: 'var(--bg-secondary)',
              confirmButtonText: 'Yes, logout'
            }).then(async (result) => {
              if (result.isConfirmed) {
                try {
                  await logout();
                } catch (err) {
                  console.error("Logout failed:", err);
                }
                navigate('/login');
              }
            });
          }}
          title={isCollapsed ? item.name : ''}
        >
          <div className="sidebar-link-content">
            <Icon size={20} className="icon" />
            {!isCollapsed && <span>{item.name}</span>}
          </div>
        </div>
      );
    }
    return (
      <NavLink 
        to={item.path} 
        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        title={isCollapsed ? item.name : ''}
      >
        <div className="sidebar-link-content">
          <Icon size={20} className="icon" />
          {!isCollapsed && <span>{item.name}</span>}
        </div>
      </NavLink>
    );
  }

  return (
    <div>
      <div 
        className={`sidebar-link ${isActive ? 'active' : ''}`} 
        onClick={() => setIsOpen(!isOpen)}
        title={isCollapsed ? item.name : ''}
      >
        <div className="sidebar-link-content">
          <Icon size={20} className="icon" />
          {!isCollapsed && <span>{item.name}</span>}
        </div>
        {!isCollapsed && (
          isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />
        )}
      </div>
      
      {!isCollapsed && isOpen && (
        <div className="sidebar-submenu">
          {item.subItems.map((subItem, index) => {
            if (subItem.action === 'logout') {
              return (
                <div 
                  key={index} 
                  className="sidebar-link" 
                  style={{ cursor: 'pointer' }}
                  onClick={(e) => {
                    e.preventDefault();
                    Swal.fire({
                      title: 'Are you sure?',
                      text: "You will be logged out of your session.",
                      icon: 'warning',
                      showCancelButton: true,
                      confirmButtonColor: 'var(--accent-danger)',
                      cancelButtonColor: 'var(--bg-secondary)',
                      confirmButtonText: 'Yes, logout'
                    }).then(async (result) => {
                      if (result.isConfirmed) {
                        try {
                          await logout();
                        } catch (err) {
                          console.error("Logout failed:", err);
                        }
                        navigate('/login');
                      }
                    });
                  }}
                >
                  {subItem.name}
                </div>
              );
            }
            return (
              <NavLink 
                key={index} 
                to={subItem.path} 
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                {subItem.name}
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default function AdminSidebar({ isCollapsed }) {
  const { user } = useAuth();
  let currentMenuItems = menuItems;
  if (user?.role === 'CITY_OFFICER') currentMenuItems = cityOfficerMenuItems;
  else if (user?.role === 'DEPT_OFFICER') currentMenuItems = deptOfficerMenuItems;
  else if (user?.role === 'CITIZEN') currentMenuItems = citizenMenuItems;
  else if (user?.role === 'DATA_ANALYST') currentMenuItems = analystMenuItems;

  let dashboardPath = '/admin/dashboard';
  if (user?.role === 'CITY_OFFICER') dashboardPath = '/city-ops/dashboard';
  else if (user?.role === 'DEPT_OFFICER') dashboardPath = '/department-officer/dashboard';
  else if (user?.role === 'CITIZEN') dashboardPath = '/citizen/dashboard';
  else if (user?.role === 'DATA_ANALYST') dashboardPath = '/analyst/dashboard';

  return (
    <aside className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="admin-sidebar-header">
        <NavLink to={dashboardPath} className="admin-sidebar-logo">
          <Activity size={28} className="icon" />
          {!isCollapsed && <span>UrbanPulse AI</span>}
        </NavLink>
      </div>
      
      <div className="admin-sidebar-content">
        {currentMenuItems.map((group, index) => (
          <div key={index} className="sidebar-nav-group" style={index === currentMenuItems.length - 1 ? { marginTop: 'auto' } : {}}>
            {!isCollapsed && (
              <div className="sidebar-nav-group-title">{group.title}</div>
            )}
            {group.items.map((item, i) => (
              <SidebarItem key={i} item={item} isCollapsed={isCollapsed} />
            ))}
          </div>
        ))}
      </div>
    </aside>
  );
}
