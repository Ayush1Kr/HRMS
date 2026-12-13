using HRMS.Api.Data;
using HRMS.Api.Models;

using HRMS.Api.Interfaces.Repositories;
namespace HRMS.Api.Repositories
{
    public class SubdesignationRepository : GenericRepository<Subdesignation>, ISubdesignationRepository
    {
        public SubdesignationRepository(AppDbContext context) : base(context)
        {
        }
    }
}
