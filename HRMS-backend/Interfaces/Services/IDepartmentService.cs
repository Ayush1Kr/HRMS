using System.Collections.Generic;
using System.Threading.Tasks;
using HRMS.Api.Dtos;
using HRMS.Api.Models;

namespace HRMS.Api.Interfaces.Services
{
    public interface IDepartmentService
    {
        Task<IEnumerable<Department>> GetAllAsync();
        Task<Department?> GetByIdAsync(int id);
        Task AddAsync(DepartmentCreateRequest request);
        Task UpdateAsync(DepartmentUpdateRequest request);
        Task DeleteAsync(int id);
    }
}
