using System.Collections.Generic;
using System.Threading.Tasks;
using HRMS.Api.Dtos;
using HRMS.Api.Models;

namespace HRMS.Api.Interfaces.Services
{
    public interface IRoleService
    {
        Task<IEnumerable<Role>> GetAllAsync();
        Task<Role?> GetByIdAsync(int id);
        Task AddAsync(RoleCreateRequest request);
        Task UpdateAsync(RoleUpdateRequest request);
        Task DeleteAsync(int id);
    }
}
