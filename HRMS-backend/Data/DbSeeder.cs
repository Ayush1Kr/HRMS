using HRMS.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HRMS.Api.Data
{
    public static class DbSeeder
    {
        private static readonly string[] DefaultPermissions =
        {
            "ViewUsers", "AddUsers", "EditUsers", "DeleteUsers",
            "ViewRoles", "AddRoles", "EditRoles", "DeleteRoles",
            "ViewDepartments", "AddDepartments", "EditDepartments", "DeleteDepartments",
            "ViewDesignations", "AddDesignations", "EditDesignations", "DeleteDesignations",
            "ViewSubdesignations", "AddSubdesignations", "EditSubdesignations", "DeleteSubdesignations",
            "ViewPermissions", "AddPermissions", "EditPermissions", "DeletePermissions",
            "ViewLeaves", "AddLeaves", "EditLeaves", "DeleteLeaves", "ApproveLeaves",
            "ViewAttendance", "AddAttendance", "EditAttendance", "DeleteAttendance"
            , "ViewWorkflows", "AddWorkflows", "EditWorkflows", "DeleteWorkflows"
            , "ConfigureWorkflowStages", "ConfigureWorkflowConditions"
            , "SubmitWorkflowRequests", "ViewOwnWorkflowRequests", "ViewAllWorkflowRequests"
            , "ViewMyApprovals", "ApproveWorkflowRequests", "RejectWorkflowRequests"
            , "SendBackWorkflowRequests", "ViewWorkflowHistory", "ManageWorkflowNotifications"
        };

        public static async Task SeedAsync(IServiceProvider serviceProvider)
        {
            using var scope = serviceProvider.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            var existingNames = await context.Permissions
                .Select(p => p.Name)
                .ToListAsync();
            var existingSet = new HashSet<string>(existingNames, StringComparer.OrdinalIgnoreCase);

            var missing = DefaultPermissions
                .Where(name => !existingSet.Contains(name))
                .Select(name => new Permission { Name = name })
                .ToList();

            if (missing.Count > 0)
            {
                await context.Permissions.AddRangeAsync(missing);
                await context.SaveChangesAsync();
            }

            var hasHrRole = await context.Roles
                .AnyAsync(r => r.Name.ToLower() == "hr");

            if (!hasHrRole)
            {
                await context.Roles.AddAsync(new Role
                {
                    Name = "hr",
                    Description = "Human Resources manager with view, add, and edit access across HRMS"
                });
                await context.SaveChangesAsync();
            }
        }
    }
}
