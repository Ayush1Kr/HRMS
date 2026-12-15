import React, { useCallback, useEffect, useState } from 'react';
import { actOnWorkflowTask, getMyApprovals } from '../api/workflowApi';

const MyApprovalsPage = () => {
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState('');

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
    </div>
  );
};

export default MyApprovalsPage;
