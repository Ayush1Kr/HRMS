using HRMS.Api.Dtos;
using HRMS.Api.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Interfaces.Services
{
    public interface IDesignationService
    {
        Task<IEnumerable<Designation>> GetAllAsync();
        Task<Designation?> GetByIdAsync(int id);
        Task AddAsync(DesignationCreateRequest request);
        Task<bool> UpdateAsync(DesignationUpdateRequest request);
        Task<bool> DeleteAsync(int id);
    }
}
