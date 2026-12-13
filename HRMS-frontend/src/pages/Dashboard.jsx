import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Menu, Clock, CalendarOff, Users, Building, Shield } from 'lucide-react';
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

  const fetchStats = useCallback(async () => {
    if (!user?.token) return;
    try {
      const todayIso = new Date().toISOString().slice(0, 10);
      const requests = [api.get('/leaves'), api.get('/attendance')];
      if (user.canEdit) {
        requests.push(api.get('/users'), api.get('/departments'), api.get('/roles'));
      }

      const results = await Promise.all(requests);
      const leaves = results[0].data || [];
      const attendance = results[1].data || [];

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

      if (user.canEdit) {
        const usersList = results[2].data || [];
        const deptsList = results[3].data || [];
        const rolesList = results[4].data || [];

        const counts = deptsList.map((d) => ({
          name: d.name,
          count: usersList.filter((u) => u.departmentId === d.id).length,
        }));
        setDepartmentBreakdown(counts);

        setStats({
          users: usersList.length,
          departments: deptsList.length,
          roles: rolesList.length,
          pendingLeaves,
          presentToday,
        });
      } else {
        setStats((prev) => ({
          ...prev,
          pendingLeaves,
          presentToday,
        }));
      }
    } catch (err) {
      console.error('Error fetching dashboard stats', err);
    }
  }, [user]);

  useEffect(() => {
    fetchStats();
    const timer = setInterval(fetchStats, 10000);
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
        {user?.canEdit && (
          <>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <Users size={24} style={{ color: '#a78bfa', marginBottom: '0.5rem' }} />
              <h3>Total Users</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '0.5rem' }}>{stats.users}</div>
            </div>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <Building size={24} style={{ color: '#a78bfa', marginBottom: '0.5rem' }} />
              <h3>Departments</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '0.5rem' }}>{stats.departments}</div>
            </div>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <Shield size={24} style={{ color: '#a78bfa', marginBottom: '0.5rem' }} />
              <h3>Roles</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '0.5rem' }}>{stats.roles}</div>
            </div>
          </>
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

      {user?.canEdit && departmentBreakdown.length > 0 && (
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
            <Route path="users" element={<UsersPage />} />
            <Route path="departments" element={<DepartmentsPage />} />
            <Route path="designations" element={<DesignationsPage />} />
            <Route path="subdesignations" element={<SubdesignationsPage />} />
            <Route path="roles" element={<RolesPage />} />
            <Route path="permissions" element={<PermissionsPage />} />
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
