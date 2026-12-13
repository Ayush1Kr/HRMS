using System.Collections.Generic;
using System.Threading.Tasks;
using HRMS.Api.Dtos;
using HRMS.Api.Models;
using HRMS.Api.Repositories;

using HRMS.Api.Interfaces.Services;
using HRMS.Api.Interfaces.Repositories;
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
                Name = request.Name,
                Description = request.Description,
                DepartmentId = request.DepartmentId
            };
            await _repository.AddAsync(entity);
        }

        public async Task UpdateAsync(DesignationUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity != null)
            {
                entity.Name = request.Name;
                entity.Description = request.Description;
                entity.DepartmentId = request.DepartmentId;
                await _repository.UpdateAsync(entity);
            }
        }

        public async Task DeleteAsync(int id)
        {
            await _repository.DeleteAsync(id);
        }
    }
}
