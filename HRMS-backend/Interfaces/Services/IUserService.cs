using HRMS.Api.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Interfaces.Services
{
    public interface IUserService
    {
        Task<IEnumerable<UserResponse>> GetAllAsync();
        Task<UserResponse?> GetByIdAsync(int id);
        Task AddAsync(UserCreateRequest request);
        Task<bool> UpdateAsync(UserUpdateRequest request);
        Task<bool> DeleteAsync(int id);
    }
}
