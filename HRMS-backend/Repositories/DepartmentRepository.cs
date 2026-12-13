using HRMS.Api.Data;
using HRMS.Api.Models;

using HRMS.Api.Interfaces.Repositories;
namespace HRMS.Api.Repositories
{
    public class DepartmentRepository : GenericRepository<Department>, IDepartmentRepository
    {
        public DepartmentRepository(AppDbContext context) : base(context)
        {
        }
    }
}
