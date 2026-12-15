using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace HRMS.Api.Controllers
{
    [ApiController]
    [Route("api/approvals")]
    [Authorize]
    public class WorkflowApprovalsController : ControllerBase
    {
        private readonly IWorkflowService _service;
        private readonly IAuthorizationService _authorizationService;
        private readonly IConfiguration _configuration;

        public WorkflowApprovalsController(
            IWorkflowService service,
            IAuthorizationService authorizationService,
            IConfiguration configuration)
        {
            _service = service;
            _authorizationService = authorizationService;
            _configuration = configuration;
        }

        [HttpGet("my-pending")]
        [Authorize(Policy = "Permission:ViewMyApprovals")]
        public async Task<IActionResult> GetPending()
        {
            var userId = GetUserId();
            if (!userId.HasValue) return Unauthorized();
            if (!IsMainAdmin() && !(await _authorizationService.AuthorizeAsync(User, "Permission:ViewMyApprovals")).Succeeded)
                return Forbid();
            return Ok(await _service.GetMyApprovalsAsync(userId.Value, IsMainAdmin()));
        }

        [HttpPost("tasks/{taskId:int}/action")]
        public async Task<IActionResult> Act(int taskId, [FromBody] WorkflowActionRequest request)
        {
            var userId = GetUserId();
            if (!userId.HasValue) return Unauthorized();
            var permission = request.Action switch
            {
                "Approve" => "ApproveWorkflowRequests",
                "Reject" => "RejectWorkflowRequests",
                "SendBack" => "SendBackWorkflowRequests",
                _ => string.Empty
            };
            if (string.IsNullOrEmpty(permission) ||
                (!IsMainAdmin() && !(await _authorizationService.AuthorizeAsync(User, $"Permission:{permission}")).Succeeded))
                return Forbid();
            var updated = await _service.ActOnTaskAsync(taskId, request, userId.Value, IsMainAdmin());
            return updated ? Ok() : NotFound();
        }

        private int? GetUserId()
        {
            var value = User.FindFirstValue(ClaimTypes.NameIdentifier);
            return int.TryParse(value, out var userId) ? userId : null;
        }

        private bool IsMainAdmin()
        {
            var adminUsername = _configuration["ADMIN_USERNAME"] ?? Environment.GetEnvironmentVariable("ADMIN_USERNAME");
            return User.IsInRole("Admin") &&
                   !string.IsNullOrWhiteSpace(adminUsername) &&
                   string.Equals(User.Identity?.Name, adminUsername, StringComparison.OrdinalIgnoreCase);
        }
    }
}
