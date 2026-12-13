using HRMS.Api.Authorization;
using HRMS.Api.Data;
using HRMS.Api.Interfaces.Repositories;
using HRMS.Api.Interfaces.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

DotNetEnv.Env.Load();

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers().AddJsonOptions(x => 
    x.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configure DB Context
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connectionString));

// Configure JWT Authentication
var jwtSecret = DotNetEnv.Env.GetString("JWT_SECRET");
if (string.IsNullOrEmpty(jwtSecret))
{
    throw new InvalidOperationException("JWT_SECRET is not configured in .env file.");
}
var key = Encoding.ASCII.GetBytes(jwtSecret);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = false,
        ValidateAudience = false,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});

// Configure Custom Authorization Policy Provider and Handler
builder.Services.AddSingleton<IAuthorizationPolicyProvider, PermissionPolicyProvider>();
builder.Services.AddScoped<IAuthorizationHandler, PermissionAuthorizationHandler>();
builder.Services.AddAuthorization();

// Register Repositories
builder.Services.AddScoped(typeof(HRMS.Api.Interfaces.Repositories.IGenericRepository<>), typeof(HRMS.Api.Repositories.GenericRepository<>));
builder.Services.AddScoped<HRMS.Api.Interfaces.Repositories.IUserRepository, HRMS.Api.Repositories.UserRepository>();
builder.Services.AddScoped<HRMS.Api.Interfaces.Repositories.IRoleRepository, HRMS.Api.Repositories.RoleRepository>();
builder.Services.AddScoped<HRMS.Api.Interfaces.Repositories.IDepartmentRepository, HRMS.Api.Repositories.DepartmentRepository>();
builder.Services.AddScoped<HRMS.Api.Interfaces.Repositories.IDesignationRepository, HRMS.Api.Repositories.DesignationRepository>();
builder.Services.AddScoped<HRMS.Api.Interfaces.Repositories.ISubdesignationRepository, HRMS.Api.Repositories.SubdesignationRepository>();
builder.Services.AddScoped<HRMS.Api.Interfaces.Repositories.IPermissionRepository, HRMS.Api.Repositories.PermissionRepository>();

// Register Services
builder.Services.AddScoped<HRMS.Api.Interfaces.Services.IUserService, HRMS.Api.Services.UserService>();
builder.Services.AddScoped<HRMS.Api.Interfaces.Services.IRoleService, HRMS.Api.Services.RoleService>();
builder.Services.AddScoped<HRMS.Api.Interfaces.Services.IDepartmentService, HRMS.Api.Services.DepartmentService>();
builder.Services.AddScoped<HRMS.Api.Interfaces.Services.IDesignationService, HRMS.Api.Services.DesignationService>();
builder.Services.AddScoped<HRMS.Api.Interfaces.Services.ISubdesignationService, HRMS.Api.Services.SubdesignationService>();
builder.Services.AddScoped<HRMS.Api.Interfaces.Services.IPermissionService, HRMS.Api.Services.PermissionService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Use CORS
app.UseCors(x => x
    .AllowAnyOrigin()
    .AllowAnyMethod()
    .AllowAnyHeader());

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
