import React, { useCallback, useEffect, useState } from 'react';
import { createWorkflowDefinition, deleteWorkflowDefinition, getWorkflowDefinitions, updateWorkflowDefinition } from '../api/workflowApi';
import api from '../api/client';
import { AMOUNT_REQUEST_TYPES, WORKFLOW_REQUEST_TYPES } from '../constants/workflowOptions';

const WorkflowAdminPage = () => {
  const [definitions, setDefinitions] = useState([]);
  const [roles, setRoles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '', requestType: 'Expense', description: '', roleId: '', slaHours: 48,
    conditionField: 'Amount', conditionOperator: 'GreaterThan', conditionValue: '',
  });
  const [message, setMessage] = useState('');

  const loadDefinitions = useCallback(async () => {
    try {
      const [workflowResponse, rolesResponse] = await Promise.all([
        getWorkflowDefinitions(),
        api.get('/roles'),
      ]);
      setDefinitions(workflowResponse.data || []);
      setRoles(rolesResponse.data || []);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load workflows.');
    }
  }, []);

  useEffect(() => { loadDefinitions(); }, [loadDefinitions]);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: '', requestType: 'Expense', description: '', roleId: '', slaHours: 48, conditionField: 'Amount', conditionOperator: 'GreaterThan', conditionValue: '' });
  };

  const editWorkflow = (definition) => {
    const stage = definition.stages?.[0];
    const condition = definition.conditions?.[0];
    setEditingId(definition.id);
    setForm({
      name: definition.name,
      requestType: definition.requestType,
      description: definition.description,
      roleId: stage?.approverRoleId ? String(stage.approverRoleId) : '',
      slaHours: stage?.slaHours || 48,
      conditionField: condition?.fieldName || 'Amount',
      conditionOperator: condition?.operator || 'GreaterThan',
      conditionValue: condition?.value || '',
    });
  };

  const changeActiveState = async (definition) => {
    try {
      await updateWorkflowDefinition(definition.id, { ...definition, isActive: !definition.isActive });
      setMessage(`Workflow ${definition.isActive ? 'deactivated' : 'activated'}.`);
      loadDefinitions();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to update workflow status.');
    }
  };

  const removeWorkflow = async (definition) => {
    if (!window.confirm(`Delete workflow "${definition.name}"?`)) return;
    try {
      await deleteWorkflowDefinition(definition.id);
      setMessage('Workflow deleted.');
      loadDefinitions();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to delete workflow.');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setMessage('');
    setIsSubmitting(true);
    try {
      const payload = {
        name: form.name,
        requestType: form.requestType,
        description: form.description,
        stages: [{
          name: 'Approval', order: 1, approverType: 'Role', approverRoleId: Number(form.roleId),
          slaHours: Number(form.slaHours), isRequired: true,
        }],
        conditions: form.conditionValue ? [{
          fieldName: form.conditionField, operator: form.conditionOperator, value: form.conditionValue,
        }] : [],
      };
      if (editingId) await updateWorkflowDefinition(editingId, payload);
      else await createWorkflowDefinition(payload);
      resetForm();
      setMessage(editingId ? 'Workflow updated.' : 'Workflow created.');
      loadDefinitions();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to create workflow.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2>Workflow Management</h2>
      <p style={{ opacity: 0.75 }}>Create a workflow with a role-based approval stage and optional amount condition.</p>
      {message && <p>{message}</p>}
      <form onSubmit={handleSubmit} className="glass-card" style={{ display: 'grid', gap: '0.75rem', padding: '1rem', marginBottom: '1.5rem' }}>
        <input className="input-field" required placeholder="Workflow name" value={form.name} onChange={update('name')} />
        <select className="input-field" required value={form.requestType} onChange={update('requestType')}>
          {WORKFLOW_REQUEST_TYPES.map((type) => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </select>
        <textarea className="input-field" required placeholder="Description" value={form.description} onChange={update('description')} />
        <select className="input-field" required value={form.roleId} onChange={update('roleId')}>
          <option value="">Select approver role</option>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>
        <input className="input-field" required type="number" min="1" placeholder="SLA hours" value={form.slaHours} onChange={update('slaHours')} />
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <select className="input-field" value={form.conditionField} onChange={update('conditionField')}>
            {AMOUNT_REQUEST_TYPES.has(form.requestType) && <option value="Amount">Amount</option>}
            <option value="RequestType">Request type</option>
            <option value="DepartmentId">Department ID</option>
          </select>
          <select className="input-field" value={form.conditionOperator} onChange={update('conditionOperator')}><option value="GreaterThan">Greater than</option><option value="GreaterThanOrEqual">At least</option><option value="Equals">Equals</option><option value="LessThan">Less than</option></select>
          <input className="input-field" placeholder="Condition value (optional)" value={form.conditionValue} onChange={update('conditionValue')} />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : editingId ? 'Update Workflow' : 'Create Workflow'}</button>
          {editingId && <button className="glass" type="button" onClick={resetForm}>Cancel</button>}
        </div>
      </form>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {definitions.map((definition) => (
          <div className="glass-card" key={definition.id} style={{ padding: '1rem' }}>
            <strong>{definition.name}</strong> — {definition.requestType}
            <div style={{ opacity: 0.75 }}>{definition.description}</div>
            <div>{definition.stages?.length || 0} approval stage(s), version {definition.version}</div>
            {definition.stages?.map((stage) => (
              <div key={stage.id} style={{ opacity: 0.75 }}>
                Stage {stage.order}: {stage.name} — Approver: {stage.approverRoleName || stage.approverUserName || 'Not assigned'}
              </div>
            ))}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
              <button className="glass" type="button" onClick={() => editWorkflow(definition)}>Edit</button>
              <button className="glass" type="button" onClick={() => changeActiveState(definition)}>{definition.isActive ? 'Deactivate' : 'Activate'}</button>
              <button className="glass" type="button" onClick={() => removeWorkflow(definition)}>Delete</button>
            </div>
          </div>
        ))}
        {definitions.length === 0 && <p style={{ opacity: 0.7 }}>No workflows configured.</p>}
      </div>
    </div>
  );
};

export default WorkflowAdminPage;
