using Microsoft.EntityFrameworkCore;
using HRMS.Api.Models;

namespace HRMS.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Permission> Permissions { get; set; }
        public DbSet<UserRole> UserRoles { get; set; }
        public DbSet<RolePermission> RolePermissions { get; set; }
        public DbSet<Department> Departments { get; set; }
        public DbSet<Designation> Designations { get; set; }
        public DbSet<Subdesignation> Subdesignations { get; set; }
        public DbSet<LeaveRequest> LeaveRequests { get; set; }
        public DbSet<AttendanceRecord> AttendanceRecords { get; set; }
        public DbSet<WorkflowDefinition> WorkflowDefinitions { get; set; }
        public DbSet<WorkflowStage> WorkflowStages { get; set; }
        public DbSet<WorkflowCondition> WorkflowConditions { get; set; }
        public DbSet<WorkflowRequest> WorkflowRequests { get; set; }
        public DbSet<WorkflowTask> WorkflowTasks { get; set; }
        public DbSet<WorkflowAction> WorkflowActions { get; set; }
        public DbSet<WorkflowNotification> WorkflowNotifications { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>(entity =>
            {
                entity.Property(u => u.Username).HasMaxLength(100);
                entity.Property(u => u.Email).HasMaxLength(256);
                entity.Property(u => u.IsActive).HasDefaultValue(true);
                entity.HasIndex(u => u.Username).IsUnique();
                entity.HasIndex(u => u.Email).IsUnique();
            });

            modelBuilder.Entity<Role>(entity =>
            {
                entity.Property(r => r.Name).HasMaxLength(100);
                entity.HasIndex(r => r.Name).IsUnique();
            });

            modelBuilder.Entity<Department>(entity =>
            {
                entity.Property(d => d.Name).HasMaxLength(150);
                entity.HasIndex(d => d.Name).IsUnique();
            });

            modelBuilder.Entity<Permission>(entity =>
            {
                entity.Property(p => p.Name).HasMaxLength(150);
                entity.HasIndex(p => p.Name).IsUnique();
            });

            modelBuilder.Entity<UserRole>()
                .HasKey(ur => new { ur.UserId, ur.RoleId });

            modelBuilder.Entity<UserRole>()
                .HasOne(ur => ur.User)
                .WithMany(u => u.UserRoles)
                .HasForeignKey(ur => ur.UserId);

            modelBuilder.Entity<UserRole>()
                .HasOne(ur => ur.Role)
                .WithMany(r => r.UserRoles)
                .HasForeignKey(ur => ur.RoleId);

            modelBuilder.Entity<RolePermission>()
                .HasKey(rp => new { rp.RoleId, rp.PermissionId });

            modelBuilder.Entity<RolePermission>()
                .HasOne(rp => rp.Role)
                .WithMany(r => r.RolePermissions)
                .HasForeignKey(rp => rp.RoleId);

            modelBuilder.Entity<RolePermission>()
                .HasOne(rp => rp.Permission)
                .WithMany(p => p.RolePermissions)
                .HasForeignKey(rp => rp.PermissionId);

            modelBuilder.Entity<LeaveRequest>()
                .HasOne(lr => lr.User)
                .WithMany()
                .HasForeignKey(lr => lr.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<AttendanceRecord>()
                .HasOne(ar => ar.User)
                .WithMany()
                .HasForeignKey(ar => ar.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<AttendanceRecord>()
                .Property(ar => ar.Date)
                .HasColumnType("date");

            modelBuilder.Entity<AttendanceRecord>()
                .HasIndex(ar => new { ar.UserId, ar.Date })
                .IsUnique();

            modelBuilder.Entity<WorkflowDefinition>(entity =>
            {
                entity.Property(w => w.Name).HasMaxLength(150).IsRequired();
                entity.Property(w => w.RequestType).HasMaxLength(100).IsRequired();
                entity.HasIndex(w => new { w.RequestType, w.IsActive });
            });

            modelBuilder.Entity<WorkflowStage>(entity =>
            {
                entity.Property(s => s.Name).HasMaxLength(150).IsRequired();
                entity.Property(s => s.ApproverType).HasMaxLength(30).IsRequired();
                entity.HasIndex(s => new { s.WorkflowDefinitionId, s.Order }).IsUnique();
                entity.HasOne(s => s.WorkflowDefinition).WithMany(w => w.Stages).HasForeignKey(s => s.WorkflowDefinitionId).OnDelete(DeleteBehavior.Cascade);
                entity.HasOne(s => s.ApproverRole).WithMany().HasForeignKey(s => s.ApproverRoleId).OnDelete(DeleteBehavior.Restrict);
                entity.HasOne(s => s.ApproverUser).WithMany().HasForeignKey(s => s.ApproverUserId).OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<WorkflowCondition>(entity =>
            {
                entity.Property(c => c.FieldName).HasMaxLength(50).IsRequired();
                entity.Property(c => c.Operator).HasMaxLength(30).IsRequired();
                entity.Property(c => c.Value).HasMaxLength(200).IsRequired();
                entity.HasOne(c => c.WorkflowDefinition).WithMany(w => w.Conditions).HasForeignKey(c => c.WorkflowDefinitionId).OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<WorkflowRequest>(entity =>
            {
                entity.Property(r => r.RequestType).HasMaxLength(100).IsRequired();
                entity.Property(r => r.Title).HasMaxLength(200).IsRequired();
                entity.Property(r => r.Status).HasMaxLength(30).IsRequired();
                entity.Property(r => r.Amount).HasColumnType("decimal(18,2)");
                entity.HasOne(r => r.WorkflowDefinition).WithMany(w => w.Requests).HasForeignKey(r => r.WorkflowDefinitionId).OnDelete(DeleteBehavior.Restrict);
                entity.HasOne(r => r.RequestedByUser).WithMany().HasForeignKey(r => r.RequestedByUserId).OnDelete(DeleteBehavior.Restrict);
                entity.HasOne(r => r.Department).WithMany().HasForeignKey(r => r.DepartmentId).OnDelete(DeleteBehavior.Restrict);
                entity.HasIndex(r => new { r.RequestedByUserId, r.Status });
            });

            modelBuilder.Entity<WorkflowTask>(entity =>
            {
                entity.Property(t => t.Status).HasMaxLength(30).IsRequired();
                entity.HasOne(t => t.WorkflowRequest).WithMany(r => r.Tasks).HasForeignKey(t => t.WorkflowRequestId).OnDelete(DeleteBehavior.Cascade);
                entity.HasOne(t => t.WorkflowStage).WithMany(s => s.Tasks).HasForeignKey(t => t.WorkflowStageId).OnDelete(DeleteBehavior.Restrict);
                entity.HasOne(t => t.AssignedToUser).WithMany().HasForeignKey(t => t.AssignedToUserId).OnDelete(DeleteBehavior.Restrict);
                entity.HasOne(t => t.AssignedToRole).WithMany().HasForeignKey(t => t.AssignedToRoleId).OnDelete(DeleteBehavior.Restrict);
                entity.HasIndex(t => new { t.Status, t.DueAt });
            });

            modelBuilder.Entity<WorkflowAction>(entity =>
            {
                entity.Property(a => a.Action).HasMaxLength(30).IsRequired();
                entity.HasOne(a => a.WorkflowRequest).WithMany(r => r.Actions).HasForeignKey(a => a.WorkflowRequestId).OnDelete(DeleteBehavior.Cascade);
                entity.HasOne(a => a.WorkflowTask).WithMany(t => t.Actions).HasForeignKey(a => a.WorkflowTaskId).OnDelete(DeleteBehavior.Restrict);
                entity.HasOne(a => a.PerformedByUser).WithMany().HasForeignKey(a => a.PerformedByUserId).OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<WorkflowNotification>(entity =>
            {
                entity.Property(n => n.NotificationType).HasMaxLength(30).IsRequired();
                entity.Property(n => n.Status).HasMaxLength(30).IsRequired();
                entity.HasOne(n => n.WorkflowRequest).WithMany(r => r.Notifications).HasForeignKey(n => n.WorkflowRequestId).OnDelete(DeleteBehavior.Cascade);
                entity.HasOne(n => n.WorkflowTask).WithMany().HasForeignKey(n => n.WorkflowTaskId).OnDelete(DeleteBehavior.Restrict);
                entity.HasOne(n => n.RecipientUser).WithMany().HasForeignKey(n => n.RecipientUserId).OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
