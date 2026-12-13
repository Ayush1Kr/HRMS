using HRMS.Api.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Interfaces.Repositories
{
    public interface IAttendanceRepository : IGenericRepository<AttendanceRecord>
    {
        Task<IEnumerable<AttendanceRecord>> GetByUserIdAsync(int userId);
        Task<AttendanceRecord?> GetByUserAndDateAsync(int userId, DateTime date);
    }
}
