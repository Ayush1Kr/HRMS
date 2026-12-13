import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, X, Trash2 } from 'lucide-react';

const UsersPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [subdesignations, setSubdesignations] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    username: '', password: '', firstName: '', lastName: '', dateOfBirth: '', email: '', phoneNumber: '', departmentId: '', designationId: '', subdesignationId: '', roleId: ''
  });

  const fetchData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const [uRes, dRes, rRes, desRes, subRes] = await Promise.all([
        axios.get('http://localhost:5220/api/users', config),
        axios.get('http://localhost:5220/api/departments', config),
        axios.get('http://localhost:5220/api/roles', config),
        axios.get('http://localhost:5220/api/designations', config),
        axios.get('http://localhost:5220/api/subdesignations', config)
      ]);
      setUsers(uRes.data);
      setDepartments(dRes.data);
      setRoles(rRes.data);
      setDesignations(desRes.data);
      setSubdesignations(subRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await axios.delete(`http://localhost:5220/api/users/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error deleting user');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (payload.departmentId === '') delete payload.departmentId;
      if (payload.designationId === '') delete payload.designationId;
      if (payload.subdesignationId === '') delete payload.subdesignationId;
      if (payload.roleId === '') delete payload.roleId;
      if (payload.dateOfBirth === '') delete payload.dateOfBirth;

      await axios.post('http://localhost:5220/api/users', payload, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setShowAddForm(false);
      setFormData({ username: '', password: '', firstName: '', lastName: '', dateOfBirth: '', email: '', phoneNumber: '', departmentId: '', designationId: '', subdesignationId: '', roleId: '' });
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error adding user');
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Users Management</h2>
        <button className="btn-primary" onClick={() => setShowAddForm(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
          <Plus size={18} /> Add User
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Username</th>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Email</th>
              <th style={{ padding: '1rem' }}>Phone</th>
              {isAdmin && <th style={{ padding: '1rem', width: '80px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>{u.id}</td>
                <td style={{ padding: '1rem' }}>{u.username}</td>
                <td style={{ padding: '1rem' }}>{u.firstName} {u.lastName}</td>
                <td style={{ padding: '1rem' }}>{u.email}</td>
                <td style={{ padding: '1rem' }}>{u.phoneNumber}</td>
                {isAdmin && (
                  <td style={{ padding: '1rem' }}>
                    <button onClick={() => handleDelete(u.id)} style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer' }} title="Delete">
                      <Trash2 size={18} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? "6" : "5"} style={{ padding: '1rem', textAlign: 'center', opacity: 0.7 }}>No users found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>Add New User</h3>
              <button onClick={() => setShowAddForm(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Username</label>
                  <input className="input-field" required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Password</label>
                  <input className="input-field" type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                </div>
              </div>
              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>First Name</label>
                  <input className="input-field" required value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Last Name</label>
                  <input className="input-field" required value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
                </div>
              </div>
              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Email Address</label>
                  <input className="input-field" type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Phone Number</label>
                  <input className="input-field" required value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} />
                </div>
              </div>
              
              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Department</label>
                  <select className="input-field" value={formData.departmentId} onChange={e => setFormData({...formData, departmentId: e.target.value})}>
                    <option value="">Select Department...</option>
                    {departments.map(d => <option key={d.id} value={d.id} style={{color: 'black'}}>{d.name}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Designation</label>
                  <select className="input-field" value={formData.designationId} onChange={e => setFormData({...formData, designationId: e.target.value})}>
                    <option value="">Select Designation...</option>
                    {designations.map(d => <option key={d.id} value={d.id} style={{color: 'black'}}>{d.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Subdesignation</label>
                  <select className="input-field" value={formData.subdesignationId} onChange={e => setFormData({...formData, subdesignationId: e.target.value})}>
                    <option value="">Select Subdesignation...</option>
                    {subdesignations.map(d => <option key={d.id} value={d.id} style={{color: 'black'}}>{d.name}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Role</label>
                  <select className="input-field" required value={formData.roleId} onChange={e => setFormData({...formData, roleId: e.target.value})}>
                    <option value="">Select Role...</option>
                    {roles.map(r => <option key={r.id} value={r.id} style={{color: 'black'}}>{r.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Date of Birth</label>
                <input className="input-field" type="date" value={formData.dateOfBirth} onChange={e => setFormData({...formData, dateOfBirth: e.target.value})} />
              </div>
              <button className="btn-primary" type="submit" style={{ marginTop: '1rem', width: '100%' }}>Save User</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;
