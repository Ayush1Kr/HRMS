import React, { useCallback, useEffect, useState } from 'react';
import { actOnWorkflowTask, getMyApprovals, getWorkflowRequestHistory } from '../api/workflowApi';

const MyApprovalsPage = () => {
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState(null);

  const loadApprovals = useCallback(async () => {
    try {
      const response = await getMyApprovals();
      setRequests(response.data || []);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load approvals.');
    }
  }, []);

  useEffect(() => { loadApprovals(); }, [loadApprovals]);

  const act = async (taskId, action) => {
    const comments = action === 'Approve' ? '' : window.prompt('Comment required:') || '';
    if (action !== 'Approve' && !comments.trim()) return;
    try {
      await actOnWorkflowTask(taskId, action, comments);
      setMessage(`Request ${action.toLowerCase()}d successfully.`);
      loadApprovals();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to update approval.');
    }
  };

  const showHistory = async (requestId) => {
    try {
      const response = await getWorkflowRequestHistory(requestId);
      setHistory({ requestId, entries: response.data || [] });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load request history.');
    }
  };

  return (
    <div>
      <h2>My Approvals</h2>
      {message && <p>{message}</p>}
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {requests.map((request) => {
          const task = request.tasks?.find((item) => item.status === 'Pending');
          return (
            <div className="glass-card" key={request.id} style={{ padding: '1rem' }}>
              <strong>#{request.id} {request.title}</strong>
              <div>{request.requestType} — {request.status}</div>
              <div style={{ opacity: 0.75 }}>
                Stage: {task?.stageName || 'Complete'}; approver: {task?.approverRoleName || task?.approverUserName || 'Main admin'}; due {task?.dueAt ? new Date(task.dueAt).toLocaleString() : 'n/a'}
              </div>
              <button className="glass" type="button" onClick={() => showHistory(request.id)}>View history</button>
              {task && <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                <button className="btn-primary" onClick={() => act(task.id, 'Approve')}>Approve</button>
                <button className="glass" onClick={() => act(task.id, 'Reject')}>Reject</button>
                <button className="glass" onClick={() => act(task.id, 'SendBack')}>Send Back</button>
              </div>}
            </div>
          );
        })}
        {requests.length === 0 && <p style={{ opacity: 0.7 }}>No pending approvals.</p>}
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

export default MyApprovalsPage;
