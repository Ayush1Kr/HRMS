using HRMS.Api.Data;
using HRMS.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace HRMS.Api.Services
{
    public class WorkflowSlaWorker : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<WorkflowSlaWorker> _logger;

        public WorkflowSlaWorker(IServiceScopeFactory scopeFactory, ILogger<WorkflowSlaWorker> logger)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await ProcessDueTasksAsync(stoppingToken);
                }
                catch (Exception exception)
                {
                    _logger.LogError(exception, "Workflow SLA processing failed.");
                }

                await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken);
            }
        }

        private async Task ProcessDueTasksAsync(CancellationToken cancellationToken)
        {
            using var scope = _scopeFactory.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var now = DateTime.UtcNow;
            var dueTaskIds = await context.WorkflowTasks
                .Where(t => t.Status == "Pending" && t.DueAt <= now && t.EscalatedAt == null)
                .Select(t => t.Id)
                .Take(100)
                .ToListAsync(cancellationToken);

            foreach (var taskId in dueTaskIds)
            {
                var claimed = await context.WorkflowTasks
                    .Where(t => t.Id == taskId && t.Status == "Pending" && t.EscalatedAt == null)
                    .ExecuteUpdateAsync(setters => setters.SetProperty(t => t.EscalatedAt, now), cancellationToken);
                if (claimed == 0) continue;

                var task = await context.WorkflowTasks
                    .Include(t => t.WorkflowRequest)
                    .FirstOrDefaultAsync(t => t.Id == taskId, cancellationToken);
                if (task == null) continue;

                context.WorkflowNotifications.Add(new WorkflowNotification
                {
                    WorkflowRequestId = task.WorkflowRequestId,
                    WorkflowTaskId = task.Id,
                    RecipientUserId = task.AssignedToUserId,
                    NotificationType = "Escalation",
                    Status = "Pending",
                    Message = $"Workflow request #{task.WorkflowRequestId} is overdue and requires attention.",
                    CreatedAt = now
                });
                await context.SaveChangesAsync(cancellationToken);
                _logger.LogWarning("Workflow request {RequestId} task {TaskId} was escalated.", task.WorkflowRequestId, task.Id);
            }
        }
    }
}
