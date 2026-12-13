using System.Collections.Generic;

namespace HRMS.Api.Dtos
{
    public class PermissionSummaryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
    }

    public class RoleResponse
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public List<PermissionSummaryDto> Permissions { get; set; } = new();
    }

    public class RolePermissionsUpdateRequest
    {
        public List<int> PermissionIds { get; set; } = new();
    }
}
