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

        public async Task<IEnumerable<LeaveResponse>> GetAllAsync()
        {
            var leaves = await _repository.GetAllAsync();
            return leaves.Select(MapToResponse);
        }

        public async Task<IEnumerable<LeaveResponse>> GetByUserIdAsync(int userId)
        {
            var leaves = await _repository.GetByUserIdAsync(userId);
            return leaves.Select(MapToResponse);
        }

        public async Task<LeaveResponse?> GetByIdAsync(int id)
        {
            var leave = await _repository.GetByIdAsync(id);
            return leave == null ? null : MapToResponse(leave);
        }

        public async Task<LeaveResponse> AddAsync(int userId, LeaveCreateRequest request)
        {
            var entity = new LeaveRequest
            {
                UserId = userId,
                LeaveType = request.LeaveType.Trim(),
                StartDate = request.StartDate.Date,
                EndDate = request.EndDate.Date < request.StartDate.Date ? request.StartDate.Date : request.EndDate.Date,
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

            entity.LeaveType = request.LeaveType.Trim();
            entity.StartDate = request.StartDate.Date;
            entity.EndDate = request.EndDate.Date < request.StartDate.Date ? request.StartDate.Date : request.EndDate.Date;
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
