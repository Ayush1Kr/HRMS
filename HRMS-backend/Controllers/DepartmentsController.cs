using HRMS.Api.Dtos;
using HRMS.Api.Models;
using HRMS.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

using HRMS.Api.Interfaces.Services;
namespace HRMS.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class DepartmentsController : ControllerBase
    {
        private readonly IDepartmentService _service;

        public DepartmentsController(IDepartmentService service)
        {
            _service = service;
        }

        [HttpGet]
        [Authorize(Policy = "Permission:ViewDepartments")]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _service.GetAllAsync());
        }

        [HttpGet("{id}")]
        [Authorize(Policy = "Permission:ViewDepartments")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) return NotFound();
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Policy = "Permission:AddDepartments")]
        public async Task<IActionResult> Create([FromBody] DepartmentCreateRequest request)
        {
            await _service.AddAsync(request);
            return Ok();
        }

        [HttpPut]
        [Authorize(Policy = "Permission:EditDepartments")]
        public async Task<IActionResult> Update([FromBody] DepartmentUpdateRequest request)
        {
            await _service.UpdateAsync(request);
            return Ok();
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "Permission:DeleteDepartments")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return Ok();
        }
    }
}
