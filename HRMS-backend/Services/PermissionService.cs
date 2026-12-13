using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Interfaces.Services;
using HRMS.Api.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Services
{
    public class PermissionService : IPermissionService
    {
        private readonly IPermissionRepository _repository;

        public PermissionService(IPermissionRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<Permission>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<Permission?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task AddAsync(PermissionCreateRequest request)
        {
            var entity = new Permission
            {
                Name = request.Name.Trim()
            };
            await _repository.AddAsync(entity);
        }

        public async Task<bool> UpdateAsync(PermissionUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity == null) return false;

            entity.Name = request.Name.Trim();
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
