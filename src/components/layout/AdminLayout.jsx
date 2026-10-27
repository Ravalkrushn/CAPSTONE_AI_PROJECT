import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminNavbar from './AdminNavbar';

export default function AdminLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="admin-layout">
      <AdminSidebar isCollapsed={isSidebarCollapsed} />
      <div className="admin-main">
        <AdminNavbar toggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
