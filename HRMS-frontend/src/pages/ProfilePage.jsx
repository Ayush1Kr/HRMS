import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from '../context/useAuth';

const ProfilePage = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    email: '',
    phoneNumber: '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [statusMsg, setStatusMsg] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');

  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      setProfile(res.data);
      setFormData({
        firstName: res.data.firstName || '',
        lastName: res.data.lastName || '',
        dateOfBirth: res.data.dateOfBirth ? res.data.dateOfBirth.slice(0, 10) : '',
        email: res.data.email || '',
        phoneNumber: res.data.phoneNumber || '',
      });
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      await api.put('/auth/profile', {
        ...formData,
        dateOfBirth: formData.dateOfBirth || null,
      });
      setStatusMsg('Profile updated successfully.');
      fetchProfile();
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Could not update profile.');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdMsg('');
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPwdMsg('New password and confirmation do not match.');
      return;
    }
    try {
      const res = await api.post('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setPwdMsg(res.data.message || 'Password updated.');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwdMsg(err.response?.data?.message || 'Failed to update password.');
    }
  };

  if (!profile) {
    return <div>Loading profile...</div>;
  }

  const isSystemAdmin = !user?.userId;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>My Profile</h2>

      <div className="glass" style={{ padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Username</div>
          <div style={{ fontWeight: 600 }}>{profile.username}</div>
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Role</div>
          <div style={{ fontWeight: 600, color: '#c4b5fd' }}>{profile.roleName || user?.role}</div>
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Department</div>
          <div style={{ fontWeight: 600 }}>{profile.departmentName || '—'}</div>
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Designation</div>
          <div style={{ fontWeight: 600 }}>{profile.designationName || '—'}</div>
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Subdesignation</div>
          <div style={{ fontWeight: 600 }}>{profile.subdesignationName || '—'}</div>
        </div>
      </div>

      {isSystemAdmin ? (
        <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', opacity: 0.85 }}>
          System Administrator account is managed via the backend environment configuration.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          <form onSubmit={handleProfileSave} className="glass" style={{ padding: '1.5rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3>Personal Information</h3>
            {statusMsg && <div style={{ color: '#a78bfa', fontSize: '0.9rem' }}>{statusMsg}</div>}
            <div>
              <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>First Name</label>
              <input className="input-field" required value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Last Name</label>
              <input className="input-field" required value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Email</label>
              <input className="input-field" type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Phone Number</label>
              <input className="input-field" required value={formData.phoneNumber} onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Date of Birth</label>
              <input className="input-field" type="date" value={formData.dateOfBirth} onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} />
            </div>
            <button className="btn-primary" type="submit">Update Profile</button>
          </form>

          <form onSubmit={handlePasswordChange} className="glass" style={{ padding: '1.5rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '1rem', alignSelf: 'start' }}>
            <h3>Change Password</h3>
            {pwdMsg && <div style={{ color: '#a78bfa', fontSize: '0.9rem' }}>{pwdMsg}</div>}
            <div>
              <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Current Password</label>
              <input className="input-field" type="password" required value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>New Password</label>
              <input className="input-field" type="password" required minLength={6} value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Confirm New Password</label>
              <input className="input-field" type="password" required minLength={6} value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} />
            </div>
            <button className="btn-primary" type="submit">Update Password</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
