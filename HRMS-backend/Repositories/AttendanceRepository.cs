using HRMS.Api.Data;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HRMS.Api.Repositories
{
    public class AttendanceRepository : GenericRepository<AttendanceRecord>, IAttendanceRepository
    {
        public AttendanceRepository(AppDbContext context) : base(context)
        {
        }

        public override async Task<IEnumerable<AttendanceRecord>> GetAllAsync()
        {
            return await _dbSet
                .Include(a => a.User)
                    .ThenInclude(u => u.Department)
                .OrderByDescending(a => a.Date)
                .ThenBy(a => a.User.FirstName)
                .ToListAsync();
        }

        public override async Task<AttendanceRecord?> GetByIdAsync(int id)
        {
            return await _dbSet
                .Include(a => a.User)
                    .ThenInclude(u => u.Department)
                .FirstOrDefaultAsync(a => a.Id == id);
        }

        public async Task<IEnumerable<AttendanceRecord>> GetByUserIdAsync(int userId)
        {
            return await _dbSet
                .Include(a => a.User)
                    .ThenInclude(u => u.Department)
                .Where(a => a.UserId == userId)
                .OrderByDescending(a => a.Date)
                .ToListAsync();
        }

        public async Task<AttendanceRecord?> GetByUserAndDateAsync(int userId, DateTime date)
        {
            var day = date.Date;
            return await _dbSet
                .Include(a => a.User)
                    .ThenInclude(u => u.Department)
                .FirstOrDefaultAsync(a => a.UserId == userId && a.Date == day);
        }
    }
}
