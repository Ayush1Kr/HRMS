using HRMS.Api.Dtos;
using HRMS.Api.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Interfaces.Services
{
    public interface ISubdesignationService
    {
        Task<IEnumerable<Subdesignation>> GetAllAsync();
        Task<Subdesignation?> GetByIdAsync(int id);
        Task AddAsync(SubdesignationCreateRequest request);
        Task<bool> UpdateAsync(SubdesignationUpdateRequest request);
        Task<bool> DeleteAsync(int id);
    }
}
