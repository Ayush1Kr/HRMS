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
    public class DesignationsController : ControllerBase
    {
        private readonly IDesignationService _service;

        public DesignationsController(IDesignationService service)
        {
            _service = service;
        }

        [HttpGet]
        [Authorize(Policy = "Permission:ViewDesignations")]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _service.GetAllAsync());
        }

        [HttpGet("{id}")]
        [Authorize(Policy = "Permission:ViewDesignations")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) return NotFound();
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Policy = "Permission:AddDesignations")]
        public async Task<IActionResult> Create([FromBody] DesignationCreateRequest request)
        {
            await _service.AddAsync(request);
            return Ok();
        }

        [HttpPut]
        [Authorize(Policy = "Permission:EditDesignations")]
        public async Task<IActionResult> Update([FromBody] DesignationUpdateRequest request)
        {
            var updated = await _service.UpdateAsync(request);
            if (!updated) return NotFound();
            return Ok();
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "Permission:DeleteDesignations")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted) return NotFound();
            return Ok();
        }
    }
}
