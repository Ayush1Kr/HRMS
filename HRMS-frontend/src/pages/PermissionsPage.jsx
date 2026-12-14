import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from '../context/useAuth';
import { Plus, X, Trash2, Pencil } from 'lucide-react';

const PermissionsPage = () => {
  const { user } = useAuth();
  const canAdd = user?.hasPermission?.('AddPermissions');
  const canEdit = user?.hasPermission?.('EditPermissions');
  const canDelete = user?.hasPermission?.('DeletePermissions');
  const showActions = canEdit || canDelete;

  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '' });

  const fetchData = useCallback(async () => {
    try {
      const res = await api.get('/permissions');
      setItems(res.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openAdd = () => {
    setIsEditing(false);
    setFormData({ id: null, name: '' });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setIsEditing(true);
    setFormData({ id: item.id, name: item.name || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this permission?')) return;
    try {
      await api.delete(`/permissions/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting permission');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put('/permissions', formData);
      } else {
        await api.post('/permissions', { name: formData.name });
      }
      setShowForm(false);
      setFormData({ id: null, name: '' });
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || (isEditing ? 'Error updating permission' : 'Error adding permission'));
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Permissions Management</h2>
        {canAdd && (
          <button className="btn-primary" onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
            <Plus size={18} /> Add Permission
          </button>
        )}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Permission Key</th>
              {showActions && <th style={{ padding: '1rem', width: '110px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>{p.id}</td>
                <td style={{ padding: '1rem', fontFamily: 'monospace' }}>{p.name}</td>
                {showActions && (
                  <td style={{ padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    {canEdit && (
                      <button onClick={() => openEdit(p)} style={{ background: 'transparent', border: 'none', color: '#60a5fa', cursor: 'pointer' }} title="Edit">
                        <Pencil size={18} />
                      </button>
                    )}
                    {canDelete && (
                      <button onClick={() => handleDelete(p.id)} style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer' }} title="Delete">
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={showActions ? '3' : '2'} style={{ padding: '1rem', textAlign: 'center', opacity: 0.7 }}>No permissions found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>{isEditing ? 'Edit Permission' : 'Add New Permission'}</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Permission Name</label>
                <input className="input-field" required placeholder="e.g. ViewReports" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <button className="btn-primary" type="submit" style={{ marginTop: '1rem', width: '100%' }}>
                {isEditing ? 'Update Permission' : 'Save Permission'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PermissionsPage;
