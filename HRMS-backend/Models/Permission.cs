using System.Collections.Generic;

namespace HRMS.Api.Models
{
    public class Permission
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty; // e.g. "ViewUsers", "EditUsers", etc.
        public ICollection<RolePermission> RolePermissions { get; set; } = new List<RolePermission>();
    }
}
