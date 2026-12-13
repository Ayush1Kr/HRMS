using System.Collections.Generic;
using System.Threading.Tasks;
using HRMS.Api.Dtos;
using HRMS.Api.Models;
using HRMS.Api.Repositories;

using HRMS.Api.Interfaces.Services;
using HRMS.Api.Interfaces.Repositories;
namespace HRMS.Api.Services
{
    public class DepartmentService : IDepartmentService
    {
        private readonly IDepartmentRepository _repository;

        public DepartmentService(IDepartmentRepository repository)
        {
            _repository = repository;
        }


        public async Task<IEnumerable<Department>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<Department?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task AddAsync(DepartmentCreateRequest request)
        {
            var entity = new Department
            {
                Name = request.Name,
                Description = request.Description
            };
            await _repository.AddAsync(entity);
        }

        public async Task UpdateAsync(DepartmentUpdateRequest request)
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
