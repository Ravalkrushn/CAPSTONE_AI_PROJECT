import { BrowserRouter, Navigate, Route, Routes, Outlet } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import AdminLogin from './pages/auth/AdminLogin.jsx'
import SignUp from './pages/auth/SignUp.jsx'
import ForgotPassword from './pages/auth/ForgotPassword.jsx'
import ResetPassword from './pages/auth/ResetPassword.jsx'
import Unauthorized from './pages/auth/Unauthorized.jsx'
import SessionExpired from './pages/auth/SessionExpired.jsx'
import AdminLayout from './components/layout/AdminLayout.jsx'
import AdminDashboard from './pages/dashboard/AdminDashboard.jsx'
import CityOpsDashboard from './pages/dashboard/CityOpsDashboard.jsx'
import DeptOfficerDashboard from './pages/dashboard/DeptOfficerDashboard.jsx'
import DeptOfficerComplaints from './pages/complaints/DeptOfficerComplaints.jsx'
import DeptOfficerTasks from './pages/department-officer/DeptOfficerTasks.jsx'
import DeptOfficerAlerts from './pages/department-officer/DeptOfficerAlerts.jsx'
import DeptOfficerProgress from './pages/department-officer/DeptOfficerProgress.jsx'
import DeptOfficerReports from './pages/department-officer/DeptOfficerReports.jsx'
import AllUsers from './pages/users/AllUsers.jsx'
import AddUser from './pages/users/AddUser.jsx'
import RolesPermissions from './pages/users/RolesPermissions.jsx'
import UserActivity from './pages/users/UserActivity.jsx'
import CityOverview from './pages/city/CityOverview.jsx'
import ManageZones from './pages/city/ManageZones.jsx'
import RiskMap from './pages/city/RiskMap.jsx'
import CityOpsOverview from './pages/city/CityOpsOverview.jsx'
import CityOpsZones from './pages/city/CityOpsZones.jsx'
import CityOpsRiskMap from './pages/city/CityOpsRiskMap.jsx'
import CityOpsAlerts from './pages/alerts/CityOpsAlerts.jsx'
import CityOpsComplaints from './pages/complaints/CityOpsComplaints.jsx'
import CityOpsAIPredictions from './pages/ai/CityOpsAIPredictions.jsx'
import CityOpsAnomalyCenter from './pages/anomalies/CityOpsAnomalyCenter.jsx'
import CityOpsAnalytics from './pages/analytics/CityOpsAnalytics.jsx'
import CityOpsProfile from './pages/profile/CityOpsProfile.jsx'
import PredictionOverview from './pages/ai/PredictionOverview.jsx'
import PredictionHistory from './pages/ai/PredictionHistory.jsx'
import ModelManagement from './pages/ai/ModelManagement.jsx'
import ModelPerformance from './pages/ai/ModelPerformance.jsx'
import DataSources from './pages/data/DataSources.jsx'
import HistoricalData from './pages/data/HistoricalData.jsx'
import DataQuality from './pages/data/DataQuality.jsx'
import DataSync from './pages/data/DataSync.jsx'
import AnomalyCenter from './pages/anomalies/AnomalyCenter.jsx'
import AllAlerts from './pages/alerts/AllAlerts.jsx'
import HighPriorityAlerts from './pages/alerts/HighPriorityAlerts.jsx'
import Recommendations from './pages/alerts/Recommendations.jsx'
import ActionsTaken from './pages/alerts/ActionsTaken.jsx'
import AlertHistory from './pages/alerts/AlertHistory.jsx'
import AllComplaints from './pages/complaints/AllComplaints.jsx'
import ComplaintCategories from './pages/complaints/ComplaintCategories.jsx'
import SeverityAnalysis from './pages/complaints/SeverityAnalysis.jsx'
import DepartmentAssignment from './pages/complaints/DepartmentAssignment.jsx'
import CityAnalytics from './pages/analytics/CityAnalytics.jsx'
import RiskAnalysis from './pages/analytics/RiskAnalysis.jsx'
import PredictionReports from './pages/analytics/PredictionReports.jsx'
import DepartmentReports from './pages/analytics/DepartmentReports.jsx'
import ExportReports from './pages/analytics/ExportReports.jsx'
import AuditLogs from './pages/security/AuditLogs.jsx'
import LoginHistory from './pages/security/LoginHistory.jsx'
import SecurityEvents from './pages/security/SecurityEvents.jsx'
import GeneralSettings from './pages/settings/GeneralSettings.jsx'
import NotificationSettings from './pages/settings/NotificationSettings.jsx'
import SystemHealth from './pages/settings/SystemHealth.jsx'
import BackupRecovery from './pages/settings/BackupRecovery.jsx'
import AdminProfile from './pages/profile/AdminProfile.jsx'
import MySettings from './pages/profile/MySettings.jsx'

