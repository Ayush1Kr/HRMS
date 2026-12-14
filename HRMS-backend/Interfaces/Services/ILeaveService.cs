using HRMS.Api.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Interfaces.Services
{
    public interface ILeaveService
    {
        Task<IEnumerable<LeaveResponse>> GetAllAsync(string? status = null);
        Task<IEnumerable<LeaveResponse>> GetByUserIdAsync(int userId, string? status = null);
        Task<LeaveResponse?> GetByIdAsync(int id);
        Task<IEnumerable<LeaveBalanceDto>> GetBalanceAsync(int userId, int year);
        Task<LeaveResponse> AddAsync(int userId, LeaveCreateRequest request);
        Task<bool> UpdateAsync(LeaveUpdateRequest request);
        Task<bool> UpdateStatusAsync(int id, LeaveStatusUpdateRequest request, string reviewedBy);
        Task<bool> DeleteAsync(int id);
    }
}
