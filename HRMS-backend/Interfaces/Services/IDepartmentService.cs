using HRMS.Api.Dtos;
using HRMS.Api.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Interfaces.Services
{
    public interface IDepartmentService
    {
        Task<IEnumerable<Department>> GetAllAsync();
        Task<Department?> GetByIdAsync(int id);
        Task AddAsync(DepartmentCreateRequest request);
        Task<bool> UpdateAsync(DepartmentUpdateRequest request);
        Task<bool> DeleteAsync(int id);
    }
}
