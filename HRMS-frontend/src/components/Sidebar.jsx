import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Users,
  Building,
  Briefcase,
  Layers,
  Key,
  Shield,
  LayoutDashboard,
  CalendarOff,
  Clock,
  UserCircle,
  X,
  GitBranch,
  ClipboardList,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const { user } = useAuth();

  const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Users', path: '/dashboard/users', icon: <Users size={20} />, permission: 'ViewUsers' },
    { name: 'Departments', path: '/dashboard/departments', icon: <Building size={20} />, permission: 'ViewDepartments' },
    { name: 'Designations', path: '/dashboard/designations', icon: <Briefcase size={20} />, permission: 'ViewDesignations' },
    { name: 'Subdesignations', path: '/dashboard/subdesignations', icon: <Layers size={20} />, permission: 'ViewSubdesignations' },
    { name: 'Roles', path: '/dashboard/roles', icon: <Shield size={20} />, permission: 'ViewRoles' },
    { name: 'Permissions', path: '/dashboard/permissions', icon: <Key size={20} />, adminOnly: true },
    { name: 'Workflow Management', path: '/dashboard/workflows', icon: <GitBranch size={20} />, adminOnly: true },
    { name: 'Workflow Requests', path: '/dashboard/workflow-requests', icon: <ClipboardList size={20} />, permission: 'ViewOwnWorkflowRequests' },
    { name: 'My Approvals', path: '/dashboard/approvals', icon: <CheckCircle size={20} />, permission: 'ViewMyApprovals' },
    { name: 'Leave Requests', path: '/dashboard/leaves', icon: <CalendarOff size={20} /> },
    { name: 'Attendance', path: '/dashboard/attendance', icon: <Clock size={20} /> },
    { name: 'My Profile', path: '/dashboard/profile', icon: <UserCircle size={20} /> },
  ];

  const visibleItems = menuItems.filter((item) =>
    (!item.permission || user?.hasPermission?.(item.permission)) &&
    (!item.adminOnly || user?.isAdmin)
  );

  return (
    <div
      className="glass sidebar-container"
      style={{
        width: isOpen ? '250px' : '0px',
        overflow: 'hidden',
        transition: 'width 0.3s ease',
        borderRadius: '16px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ padding: '1.5rem', flex: 1, minWidth: '250px' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }} className="mobile-close-btn">
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>
        {visibleItems.map((item) => {
          const isActive =
            currentPath === item.path || (currentPath === '/dashboard/' && item.path === '/dashboard');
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
                marginBottom: '0.4rem',
                background: isActive ? 'rgba(255,255,255,0.2)' : 'transparent',
                transition: 'background 0.2s',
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
