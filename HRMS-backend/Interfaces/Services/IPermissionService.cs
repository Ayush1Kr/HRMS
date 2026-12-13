using System.Collections.Generic;
using System.Threading.Tasks;
using HRMS.Api.Dtos;
using HRMS.Api.Models;

namespace HRMS.Api.Interfaces.Services
{
    public interface IPermissionService
    {
        Task<IEnumerable<Permission>> GetAllAsync();
        Task<Permission?> GetByIdAsync(int id);
        Task AddAsync(PermissionCreateRequest request);
        Task UpdateAsync(PermissionUpdateRequest request);
        Task DeleteAsync(int id);
    }
}
