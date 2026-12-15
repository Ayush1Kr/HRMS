using HRMS.Api.Data;
using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Services;
using HRMS.Api.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;

namespace HRMS.Api.Services
{
    public class WorkflowService : IWorkflowService
    {
        private readonly AppDbContext _context;

        public WorkflowService(AppDbContext context)
        {
            _context = context;
        }

        private IQueryable<WorkflowDefinition> DefinitionQuery() =>
            _context.WorkflowDefinitions
                .Include(w => w.Stages).ThenInclude(s => s.ApproverRole)
                .Include(w => w.Stages).ThenInclude(s => s.ApproverUser)
                .Include(w => w.Conditions);

        private static WorkflowDefinitionResponse MapDefinition(WorkflowDefinition definition) => new()
        {
            Id = definition.Id,
            Name = definition.Name,
            RequestType = definition.RequestType,
            Description = definition.Description,
            IsActive = definition.IsActive,
            Version = definition.Version,
            Stages = definition.Stages.OrderBy(s => s.Order).Select(s => new WorkflowStageResponse
            {
                Id = s.Id,
                Name = s.Name,
                Order = s.Order,
                ApproverType = s.ApproverType,
                ApproverRoleId = s.ApproverRoleId,
                ApproverRoleName = s.ApproverRole?.Name,
                ApproverUserId = s.ApproverUserId,
                ApproverUserName = s.ApproverUser?.Username,
                SlaHours = s.SlaHours,
                IsRequired = s.IsRequired
            }).ToList(),
            Conditions = definition.Conditions.Select(c => new WorkflowConditionResponse
            {
                Id = c.Id,
                FieldName = c.FieldName,
                Operator = c.Operator,
                Value = c.Value
            }).ToList()
        };

        private static WorkflowRequestResponse MapRequest(WorkflowRequest request) => new()
        {
            Id = request.Id,
            RequestType = request.RequestType,
            Title = request.Title,
            Description = request.Description,
            Amount = request.Amount,
            Status = request.Status,
            CurrentStageOrder = request.CurrentStageOrder,
            RequestedByUserId = request.RequestedByUserId,
            RequestedByUsername = request.RequestedByUser?.Username ?? string.Empty,
            CreatedAt = request.CreatedAt,
            CompletedAt = request.CompletedAt,
            Tasks = request.Tasks.OrderBy(t => t.WorkflowStage.Order).Select(t => new WorkflowTaskResponse
            {
                Id = t.Id,
                StageName = t.WorkflowStage.Name,
                ApproverRoleId = t.WorkflowStage.ApproverRoleId,
                ApproverRoleName = t.WorkflowStage.ApproverRole?.Name,
                ApproverUserId = t.WorkflowStage.ApproverUserId,
                ApproverUserName = t.WorkflowStage.ApproverUser?.Username,
                Status = t.Status,
                DueAt = t.DueAt,
                CompletedAt = t.CompletedAt,
                IsEscalated = t.EscalatedAt.HasValue
            }).ToList()
        };

        public async Task<IEnumerable<WorkflowDefinitionResponse>> GetDefinitionsAsync()
        {
            var definitions = await DefinitionQuery().OrderBy(w => w.Name).ToListAsync();
            return definitions.Select(MapDefinition);
        }

        public async Task<WorkflowDefinitionResponse?> GetDefinitionAsync(int id)
        {
            var definition = await DefinitionQuery().FirstOrDefaultAsync(w => w.Id == id);
            return definition == null ? null : MapDefinition(definition);
        }

        public async Task<WorkflowDefinitionResponse> CreateDefinitionAsync(WorkflowDefinitionCreateRequest request, int createdByUserId)
        {
            ValidateDefinition(request);
            var definition = BuildDefinition(request, createdByUserId);
            await _context.WorkflowDefinitions.AddAsync(definition);
            await _context.SaveChangesAsync();
            return MapDefinition(await DefinitionQuery().FirstAsync(w => w.Id == definition.Id));
        }

