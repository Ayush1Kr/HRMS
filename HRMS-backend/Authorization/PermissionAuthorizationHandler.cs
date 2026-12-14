using HRMS.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace HRMS.Api.Authorization
{
    public class PermissionAuthorizationHandler : AuthorizationHandler<PermissionRequirement>
    {
        private readonly AppDbContext _dbContext;
        private readonly IConfiguration _configuration;

        public PermissionAuthorizationHandler(AppDbContext dbContext, IConfiguration configuration)
        {
            _dbContext = dbContext;
            _configuration = configuration;
        }

        protected override async Task HandleRequirementAsync(AuthorizationHandlerContext context, PermissionRequirement requirement)
        {
            var requestedPermission = requirement.Permission.Trim();
            var isPermissionManagement = requestedPermission.EndsWith("Permissions", StringComparison.OrdinalIgnoreCase);
            var username = context.User.Identity?.Name;
            var adminUsername = _configuration["ADMIN_USERNAME"] ?? Environment.GetEnvironmentVariable("ADMIN_USERNAME");

            // Super admin check
            if (!string.IsNullOrEmpty(username) && username == adminUsername && context.User.IsInRole("Admin"))
            {
                context.Succeed(requirement);
                return;
            }

            var roleClaims = context.User.FindAll(ClaimTypes.Role).Select(c => c.Value).ToList();
            if (roleClaims.Any(r => r.Equals("Admin", StringComparison.OrdinalIgnoreCase)))
            {
                context.Succeed(requirement);
                return;
            }

            // Permission definitions and role-permission assignments are system administration functions.
            if (isPermissionManagement)
            {
                return;
            }

            var userIdClaim = context.User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return;
            }

            if (roleClaims.Any(r => r.Equals("hr", StringComparison.OrdinalIgnoreCase)))
            {
                // HR can view, add, edit, and approve, except Delete actions and Permission management
                if (!requestedPermission.Contains("Delete", StringComparison.OrdinalIgnoreCase))
                {
                    context.Succeed(requirement);
                }
                return;
            }

            // Check if user has the requested permission through any of their roles
            var hasPermission = await _dbContext.UserRoles
                .Where(ur => ur.UserId == userId)
                .SelectMany(ur => ur.Role.RolePermissions)
                .AnyAsync(rp => rp.Permission.Name.ToLower() == requestedPermission.ToLower());

            if (hasPermission)
            {
                context.Succeed(requirement);
            }
        }
    }
}
