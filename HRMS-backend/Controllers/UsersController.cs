using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace HRMS.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _service;

        public UsersController(IUserService service)
        {
            _service = service;
        }

        [HttpGet]
        [Authorize(Policy = "Permission:ViewUsers")]
        public async Task<IActionResult> GetAll([FromQuery] string? search = null, [FromQuery] int? departmentId = null, [FromQuery] int? roleId = null)
        {
            return Ok(await _service.GetAllAsync(search, departmentId, roleId));
        }

        [HttpGet("{id}")]
        [Authorize(Policy = "Permission:ViewUsers")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) return NotFound();
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Policy = "Permission:AddUsers")]
        public async Task<IActionResult> Create([FromBody] UserCreateRequest request)
        {
            await _service.AddAsync(request);
            return Ok();
        }

        [HttpPut]
        [Authorize(Policy = "Permission:EditUsers")]
        public async Task<IActionResult> Update([FromBody] UserUpdateRequest request)
        {
            var updated = await _service.UpdateAsync(request);
            if (!updated) return NotFound();
            return Ok();
        }

        [HttpPatch("{id}/status")]
        [Authorize(Policy = "Permission:EditUsers")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UserStatusUpdateRequest request)
        {
            var updated = await _service.SetActiveAsync(id, request.IsActive);
            if (!updated) return NotFound();
            return Ok();
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "Permission:DeleteUsers")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted) return NotFound();
            return Ok();
        }
    }
}
