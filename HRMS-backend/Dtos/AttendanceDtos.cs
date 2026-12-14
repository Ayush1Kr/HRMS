using System;
using System.ComponentModel.DataAnnotations;

namespace HRMS.Api.Dtos
{
    public class AttendanceCreateRequest
    {
        [Range(1, int.MaxValue)]
        public int UserId { get; set; }

        [Required]
        public DateTime Date { get; set; }

        public DateTime? CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; }

        [Required, StringLength(40)]
        public string Status { get; set; } = "Present";

        [StringLength(500)]
        public string? Notes { get; set; }
    }

    public class AttendanceUpdateRequest
    {
        [Required]
        public int Id { get; set; }

        [Required]
        public DateTime Date { get; set; }

        public DateTime? CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; }

        [Required, StringLength(40)]
        public string Status { get; set; } = "Present";

        [StringLength(500)]
        public string? Notes { get; set; }
    }

    public class AttendanceResponse
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public string EmployeeName { get; set; } = string.Empty;
        public string? DepartmentName { get; set; }
        public DateTime Date { get; set; }
        public DateTime? CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; }
        public double? WorkedHours { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? Notes { get; set; }
    }
}
