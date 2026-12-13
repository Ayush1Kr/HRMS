using HRMS.Api.Data;
using HRMS.Api.Models;

using HRMS.Api.Interfaces.Repositories;
namespace HRMS.Api.Repositories
{
    public class RoleRepository : GenericRepository<Role>, IRoleRepository
    {
        public RoleRepository(AppDbContext context) : base(context)
        {
        }
    }
}
