using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Interfaces.Services;
using HRMS.Api.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Services
{
    public class DesignationService : IDesignationService
    {
        private readonly IDesignationRepository _repository;

        public DesignationService(IDesignationRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<Designation>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<Designation?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task AddAsync(DesignationCreateRequest request)
        {
            var entity = new Designation
            {
                Name = request.Name.Trim(),
                Description = request.Description.Trim(),
                DepartmentId = request.DepartmentId
            };
            await _repository.AddAsync(entity);
        }

        public async Task<bool> UpdateAsync(DesignationUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity == null) return false;

            entity.Name = request.Name.Trim();
            entity.Description = request.Description.Trim();
            entity.DepartmentId = request.DepartmentId;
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
