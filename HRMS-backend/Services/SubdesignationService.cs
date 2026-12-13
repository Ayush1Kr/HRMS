using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Interfaces.Services;
using HRMS.Api.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Services
{
    public class SubdesignationService : ISubdesignationService
    {
        private readonly ISubdesignationRepository _repository;

        public SubdesignationService(ISubdesignationRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<Subdesignation>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<Subdesignation?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task AddAsync(SubdesignationCreateRequest request)
        {
            var entity = new Subdesignation
            {
                Name = request.Name.Trim(),
                Description = request.Description.Trim(),
                DesignationId = request.DesignationId
            };
            await _repository.AddAsync(entity);
        }

        public async Task<bool> UpdateAsync(SubdesignationUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity == null) return false;

            entity.Name = request.Name.Trim();
            entity.Description = request.Description.Trim();
            entity.DesignationId = request.DesignationId;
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
