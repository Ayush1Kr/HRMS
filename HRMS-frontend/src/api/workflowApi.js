import api from './client';

export const getWorkflowDefinitions = () => api.get('/workflows');
export const createWorkflowDefinition = (payload) => api.post('/workflows', payload);
export const getWorkflowRequests = () => api.get('/workflow-requests');
export const submitWorkflowRequest = (payload) => api.post('/workflow-requests', payload);
export const getMyApprovals = () => api.get('/approvals/my-pending');
export const actOnWorkflowTask = (taskId, action, comments = '') =>
  api.post(`/approvals/tasks/${taskId}/action`, { action, comments });
