import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Menu, Clock, CalendarOff, Users, Building, Shield, Lock } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../api/client';

import UsersPage from './UsersPage';
import RolesPage from './RolesPage';
import DepartmentsPage from './DepartmentsPage';
import DesignationsPage from './DesignationsPage';
import SubdesignationsPage from './SubdesignationsPage';
import PermissionsPage from './PermissionsPage';
import LeavesPage from './LeavesPage';
import AttendancePage from './AttendancePage';
import ProfilePage from './ProfilePage';
import WorkflowAdminPage from './WorkflowAdminPage';
import WorkflowRequestsPage from './WorkflowRequestsPage';
import MyApprovalsPage from './MyApprovalsPage';

const RequirePermission = ({ permission, adminOnly = false, children }) => {
  const { user } = useAuth();
  if ((adminOnly && !user?.isAdmin) || (permission && !user?.hasPermission?.(permission))) {
    const requiredAccess = adminOnly ? 'Administrator access' : `the required permission (${permission})`;
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
        <Lock size={40} style={{ color: '#f87171', marginBottom: '1rem' }} />
        <h2 style={{ marginBottom: '0.5rem' }}>Access Denied</h2>
        <p style={{ opacity: 0.75, marginBottom: '1.5rem' }}>
          You do not have {requiredAccess} to view this section.
        </p>
        <Link to="/dashboard">
          <button className="btn-primary">Return to Overview</button>
        </Link>
      </div>
    );
  }
  return children;
};

