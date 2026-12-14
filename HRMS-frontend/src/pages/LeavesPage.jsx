import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from '../context/useAuth';
import { Plus, X, Trash2, Pencil, Check, Ban } from 'lucide-react';

const emptyLeave = {
  id: null,
  userId: '',
  leaveType: 'Annual',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: new Date().toISOString().slice(0, 10),
  reason: '',
};

const statusColors = {
  Pending: { bg: 'rgba(251, 191, 36, 0.18)', color: '#fbbf24' },
  Approved: { bg: 'rgba(52, 211, 153, 0.18)', color: '#34d399' },
  Rejected: { bg: 'rgba(239, 68, 68, 0.18)', color: '#f87171' },
};

const LeavesPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.isAdmin;
  const canApprove = user?.hasPermission?.('ApproveLeaves');
  const canViewUsers = user?.hasPermission?.('ViewUsers');

  const [leaves, setLeaves] = useState([]);
  const [balances, setBalances] = useState([]);
  const [users, setUsers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(emptyLeave);

  const [reviewItem, setReviewItem] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('Approved');
  const [reviewRemarks, setReviewRemarks] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [leavesRes, balRes, usersRes] = await Promise.all([
        api.get('/leaves'),
        user?.userId ? api.get('/leaves/balance') : Promise.resolve({ data: [] }),
        canViewUsers ? api.get('/users') : Promise.resolve(null),
      ]);
      setLeaves(leavesRes.data);
      setBalances(balRes.data || []);
      if (usersRes) {
        setUsers(usersRes.data);
      }
    } catch (err) {
      console.error(err);
    }
  }, [canViewUsers, user?.userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openAdd = () => {
    setIsEditing(false);
    setFormData({
      ...emptyLeave,
      userId: user?.userId ? String(user.userId) : '',
    });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setIsEditing(true);
    setFormData({
      id: item.id,
      userId: String(item.userId),
      leaveType: item.leaveType || 'Annual',
      startDate: item.startDate ? item.startDate.slice(0, 10) : '',
      endDate: item.endDate ? item.endDate.slice(0, 10) : '',
      reason: item.reason || '',
    });
    setShowForm(true);
  };

  const openReview = (item, status) => {
    setReviewItem(item);
    setReviewStatus(status);
    setReviewRemarks(item.reviewerRemarks || '');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewItem) return;
    try {
      await api.put(`/leaves/${reviewItem.id}/status`, {
        status: reviewStatus,
        reviewerRemarks: reviewRemarks,
      });
      setReviewItem(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error updating leave status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this leave request?')) return;
    try {
      await api.delete(`/leaves/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting leave request');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put('/leaves', {
          id: formData.id,
          leaveType: formData.leaveType,
          startDate: formData.startDate,
          endDate: formData.endDate,
          reason: formData.reason,
        });
      } else {
        await api.post('/leaves', {
          userId: formData.userId ? Number(formData.userId) : null,
          leaveType: formData.leaveType,
          startDate: formData.startDate,
          endDate: formData.endDate,
          reason: formData.reason,
        });
      }
      setShowForm(false);
      setFormData(emptyLeave);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error saving leave request');
    }
  };

  const filteredLeaves = leaves.filter(
    (l) => statusFilter === 'All' || l.status === statusFilter
  );

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2>Leave Management</h2>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <select className="input-field" style={{ width: '150px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All" style={{ color: 'black' }}>All Statuses</option>
            <option value="Pending" style={{ color: 'black' }}>Pending</option>
            <option value="Approved" style={{ color: 'black' }}>Approved</option>
            <option value="Rejected" style={{ color: 'black' }}>Rejected</option>
          </select>
          <button className="btn-primary" onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
            <Plus size={18} /> Apply Leave
          </button>
        </div>
      </div>

      {balances.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {balances.map((b) => (
            <div key={b.leaveType} className="glass" style={{ padding: '1rem', borderRadius: '10px' }}>
              <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>{b.leaveType} Leave</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#a78bfa', margin: '0.25rem 0' }}>
                {b.remainingDays} <span style={{ fontSize: '0.85rem', fontWeight: 'normal', opacity: 0.7 }}>/ {b.allocatedDays} days left</span>
              </div>
              <div style={{ fontSize: '0.78rem', opacity: 0.7 }}>Used / Pending: {b.usedDays}d</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th style={{ padding: '0.85rem' }}>Employee</th>
              <th style={{ padding: '0.85rem' }}>Department</th>
              <th style={{ padding: '0.85rem' }}>Type</th>
              <th style={{ padding: '0.85rem' }}>Dates</th>
              <th style={{ padding: '0.85rem' }}>Days</th>
              <th style={{ padding: '0.85rem' }}>Reason</th>
              <th style={{ padding: '0.85rem' }}>Status</th>
              <th style={{ padding: '0.85rem' }}>Reviewer Notes</th>
              <th style={{ padding: '0.85rem', width: '160px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeaves.map((l) => {
              const badge = statusColors[l.status] || statusColors.Pending;
              const canUserEdit = user?.canEdit || (l.userId === user?.userId && l.status === 'Pending');
              const canUserDelete = isAdmin || (l.userId === user?.userId && l.status === 'Pending');
              return (
                <tr key={l.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '0.85rem' }}>{l.employeeName} ({l.username})</td>
                  <td style={{ padding: '0.85rem' }}>{l.departmentName || '—'}</td>
                  <td style={{ padding: '0.85rem' }}>{l.leaveType}</td>
                  <td style={{ padding: '0.85rem' }}>
                    {l.startDate?.slice(0, 10)} to {l.endDate?.slice(0, 10)}
                  </td>
                  <td style={{ padding: '0.85rem' }}>{l.totalDays}</td>
                  <td style={{ padding: '0.85rem' }}>{l.reason}</td>
                  <td style={{ padding: '0.85rem' }}>
                    <span style={{ background: badge.bg, color: badge.color, padding: '0.2rem 0.65rem', borderRadius: '999px', fontSize: '0.8rem' }}>
                      {l.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.85rem', fontSize: '0.85rem', opacity: 0.85 }}>
                    {l.reviewerRemarks ? `${l.reviewerRemarks} (${l.reviewedBy || 'HR'})` : '—'}
                  </td>
                  <td style={{ padding: '0.85rem', display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                    {canUserEdit && (
                      <button onClick={() => openEdit(l)} style={{ background: 'transparent', border: 'none', color: '#60a5fa', cursor: 'pointer' }} title="Edit">
                        <Pencil size={17} />
                      </button>
                    )}
                    {canApprove && (
                      <>
                        <button onClick={() => openReview(l, 'Approved')} style={{ background: 'transparent', border: 'none', color: '#34d399', cursor: 'pointer' }} title="Approve">
                          <Check size={18} />
                        </button>
                        <button onClick={() => openReview(l, 'Rejected')} style={{ background: 'transparent', border: 'none', color: '#fbbf24', cursor: 'pointer' }} title="Reject">
                          <Ban size={17} />
                        </button>
                      </>
                    )}
                    {canUserDelete && (
                      <button onClick={() => handleDelete(l.id)} style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer' }} title="Delete">
                        <Trash2 size={17} />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredLeaves.length === 0 && (
              <tr>
                <td colSpan="9" style={{ padding: '1rem', textAlign: 'center', opacity: 0.7 }}>No leave requests found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>{isEditing ? 'Edit Leave Request' : 'Apply for Leave'}</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {!isEditing && user?.canEdit && (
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
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Leave Type</label>
                <select className="input-field" value={formData.leaveType} onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}>
                  <option value="Annual" style={{ color: 'black' }}>Annual Leave</option>
                  <option value="Sick" style={{ color: 'black' }}>Sick Leave</option>
                  <option value="Casual" style={{ color: 'black' }}>Casual Leave</option>
                  <option value="Unpaid" style={{ color: 'black' }}>Unpaid Leave</option>
                </select>
              </div>
              <div className="flex-row-mobile" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Start Date</label>
                  <input className="input-field" type="date" required value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>End Date</label>
                  <input className="input-field" type="date" required value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Reason</label>
                <textarea className="input-field" rows="3" required value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} />
              </div>
              <button className="btn-primary" type="submit" style={{ marginTop: '0.5rem', width: '100%' }}>
                {isEditing ? 'Update Leave Request' : 'Submit Leave Request'}
              </button>
            </form>
          </div>
        </div>
      )}

      {reviewItem && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h3>{reviewStatus} Leave Request</h3>
              <button onClick={() => setReviewItem(null)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <p style={{ marginBottom: '1rem', opacity: 0.85 }}>
              Employee: <strong>{reviewItem.employeeName}</strong> ({reviewItem.leaveType}, {reviewItem.totalDays} day(s))
            </p>
            <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', opacity: 0.8, display: 'block', marginBottom: '0.2rem' }}>Reviewer Remarks</label>
                <textarea
                  className="input-field"
                  rows="3"
                  placeholder="Optional remarks..."
                  value={reviewRemarks}
                  onChange={(e) => setReviewRemarks(e.target.value)}
                />
              </div>
              <button className="btn-primary" type="submit" style={{ width: '100%' }}>
                Confirm {reviewStatus}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeavesPage;