        public async Task<bool> UpdateDefinitionAsync(WorkflowDefinitionUpdateRequest request)
        {
            ValidateDefinition(request);
            var definition = await _context.WorkflowDefinitions
                .Include(w => w.Stages)
                .Include(w => w.Conditions)
                .FirstOrDefaultAsync(w => w.Id == request.Id);
            if (definition == null) return false;
            if (await _context.WorkflowRequests.AnyAsync(r => r.WorkflowDefinitionId == request.Id && r.Status == "Pending"))
                throw new InvalidOperationException("A workflow with pending requests cannot be changed.");

            definition.Name = request.Name.Trim();
            definition.RequestType = request.RequestType.Trim();
            definition.Description = request.Description?.Trim() ?? string.Empty;
            definition.IsActive = request.IsActive;
            definition.Version++;
            definition.UpdatedAt = DateTime.UtcNow;
            _context.WorkflowStages.RemoveRange(definition.Stages);
            _context.WorkflowConditions.RemoveRange(definition.Conditions);
            definition.Stages = request.Stages.Select(stage =>
            {
                var entity = ToStage(stage);
                entity.WorkflowDefinitionId = request.Id;
                return entity;
            }).ToList();
            definition.Conditions = request.Conditions.Select(ToCondition).ToList();
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteDefinitionAsync(int id)
        {
            var definition = await _context.WorkflowDefinitions.FindAsync(id);
            if (definition == null) return false;
            if (await _context.WorkflowRequests.AnyAsync(r => r.WorkflowDefinitionId == id))
                throw new InvalidOperationException("A workflow used by requests cannot be deleted. Deactivate it instead.");
            _context.WorkflowDefinitions.Remove(definition);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<WorkflowRequestResponse> SubmitRequestAsync(WorkflowRequestCreateRequest request, int userId)
        {
            var definitions = await DefinitionQuery()
                .Where(w => w.IsActive && w.RequestType.ToLower() == request.RequestType.Trim().ToLower())
                .ToListAsync();
            var definition = definitions.FirstOrDefault(w => ConditionsMatch(w, request));
            if (definition == null) throw new InvalidOperationException("No active workflow matches this request type and conditions.");

            var firstStage = definition.Stages.OrderBy(s => s.Order).FirstOrDefault();
            if (firstStage == null) throw new InvalidOperationException("The selected workflow has no approval stages.");
            ValidateStageAssignment(firstStage.ApproverType, firstStage.ApproverRoleId, firstStage.ApproverUserId);

            var entity = new WorkflowRequest
            {
                WorkflowDefinitionId = definition.Id,
                RequestedByUserId = userId,
                RequestType = request.RequestType.Trim(),
                Title = request.Title.Trim(),
                Description = request.Description.Trim(),
                Amount = request.Amount,
                DepartmentId = request.DepartmentId,
                CurrentStageOrder = firstStage.Order,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            entity.Tasks.Add(CreateTask(firstStage));
            await _context.WorkflowRequests.AddAsync(entity);
            await _context.SaveChangesAsync();
            return MapRequest(await RequestQuery().FirstAsync(r => r.Id == entity.Id));
        }

        private IQueryable<WorkflowRequest> RequestQuery() =>
            _context.WorkflowRequests
                .Include(r => r.RequestedByUser)
                .Include(r => r.Tasks).ThenInclude(t => t.WorkflowStage).ThenInclude(s => s.ApproverRole)
                .Include(r => r.Tasks).ThenInclude(t => t.WorkflowStage).ThenInclude(s => s.ApproverUser);

        public async Task<IEnumerable<WorkflowRequestResponse>> GetRequestsAsync(int userId, bool viewAll)
        {
            var query = RequestQuery();
            if (!viewAll) query = query.Where(r => r.RequestedByUserId == userId);
            var requests = await query.OrderByDescending(r => r.CreatedAt).ToListAsync();
            return requests.Select(MapRequest);
        }

        public async Task<IEnumerable<WorkflowRequestResponse>> GetMyApprovalsAsync(int userId, bool viewAll = false)
        {
            if (viewAll)
            {
                var allRequests = await RequestQuery()
                    .Where(r => r.Tasks.Any(t => t.Status == "Pending"))
                    .OrderByDescending(r => r.CreatedAt)
                    .ToListAsync();
                return allRequests.Select(MapRequest);
            }

            var roleIds = await _context.UserRoles.Where(ur => ur.UserId == userId).Select(ur => ur.RoleId).ToListAsync();
            var requests = await RequestQuery()
                .Where(r => r.Tasks.Any(t => t.Status == "Pending" &&
                    (t.AssignedToUserId == userId || (t.AssignedToRoleId.HasValue && roleIds.Contains(t.AssignedToRoleId.Value)))))
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();
            return requests.Select(MapRequest);
        }

        public async Task<WorkflowRequestResponse?> GetRequestAsync(int id, int userId, bool viewAll)
        {
            var request = await RequestQuery().FirstOrDefaultAsync(r => r.Id == id);
            if (request == null || (!viewAll && request.RequestedByUserId != userId && !await IsApproverAsync(request, userId))) return null;
            return MapRequest(request);
        }

        public async Task<bool> ActOnTaskAsync(int taskId, WorkflowActionRequest request, int userId, bool isMainAdmin = false)
        {
            var task = await _context.WorkflowTasks
                .Include(t => t.WorkflowRequest).ThenInclude(r => r.WorkflowDefinition).ThenInclude(w => w.Stages)
                .Include(t => t.WorkflowStage)
                .FirstOrDefaultAsync(t => t.Id == taskId);
            if (task == null) return false;
            if (task.Status != "Pending") throw new InvalidOperationException("This approval task is no longer pending.");
            if (!isMainAdmin && !await IsAssignedAsync(task, userId))
                throw new UnauthorizedAccessException("You are not assigned to this approval task.");

            var action = request.Action.Trim();
            if (action is "Reject" or "SendBack" && string.IsNullOrWhiteSpace(request.Comments))
                throw new ArgumentException("Comments are required when rejecting or sending back a request.");

            task.Status = action == "Approve" ? "Approved" : action == "Reject" ? "Rejected" : "SentBack";
            task.CompletedAt = DateTime.UtcNow;
            _context.WorkflowActions.Add(new WorkflowAction
            {
                WorkflowRequestId = task.WorkflowRequestId,
                WorkflowTaskId = task.Id,
                PerformedByUserId = userId,
                Action = action,
                Comments = request.Comments?.Trim() ?? string.Empty
            });

            var workflowRequest = task.WorkflowRequest;
            if (action == "Approve")
            {
                var nextStage = workflowRequest.WorkflowDefinition.Stages.OrderBy(s => s.Order).FirstOrDefault(s => s.Order > task.WorkflowStage.Order);
                if (nextStage == null)
                {
                    workflowRequest.Status = "Completed";
                    workflowRequest.CompletedAt = DateTime.UtcNow;
                }
                else
                {
                    ValidateStageAssignment(nextStage.ApproverType, nextStage.ApproverRoleId, nextStage.ApproverUserId);
                    workflowRequest.CurrentStageOrder = nextStage.Order;
                    workflowRequest.Status = "Pending";
                    workflowRequest.Tasks.Add(CreateTask(nextStage));
                }
            }
            else
            {
                workflowRequest.Status = action == "Reject" ? "Rejected" : "SentBack";
                workflowRequest.CompletedAt = action == "Reject" ? DateTime.UtcNow : null;
            }
            workflowRequest.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<WorkflowActionResponse>> GetHistoryAsync(int requestId, int userId, bool viewAll)
        {
            var request = await _context.WorkflowRequests
                .Include(r => r.Tasks)
                .FirstOrDefaultAsync(r => r.Id == requestId);
            if (request == null || (!viewAll && request.RequestedByUserId != userId && !await IsApproverAsync(request, userId))) return Array.Empty<WorkflowActionResponse>();
            return await _context.WorkflowActions.Where(a => a.WorkflowRequestId == requestId)
                .Include(a => a.PerformedByUser).OrderBy(a => a.CreatedAt)
                .Select(a => new WorkflowActionResponse
                {
                    Action = a.Action,
                    Comments = a.Comments,
                    PerformedByUsername = a.PerformedByUser.Username,
                    CreatedAt = a.CreatedAt
                }).ToListAsync();
        }

        private async Task<bool> IsApproverAsync(WorkflowRequest request, int userId)
        {
            var roleIds = await _context.UserRoles.Where(ur => ur.UserId == userId).Select(ur => ur.RoleId).ToListAsync();
            return request.Tasks.Any(t => t.Status == "Pending" && (t.AssignedToUserId == userId || (t.AssignedToRoleId.HasValue && roleIds.Contains(t.AssignedToRoleId.Value))));
        }

        private async Task<bool> IsAssignedAsync(WorkflowTask task, int userId)
        {
            if (task.AssignedToUserId == userId) return true;
            return task.AssignedToRoleId.HasValue && await _context.UserRoles.AnyAsync(ur => ur.UserId == userId && ur.RoleId == task.AssignedToRoleId.Value);
        }

        private static WorkflowTask CreateTask(WorkflowStage stage) => new()
        {
            WorkflowStageId = stage.Id,
            AssignedToRoleId = stage.ApproverType.Equals("Role", StringComparison.OrdinalIgnoreCase) ? stage.ApproverRoleId : null,
            AssignedToUserId = stage.ApproverType.Equals("User", StringComparison.OrdinalIgnoreCase) ? stage.ApproverUserId : null,
            Status = "Pending",
            DueAt = DateTime.UtcNow.AddHours(stage.SlaHours)
        };

        private static WorkflowDefinition BuildDefinition(WorkflowDefinitionCreateRequest request, int createdByUserId) => new()
        {
            Name = request.Name.Trim(),
            RequestType = request.RequestType.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            IsActive = request.IsActive,
            CreatedByUserId = createdByUserId,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
            Stages = request.Stages.Select(ToStage).ToList(),
            Conditions = request.Conditions.Select(ToCondition).ToList()
        };

        private static WorkflowStage ToStage(WorkflowStageRequest stage) => new()
        {
            Name = stage.Name.Trim(), Order = stage.Order, ApproverType = stage.ApproverType,
            ApproverRoleId = stage.ApproverRoleId, ApproverUserId = stage.ApproverUserId,
            SlaHours = stage.SlaHours, IsRequired = stage.IsRequired
        };

        private static WorkflowCondition ToCondition(WorkflowConditionRequest condition) => new()
        {
            FieldName = condition.FieldName.Trim(), Operator = condition.Operator.Trim(), Value = condition.Value.Trim()
        };

        private static void ValidateDefinition(WorkflowDefinitionCreateRequest request)
        {
            if (request.Stages.Count == 0 || request.Stages.Select(s => s.Order).Distinct().Count() != request.Stages.Count)
                throw new ArgumentException("Workflow stages must contain unique orders.");
            foreach (var stage in request.Stages) ValidateStageAssignment(stage.ApproverType, stage.ApproverRoleId, stage.ApproverUserId);
            foreach (var condition in request.Conditions)
                if (!new[] { "RequestType", "Amount", "DepartmentId" }.Contains(condition.FieldName, StringComparer.OrdinalIgnoreCase) ||
                    !new[] { "Equals", "GreaterThan", "GreaterThanOrEqual", "LessThan", "LessThanOrEqual" }.Contains(condition.Operator, StringComparer.OrdinalIgnoreCase))
                    throw new ArgumentException("Unsupported workflow condition.");
        }

        private static void ValidateStageAssignment(string type, int? roleId, int? userId)
        {
            if (type.Equals("Role", StringComparison.OrdinalIgnoreCase) && !roleId.HasValue)
                throw new ArgumentException("Role approver stages require an approver role.");
            if (type.Equals("User", StringComparison.OrdinalIgnoreCase) && !userId.HasValue)
                throw new ArgumentException("User approver stages require an approver user.");
        }

        private static bool ConditionsMatch(WorkflowDefinition definition, WorkflowRequestCreateRequest request)
        {
            foreach (var condition in definition.Conditions)
            {
                var matches = condition.FieldName.ToLowerInvariant() switch
                {
                    "requesttype" => CompareText(request.RequestType, condition.Operator, condition.Value),
                    "departmentid" => CompareNumber(request.DepartmentId, condition.Operator, condition.Value),
                    "amount" => CompareNumber(request.Amount, condition.Operator, condition.Value),
                    _ => false
                };
                if (!matches) return false;
            }
            return true;
        }

        private static bool CompareText(string actual, string op, string expected) => op.Equals("Equals", StringComparison.OrdinalIgnoreCase) && actual.Equals(expected, StringComparison.OrdinalIgnoreCase);

        private static bool CompareNumber<T>(T? actual, string op, string expected) where T : struct, IConvertible
        {
            if (!actual.HasValue || !decimal.TryParse(expected, NumberStyles.Number, CultureInfo.InvariantCulture, out var expectedNumber)) return false;
            var value = Convert.ToDecimal(actual.Value, CultureInfo.InvariantCulture);
            return op.ToLowerInvariant() switch
            {
                "equals" => value == expectedNumber,
                "greaterthan" => value > expectedNumber,
                "greaterthanorequal" => value >= expectedNumber,
                "lessthan" => value < expectedNumber,
                "lessthanorequal" => value <= expectedNumber,
                _ => false
            };
        }
    }
}
