using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace HRMS.Api.Controllers
{
    [ApiController]
    [Route("api/workflow-requests")]
    [Authorize]
    public class WorkflowRequestsController : ControllerBase
    {
        private readonly IWorkflowService _service;
        private readonly IAuthorizationService _authorizationService;

        public WorkflowRequestsController(IWorkflowService service, IAuthorizationService authorizationService)
        {
            _service = service;
            _authorizationService = authorizationService;
        }

        [HttpPost]
        [Authorize(Policy = "Permission:SubmitWorkflowRequests")]
        public async Task<IActionResult> Submit([FromBody] WorkflowRequestCreateRequest request)
        {
            var userId = GetUserId();
            if (!userId.HasValue) return Unauthorized();
            return Ok(await _service.SubmitRequestAsync(request, userId.Value));
        }

        [HttpGet]
        [Authorize(Policy = "Permission:ViewOwnWorkflowRequests")]
        public async Task<IActionResult> GetAll()
        {
            var userId = GetUserId();
            if (!userId.HasValue) return Unauthorized();
            var viewAll = User.IsInRole("Admin") || (await _authorizationService.AuthorizeAsync(User, "Permission:ViewAllWorkflowRequests")).Succeeded;
            return Ok(await _service.GetRequestsAsync(userId.Value, viewAll));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var userId = GetUserId();
            if (!userId.HasValue) return Unauthorized();
            var viewAll = User.IsInRole("Admin") || (await _authorizationService.AuthorizeAsync(User, "Permission:ViewAllWorkflowRequests")).Succeeded;
            var result = await _service.GetRequestAsync(id, userId.Value, viewAll);
            return result == null ? NotFound() : Ok(result);
        }

        [HttpGet("{id:int}/history")]
        public async Task<IActionResult> History(int id)
        {
            var userId = GetUserId();
            if (!userId.HasValue) return Unauthorized();
            var viewAll = User.IsInRole("Admin") || (await _authorizationService.AuthorizeAsync(User, "Permission:ViewAllWorkflowRequests")).Succeeded;
            return Ok(await _service.GetHistoryAsync(id, userId.Value, viewAll));
        }

        private int? GetUserId()
        {
            var value = User.FindFirstValue(ClaimTypes.NameIdentifier);
            return int.TryParse(value, out var userId) ? userId : null;
        }
    }
}
