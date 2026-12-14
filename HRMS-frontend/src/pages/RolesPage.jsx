import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from '../context/useAuth';
import { Plus, X, Trash2, Pencil, Key } from 'lucide-react';

const RolesPage = () => {
  const { user } = useAuth();
  const canAdd = user?.hasPermission?.('AddRoles');
  const canEdit = user?.hasPermission?.('EditRoles');
  const canDelete = user?.hasPermission?.('DeleteRoles');
  const canViewPermissions = user?.hasPermission?.('ViewPermissions');
  const showActions = canEdit || canDelete;

  const [roles, setRoles] = useState([]);
  const [allPermissions, setAllPermissions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', description: '' });

  const [permModalRole, setPermModalRole] = useState(null);
  const [selectedPermIds, setSelectedPermIds] = useState([]);

  const fetchRoles = useCallback(async () => {
    try {
      const [rRes, pRes] = await Promise.all([
        api.get('/roles'),
        canViewPermissions ? api.get('/permissions') : Promise.resolve({ data: [] }),
      ]);
      setRoles(rRes.data);
      setAllPermissions(pRes.data || []);
    } catch (err) {
      console.error(err);
    }
  }, [canViewPermissions]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const openAdd = () => {
    setIsEditing(false);
    setFormData({ id: null, name: '', description: '' });
    setShowForm(true);
  };

  const openEdit = (role) => {
    setIsEditing(true);
    setFormData({ id: role.id, name: role.name || '', description: role.description || '' });
    setShowForm(true);
  };

  const openPermissionsModal = (role) => {
    setPermModalRole(role);
    setSelectedPermIds((role.permissions || []).map((p) => p.id));
  };

  const togglePerm = (permId) => {
    setSelectedPermIds((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  const savePermissions = async () => {
    if (!permModalRole) return;
    try {
      await api.put(`/roles/${permModalRole.id}/permissions`, { permissionIds: selectedPermIds });
      setPermModalRole(null);
      fetchRoles();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error updating role permissions');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;
    try {
      await api.delete(`/roles/${id}`);
      fetchRoles();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting role');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put('/roles', formData);
      } else {
        await api.post('/roles', { name: formData.name, description: formData.description });
      }
      setShowForm(false);
      setFormData({ id: null, name: '', description: '' });
      fetchRoles();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || (isEditing ? 'Error updating role' : 'Error adding role'));
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Roles Management</h2>
        {canAdd && (
          <button className="btn-primary" onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
            <Plus size={18} /> Add Role
          </button>
        )}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Description</th>
              <th style={{ padding: '1rem' }}>Permissions</th>
              {showActions && <th style={{ padding: '1rem', width: '150px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>{r.id}</td>
                <td style={{ padding: '1rem' }}>{r.name}</td>
                <td style={{ padding: '1rem' }}>{r.description}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ background: 'rgba(167, 139, 250, 0.18)', color: '#c4b5fd', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.8rem' }}>
                    {r.permissions?.length || 0} assigned
                  </span>
                </td>
                {showActions && (
                  <td style={{ padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    {canEdit && (
                      <>
                        <button onClick={() => openEdit(r)} style={{ background: 'transparent', border: 'none', color: '#60a5fa', cursor: 'pointer' }} title="Edit Role">
                          <Pencil size={18} />
                        </button>
                        {canViewPermissions && (
                          <button onClick={() => openPermissionsModal(r)} style={{ background: 'transparent', border: 'none', color: '#fbbf24', cursor: 'pointer' }} title="Manage Permissions">
                            <Key size={18} />
                          </button>
                        )}
                      </>
                    )}
                    {canDelete && (
                      <button onClick={() => handleDelete(r.id)} style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer' }} title="Delete">
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {roles.length === 0 && (
              <tr>
                <td colSpan={showActions ? '5' : '4'} style={{ padding: '1rem', textAlign: 'center', opacity: 0.7 }}>No roles found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>{isEditing ? 'Edit Role' : 'Add New Role'}</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Role Name</label>
                <input className="input-field" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Description</label>
                <input className="input-field" required value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </div>
              <button className="btn-primary" type="submit" style={{ marginTop: '1rem', width: '100%' }}>
                {isEditing ? 'Update Role' : 'Save Role'}
              </button>
            </form>
          </div>
        </div>
      )}

      {permModalRole && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '640px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3>Permissions for {permModalRole.name}</h3>
              <button onClick={() => setPermModalRole(null)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: '0.6rem', maxHeight: '55vh', overflowY: 'auto', marginBottom: '1.25rem' }}>
              {allPermissions.map((perm) => (
                <label
                  key={perm.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 0.65rem',
                    borderRadius: '8px',
                    background: selectedPermIds.includes(perm.id) ? 'rgba(109, 40, 217, 0.35)' : 'rgba(255,255,255,0.05)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedPermIds.includes(perm.id)}
                    onChange={() => togglePerm(perm.id)}
                  />
                  {perm.name}
                </label>
              ))}
            </div>
            <button className="btn-primary" onClick={savePermissions} style={{ width: '100%' }}>
              Save Role Permissions
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesPage;
