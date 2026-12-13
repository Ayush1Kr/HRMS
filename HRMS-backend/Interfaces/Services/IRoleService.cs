using HRMS.Api.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Interfaces.Services
{
    public interface IRoleService
    {
        Task<IEnumerable<RoleResponse>> GetAllAsync();
        Task<RoleResponse?> GetByIdAsync(int id);
        Task AddAsync(RoleCreateRequest request);
        Task<bool> UpdateAsync(RoleUpdateRequest request);
        Task<bool> UpdatePermissionsAsync(int roleId, List<int> permissionIds);
        Task<bool> DeleteAsync(int id);
    }
}
