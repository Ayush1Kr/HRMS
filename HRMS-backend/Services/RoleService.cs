using System.Collections.Generic;
using System.Threading.Tasks;
using HRMS.Api.Dtos;
using HRMS.Api.Models;
using HRMS.Api.Repositories;

using HRMS.Api.Interfaces.Services;
using HRMS.Api.Interfaces.Repositories;
namespace HRMS.Api.Services
{
    public class RoleService : IRoleService
    {
        private readonly IRoleRepository _repository;

        public RoleService(IRoleRepository repository)
        {
            _repository = repository;
        }


        public async Task<IEnumerable<Role>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<Role?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task AddAsync(RoleCreateRequest request)
        {
            var entity = new Role
            {
                Name = request.Name,
                Description = request.Description
            };
            await _repository.AddAsync(entity);
        }

        public async Task UpdateAsync(RoleUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity != null)
            {
                entity.Name = request.Name;
                entity.Description = request.Description;
                await _repository.UpdateAsync(entity);
            }
        }

        public async Task DeleteAsync(int id)
        {
            await _repository.DeleteAsync(id);
        }
    }
}
