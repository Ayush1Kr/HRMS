using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Threading.Tasks;

namespace HRMS.Api.Controllers
{
    [ApiController]
    [Route("api/workflows")]
    [Authorize(Roles = "Admin")]
    public class WorkflowDefinitionsController : ControllerBase
    {
        private readonly IWorkflowService _service;

        public WorkflowDefinitionsController(IWorkflowService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _service.GetDefinitionsAsync());

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetDefinitionAsync(id);
            return result == null ? NotFound() : Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] WorkflowDefinitionCreateRequest request)
        {
            var userId = GetUserId();
            if (!userId.HasValue) return Unauthorized();
            return Ok(await _service.CreateDefinitionAsync(request, userId.Value));
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] WorkflowDefinitionCreateRequest request)
        {
            var updated = await _service.UpdateDefinitionAsync(new WorkflowDefinitionUpdateRequest
            {
                Id = id,
                Name = request.Name,
                RequestType = request.RequestType,
                Description = request.Description,
                IsActive = request.IsActive,
                Stages = request.Stages,
                Conditions = request.Conditions
            });
            return updated ? Ok() : NotFound();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id) => (await _service.DeleteDefinitionAsync(id)) ? Ok() : NotFound();

        private int? GetUserId()
        {
            var value = User.FindFirstValue(ClaimTypes.NameIdentifier);
            return int.TryParse(value, out var userId) ? userId : null;
        }
    }
}
