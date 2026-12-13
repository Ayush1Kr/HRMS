using HRMS.Api.Data;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Repositories
{
    public class DesignationRepository : GenericRepository<Designation>, IDesignationRepository
    {
        public DesignationRepository(AppDbContext context) : base(context)
        {
        }

        public override async Task<IEnumerable<Designation>> GetAllAsync()
        {
            return await _dbSet
                .Include(d => d.Department)
                .ToListAsync();
        }

        public override async Task<Designation?> GetByIdAsync(int id)
        {
            return await _dbSet
                .Include(d => d.Department)
                .FirstOrDefaultAsync(d => d.Id == id);
        }
    }
}
