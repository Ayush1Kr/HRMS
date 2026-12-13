using HRMS.Api.Data;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Repositories
{
    public class SubdesignationRepository : GenericRepository<Subdesignation>, ISubdesignationRepository
    {
        public SubdesignationRepository(AppDbContext context) : base(context)
        {
        }

        public override async Task<IEnumerable<Subdesignation>> GetAllAsync()
        {
            return await _dbSet
                .Include(s => s.Designation)
                .ToListAsync();
        }

        public override async Task<Subdesignation?> GetByIdAsync(int id)
        {
            return await _dbSet
                .Include(s => s.Designation)
                .FirstOrDefaultAsync(s => s.Id == id);
        }
    }
}
