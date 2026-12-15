using System;
using System.Collections.Generic;

namespace HRMS.Api.Models
{
    public class WorkflowDefinition
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string RequestType { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;
        public int Version { get; set; } = 1;
        public int CreatedByUserId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<WorkflowStage> Stages { get; set; } = new List<WorkflowStage>();
        public ICollection<WorkflowCondition> Conditions { get; set; } = new List<WorkflowCondition>();
        public ICollection<WorkflowRequest> Requests { get; set; } = new List<WorkflowRequest>();
    }

    public class WorkflowStage
    {
        public int Id { get; set; }
        public int WorkflowDefinitionId { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Order { get; set; }
        public string ApproverType { get; set; } = "Role";
        public int? ApproverRoleId { get; set; }
        public int? ApproverUserId { get; set; }
        public int SlaHours { get; set; } = 48;
        public bool IsRequired { get; set; } = true;

        public WorkflowDefinition WorkflowDefinition { get; set; } = null!;
        public Role? ApproverRole { get; set; }
        public User? ApproverUser { get; set; }
        public ICollection<WorkflowTask> Tasks { get; set; } = new List<WorkflowTask>();
    }

    public class WorkflowCondition
    {
        public int Id { get; set; }
        public int WorkflowDefinitionId { get; set; }
        public string FieldName { get; set; } = string.Empty;
        public string Operator { get; set; } = "Equals";
        public string Value { get; set; } = string.Empty;

        public WorkflowDefinition WorkflowDefinition { get; set; } = null!;
    }

    public class WorkflowRequest
    {
        public int Id { get; set; }
        public int WorkflowDefinitionId { get; set; }
        public int RequestedByUserId { get; set; }
        public string RequestType { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal? Amount { get; set; }
        public int? DepartmentId { get; set; }
        public string Status { get; set; } = "Pending";
        public int CurrentStageOrder { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? CompletedAt { get; set; }

        public WorkflowDefinition WorkflowDefinition { get; set; } = null!;
        public User RequestedByUser { get; set; } = null!;
        public Department? Department { get; set; }
        public ICollection<WorkflowTask> Tasks { get; set; } = new List<WorkflowTask>();
        public ICollection<WorkflowAction> Actions { get; set; } = new List<WorkflowAction>();
        public ICollection<WorkflowNotification> Notifications { get; set; } = new List<WorkflowNotification>();
    }

    public class WorkflowTask
    {
        public int Id { get; set; }
        public int WorkflowRequestId { get; set; }
        public int WorkflowStageId { get; set; }
        public int? AssignedToUserId { get; set; }
        public int? AssignedToRoleId { get; set; }
        public string Status { get; set; } = "Pending";
        public DateTime DueAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public DateTime? EscalatedAt { get; set; }

        public WorkflowRequest WorkflowRequest { get; set; } = null!;
        public WorkflowStage WorkflowStage { get; set; } = null!;
        public User? AssignedToUser { get; set; }
        public Role? AssignedToRole { get; set; }
        public ICollection<WorkflowAction> Actions { get; set; } = new List<WorkflowAction>();
    }

    public class WorkflowAction
    {
        public int Id { get; set; }
        public int WorkflowRequestId { get; set; }
        public int WorkflowTaskId { get; set; }
        public int PerformedByUserId { get; set; }
        public string Action { get; set; } = string.Empty;
        public string Comments { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public WorkflowRequest WorkflowRequest { get; set; } = null!;
        public WorkflowTask WorkflowTask { get; set; } = null!;
        public User PerformedByUser { get; set; } = null!;
    }

    public class WorkflowNotification
    {
        public int Id { get; set; }
        public int WorkflowRequestId { get; set; }
        public int? WorkflowTaskId { get; set; }
        public int? RecipientUserId { get; set; }
        public string NotificationType { get; set; } = "Escalation";
        public string Status { get; set; } = "Pending";
        public string Message { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? SentAt { get; set; }

        public WorkflowRequest WorkflowRequest { get; set; } = null!;
        public WorkflowTask? WorkflowTask { get; set; }
        public User? RecipientUser { get; set; }
    }
}
