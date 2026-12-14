using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Interfaces.Services;
using HRMS.Api.Models;
using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HRMS.Api.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _repository;
        private readonly IPermissionRepository _permissionRepository;
        private readonly PasswordHasher<User> _passwordHasher = new();

        public UserService(IUserRepository repository, IPermissionRepository permissionRepository)
        {
            _repository = repository;
            _permissionRepository = permissionRepository;
        }

        private async Task<List<string>> ResolvePermissionsAsync(User user)
        {
            var roleNames = user.UserRoles
                .Where(ur => ur.Role != null)
                .Select(ur => ur.Role.Name)
                .ToList();

            if (roleNames.Any(r => r.Equals("Admin", StringComparison.OrdinalIgnoreCase)))
            {
                return new List<string> { "*" };
            }

            if (roleNames.Any(r => r.Equals("hr", StringComparison.OrdinalIgnoreCase)))
            {
                var allPerms = await _permissionRepository.GetAllAsync();
                return allPerms
                    .Select(p => p.Name)
                    .Where(name =>
                        !name.Contains("Delete", StringComparison.OrdinalIgnoreCase) &&
                        !name.EndsWith("Permissions", StringComparison.OrdinalIgnoreCase))
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .ToList();
            }

            return user.UserRoles
                .Where(ur => ur.Role != null)
                .SelectMany(ur => ur.Role.RolePermissions)
                .Where(rp => rp.Permission != null && !rp.Permission.Name.EndsWith("Permissions", StringComparison.OrdinalIgnoreCase))
                .Select(rp => rp.Permission.Name)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();
        }

        private static UserResponse MapToResponse(User user, List<string>? permissions = null)
        {
            var roles = user.UserRoles
                .Where(ur => ur.Role != null)
                .Select(ur => new RoleSummaryDto { Id = ur.Role.Id, Name = ur.Role.Name })
                .ToList();
            var primaryRole = roles.FirstOrDefault();

            return new UserResponse
            {
                Id = user.Id,
                Username = user.Username,
                FirstName = user.FirstName,
                LastName = user.LastName,
                DateOfBirth = user.DateOfBirth,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                IsActive = user.IsActive,
                DepartmentId = user.DepartmentId,
                DepartmentName = user.Department?.Name,
                DesignationId = user.DesignationId,
                DesignationName = user.Designation?.Name,
                SubdesignationId = user.SubdesignationId,
                SubdesignationName = user.Subdesignation?.Name,
                RoleId = primaryRole?.Id,
                RoleName = primaryRole?.Name,
                Roles = roles,
                Permissions = permissions ?? new List<string>()
            };
        }

        public async Task<IEnumerable<UserResponse>> GetAllAsync(string? search = null, int? departmentId = null, int? roleId = null)
        {
            var users = await _repository.GetAllAsync();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var q = search.Trim().ToLowerInvariant();
                users = users.Where(u =>
                    u.Username.ToLowerInvariant().Contains(q) ||
                    $"{u.FirstName} {u.LastName}".ToLowerInvariant().Contains(q) ||
                    u.Email.ToLowerInvariant().Contains(q));
            }

            if (departmentId.HasValue)
            {
                users = users.Where(u => u.DepartmentId == departmentId.Value);
            }

            if (roleId.HasValue)
            {
                users = users.Where(u => u.UserRoles.Any(ur => ur.RoleId == roleId.Value));
            }

            return users.Select(u => MapToResponse(u));
        }

        public async Task<UserResponse?> GetByIdAsync(int id)
        {
            var user = await _repository.GetByIdAsync(id);
            if (user == null) return null;

            var permissions = await ResolvePermissionsAsync(user);
            return MapToResponse(user, permissions);
        }

        public async Task AddAsync(UserCreateRequest request)
        {
            var entity = new User
            {
                Username = request.Username.Trim(),
                FirstName = request.FirstName.Trim(),
                LastName = request.LastName.Trim(),
                DateOfBirth = request.DateOfBirth,
                Email = request.Email.Trim(),
                PhoneNumber = request.PhoneNumber.Trim(),
                IsActive = true,
                DepartmentId = request.DepartmentId,
                DesignationId = request.DesignationId,
                SubdesignationId = request.SubdesignationId
            };
            entity.PasswordHash = _passwordHasher.HashPassword(entity, request.Password);

            if (request.RoleId.HasValue)
            {
                entity.UserRoles.Add(new UserRole { RoleId = request.RoleId.Value });
            }

            await _repository.AddAsync(entity);
        }

        public async Task<bool> UpdateAsync(UserUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity == null) return false;

            if (!string.IsNullOrWhiteSpace(request.Username))
            {
                entity.Username = request.Username.Trim();
            }

            if (!string.IsNullOrWhiteSpace(request.Password))
            {
                entity.PasswordHash = _passwordHasher.HashPassword(entity, request.Password);
            }

            entity.FirstName = request.FirstName.Trim();
            entity.LastName = request.LastName.Trim();
            entity.DateOfBirth = request.DateOfBirth;
            entity.Email = request.Email.Trim();
            entity.PhoneNumber = request.PhoneNumber.Trim();
            entity.IsActive = request.IsActive;
            entity.DepartmentId = request.DepartmentId;
            entity.DesignationId = request.DesignationId;
            entity.SubdesignationId = request.SubdesignationId;

            if (request.RoleId.HasValue)
            {
                var targetRoleId = request.RoleId.Value;
                var toRemove = entity.UserRoles.Where(ur => ur.RoleId != targetRoleId).ToList();
                foreach (var ur in toRemove)
                {
                    entity.UserRoles.Remove(ur);
                }
                if (!entity.UserRoles.Any(ur => ur.RoleId == targetRoleId))
                {
                    entity.UserRoles.Add(new UserRole { RoleId = targetRoleId, UserId = entity.Id });
                }
            }
            else
            {
                foreach (var ur in entity.UserRoles.ToList())
                {
                    entity.UserRoles.Remove(ur);
                }
            }

            await _repository.UpdateAsync(entity);
            return true;
        }

        public async Task<bool> SetActiveAsync(int id, bool isActive)
        {
            var entity = await _repository.GetByIdAsync(id);
            if (entity == null) return false;

            entity.IsActive = isActive;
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
