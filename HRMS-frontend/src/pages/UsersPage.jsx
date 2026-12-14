import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from '../context/useAuth';
import { Plus, X, Trash2, Pencil, Search, UserCheck, UserX } from 'lucide-react';

const emptyForm = {
  id: null,
  username: '',
  password: '',
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  email: '',
  phoneNumber: '',
  isActive: true,
  departmentId: '',
  designationId: '',
  subdesignationId: '',
  roleId: '',
};

const UsersPage = () => {
  const { user } = useAuth();
  const canAdd = user?.hasPermission?.('AddUsers');
  const canEdit = user?.hasPermission?.('EditUsers');
  const canDelete = user?.hasPermission?.('DeleteUsers');
  const showActions = canEdit || canDelete;

  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [subdesignations, setSubdesignations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterRole, setFilterRole] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [uRes, dRes, rRes, desRes, subRes] = await Promise.all([
        api.get('/users'),
        api.get('/departments'),
        api.get('/roles'),
        api.get('/designations'),
        api.get('/subdesignations'),
      ]);
      setUsers(uRes.data);
      setDepartments(dRes.data);
      setRoles(rRes.data);
      setDesignations(desRes.data);
      setSubdesignations(subRes.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openAddModal = () => {
    setIsEditing(false);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEditModal = (u) => {
    setIsEditing(true);
    setFormData({
      id: u.id,
      username: u.username || '',
      password: '',
      firstName: u.firstName || '',
      lastName: u.lastName || '',
      dateOfBirth: u.dateOfBirth ? u.dateOfBirth.slice(0, 10) : '',
      email: u.email || '',
      phoneNumber: u.phoneNumber || '',
      isActive: u.isActive ?? true,
      departmentId: u.departmentId ? String(u.departmentId) : '',
      designationId: u.designationId ? String(u.designationId) : '',
      subdesignationId: u.subdesignationId ? String(u.subdesignationId) : '',
      roleId: u.roleId ? String(u.roleId) : '',
    });
    setShowForm(true);
  };

  const handleToggleActive = async (u) => {
    const nextState = !u.isActive;
    const actionLabel = nextState ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${actionLabel} ${u.username}?`)) return;
    try {
      await api.patch(`/users/${u.id}/status`, { isActive: nextState });
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || `Error trying to ${actionLabel} user`);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting user');
    }
  };

  const handleDepartmentChange = (deptId) => {
    setFormData((prev) => ({
      ...prev,
      departmentId: deptId,
      designationId: '',
      subdesignationId: '',
    }));
  };

  const handleDesignationChange = (desigId) => {
    setFormData((prev) => ({
      ...prev,
      designationId: desigId,
      subdesignationId: '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        departmentId: formData.departmentId ? Number(formData.departmentId) : null,
        designationId: formData.designationId ? Number(formData.designationId) : null,
        subdesignationId: formData.subdesignationId ? Number(formData.subdesignationId) : null,
        roleId: formData.roleId ? Number(formData.roleId) : null,
        dateOfBirth: formData.dateOfBirth || null,
      };

      if (isEditing) {
        if (!payload.password) delete payload.password;
        await api.put('/users', payload);
      } else {
        delete payload.id;
        delete payload.isActive;
        await api.post('/users', payload);
      }

      setShowForm(false);
      setFormData(emptyForm);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || (isEditing ? 'Error updating user' : 'Error adding user'));
    }
  };

  const filteredDesignations = formData.departmentId
    ? designations.filter((d) => String(d.departmentId) === formData.departmentId)
    : designations;

  const filteredSubdesignations = formData.designationId
    ? subdesignations.filter((s) => String(s.designationId) === formData.designationId)
    : subdesignations;

  const filteredUsers = users.filter((u) => {
    const query = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !query ||
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(query) ||
      (u.username || '').toLowerCase().includes(query) ||
      (u.email || '').toLowerCase().includes(query);
    const matchesDept = !filterDept || String(u.departmentId || '') === filterDept;
    const matchesRole = !filterRole || String(u.roleId || '') === filterRole;
    return matchesQuery && matchesDept && matchesRole;
  });

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2>Users Management</h2>
        {canAdd && (
          <button className="btn-primary" onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
            <Plus size={18} /> Add User
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 220px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.6 }} />
          <input
            className="input-field"
            style={{ paddingLeft: '2.2rem' }}
            placeholder="Search by name, username, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="input-field" style={{ flex: '0 1 200px' }} value={filterDept} onChange={(e) => setFilterDept(e.target.value)}>
          <option value="" style={{ color: 'black' }}>All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id} style={{ color: 'black' }}>{d.name}</option>
          ))}
        </select>
        <select className="input-field" style={{ flex: '0 1 180px' }} value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
          <option value="" style={{ color: 'black' }}>All Roles</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id} style={{ color: 'black' }}>{r.name}</option>
          ))}
        </select>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th style={{ padding: '0.85rem' }}>ID</th>
              <th style={{ padding: '0.85rem' }}>Username</th>
              <th style={{ padding: '0.85rem' }}>Name</th>
              <th style={{ padding: '0.85rem' }}>Department</th>
              <th style={{ padding: '0.85rem' }}>Designation</th>
              <th style={{ padding: '0.85rem' }}>Role</th>
              <th style={{ padding: '0.85rem' }}>Status</th>
              <th style={{ padding: '0.85rem' }}>Email</th>
              <th style={{ padding: '0.85rem' }}>Phone</th>
              {showActions && <th style={{ padding: '0.85rem', width: '130px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', opacity: u.isActive ? 1 : 0.65 }}>
                <td style={{ padding: '0.85rem' }}>{u.id}</td>
                <td style={{ padding: '0.85rem' }}>{u.username}</td>
                <td style={{ padding: '0.85rem' }}>{u.firstName} {u.lastName}</td>
                <td style={{ padding: '0.85rem' }}>{u.departmentName || '—'}</td>
                <td style={{ padding: '0.85rem' }}>{u.designationName || '—'}</td>
                <td style={{ padding: '0.85rem' }}>
                  <span style={{ background: 'rgba(167, 139, 250, 0.18)', color: '#c4b5fd', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.8rem' }}>
                    {u.roleName || 'Unassigned'}
                  </span>
                </td>
                <td style={{ padding: '0.85rem' }}>
                  <span
                    style={{
                      background: u.isActive ? 'rgba(52, 211, 153, 0.18)' : 'rgba(239, 68, 68, 0.18)',
                      color: u.isActive ? '#34d399' : '#f87171',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      fontSize: '0.8rem',
                    }}
                  >
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={{ padding: '0.85rem' }}>{u.email}</td>
                <td style={{ padding: '0.85rem' }}>{u.phoneNumber}</td>
                {showActions && (
                  <td style={{ padding: '0.85rem', display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                    {canEdit && (
                      <>
                        <button onClick={() => openEditModal(u)} style={{ background: 'transparent', border: 'none', color: '#60a5fa', cursor: 'pointer' }} title="Edit">
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => handleToggleActive(u)}
                          style={{ background: 'transparent', border: 'none', color: u.isActive ? '#fbbf24' : '#34d399', cursor: 'pointer' }}
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {u.isActive ? <UserX size={18} /> : <UserCheck size={18} />}
                        </button>
                      </>
                    )}
                    {canDelete && (
                      <button onClick={() => handleDelete(u.id)} style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer' }} title="Delete">
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={showActions ? '10' : '9'} style={{ padding: '1rem', textAlign: 'center', opacity: 0.7 }}>
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>{isEditing ? 'Edit User' : 'Add New User'}</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Username</label>
                  <input className="input-field" required minLength={3} value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>
                    {isEditing ? 'New Password (optional)' : 'Password'}
                  </label>
                  <input
                    className="input-field"
                    type="password"
                    required={!isEditing}
                    minLength={6}
                    placeholder={isEditing ? 'Leave blank to keep current' : 'Min 6 characters'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>First Name</label>
                  <input className="input-field" required value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Last Name</label>
                  <input className="input-field" required value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
                </div>
              </div>
              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Email Address</label>
                  <input className="input-field" type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Phone Number</label>
                  <input className="input-field" required value={formData.phoneNumber} onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })} />
                </div>
              </div>

              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Department</label>
                  <select className="input-field" value={formData.departmentId} onChange={(e) => handleDepartmentChange(e.target.value)}>
                    <option value="" style={{ color: 'black' }}>Select Department...</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id} style={{ color: 'black' }}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Designation</label>
                  <select className="input-field" value={formData.designationId} onChange={(e) => handleDesignationChange(e.target.value)}>
                    <option value="" style={{ color: 'black' }}>Select Designation...</option>
                    {filteredDesignations.map((d) => (
                      <option key={d.id} value={d.id} style={{ color: 'black' }}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Subdesignation</label>
                  <select className="input-field" value={formData.subdesignationId} onChange={(e) => setFormData({ ...formData, subdesignationId: e.target.value })}>
                    <option value="" style={{ color: 'black' }}>Select Subdesignation...</option>
                    {filteredSubdesignations.map((d) => (
                      <option key={d.id} value={d.id} style={{ color: 'black' }}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Role</label>
                  <select className="input-field" required value={formData.roleId} onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}>
                    <option value="" style={{ color: 'black' }}>Select Role...</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id} style={{ color: 'black' }}>{r.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Date of Birth</label>
                  <input className="input-field" type="date" value={formData.dateOfBirth} onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} />
                </div>
                {isEditing && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.2rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    />
                    Active Account
                  </label>
                )}
              </div>

              <button className="btn-primary" type="submit" style={{ marginTop: '1rem', width: '100%' }}>
                {isEditing ? 'Update User' : 'Save User'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;
