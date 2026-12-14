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
    public class AttendanceController : ControllerBase
    {
        private readonly IAttendanceService _service;
        private readonly IAuthorizationService _authorizationService;

        public AttendanceController(IAttendanceService service, IAuthorizationService authorizationService)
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

        private int? GetCurrentUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(idClaim, out int id) ? id : null;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            if (IsAdminOrHr() || await HasPermissionAsync("ViewAttendance"))
            {
                return Ok(await _service.GetAllAsync());
            }

            var userId = GetCurrentUserId();
            if (!userId.HasValue) return Ok(Array.Empty<AttendanceResponse>());

            return Ok(await _service.GetByUserIdAsync(userId.Value));
        }

        [HttpPost("check-in")]
        public async Task<IActionResult> CheckIn()
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return BadRequest(new { message = "Check-in is available for employee accounts." });
            }

            var record = await _service.CheckInAsync(userId.Value);
            return Ok(record);
        }

        [HttpPost("check-out")]
        public async Task<IActionResult> CheckOut()
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return BadRequest(new { message = "Check-out is available for employee accounts." });
            }

            var record = await _service.CheckOutAsync(userId.Value);
            if (record == null)
            {
                return BadRequest(new { message = "You need to check in first today." });
            }

            return Ok(record);
        }

        [HttpPost]
        [Authorize(Policy = "Permission:AddAttendance")]
        public async Task<IActionResult> Create([FromBody] AttendanceCreateRequest request)
        {
            var record = await _service.AddOrUpdateForDateAsync(request);
            return Ok(record);
        }

        [HttpPut]
        [Authorize(Policy = "Permission:EditAttendance")]
        public async Task<IActionResult> Update([FromBody] AttendanceUpdateRequest request)
        {
            var updated = await _service.UpdateAsync(request);
            if (!updated) return NotFound();
            return Ok();
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "Permission:DeleteAttendance")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted) return NotFound();
            return Ok();
        }
    }
}
