using System;
using System.Collections.Generic;

namespace HRMS.Api.Dtos
{
    public class RoleSummaryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
    }

    public class UserResponse
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public DateTime? DateOfBirth { get; set; }
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;
        public int? DepartmentId { get; set; }
        public string? DepartmentName { get; set; }
        public int? DesignationId { get; set; }
        public string? DesignationName { get; set; }
        public int? SubdesignationId { get; set; }
        public string? SubdesignationName { get; set; }
        public int? RoleId { get; set; }
        public string? RoleName { get; set; }
        public List<RoleSummaryDto> Roles { get; set; } = new();
        public List<string> Permissions { get; set; } = new();
    }

    public class UserStatusUpdateRequest
    {
        public bool IsActive { get; set; }
    }
}