const DashboardHome = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    users: 0,
    departments: 0,
    roles: 0,
    pendingLeaves: 0,
    presentToday: 0,
  });
  const [departmentBreakdown, setDepartmentBreakdown] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [actionMessage, setActionMessage] = useState('');

  const canViewUsers = user?.hasPermission?.('ViewUsers');
  const canViewDepartments = user?.hasPermission?.('ViewDepartments');
  const canViewRoles = user?.hasPermission?.('ViewRoles');

  const fetchStats = useCallback(async () => {
    if (!user?.token) return;
    try {
      const todayIso = new Date().toISOString().slice(0, 10);
      const [leavesRes, attRes, usersRes, deptsRes, rolesRes] = await Promise.all([
        api.get('/leaves'),
        api.get('/attendance'),
        canViewUsers ? api.get('/users') : Promise.resolve(null),
        canViewDepartments ? api.get('/departments') : Promise.resolve(null),
        canViewRoles ? api.get('/roles') : Promise.resolve(null),
      ]);

      const leaves = leavesRes.data || [];
      const attendance = attRes.data || [];

      const pendingLeaves = leaves.filter((l) => l.status === 'Pending').length;
      const presentToday = attendance.filter(
        (a) => a.date?.slice(0, 10) === todayIso && (a.status === 'Present' || a.status === 'Remote')
      ).length;

      if (user.userId) {
        const mine = attendance.find(
          (a) => a.userId === user.userId && a.date?.slice(0, 10) === todayIso
        );
        setTodayRecord(mine || null);
      }

      const usersList = usersRes?.data || [];
      const deptsList = deptsRes?.data || [];
      const rolesList = rolesRes?.data || [];

      if (usersRes && deptsRes) {
        setDepartmentBreakdown(
          deptsList.map((d) => ({
            name: d.name,
            count: usersList.filter((u) => u.departmentId === d.id).length,
          }))
        );
      }

      setStats({
        users: usersList.length,
        departments: deptsList.length,
        roles: rolesList.length,
        pendingLeaves,
        presentToday,
      });
    } catch (err) {
      console.error('Error fetching dashboard stats', err);
    }
  }, [user, canViewUsers, canViewDepartments, canViewRoles]);

  useEffect(() => {
    fetchStats();
    const timer = setInterval(fetchStats, 15000);
    return () => clearInterval(timer);
  }, [fetchStats]);

  const handleCheckIn = async () => {
    try {
      await api.post('/attendance/check-in');
      setActionMessage('Checked in for today.');
      fetchStats();
    } catch (err) {
      setActionMessage(err.response?.data?.message || 'Could not check in.');
    }
  };

  const handleCheckOut = async () => {
    try {
      await api.post('/attendance/check-out');
      setActionMessage('Checked out for today.');
      fetchStats();
    } catch (err) {
      setActionMessage(err.response?.data?.message || 'Could not check out.');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.25rem' }}>
            {user?.isHr ? 'HR Portal Overview' : user?.isAdmin ? 'Admin Dashboard Overview' : 'Employee Workspace'}
          </h2>
          <p style={{ color: '#94a3b8' }}>
            Signed in as <strong>{user?.username}</strong> ({user?.role})
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {user?.userId && (
            <>
              {!todayRecord?.checkInTime && (
                <button className="btn-primary" onClick={handleCheckIn} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={18} /> Check In
                </button>
              )}
              {todayRecord?.checkInTime && !todayRecord?.checkOutTime && (
                <button className="btn-primary" onClick={handleCheckOut} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={18} /> Check Out
                </button>
              )}
            </>
          )}
          <Link to="/dashboard/leaves">
            <button className="glass" style={{ padding: '0.75rem 1.25rem', borderRadius: '8px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CalendarOff size={18} /> Leave Requests
            </button>
          </Link>
        </div>
      </div>

      {actionMessage && (
        <div className="glass" style={{ padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1.5rem', color: '#a78bfa' }}>
          {actionMessage}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {canViewUsers && (
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <Users size={24} style={{ color: '#a78bfa', marginBottom: '0.5rem' }} />
            <h3>Total Users</h3>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '0.5rem' }}>{stats.users}</div>
          </div>
        )}
        {canViewDepartments && (
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <Building size={24} style={{ color: '#a78bfa', marginBottom: '0.5rem' }} />
            <h3>Departments</h3>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '0.5rem' }}>{stats.departments}</div>
          </div>
        )}
        {canViewRoles && (
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <Shield size={24} style={{ color: '#a78bfa', marginBottom: '0.5rem' }} />
            <h3>Roles</h3>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '0.5rem' }}>{stats.roles}</div>
          </div>
        )}
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <CalendarOff size={24} style={{ color: '#fbbf24', marginBottom: '0.5rem' }} />
          <h3>Pending Leaves</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#fbbf24', marginTop: '0.5rem' }}>{stats.pendingLeaves}</div>
        </div>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <Clock size={24} style={{ color: '#34d399', marginBottom: '0.5rem' }} />
          <h3>Present Today</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#34d399', marginTop: '0.5rem' }}>{stats.presentToday}</div>
        </div>
      </div>

      {canViewUsers && canViewDepartments && departmentBreakdown.length > 0 && (
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Headcount by Department</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            {departmentBreakdown.map((d) => (
              <div key={d.name} className="glass" style={{ padding: '1rem', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{d.name}</span>
                <span style={{ fontWeight: 'bold', color: '#a78bfa' }}>{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="dashboard-layout" style={{ display: 'flex', width: '100%', gap: '2rem' }}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-content-area" style={{ flex: 1, minWidth: 0, overflowX: 'hidden' }}>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="btn-primary"
          style={{ marginBottom: '2rem', padding: '0.5rem 1rem' }}
        >
          <Menu size={20} style={{ verticalAlign: 'middle' }} />
        </button>
        <div className="glass-card" style={{ minHeight: '600px' }}>
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route
              path="users"
              element={
                <RequirePermission permission="ViewUsers">
                  <UsersPage />
                </RequirePermission>
              }
            />
            <Route
              path="workflows"
              element={
                <RequirePermission adminOnly>
                  <WorkflowAdminPage />
                </RequirePermission>
              }
            />
            <Route
              path="workflow-requests"
              element={
                <RequirePermission permission="ViewOwnWorkflowRequests">
                  <WorkflowRequestsPage />
                </RequirePermission>
              }
            />
            <Route
              path="approvals"
              element={
                <RequirePermission permission="ViewMyApprovals">
                  <MyApprovalsPage />
                </RequirePermission>
              }
            />
            <Route
              path="departments"
              element={
                <RequirePermission permission="ViewDepartments">
                  <DepartmentsPage />
                </RequirePermission>
              }
            />
            <Route
              path="designations"
              element={
                <RequirePermission permission="ViewDesignations">
                  <DesignationsPage />
                </RequirePermission>
              }
            />
            <Route
              path="subdesignations"
              element={
                <RequirePermission permission="ViewSubdesignations">
                  <SubdesignationsPage />
                </RequirePermission>
              }
            />
            <Route
              path="roles"
              element={
                <RequirePermission permission="ViewRoles">
                  <RolesPage />
                </RequirePermission>
              }
            />
            <Route
              path="permissions"
              element={
                <RequirePermission adminOnly>
                  <PermissionsPage />
                </RequirePermission>
              }
            />
            <Route path="leaves" element={<LeavesPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
