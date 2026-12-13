using System.Collections.Generic;
using System.Threading.Tasks;
using HRMS.Api.Dtos;
using HRMS.Api.Models;
using HRMS.Api.Repositories;

using HRMS.Api.Interfaces.Services;
using HRMS.Api.Interfaces.Repositories;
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
                Name = request.Name,
                Description = request.Description,
                DesignationId = request.DesignationId
            };
            await _repository.AddAsync(entity);
        }

        public async Task UpdateAsync(SubdesignationUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity != null)
            {
                entity.Name = request.Name;
                entity.Description = request.Description;
                entity.DesignationId = request.DesignationId;
                await _repository.UpdateAsync(entity);
            }
        }

        public async Task DeleteAsync(int id)
        {
            await _repository.DeleteAsync(id);
        }
    }
}
