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
    public class AttendanceService : IAttendanceService
    {
        private readonly IAttendanceRepository _repository;

        public AttendanceService(IAttendanceRepository repository)
        {
            _repository = repository;
        }

        private static double? ComputeWorkedHours(DateTime? checkIn, DateTime? checkOut)
        {
            if (!checkIn.HasValue || !checkOut.HasValue) return null;
            var diff = checkOut.Value - checkIn.Value;
            if (diff.TotalMinutes < 0) return null;
            return Math.Round(diff.TotalHours, 2);
        }

        private static AttendanceResponse MapToResponse(AttendanceRecord record) => new()
        {
            Id = record.Id,
            UserId = record.UserId,
            Username = record.User?.Username ?? string.Empty,
            EmployeeName = record.User != null ? $"{record.User.FirstName} {record.User.LastName}".Trim() : "Unknown",
            DepartmentName = record.User?.Department?.Name,
            Date = record.Date,
            CheckInTime = record.CheckInTime,
            CheckOutTime = record.CheckOutTime,
            WorkedHours = ComputeWorkedHours(record.CheckInTime, record.CheckOutTime),
            Status = record.Status,
            Notes = record.Notes
        };

        public async Task<IEnumerable<AttendanceResponse>> GetAllAsync()
        {
            var records = await _repository.GetAllAsync();
            return records.Select(MapToResponse);
        }

        public async Task<IEnumerable<AttendanceResponse>> GetByUserIdAsync(int userId)
        {
            var records = await _repository.GetByUserIdAsync(userId);
            return records.Select(MapToResponse);
        }

        public async Task<AttendanceResponse?> GetByIdAsync(int id)
        {
            var record = await _repository.GetByIdAsync(id);
            return record == null ? null : MapToResponse(record);
        }

        public async Task<AttendanceResponse> CheckInAsync(int userId)
        {
            var today = DateTime.UtcNow.Date;
            var existing = await _repository.GetByUserAndDateAsync(userId, today);
            if (existing != null)
            {
                if (!existing.CheckInTime.HasValue)
                {
                    existing.CheckInTime = DateTime.UtcNow;
                    existing.Status = "Present";
                    await _repository.UpdateAsync(existing);
                }
                return MapToResponse(existing);
            }

            var entity = new AttendanceRecord
            {
                UserId = userId,
                Date = today,
                CheckInTime = DateTime.UtcNow,
                Status = "Present"
            };
            await _repository.AddAsync(entity);
            var created = await _repository.GetByIdAsync(entity.Id);
            return MapToResponse(created ?? entity);
        }

        public async Task<AttendanceResponse?> CheckOutAsync(int userId)
        {
            var today = DateTime.UtcNow.Date;
            var existing = await _repository.GetByUserAndDateAsync(userId, today);
            if (existing == null) return null;

            existing.CheckOutTime = DateTime.UtcNow;
            await _repository.UpdateAsync(existing);
            return MapToResponse(existing);
        }

        public async Task<AttendanceResponse> AddOrUpdateForDateAsync(AttendanceCreateRequest request)
        {
            var day = request.Date.Date;
            var existing = await _repository.GetByUserAndDateAsync(request.UserId, day);
            if (existing != null)
            {
                existing.CheckInTime = request.CheckInTime;
                existing.CheckOutTime = request.CheckOutTime;
                existing.Status = request.Status.Trim();
                existing.Notes = request.Notes?.Trim();
                await _repository.UpdateAsync(existing);
                return MapToResponse(existing);
            }

            var entity = new AttendanceRecord
            {
                UserId = request.UserId,
                Date = day,
                CheckInTime = request.CheckInTime,
                CheckOutTime = request.CheckOutTime,
                Status = request.Status.Trim(),
                Notes = request.Notes?.Trim()
            };
            await _repository.AddAsync(entity);
            var created = await _repository.GetByIdAsync(entity.Id);
            return MapToResponse(created ?? entity);
        }

        public async Task<bool> UpdateAsync(AttendanceUpdateRequest request)
        {
            var entity = await _repository.GetByIdAsync(request.Id);
            if (entity == null) return false;

            entity.Date = request.Date.Date;
            entity.CheckInTime = request.CheckInTime;
            entity.CheckOutTime = request.CheckOutTime;
            entity.Status = request.Status.Trim();
            entity.Notes = request.Notes?.Trim();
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
