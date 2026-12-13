import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const LandingPage = () => {
  const { user } = useAuth();

  const modules = [
    {
      title: 'Employee Directory',
      desc: 'Maintain complete employee records with departments, designations, subdesignations, roles, and instant search & filtering.',
    },
    {
      title: 'Organization Structure',
      desc: 'Model multi-level organizational hierarchies from departments down to designations and specialized subdesignations.',
    },
    {
      title: 'Role-Based Access Control',
      desc: 'Granular permission policies and role-permission matrices with streamlined Admin and HR operational workflows.',
    },
    {
      title: 'Leave Management',
      desc: 'Submit annual, sick, casual, or unpaid leave requests and manage HR/Admin approvals with reviewer remarks.',
    },
    {
      title: 'Attendance Tracking',
      desc: 'Daily employee check-in/check-out, attendance status logs (Present, Remote, Half-Day, Absent), and team oversight.',
    },
    {
      title: 'Self-Service Profile',
      desc: 'Allow employees to review their organizational placement, update contact details, and securely change passwords.',
    },
  ];

  return (
    <div style={{ width: '100%', overflowX: 'hidden' }}>
      {/* Hero Section */}
      <section className="hero-section" style={{ padding: '6rem 2rem', textAlign: 'center', minHeight: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', margin: '0 auto' }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: 'bold', marginBottom: '1rem', background: 'linear-gradient(to right, #fff, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          CoreHR Management System
        </h1>
        <p style={{ fontSize: '1.2rem', maxWidth: '800px', lineHeight: '1.6', color: '#cbd5e1', marginBottom: '2rem' }}>
          A unified Human Resource Management System built for modern teams. Manage employees, departments, roles, permissions, leave approvals, and daily attendance from one streamlined workspace.
        </p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to={user ? '/dashboard' : '/login'}>
            <button className="btn-primary" style={{ fontSize: '1.1rem', padding: '1rem 2.5rem', borderRadius: '30px' }}>
              {user ? 'Open Dashboard' : 'Sign In to Workspace'}
            </button>
          </Link>
          <button
            className="glass"
            style={{ fontSize: '1.05rem', padding: '1rem 2rem', borderRadius: '30px', color: 'white', cursor: 'pointer' }}
            onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Explore Modules
          </button>
        </div>
      </section>

      {/* Modules Section */}
      <section id="features" style={{ padding: '5rem 2rem', background: 'rgba(0,0,0,0.2)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.5rem', textAlign: 'center', marginBottom: '1rem', color: '#fff' }}>Core HRMS Modules</h2>
          <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '3rem', fontSize: '1.1rem' }}>Everything HR teams and employees need in one place</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {modules.map((mod) => (
              <div
                key={mod.title}
                className="glass"
                style={{ padding: '2rem', borderRadius: '16px', height: '100%', transition: 'transform 0.3s' }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', color: '#a5b4fc' }}>{mod.title}</h3>
                <p style={{ color: '#cbd5e1', lineHeight: '1.6' }}>{mod.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="join-us" style={{ padding: '5rem 2rem' }}>
        <div className="glass-card" style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.4rem', marginBottom: '1rem', color: '#fff' }}>Built for HR &amp; Operations Teams</h2>
          <p style={{ color: '#cbd5e1', lineHeight: '1.7', marginBottom: '2rem', fontSize: '1.05rem' }}>
            CoreHR separates system administration, HR management, and employee self-service with clean permission boundaries, encrypted passwords, and real-time organizational visibility.
          </p>
          <div style={{ textAlign: 'left', display: 'inline-block', color: '#cbd5e1' }}>
            <ul style={{ listStyleType: 'circle', paddingLeft: '2rem', lineHeight: '1.9' }}>
              <li>Admin full control including record deletion and system security</li>
              <li>HR full operational access to create, edit, and approve workforce records</li>
              <li>Employee self-service for leave requests, daily check-in/out, and profile updates</li>
              <li>Custom roles with configurable permission assignments</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Contacts Section */}
      <section id="contacts" style={{ background: '#0f172a', borderTop: '1px solid rgba(255,255,255,0.1)', padding: '4rem 2rem 2rem', color: '#94a3b8' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '3rem', marginBottom: '2rem' }}>
          <div>
            <h3 style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '1rem' }}>CoreHR Platform</h3>
            <p style={{ lineHeight: '1.6' }}>Streamlining workforce management, organizational hierarchy, leave workflows, and attendance tracking.</p>
          </div>
          <div>
            <h4 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '1rem' }}>HR Support</h4>
            <p style={{ marginBottom: '0.5rem' }}><strong>Email:</strong> hr-support@corehr.local</p>
            <p style={{ marginBottom: '0.5rem' }}><strong>Helpdesk:</strong> Ext. 4100 (Mon–Fri, 9:00–18:00)</p>
          </div>
          <div>
            <h4 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '1rem' }}>Quick Access</h4>
            <p style={{ marginBottom: '0.5rem' }}>Use your employee or HR credentials to access the dashboard.</p>
            <Link to="/login" style={{ color: '#a5b4fc' }}>Go to Login &rarr;</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
