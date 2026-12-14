using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Interfaces.Services;
using HRMS.Api.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HRMS.Api.Services
{
    public class LeaveService : ILeaveService
    {
        private readonly ILeaveRepository _repository;

        private static readonly Dictionary<string, int> DefaultQuotas = new(StringComparer.OrdinalIgnoreCase)
        {
            ["Annual"] = 18,
            ["Sick"] = 10,
            ["Casual"] = 7,
            ["Unpaid"] = 30
        };

        public LeaveService(ILeaveRepository repository)
        {
            _repository = repository;
        }

        private static LeaveResponse MapToResponse(LeaveRequest leave)
        {
            var days = Math.Max(1, (leave.EndDate.Date - leave.StartDate.Date).Days + 1);
            var employeeName = leave.User != null
                ? $"{leave.User.FirstName} {leave.User.LastName}".Trim()
                : "Unknown";
            var roleName = leave.User?.UserRoles.FirstOrDefault()?.Role?.Name;

            return new LeaveResponse
            {
                Id = leave.Id,
                UserId = leave.UserId,
                Username = leave.User?.Username ?? string.Empty,
                EmployeeName = employeeName,
                DepartmentName = leave.User?.Department?.Name,
                RoleName = roleName,
                LeaveType = leave.LeaveType,
                StartDate = leave.StartDate,
                EndDate = leave.EndDate,
                TotalDays = days,
                Reason = leave.Reason,
                Status = leave.Status,
                ReviewerRemarks = leave.ReviewerRemarks,
                ReviewedBy = leave.ReviewedBy,
                CreatedAt = leave.CreatedAt
            };
        }

        public async Task<IEnumerable<LeaveResponse>> GetAllAsync(string? status = null)
        {
            var leaves = await _repository.GetAllAsync();
            if (!string.IsNullOrWhiteSpace(status))
            {
                leaves = leaves.Where(l => l.Status.Equals(status.Trim(), StringComparison.OrdinalIgnoreCase));
            }
            return leaves.Select(MapToResponse);
        }

        public async Task<IEnumerable<LeaveResponse>> GetByUserIdAsync(int userId, string? status = null)
        {
            var leaves = await _repository.GetByUserIdAsync(userId);
            if (!string.IsNullOrWhiteSpace(status))
            {
                leaves = leaves.Where(l => l.Status.Equals(status.Trim(), StringComparison.OrdinalIgnoreCase));
            }
            return leaves.Select(MapToResponse);
        }

        public async Task<LeaveResponse?> GetByIdAsync(int id)
        {
            var leave = await _repository.GetByIdAsync(id);
            return leave == null ? null : MapToResponse(leave);
        }

        public async Task<IEnumerable<LeaveBalanceDto>> GetBalanceAsync(int userId, int year)
        {
            var leaves = await _repository.GetByUserIdAsync(userId);
            var activeInYear = leaves
                .Where(l => l.StartDate.Year == year && !l.Status.Equals("Rejected", StringComparison.OrdinalIgnoreCase))
                .ToList();

            return DefaultQuotas.Select(kvp =>
            {
                var used = activeInYear
                    .Where(l => l.LeaveType.Equals(kvp.Key, StringComparison.OrdinalIgnoreCase))
                    .Sum(l => Math.Max(1, (l.EndDate.Date - l.StartDate.Date).Days + 1));

                return new LeaveBalanceDto
                {
                    LeaveType = kvp.Key,
                    AllocatedDays = kvp.Value,
                    UsedDays = used,
                    RemainingDays = Math.Max(0, kvp.Value - used)
                };
            });
        }

        private async Task EnsureNoOverlapAsync(int userId, DateTime start, DateTime end, int? excludeLeaveId = null)
        {
            var existing = await _repository.GetByUserIdAsync(userId);
            var overlap = existing.Any(l =>
                l.Id != excludeLeaveId &&
                !l.Status.Equals("Rejected", StringComparison.OrdinalIgnoreCase) &&
                l.StartDate.Date <= end.Date &&
                l.EndDate.Date >= start.Date);

            if (overlap)
            {
                throw new InvalidOperationException("This employee already has a pending or approved leave overlapping these dates.");
            }
        }

        public async Task<LeaveResponse> AddAsync(int userId, LeaveCreateRequest request)
        {
            var start = request.StartDate.Date;
            var end = request.EndDate.Date < start ? start : request.EndDate.Date;

            await EnsureNoOverlapAsync(userId, start, end);

            var entity = new LeaveRequest
            {
                UserId = userId,
                LeaveType = request.LeaveType.Trim(),
                StartDate = start,
                EndDate = end,
                Reason = request.Reason.Trim(),
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };
            await _repository.AddAsync(entity);
            var created = await _repository.GetByIdAsync(entity.Id);
            return MapToResponse(created ?? entity);
        }

        public async Task<bool> UpdateAsync(LeaveUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity == null) return false;

            var start = request.StartDate.Date;
            var end = request.EndDate.Date < start ? start : request.EndDate.Date;

            await EnsureNoOverlapAsync(entity.UserId, start, end, entity.Id);

            entity.LeaveType = request.LeaveType.Trim();
            entity.StartDate = start;
            entity.EndDate = end;
            entity.Reason = request.Reason.Trim();
            await _repository.UpdateAsync(entity);
            return true;
        }

        public async Task<bool> UpdateStatusAsync(int id, LeaveStatusUpdateRequest request, string reviewedBy)
        {
            var entity = await _repository.GetByIdAsync(id);
            if (entity == null) return false;

            entity.Status = request.Status.Trim();
            entity.ReviewerRemarks = request.ReviewerRemarks?.Trim();
            entity.ReviewedBy = reviewedBy;
            await _repository.UpdateAsync(entity);
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var entity = await _repository.GetByIdAsync(id);
            if (entity == null) return false;
            await _repository.DeleteAsync(id);
            return true;
        }
    }
}
