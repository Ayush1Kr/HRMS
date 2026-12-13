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
    public class PermissionsController : ControllerBase
    {
        private readonly IPermissionService _service;

        public PermissionsController(IPermissionService service)
        {
            _service = service;
        }

        [HttpGet]
        [Authorize(Policy = "Permission:ViewPermissions")]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _service.GetAllAsync());
        }

        [HttpGet("{id}")]
        [Authorize(Policy = "Permission:ViewPermissions")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) return NotFound();
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Policy = "Permission:AddPermissions")]
        public async Task<IActionResult> Create([FromBody] PermissionCreateRequest request)
        {
            await _service.AddAsync(request);
            return Ok();
        }

        [HttpPut]
        [Authorize(Policy = "Permission:EditPermissions")]
        public async Task<IActionResult> Update([FromBody] PermissionUpdateRequest request)
        {
            await _service.UpdateAsync(request);
            return Ok();
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "Permission:DeletePermissions")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return Ok();
        }
    }
}
