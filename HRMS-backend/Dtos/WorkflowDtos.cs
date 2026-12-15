using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace HRMS.Api.Dtos
{
    public class WorkflowStageRequest
    {
        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;
        [Range(1, int.MaxValue)]
        public int Order { get; set; }
        [Required, RegularExpression("Role|User")]
        public string ApproverType { get; set; } = "Role";
        public int? ApproverRoleId { get; set; }
        public int? ApproverUserId { get; set; }
        [Range(1, 8760)]
        public int SlaHours { get; set; } = 48;
        public bool IsRequired { get; set; } = true;
    }

    public class WorkflowConditionRequest
    {
        [Required, StringLength(50)]
        public string FieldName { get; set; } = string.Empty;
        [Required, StringLength(30)]
        public string Operator { get; set; } = "Equals";
        [Required, StringLength(200)]
        public string Value { get; set; } = string.Empty;
    }

    public class WorkflowDefinitionCreateRequest
    {
        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;
        [Required, StringLength(100)]
        public string RequestType { get; set; } = string.Empty;
        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;
        [MinLength(1)]
        public List<WorkflowStageRequest> Stages { get; set; } = new();
        public List<WorkflowConditionRequest> Conditions { get; set; } = new();
    }

    public class WorkflowDefinitionUpdateRequest : WorkflowDefinitionCreateRequest
    {
        [Required]
        public int Id { get; set; }
    }

    public class WorkflowStageResponse
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Order { get; set; }
        public string ApproverType { get; set; } = string.Empty;
        public int? ApproverRoleId { get; set; }
        public string? ApproverRoleName { get; set; }
        public int? ApproverUserId { get; set; }
        public string? ApproverUserName { get; set; }
        public int SlaHours { get; set; }
        public bool IsRequired { get; set; }
    }

    public class WorkflowConditionResponse
    {
        public int Id { get; set; }
        public string FieldName { get; set; } = string.Empty;
        public string Operator { get; set; } = string.Empty;
        public string Value { get; set; } = string.Empty;
    }

    public class WorkflowDefinitionResponse
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string RequestType { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Version { get; set; }
        public List<WorkflowStageResponse> Stages { get; set; } = new();
        public List<WorkflowConditionResponse> Conditions { get; set; } = new();
    }

    public class WorkflowRequestCreateRequest
    {
        [Required, StringLength(100)]
        public string RequestType { get; set; } = string.Empty;
        [Required, StringLength(200)]
        public string Title { get; set; } = string.Empty;
        [Required, StringLength(4000)]
        public string Description { get; set; } = string.Empty;
        [Range(0, 1000000000)]
        public decimal? Amount { get; set; }
        public int? DepartmentId { get; set; }
    }

    public class WorkflowActionRequest
    {
        [Required, RegularExpression("Approve|Reject|SendBack")]
        public string Action { get; set; } = string.Empty;
        [StringLength(2000)]
        public string Comments { get; set; } = string.Empty;
    }

    public class WorkflowTaskResponse
    {
        public int Id { get; set; }
        public string StageName { get; set; } = string.Empty;
        public int? ApproverRoleId { get; set; }
        public string? ApproverRoleName { get; set; }
        public int? ApproverUserId { get; set; }
        public string? ApproverUserName { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime DueAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public bool IsEscalated { get; set; }
    }

    public class WorkflowRequestResponse
    {
        public int Id { get; set; }
        public string RequestType { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal? Amount { get; set; }
        public string Status { get; set; } = string.Empty;
        public int CurrentStageOrder { get; set; }
        public int RequestedByUserId { get; set; }
        public string RequestedByUsername { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public List<WorkflowTaskResponse> Tasks { get; set; } = new();
    }

    public class WorkflowActionResponse
    {
        public string Action { get; set; } = string.Empty;
        public string Comments { get; set; } = string.Empty;
        public string PerformedByUsername { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
