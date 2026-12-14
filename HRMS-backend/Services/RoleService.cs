using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Interfaces.Services;
using HRMS.Api.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HRMS.Api.Services
{
    public class RoleService : IRoleService
    {
        private readonly IRoleRepository _repository;

        public RoleService(IRoleRepository repository)
        {
            _repository = repository;
        }

        private static RoleResponse MapToResponse(Role role) => new()
        {
            Id = role.Id,
            Name = role.Name,
            Description = role.Description,
            Permissions = role.RolePermissions
                .Where(rp => rp.Permission != null)
                .Select(rp => new PermissionSummaryDto { Id = rp.Permission.Id, Name = rp.Permission.Name })
                .ToList()
        };

        public async Task<IEnumerable<RoleResponse>> GetAllAsync()
        {
            var roles = await _repository.GetAllAsync();
            return roles.Select(MapToResponse);
        }

        public async Task<RoleResponse?> GetByIdAsync(int id)
        {
            var role = await _repository.GetByIdAsync(id);
            return role == null ? null : MapToResponse(role);
        }

        public async Task AddAsync(RoleCreateRequest request)
        {
            var entity = new Role
            {
                Name = request.Name.Trim(),
                Description = request.Description.Trim()
            };
            await _repository.AddAsync(entity);
        }

        public async Task<bool> UpdateAsync(RoleUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity == null) return false;

            entity.Name = request.Name.Trim();
            entity.Description = request.Description.Trim();
            await _repository.UpdateAsync(entity);
            return true;
        }

        public async Task<bool> UpdatePermissionsAsync(int roleId, List<int> permissionIds)
        {
            var entity = await _repository.GetByIdAsync(roleId);
            if (entity == null) return false;

            var targetIds = permissionIds.Distinct().ToHashSet();

            var toRemove = entity.RolePermissions
                .Where(rp => !targetIds.Contains(rp.PermissionId))
                .ToList();
            foreach (var rp in toRemove)
            {
                entity.RolePermissions.Remove(rp);
            }

            var existingIds = entity.RolePermissions
                .Select(rp => rp.PermissionId)
                .ToHashSet();
            foreach (var permissionId in targetIds)
            {
                if (!existingIds.Contains(permissionId))
                {
                    entity.RolePermissions.Add(new RolePermission
                    {
                        RoleId = roleId,
                        PermissionId = permissionId
                    });
                }
            }

            await _repository.UpdateAsync(entity);
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var entity = await _repository.GetByIdAsync(id);
            if (entity == null) return false;
            await _repository.DeleteAsync(id);
            return true;
        }
    }
}
