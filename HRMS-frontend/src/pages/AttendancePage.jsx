import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from '../context/useAuth';
import { Plus, X, Trash2, Pencil, Clock } from 'lucide-react';

const emptyAttendance = {
  id: null,
  userId: '',
  date: new Date().toISOString().slice(0, 10),
  checkInTime: '09:00',
  checkOutTime: '18:00',
  status: 'Present',
  notes: '',
};

const statusPalette = {
  Present: { bg: 'rgba(52, 211, 153, 0.18)', color: '#34d399' },
  Remote: { bg: 'rgba(96, 165, 250, 0.18)', color: '#60a5fa' },
  'Half-Day': { bg: 'rgba(251, 191, 36, 0.18)', color: '#fbbf24' },
  'On Leave': { bg: 'rgba(167, 139, 250, 0.18)', color: '#c4b5fd' },
  Absent: { bg: 'rgba(239, 68, 68, 0.18)', color: '#f87171' },
};

const formatTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const extractTimeInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const combineDateAndTime = (dateStr, timeStr) => {
  if (!dateStr || !timeStr) return null;
  return new Date(`${dateStr}T${timeStr}:00`).toISOString();
};

const AttendancePage = () => {
  const { user } = useAuth();
  const canAdd = user?.hasPermission?.('AddAttendance');
  const canEdit = user?.hasPermission?.('EditAttendance');
  const canDelete = user?.hasPermission?.('DeleteAttendance');
  const canViewUsers = user?.hasPermission?.('ViewUsers');
  const showActions = canEdit || canDelete;

  const [records, setRecords] = useState([]);
  const [users, setUsers] = useState([]);
  const [dateFilter, setDateFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(emptyAttendance);

  const fetchData = useCallback(async () => {
    try {
      const [attRes, usersRes] = await Promise.all([
        api.get('/attendance'),
        canViewUsers ? api.get('/users') : Promise.resolve(null),
      ]);
      setRecords(attRes.data);
      if (usersRes) {
        setUsers(usersRes.data);
      }
    } catch (err) {
      console.error(err);
    }
  }, [canViewUsers]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCheckIn = async () => {
    try {
      await api.post('/attendance/check-in');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error checking in');
    }
  };

  const handleCheckOut = async () => {
    try {
      await api.post('/attendance/check-out');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error checking out');
    }
  };

  const openAdd = () => {
    setIsEditing(false);
    setFormData(emptyAttendance);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setIsEditing(true);
    setFormData({
      id: item.id,
      userId: String(item.userId),
      date: item.date ? item.date.slice(0, 10) : '',
      checkInTime: extractTimeInput(item.checkInTime),
      checkOutTime: extractTimeInput(item.checkOutTime),
      status: item.status || 'Present',
      notes: item.notes || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this attendance record?')) return;
    try {
      await api.delete(`/attendance/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting attendance record');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const checkInIso = combineDateAndTime(formData.date, formData.checkInTime);
      const checkOutIso = combineDateAndTime(formData.date, formData.checkOutTime);

      if (isEditing) {
        await api.put('/attendance', {
          id: formData.id,
          date: formData.date,
          checkInTime: checkInIso,
          checkOutTime: checkOutIso,
          status: formData.status,
          notes: formData.notes,
        });
      } else {
        await api.post('/attendance', {
          userId: Number(formData.userId),
          date: formData.date,
          checkInTime: checkInIso,
          checkOutTime: checkOutIso,
          status: formData.status,
          notes: formData.notes,
        });
      }
      setShowForm(false);
      setFormData(emptyAttendance);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error saving attendance record');
    }
  };

  const filteredRecords = records.filter(
    (r) => !dateFilter || r.date?.slice(0, 10) === dateFilter
  );

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2>Attendance Tracking</h2>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="date"
            className="input-field"
            style={{ width: '170px' }}
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
          {dateFilter && (
            <button className="glass" onClick={() => setDateFilter('')} style={{ padding: '0.5rem 0.75rem', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>
              Clear
            </button>
          )}
          {user?.userId && (
            <>
              <button className="btn-primary" onClick={handleCheckIn} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.9rem' }}>
                <Clock size={16} /> Check In
              </button>
              <button className="glass" onClick={handleCheckOut} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.9rem', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>
                <Clock size={16} /> Check Out
              </button>
            </>
          )}
          {canAdd && (
            <button className="btn-primary" onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
              <Plus size={18} /> Log Attendance
            </button>
          )}
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th style={{ padding: '0.85rem' }}>Employee</th>
              <th style={{ padding: '0.85rem' }}>Department</th>
              <th style={{ padding: '0.85rem' }}>Date</th>
              <th style={{ padding: '0.85rem' }}>Check In</th>
              <th style={{ padding: '0.85rem' }}>Check Out</th>
              <th style={{ padding: '0.85rem' }}>Worked</th>
              <th style={{ padding: '0.85rem' }}>Status</th>
              <th style={{ padding: '0.85rem' }}>Notes</th>
              {showActions && <th style={{ padding: '0.85rem', width: '110px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredRecords.map((r) => {
              const badge = statusPalette[r.status] || statusPalette.Present;
              return (
                <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '0.85rem' }}>{r.employeeName} ({r.username})</td>
                  <td style={{ padding: '0.85rem' }}>{r.departmentName || '—'}</td>
                  <td style={{ padding: '0.85rem' }}>{r.date?.slice(0, 10)}</td>
                  <td style={{ padding: '0.85rem' }}>{formatTime(r.checkInTime)}</td>
                  <td style={{ padding: '0.85rem' }}>{formatTime(r.checkOutTime)}</td>
                  <td style={{ padding: '0.85rem' }}>{r.workedHours != null ? `${r.workedHours}h` : '—'}</td>
                  <td style={{ padding: '0.85rem' }}>
                    <span style={{ background: badge.bg, color: badge.color, padding: '0.2rem 0.65rem', borderRadius: '999px', fontSize: '0.8rem' }}>
                      {r.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.85rem' }}>{r.notes || '—'}</td>
                  {showActions && (
                    <td style={{ padding: '0.85rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      {canEdit && (
                        <button onClick={() => openEdit(r)} style={{ background: 'transparent', border: 'none', color: '#60a5fa', cursor: 'pointer' }} title="Edit">
                          <Pencil size={17} />
                        </button>
                      )}
                      {canDelete && (
                        <button onClick={() => handleDelete(r.id)} style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer' }} title="Delete">
                          <Trash2 size={17} />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan={showActions ? '9' : '8'} style={{ padding: '1rem', textAlign: 'center', opacity: 0.7 }}>
                  No attendance records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>{isEditing ? 'Edit Attendance Record' : 'Log Attendance'}</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {!isEditing && (
                <div>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Employee</label>
                  <select className="input-field" required value={formData.userId} onChange={(e) => setFormData({ ...formData, userId: e.target.value })}>
                    <option value="" style={{ color: 'black' }}>Select Employee...</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id} style={{ color: 'black' }}>
                        {u.firstName} {u.lastName} ({u.username})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Date</label>
                  <input className="input-field" type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Status</label>
                  <select className="input-field" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="Present" style={{ color: 'black' }}>Present</option>
                    <option value="Remote" style={{ color: 'black' }}>Remote</option>
                    <option value="Half-Day" style={{ color: 'black' }}>Half-Day</option>
                    <option value="On Leave" style={{ color: 'black' }}>On Leave</option>
                    <option value="Absent" style={{ color: 'black' }}>Absent</option>
                  </select>
                </div>
              </div>
              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Check In Time</label>
                  <input className="input-field" type="time" value={formData.checkInTime} onChange={(e) => setFormData({ ...formData, checkInTime: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Check Out Time</label>
                  <input className="input-field" type="time" value={formData.checkOutTime} onChange={(e) => setFormData({ ...formData, checkOutTime: e.target.value })} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Notes</label>
                <input className="input-field" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
              </div>
              <button className="btn-primary" type="submit" style={{ marginTop: '0.5rem', width: '100%' }}>
                {isEditing ? 'Update Attendance' : 'Save Attendance'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;
