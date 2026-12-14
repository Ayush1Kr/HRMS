using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace HRMS.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class LeavesController : ControllerBase
    {
        private readonly ILeaveService _service;
        private readonly IAuthorizationService _authorizationService;

        public LeavesController(ILeaveService service, IAuthorizationService authorizationService)
        {
            _service = service;
            _authorizationService = authorizationService;
        }

        private async Task<bool> HasPermissionAsync(string permission)
        {
            var result = await _authorizationService.AuthorizeAsync(User, $"Permission:{permission}");
            return result.Succeeded;
        }

        private bool IsAdminOrHr()
        {
            var roles = User.FindAll(ClaimTypes.Role).Select(c => c.Value);
            return roles.Any(r =>
                r.Equals("Admin", StringComparison.OrdinalIgnoreCase) ||
                r.Equals("hr", StringComparison.OrdinalIgnoreCase));
        }

        private bool IsAdmin()
        {
            return User.FindAll(ClaimTypes.Role)
                .Any(c => c.Value.Equals("Admin", StringComparison.OrdinalIgnoreCase));
        }

        private int? GetCurrentUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(idClaim, out int id) ? id : null;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? status = null)
        {
            if (IsAdminOrHr() || await HasPermissionAsync("ViewLeaves"))
            {
                return Ok(await _service.GetAllAsync(status));
            }

            var userId = GetCurrentUserId();
            if (!userId.HasValue) return Ok(Array.Empty<LeaveResponse>());

            return Ok(await _service.GetByUserIdAsync(userId.Value, status));
        }

        [HttpGet("balance")]
        public async Task<IActionResult> GetBalance([FromQuery] int? userId = null, [FromQuery] int? year = null)
        {
            var targetYear = year ?? DateTime.UtcNow.Year;
            var currentUserId = GetCurrentUserId();
            var canViewAll = IsAdminOrHr() || await HasPermissionAsync("ViewLeaves");
            int? targetUserId = canViewAll && userId.HasValue ? userId : currentUserId;

            if (!targetUserId.HasValue)
            {
                return Ok(Array.Empty<LeaveBalanceDto>());
            }

            return Ok(await _service.GetBalanceAsync(targetUserId.Value, targetYear));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var leave = await _service.GetByIdAsync(id);
            if (leave == null) return NotFound();

            if (!IsAdminOrHr() && !await HasPermissionAsync("ViewLeaves") && leave.UserId != GetCurrentUserId())
            {
                return Forbid();
            }

            return Ok(leave);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] LeaveCreateRequest request)
        {
            var currentUserId = GetCurrentUserId();
            int targetUserId;
            var canAddForOthers = IsAdminOrHr() || await HasPermissionAsync("AddLeaves");

            if (canAddForOthers && request.UserId.HasValue && request.UserId.Value > 0)
            {
                targetUserId = request.UserId.Value;
            }
            else if (currentUserId.HasValue)
            {
                targetUserId = currentUserId.Value;
            }
            else
            {
                return BadRequest(new { message = "Please select an employee for this leave request." });
            }

            var created = await _service.AddAsync(targetUserId, request);
            return Ok(created);
        }

        [HttpPut]
        public async Task<IActionResult> Update([FromBody] LeaveUpdateRequest request)
        {
            var existing = await _service.GetByIdAsync(request.Id);
            if (existing == null) return NotFound();

            var canEditOthers = IsAdminOrHr() || await HasPermissionAsync("EditLeaves");
            if (!canEditOthers)
            {
                if (existing.UserId != GetCurrentUserId()) return Forbid();
                if (!existing.Status.Equals("Pending", StringComparison.OrdinalIgnoreCase))
                {
                    return BadRequest(new { message = "Only pending leave requests can be edited." });
                }
            }

            var updated = await _service.UpdateAsync(request);
            if (!updated) return NotFound();
            return Ok();
        }

        [HttpPut("{id}/status")]
        [Authorize(Policy = "Permission:ApproveLeaves")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] LeaveStatusUpdateRequest request)
        {
            var allowed = new[] { "Pending", "Approved", "Rejected" };
            if (!allowed.Contains(request.Status, StringComparer.OrdinalIgnoreCase))
            {
                return BadRequest(new { message = "Status must be Pending, Approved, or Rejected." });
            }

            var reviewer = User.Identity?.Name ?? "System";
            var updated = await _service.UpdateStatusAsync(id, request, reviewer);
            if (!updated) return NotFound();
            return Ok();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var existing = await _service.GetByIdAsync(id);
            if (existing == null) return NotFound();

            var canDeleteAny = IsAdmin() || await HasPermissionAsync("DeleteLeaves");
            if (!canDeleteAny)
            {
                if (existing.UserId != GetCurrentUserId() || !existing.Status.Equals("Pending", StringComparison.OrdinalIgnoreCase))
                {
                    return Forbid();
                }
            }

            var deleted = await _service.DeleteAsync(id);
            if (!deleted) return NotFound();
            return Ok();
        }
    }
}
