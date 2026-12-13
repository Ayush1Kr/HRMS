import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Power, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const userName = user?.unique_name || user?.name || user?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || 'User';

  return (
    <nav className="navbar glass">
      <div className="nav-left">
        <Link to="/" className="logo-container">
          IT4T
          <Sparkles className="sparkle" size={20} />
        </Link>
      </div>
      <div className="nav-right" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <a href="#contacts" className="nav-link">Contacts</a>
        {user ? (
          <>
            <Link to="/dashboard" className="nav-link">
              <LayoutDashboard size={18} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              Dashboard
            </Link>
            
            <div className="user-info" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginLeft: '1rem', marginRight: '0.5rem' }}>
                <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{userName}</span>
                <span style={{ fontSize: '0.75rem', opacity: 0.8, backgroundColor: 'rgba(255,255,255,0.2)', padding: '2px 6px', borderRadius: '10px' }}>{user.role}</span>
            </div>

            <button onClick={handleLogout} className="btn-icon" title="Logout" style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Power size={22} />
            </button>
          </>
        ) : (
          <Link to="/login">
            <button className="btn-primary">Login</button>
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
