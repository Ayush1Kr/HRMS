using HRMS.Api.Data;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HRMS.Api.Repositories
{
    public class LeaveRepository : GenericRepository<LeaveRequest>, ILeaveRepository
    {
        public LeaveRepository(AppDbContext context) : base(context)
        {
        }

        public override async Task<IEnumerable<LeaveRequest>> GetAllAsync()
        {
            return await _dbSet
                .Include(l => l.User)
                    .ThenInclude(u => u.Department)
                .Include(l => l.User)
                    .ThenInclude(u => u.UserRoles)
                        .ThenInclude(ur => ur.Role)
                .OrderByDescending(l => l.CreatedAt)
                .ToListAsync();
        }

        public override async Task<LeaveRequest?> GetByIdAsync(int id)
        {
            return await _dbSet
                .Include(l => l.User)
                    .ThenInclude(u => u.Department)
                .Include(l => l.User)
                    .ThenInclude(u => u.UserRoles)
                        .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(l => l.Id == id);
        }

        public async Task<IEnumerable<LeaveRequest>> GetByUserIdAsync(int userId)
        {
            return await _dbSet
                .Include(l => l.User)
                    .ThenInclude(u => u.Department)
                .Include(l => l.User)
                    .ThenInclude(u => u.UserRoles)
                        .ThenInclude(ur => ur.Role)
                .Where(l => l.UserId == userId)
                .OrderByDescending(l => l.CreatedAt)
                .ToListAsync();
        }
    }
}
