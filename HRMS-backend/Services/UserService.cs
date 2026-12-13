using System.Collections.Generic;
using System.Threading.Tasks;
using HRMS.Api.Dtos;
using HRMS.Api.Models;
using HRMS.Api.Repositories;
using HRMS.Api.Interfaces.Services;
using HRMS.Api.Interfaces.Repositories;

namespace HRMS.Api.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _repository;

        public UserService(IUserRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<User>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<User?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task AddAsync(UserCreateRequest request)
        {
            var entity = new User
            {
                Username = request.Username,
                PasswordHash = request.Password, // Simplified. Hashing should happen here.
                FirstName = request.FirstName,
                LastName = request.LastName,
                DateOfBirth = request.DateOfBirth,
                Email = request.Email,
                PhoneNumber = request.PhoneNumber,
                DepartmentId = request.DepartmentId,
                DesignationId = request.DesignationId,
                SubdesignationId = request.SubdesignationId
            };
            if (request.RoleId.HasValue)
            {
                entity.UserRoles.Add(new UserRole { RoleId = request.RoleId.Value });
            }
            await _repository.AddAsync(entity);
        }

        public async Task UpdateAsync(UserUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity != null)
            {
                entity.FirstName = request.FirstName;
                entity.LastName = request.LastName;
                entity.DateOfBirth = request.DateOfBirth;
                entity.Email = request.Email;
                entity.PhoneNumber = request.PhoneNumber;
                entity.DepartmentId = request.DepartmentId;
                entity.DesignationId = request.DesignationId;
                entity.SubdesignationId = request.SubdesignationId;

                if (request.RoleId.HasValue)
                {
                    // For simplicity, replacing all roles with the new one
                    entity.UserRoles.Clear();
                    entity.UserRoles.Add(new UserRole { RoleId = request.RoleId.Value, UserId = entity.Id });
                }

                await _repository.UpdateAsync(entity);
            }
        }

        public async Task DeleteAsync(int id)
        {
            await _repository.DeleteAsync(id);
        }
    }
}
