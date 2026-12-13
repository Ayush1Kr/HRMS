using HRMS.Api.Data;
using HRMS.Api.Models;

using HRMS.Api.Interfaces.Repositories;
namespace HRMS.Api.Repositories
{
    public class DesignationRepository : GenericRepository<Designation>, IDesignationRepository
    {
        public DesignationRepository(AppDbContext context) : base(context)
        {
        }
    }
}
