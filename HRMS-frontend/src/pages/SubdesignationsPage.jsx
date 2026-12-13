import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, X, Trash2 } from 'lucide-react';

const SubdesignationsPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const [items, setItems] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', designationId: '' });

  const fetchData = async () => {
    try {
      const [subRes, desRes] = await Promise.all([
        axios.get('http://localhost:5220/api/subdesignations', { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get('http://localhost:5220/api/designations', { headers: { Authorization: `Bearer ${user.token}` } })
      ]);
      setItems(subRes.data);
      setDesignations(desRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subdesignation?')) return;
    try {
      await axios.delete(`http://localhost:5220/api/subdesignations/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error deleting subdesignation');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5220/api/subdesignations', formData, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setShowAddForm(false);
      setFormData({ name: '', description: '', designationId: '' });
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error adding subdesignation');
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Subdesignations Management</h2>
        <button className="btn-primary" onClick={() => setShowAddForm(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
          <Plus size={18} /> Add Subdesignation
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Description</th>
              {isAdmin && <th style={{ padding: '1rem', width: '80px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {items.map(r => (
              <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>{r.id}</td>
                <td style={{ padding: '1rem' }}>{r.name}</td>
                <td style={{ padding: '1rem' }}>{r.description}</td>
                {isAdmin && (
                  <td style={{ padding: '1rem' }}>
                    <button onClick={() => handleDelete(r.id)} style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer' }} title="Delete">
                      <Trash2 size={18} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? "4" : "3"} style={{ padding: '1rem', textAlign: 'center', opacity: 0.7 }}>No subdesignations found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>Add New Subdesignation</h3>
              <button onClick={() => setShowAddForm(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Subdesignation Name</label>
                <input className="input-field" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Description</label>
                <textarea className="input-field" rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Designation</label>
                <select className="input-field" required value={formData.designationId} onChange={e => setFormData({...formData, designationId: e.target.value})}>
                  <option value="">Select Designation...</option>
                  {designations.map(d => <option key={d.id} value={d.id} style={{color: 'black'}}>{d.name}</option>)}
                </select>
              </div>
              <button className="btn-primary" type="submit" style={{ marginTop: '1rem', width: '100%' }}>Save</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubdesignationsPage;