import CitizenDashboard from './pages/citizen/CitizenDashboard.jsx'
import ReportIssue from './pages/citizen/ReportIssue.jsx'
import CitizenComplaints from './pages/citizen/CitizenComplaints.jsx'
import CitizenNotifications from './pages/citizen/CitizenNotifications.jsx'
import CitizenAlerts from './pages/citizen/CitizenAlerts.jsx'
import CitizenProfile from './pages/citizen/CitizenProfile.jsx'
import CitizenSettings from './pages/citizen/CitizenSettings.jsx'
import AnalystDashboard from './pages/analyst/AnalystDashboard.jsx'

import { useAuth } from './context/AuthContext.jsx'

function RoleBasedRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'CITIZEN') return <Navigate to="/citizen/dashboard" replace />;
  if (user.role === 'DEPT_OFFICER') return <Navigate to="/department-officer/dashboard" replace />;
  if (user.role === 'CITY_OFFICER') return <Navigate to="/city-ops/dashboard" replace />;
  if (user.role === 'DATA_ANALYST') return <Navigate to="/analyst/dashboard" replace />;
  return <Navigate to="/admin/dashboard" replace />;
}

function RoleGuard({ allowedRoles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user?.role)) return <Navigate to="/unauthorized" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RoleBasedRedirect />} />
          <Route path="/login" element={<AdminLogin />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="/session-expired" element={<SessionExpired />} />
          
          <Route element={<ProtectedRoute />}>
            {/* Admin Routes wrapped in Layout */}
            <Route element={<RoleGuard allowedRoles={['SUPER_ADMIN']} />}>
              <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
            
            {/* User Management */}
            <Route path="users" element={<AllUsers />} />
            <Route path="users/add" element={<AddUser />} />
            <Route path="users/roles" element={<RolesPermissions />} />
            <Route path="users/activity" element={<UserActivity />} />
            
            {/* City Management */}
            <Route path="city" element={<CityOverview />} />
            <Route path="city/zones" element={<ManageZones />} />
            <Route path="city/risk-map" element={<RiskMap />} />
            
            {/* AI & Predictions */}
            <Route path="ai" element={<PredictionOverview />} />
            <Route path="ai/history" element={<PredictionHistory />} />
            <Route path="ai/models" element={<ModelManagement />} />
            <Route path="ai/performance" element={<ModelPerformance />} />
            
            {/* Data Management */}
            <Route path="data/sources" element={<DataSources />} />
            <Route path="data/history" element={<HistoricalData />} />
            <Route path="data/quality" element={<DataQuality />} />
            <Route path="data/sync" element={<DataSync />} />
            
            <Route path="anomalies" element={<AnomalyCenter />} />
            
            {/* Alerts & Operations */}
            <Route path="alerts" element={<AllAlerts />} />
            <Route path="alerts/high" element={<HighPriorityAlerts />} />
            <Route path="alerts/recommendations" element={<Recommendations />} />
            <Route path="alerts/actions" element={<ActionsTaken />} />
            <Route path="alerts/history" element={<AlertHistory />} />
            
            {/* Complaint Management */}
            <Route path="complaints" element={<AllComplaints />} />
            <Route path="complaints/categories" element={<ComplaintCategories />} />
            <Route path="complaints/severity" element={<SeverityAnalysis />} />
            <Route path="complaints/departments" element={<DepartmentAssignment />} />
            
            {/* Analytics & Reports */}
            <Route path="analytics/city" element={<CityAnalytics />} />
            <Route path="analytics/risk" element={<RiskAnalysis />} />
            <Route path="analytics/predictions" element={<PredictionReports />} />
            <Route path="analytics/departments" element={<DepartmentReports />} />
            <Route path="analytics/export" element={<ExportReports />} />
            
            {/* Security & Audit */}
            <Route path="security/audit" element={<AuditLogs />} />
            <Route path="security/logins" element={<LoginHistory />} />
            <Route path="security/events" element={<SecurityEvents />} />
            
            {/* System Settings */}
            <Route path="settings/general" element={<GeneralSettings />} />
            <Route path="settings/notifications" element={<NotificationSettings />} />
            <Route path="settings/health" element={<SystemHealth />} />
            <Route path="settings/backup" element={<BackupRecovery />} />
            
            {/* Admin Profile */}
            <Route path="profile" element={<AdminProfile />} />
            <Route path="profile/settings" element={<MySettings />} />
          </Route>
          </Route>

          {/* City Operations Routes wrapped in Layout (reusing AdminLayout which handles both roles dynamically) */}
          <Route element={<RoleGuard allowedRoles={['CITY_OFFICER']} />}>
            <Route path="/city-ops" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<CityOpsDashboard />} />
            
            {/* City Management */}
            <Route path="city" element={<CityOpsOverview />} />
            <Route path="city/zones" element={<CityOpsZones />} />
            <Route path="city/risk-map" element={<CityOpsRiskMap />} />
            
            {/* AI & Predictions */}
            <Route path="ai" element={<CityOpsAIPredictions />} />
            <Route path="ai/history" element={<PredictionHistory />} />
            
            {/* Alerts & Operations */}
            <Route path="alerts" element={<CityOpsAlerts />} />
            <Route path="alerts/high" element={<HighPriorityAlerts />} />
            <Route path="alerts/recommendations" element={<Recommendations />} />
            <Route path="alerts/actions" element={<ActionsTaken />} />
            <Route path="alerts/history" element={<AlertHistory />} />
            
            {/* Complaint Management */}
            <Route path="complaints" element={<CityOpsComplaints />} />
            <Route path="complaints/severity" element={<SeverityAnalysis />} />
            <Route path="complaints/departments" element={<DepartmentAssignment />} />
            
            <Route path="anomalies" element={<CityOpsAnomalyCenter />} />
            
            {/* Analytics & Reports */}
            <Route path="analytics/city" element={<CityOpsAnalytics />} />
            <Route path="analytics/risk" element={<RiskAnalysis />} />
            <Route path="analytics/predictions" element={<PredictionReports />} />
            <Route path="analytics/departments" element={<DepartmentReports />} />
            
            {/* Profile */}
            <Route path="profile" element={<CityOpsProfile />} />
            <Route path="profile/settings" element={<MySettings />} />
          </Route>
          </Route>

          {/* Department Officer Routes */}
          <Route element={<RoleGuard allowedRoles={['DEPT_OFFICER']} />}>
            <Route path="/department-officer" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DeptOfficerDashboard />} />
            
            <Route path="complaints" element={<DeptOfficerComplaints />} />
            <Route path="complaints/pending" element={<DeptOfficerComplaints />} />
            <Route path="complaints/in-progress" element={<DeptOfficerComplaints />} />
            <Route path="complaints/resolved" element={<DeptOfficerComplaints />} />
            
            <Route path="tasks" element={<DeptOfficerTasks />} />
            <Route path="tasks/assigned" element={<DeptOfficerTasks />} />
            <Route path="tasks/in-progress" element={<DeptOfficerTasks />} />
            <Route path="tasks/completed" element={<DeptOfficerTasks />} />
            
            <Route path="alerts" element={<DeptOfficerAlerts />} />
            <Route path="alerts/high-priority" element={<DeptOfficerAlerts />} />
            <Route path="alerts/action-required" element={<DeptOfficerAlerts />} />
            <Route path="alerts/history" element={<DeptOfficerAlerts />} />
            
            <Route path="progress/tasks" element={<DeptOfficerProgress />} />
            <Route path="progress/complaints" element={<DeptOfficerProgress />} />
            <Route path="progress/resolution-tracking" element={<DeptOfficerProgress />} />
            
            <Route path="reports/resolution-summary" element={<DeptOfficerReports />} />
            <Route path="reports/monthly" element={<DeptOfficerReports />} />
            <Route path="reports/export" element={<DeptOfficerReports />} />
            
            <Route path="profile" element={<CityOpsProfile />} />
            <Route path="settings" element={<MySettings />} />
            <Route path="profile/settings" element={<MySettings />} />
          </Route>
          </Route>

          {/* Citizen Routes */}
          <Route element={<RoleGuard allowedRoles={['CITIZEN']} />}>
            <Route path="/citizen" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<CitizenDashboard />} />
            <Route path="report-issue" element={<ReportIssue />} />
            
            <Route path="complaints" element={<CitizenComplaints />} />
            <Route path="complaints/pending" element={<CitizenComplaints />} />
            <Route path="complaints/in-progress" element={<CitizenComplaints />} />
            <Route path="complaints/resolved" element={<CitizenComplaints />} />
            
            <Route path="notifications" element={<CitizenNotifications />} />
            <Route path="alerts" element={<CitizenAlerts />} />
            <Route path="profile" element={<CitizenProfile />} />
            <Route path="settings" element={<CitizenSettings />} />
          </Route>
          </Route>

          {/* Data Analyst Routes */}
          <Route element={<RoleGuard allowedRoles={['DATA_ANALYST', 'SUPER_ADMIN']} />}>
            <Route path="/analyst" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AnalystDashboard />} />
              <Route path="models" element={<ModelPerformance />} />
              <Route path="history" element={<PredictionHistory />} />
              <Route path="zones" element={<RiskMap />} />
              <Route path="data/quality" element={<DataQuality />} />
            </Route>
          </Route>
          </Route>
          
          <Route path="/dashboard" element={<RoleBasedRedirect />} />
          <Route path="*" element={<RoleBasedRedirect />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
