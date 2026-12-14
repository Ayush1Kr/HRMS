import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from '../context/useAuth';
import { Plus, X, Trash2, Pencil } from 'lucide-react';

const DepartmentsPage = () => {
  const { user } = useAuth();
  const canAdd = user?.hasPermission?.('AddDepartments');
  const canEdit = user?.hasPermission?.('EditDepartments');
  const canDelete = user?.hasPermission?.('DeleteDepartments');
  const showActions = canEdit || canDelete;

  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', description: '' });

  const fetchData = useCallback(async () => {
    try {
      const res = await api.get('/departments');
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
    setFormData({ id: null, name: '', description: '' });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setIsEditing(true);
    setFormData({ id: item.id, name: item.name || '', description: item.description || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;
    try {
      await api.delete(`/departments/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting department');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put('/departments', formData);
      } else {
        await api.post('/departments', { name: formData.name, description: formData.description });
      }
      setShowForm(false);
      setFormData({ id: null, name: '', description: '' });
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || (isEditing ? 'Error updating department' : 'Error adding department'));
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Departments Management</h2>
        {canAdd && (
          <button className="btn-primary" onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
            <Plus size={18} /> Add Department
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
              {showActions && <th style={{ padding: '1rem', width: '110px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>{r.id}</td>
                <td style={{ padding: '1rem' }}>{r.name}</td>
                <td style={{ padding: '1rem' }}>{r.description}</td>
                {showActions && (
                  <td style={{ padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    {canEdit && (
                      <button onClick={() => openEdit(r)} style={{ background: 'transparent', border: 'none', color: '#60a5fa', cursor: 'pointer' }} title="Edit">
                        <Pencil size={18} />
                      </button>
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
            {items.length === 0 && (
              <tr>
                <td colSpan={showActions ? '4' : '3'} style={{ padding: '1rem', textAlign: 'center', opacity: 0.7 }}>No departments found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>{isEditing ? 'Edit Department' : 'Add New Department'}</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Department Name</label>
                <input className="input-field" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Description</label>
                <input className="input-field" required value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </div>
              <button className="btn-primary" type="submit" style={{ marginTop: '1rem', width: '100%' }}>
                {isEditing ? 'Update Department' : 'Save Department'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentsPage;
