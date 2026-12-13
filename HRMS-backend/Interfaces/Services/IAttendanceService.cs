using HRMS.Api.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Interfaces.Services
{
    public interface IAttendanceService
    {
        Task<IEnumerable<AttendanceResponse>> GetAllAsync();
        Task<IEnumerable<AttendanceResponse>> GetByUserIdAsync(int userId);
        Task<AttendanceResponse?> GetByIdAsync(int id);
        Task<AttendanceResponse> CheckInAsync(int userId);
        Task<AttendanceResponse?> CheckOutAsync(int userId);
        Task<AttendanceResponse> AddOrUpdateForDateAsync(AttendanceCreateRequest request);
        Task<bool> UpdateAsync(AttendanceUpdateRequest request);
        Task<bool> DeleteAsync(int id);
    }
}
