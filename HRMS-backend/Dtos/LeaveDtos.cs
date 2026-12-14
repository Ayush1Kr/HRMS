using System;
using System.ComponentModel.DataAnnotations;

namespace HRMS.Api.Dtos
{
    public class LeaveCreateRequest
    {
        public int? UserId { get; set; }

        [Required, StringLength(50)]
        public string LeaveType { get; set; } = "Annual";

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        [Required, StringLength(500)]
        public string Reason { get; set; } = string.Empty;
    }

    public class LeaveUpdateRequest
    {
        [Required]
        public int Id { get; set; }

        [Required, StringLength(50)]
        public string LeaveType { get; set; } = "Annual";

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        [Required, StringLength(500)]
        public string Reason { get; set; } = string.Empty;
    }

    public class LeaveStatusUpdateRequest
    {
        [Required, StringLength(30)]
        public string Status { get; set; } = "Pending";

        [StringLength(500)]
        public string? ReviewerRemarks { get; set; }
    }

    public class LeaveResponse
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public string EmployeeName { get; set; } = string.Empty;
        public string? DepartmentName { get; set; }
        public string? RoleName { get; set; }
        public string LeaveType { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public int TotalDays { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string? ReviewerRemarks { get; set; }
        public string? ReviewedBy { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class LeaveBalanceDto
    {
        public string LeaveType { get; set; } = string.Empty;
        public int AllocatedDays { get; set; }
        public int UsedDays { get; set; }
        public int RemainingDays { get; set; }
    }
}
