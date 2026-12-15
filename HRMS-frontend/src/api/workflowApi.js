import api from './client';

export const getWorkflowDefinitions = () => api.get('/workflows');
export const createWorkflowDefinition = (payload) => api.post('/workflows', payload);
export const updateWorkflowDefinition = (id, payload) => api.put(`/workflows/${id}`, payload);
export const deleteWorkflowDefinition = (id) => api.delete(`/workflows/${id}`);
export const getWorkflowRequests = () => api.get('/workflow-requests');
export const getWorkflowRequest = (id) => api.get(`/workflow-requests/${id}`);
export const getWorkflowRequestHistory = (id) => api.get(`/workflow-requests/${id}/history`);
export const submitWorkflowRequest = (payload) => api.post('/workflow-requests', payload);
export const getMyApprovals = () => api.get('/approvals/my-pending');
export const actOnWorkflowTask = (taskId, action, comments = '') =>
  api.post(`/approvals/tasks/${taskId}/action`, { action, comments });
