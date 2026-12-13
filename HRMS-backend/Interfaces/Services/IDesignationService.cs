using System.Collections.Generic;
using System.Threading.Tasks;
using HRMS.Api.Dtos;
using HRMS.Api.Models;

namespace HRMS.Api.Interfaces.Services
{
    public interface IDesignationService
    {
        Task<IEnumerable<Designation>> GetAllAsync();
        Task<Designation?> GetByIdAsync(int id);
        Task AddAsync(DesignationCreateRequest request);
        Task UpdateAsync(DesignationUpdateRequest request);
        Task DeleteAsync(int id);
    }
}
