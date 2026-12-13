import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Users, Building, Briefcase, Key, Shield, LayoutDashboard, X } from 'lucide-react';

const Sidebar = ({ isOpen, isAdmin, onClose }) => {
  const location = useLocation();
  const currentPath = location.pathname;

  const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Users', path: '/dashboard/users', icon: <Users size={20} /> },
    { name: 'Departments', path: '/dashboard/departments', icon: <Building size={20} /> },
    { name: 'Designations', path: '/dashboard/designations', icon: <Briefcase size={20} /> },
    { name: 'Subdesignations', path: '/dashboard/subdesignations', icon: <Briefcase size={20} /> },
    { name: 'Roles', path: '/dashboard/roles', icon: <Shield size={20} /> },
  ];

  return (
    <div className="glass sidebar-container" style={{
      width: isOpen ? '250px' : '0px',
      overflow: 'hidden',
      transition: 'width 0.3s ease',
      borderRadius: '16px',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ padding: '1.5rem', flex: 1, minWidth: '250px' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }} className="mobile-close-btn">
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>
        {menuItems.map(item => {
          const isActive = currentPath === item.path || (currentPath === '/dashboard/' && item.path === '/dashboard');
          return (
            <Link 
              key={item.name} 
              to={item.path} 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '0.75rem 1rem',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '8px',
                marginBottom: '0.5rem',
                background: isActive ? 'rgba(255,255,255,0.2)' : 'transparent',
                transition: 'background 0.2s'
              }}
              className="nav-link"
            >
              {item.icon}
              {item.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;
