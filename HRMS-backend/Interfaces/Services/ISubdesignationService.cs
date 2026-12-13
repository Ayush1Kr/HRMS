using System.Collections.Generic;
using System.Threading.Tasks;
using HRMS.Api.Dtos;
using HRMS.Api.Models;

namespace HRMS.Api.Interfaces.Services
{
    public interface ISubdesignationService
    {
        Task<IEnumerable<Subdesignation>> GetAllAsync();
        Task<Subdesignation?> GetByIdAsync(int id);
        Task AddAsync(SubdesignationCreateRequest request);
        Task UpdateAsync(SubdesignationUpdateRequest request);
        Task DeleteAsync(int id);
    }
}
