using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Interfaces.Services;
using HRMS.Api.Models;
using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HRMS.Api.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _repository;
        private readonly PasswordHasher<User> _passwordHasher = new();

        public UserService(IUserRepository repository)
        {
            _repository = repository;
        }

        private static UserResponse MapToResponse(User user)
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
                DepartmentId = user.DepartmentId,
                DepartmentName = user.Department?.Name,
                DesignationId = user.DesignationId,
                DesignationName = user.Designation?.Name,
                SubdesignationId = user.SubdesignationId,
                SubdesignationName = user.Subdesignation?.Name,
                RoleId = primaryRole?.Id,
                RoleName = primaryRole?.Name,
                Roles = roles
            };
        }

        public async Task<IEnumerable<UserResponse>> GetAllAsync()
        {
            var users = await _repository.GetAllAsync();
            return users.Select(MapToResponse);
        }

        public async Task<UserResponse?> GetByIdAsync(int id)
        {
            var user = await _repository.GetByIdAsync(id);
            return user == null ? null : MapToResponse(user);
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
            entity.DepartmentId = request.DepartmentId;
            entity.DesignationId = request.DesignationId;
            entity.SubdesignationId = request.SubdesignationId;

            if (request.RoleId.HasValue)
            {
                entity.UserRoles.Clear();
                entity.UserRoles.Add(new UserRole { RoleId = request.RoleId.Value, UserId = entity.Id });
            }
            else
            {
                entity.UserRoles.Clear();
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
