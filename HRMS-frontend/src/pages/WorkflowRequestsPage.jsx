import React, { useCallback, useEffect, useState } from 'react';
import { getWorkflowRequestHistory, getWorkflowRequests, submitWorkflowRequest } from '../api/workflowApi';
import { AMOUNT_REQUEST_TYPES, WORKFLOW_REQUEST_TYPES } from '../constants/workflowOptions';

const WorkflowRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ requestType: 'Expense', title: '', description: '', amount: '' });
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [history, setHistory] = useState(null);

  const loadRequests = useCallback(async () => {
    try {
      const response = await getWorkflowRequests();
      setRequests(response.data || []);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load requests.');
    }
  }, []);

  useEffect(() => { loadRequests(); }, [loadRequests]);
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const showHistory = async (requestId) => {
    try {
      const response = await getWorkflowRequestHistory(requestId);
      setHistory({ requestId, entries: response.data || [] });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load request history.');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await submitWorkflowRequest({ ...form, amount: form.amount ? Number(form.amount) : null });
      setForm({ requestType: 'Expense', title: '', description: '', amount: '' });
      setMessage('Request submitted for approval.');
      loadRequests();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to submit request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2>Workflow Requests</h2>
      {message && <p>{message}</p>}
      <form onSubmit={handleSubmit} className="glass-card" style={{ display: 'grid', gap: '0.75rem', padding: '1rem', marginBottom: '1.5rem' }}>
        <select className="input-field" required value={form.requestType} onChange={update('requestType')}>
          {WORKFLOW_REQUEST_TYPES.map((type) => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </select>
        <input className="input-field" required placeholder="Title" value={form.title} onChange={update('title')} />
        <textarea className="input-field" required placeholder="Description" value={form.description} onChange={update('description')} />
        {AMOUNT_REQUEST_TYPES.has(form.requestType) && (
          <input className="input-field" required type="number" min="0" placeholder="Amount" value={form.amount} onChange={update('amount')} />
        )}
        <button className="btn-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Submitting...' : 'Submit Request'}</button>
      </form>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {requests.map((request) => (
          <div className="glass-card" key={request.id} style={{ padding: '1rem' }}>
            <strong>#{request.id} {request.title}</strong>
            <div>{request.requestType} — {request.status}</div>
            <div style={{ opacity: 0.75 }}>{request.amount == null ? 'No amount' : `Amount: ${request.amount}`}</div>
            <div>Approval stages: {request.tasks?.length || 0}</div>
            <button className="glass" type="button" onClick={() => showHistory(request.id)}>View approval history</button>
          </div>
        ))}
        {requests.length === 0 && <p style={{ opacity: 0.7 }}>No workflow requests found.</p>}
      </div>
      {history && <div className="glass-card" style={{ padding: '1rem', marginTop: '1rem' }}>
        <strong>Request #{history.requestId} history</strong>
        {history.entries.length === 0 ? <p>No actions recorded.</p> : history.entries.map((entry, index) => (
          <div key={`${entry.createdAt}-${index}`} style={{ marginTop: '0.5rem' }}>
            {entry.action} by {entry.performedByUsername} — {entry.comments || 'No comment'} ({new Date(entry.createdAt).toLocaleString()})
          </div>
        ))}
      </div>}
    </div>
  );
};

export default WorkflowRequestsPage;
