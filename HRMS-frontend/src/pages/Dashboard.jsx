import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu } from 'lucide-react';
import Sidebar from '../components/Sidebar';

import UsersPage from './UsersPage';
import RolesPage from './RolesPage';
import DepartmentsPage from './DepartmentsPage';
import DesignationsPage from './DesignationsPage';
import SubdesignationsPage from './SubdesignationsPage';
// import PermissionsPage from './PermissionsPage';

import axios from 'axios';

const DashboardHome = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ users: 0, departments: 0, roles: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      if (!user?.token) return;
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const [uRes, dRes, rRes] = await Promise.all([
          axios.get('http://localhost:5220/api/users', config),
          axios.get('http://localhost:5220/api/departments', config),
          axios.get('http://localhost:5220/api/roles', config)
        ]);
        setStats({
          users: uRes.data.length,
          departments: dRes.data.length,
          roles: rRes.data.length,
        });
      } catch (err) {
        console.error('Error fetching dashboard stats', err);
      }
    };

    fetchStats();
    const timer = setInterval(fetchStats, 5000);
    return () => clearInterval(timer);
  }, [user]);

  if (user?.role?.toLowerCase() === 'hr') {
    return (
      <div>
        <h2 style={{ marginBottom: '1rem' }}>HR Portal</h2>
        <p style={{ color: '#a78bfa', fontSize: '1.2rem', marginBottom: '2rem' }}>Welcome to the Human Resources Management System.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
          <div className="glass-card" style={{ textAlign: 'center', padding: '2rem' }}>
            <h3>Manage Employees</h3>
            <p style={{ opacity: 0.8, marginTop: '1rem' }}>Add new hires, update profiles, and assign roles.</p>
          </div>
          <div className="glass-card" style={{ textAlign: 'center', padding: '2rem' }}>
            <h3>Organization Structure</h3>
            <p style={{ opacity: 0.8, marginTop: '1rem' }}>Manage departments, designations, and subdesignations.</p>
          </div>
        </div>
        <h3 style={{ marginBottom: '1.5rem', opacity: 0.9 }}>Real-time Statistics</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <h3>Total Users</h3>
            <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '1rem' }}>{stats.users}</div>
          </div>
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <h3>Departments</h3>
            <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '1rem' }}>{stats.departments}</div>
          </div>
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <h3>Roles</h3>
            <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '1rem' }}>{stats.roles}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>Real-time Dashboard Overview</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <h3>Total Users</h3>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '1rem' }}>{stats.users}</div>
        </div>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <h3>Departments</h3>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '1rem' }}>{stats.departments}</div>
        </div>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <h3>Roles</h3>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#a78bfa', marginTop: '1rem' }}>{stats.roles}</div>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!user) {
    return <Navigate to="/login" />;
  }

  const isAdmin = user.role === 'Admin';

  return (
    <div className="dashboard-layout" style={{ display: 'flex', width: '100%', gap: '2rem' }}>
      <Sidebar isOpen={sidebarOpen} isAdmin={isAdmin} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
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
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
