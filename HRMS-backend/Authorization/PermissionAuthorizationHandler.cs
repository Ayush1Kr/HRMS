using HRMS.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace HRMS.Api.Authorization
{
    public class PermissionAuthorizationHandler : AuthorizationHandler<PermissionRequirement>
    {
        private readonly AppDbContext _dbContext;

        public PermissionAuthorizationHandler(AppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        protected override async Task HandleRequirementAsync(AuthorizationHandlerContext context, PermissionRequirement requirement)
        {
            var username = context.User.Identity?.Name;
            var adminUsername = DotNetEnv.Env.GetString("ADMIN_USERNAME");

            // Super admin check
            if (!string.IsNullOrEmpty(username) && username == adminUsername)
            {
                context.Succeed(requirement);
                return;
            }

            var userIdClaim = context.User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return;
            }

            if (!int.TryParse(userIdClaim.Value, out int userId))
            {
                return;
            }

            var roleClaim = context.User.FindFirst(ClaimTypes.Role);
            if (roleClaim != null && roleClaim.Value.Equals("hr", StringComparison.OrdinalIgnoreCase))
            {
                // HR can do everything except delete
                if (!requirement.Permission.Contains("Delete"))
                {
                    context.Succeed(requirement);
                    return;
                }
            }

            // Check if user has the requested permission through any of their roles
            var hasPermission = await _dbContext.UserRoles
                .Where(ur => ur.UserId == userId)
                .SelectMany(ur => ur.Role.RolePermissions)
                .AnyAsync(rp => rp.Permission.Name == requirement.Permission);

            if (hasPermission)
            {
                context.Succeed(requirement);
            }
        }
    }
}
