using HRMS.Api.Dtos;
using HRMS.Api.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Interfaces.Services
{
    public interface IPermissionService
    {
        Task<IEnumerable<Permission>> GetAllAsync();
        Task<Permission?> GetByIdAsync(int id);
        Task AddAsync(PermissionCreateRequest request);
        Task<bool> UpdateAsync(PermissionUpdateRequest request);
        Task<bool> DeleteAsync(int id);
    }
}
