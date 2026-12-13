using System;

namespace HRMS.Api.Dtos
{
    public class LeaveCreateRequest
    {
        public int? UserId { get; set; }
        public string LeaveType { get; set; } = "Annual";
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string Reason { get; set; } = string.Empty;
    }

    public class LeaveUpdateRequest
    {
        public int Id { get; set; }
        public string LeaveType { get; set; } = "Annual";
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string Reason { get; set; } = string.Empty;
    }

    public class LeaveStatusUpdateRequest
    {
        public string Status { get; set; } = "Pending";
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
}
