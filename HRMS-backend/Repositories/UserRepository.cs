using HRMS.Api.Data;
using HRMS.Api.Models;

using HRMS.Api.Interfaces.Repositories;
namespace HRMS.Api.Repositories
{
    public class UserRepository : GenericRepository<User>, IUserRepository
    {
        public UserRepository(AppDbContext context) : base(context)
        {
        }
    }
}
