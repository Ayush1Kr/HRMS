import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from '../context/useAuth';
import { Plus, X, Trash2, Pencil } from 'lucide-react';

const DesignationsPage = () => {
  const { user } = useAuth();
  const canAdd = user?.hasPermission?.('AddDesignations');
  const canEdit = user?.hasPermission?.('EditDesignations');
  const canDelete = user?.hasPermission?.('DeleteDesignations');
  const showActions = canEdit || canDelete;

  const [items, setItems] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', description: '', departmentId: '' });

  const fetchData = useCallback(async () => {
    try {
      const [desRes, depRes] = await Promise.all([
        api.get('/designations'),
        api.get('/departments'),
      ]);
      setItems(desRes.data);
      setDepartments(depRes.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openAdd = () => {
    setIsEditing(false);
    setFormData({ id: null, name: '', description: '', departmentId: '' });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setIsEditing(true);
    setFormData({
      id: item.id,
      name: item.name || '',
      description: item.description || '',
      departmentId: item.departmentId ? String(item.departmentId) : '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this designation?')) return;
    try {
      await api.delete(`/designations/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting designation');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        departmentId: Number(formData.departmentId),
      };
      if (isEditing) {
        await api.put('/designations', payload);
      } else {
        delete payload.id;
        await api.post('/designations', payload);
      }
      setShowForm(false);
      setFormData({ id: null, name: '', description: '', departmentId: '' });
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || (isEditing ? 'Error updating designation' : 'Error adding designation'));
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Designations Management</h2>
        {canAdd && (
          <button className="btn-primary" onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
            <Plus size={18} /> Add Designation
          </button>
        )}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Department</th>
              <th style={{ padding: '1rem' }}>Description</th>
              {showActions && <th style={{ padding: '1rem', width: '110px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>{r.id}</td>
                <td style={{ padding: '1rem' }}>{r.name}</td>
                <td style={{ padding: '1rem' }}>{r.department?.name || departments.find((d) => d.id === r.departmentId)?.name || '—'}</td>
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
                <td colSpan={showActions ? '5' : '4'} style={{ padding: '1rem', textAlign: 'center', opacity: 0.7 }}>No designations found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>{isEditing ? 'Edit Designation' : 'Add New Designation'}</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Designation Name</label>
                <input className="input-field" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Description</label>
                <textarea className="input-field" rows="3" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Department</label>
                <select className="input-field" required value={formData.departmentId} onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}>
                  <option value="" style={{ color: 'black' }}>Select Department...</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id} style={{ color: 'black' }}>{d.name}</option>
                  ))}
                </select>
              </div>
              <button className="btn-primary" type="submit" style={{ marginTop: '1rem', width: '100%' }}>
                {isEditing ? 'Update Designation' : 'Save Designation'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DesignationsPage;
