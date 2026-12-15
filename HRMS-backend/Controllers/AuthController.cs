using HRMS.Api.Data;
using HRMS.Api.Dtos;
using HRMS.Api.Interfaces.Services;
using HRMS.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace HRMS.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IUserService _userService;
        private readonly IConfiguration _configuration;
        private readonly PasswordHasher<User> _passwordHasher = new();

        public AuthController(AppDbContext context, IUserService userService, IConfiguration configuration)
        {
            _context = context;
            _userService = userService;
            _configuration = configuration;
        }

        private string? GetSetting(string key) =>
            _configuration[key] ?? Environment.GetEnvironmentVariable(key);

        [HttpPost("login")]
        [EnableRateLimiting("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            var adminUsername = GetSetting("ADMIN_USERNAME");
            var adminPassword = GetSetting("ADMIN_PASSWORD");

            ClaimsIdentity? identity = null;
            string? role = null;
            var roles = new List<string>();
            var permissions = new List<string>();
            int? userId = null;

            if (!string.IsNullOrEmpty(adminUsername) &&
                loginDto.Username == adminUsername &&
                loginDto.Password == adminPassword)
            {
                identity = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.Name, adminUsername),
                    new Claim(ClaimTypes.NameIdentifier, "0"),
                    new Claim(ClaimTypes.Role, "Admin")
                });
                role = "Admin";
                roles.Add("Admin");
                permissions.Add("*");
            }
            else
            {
                var user = await _context.Users
                    .Include(u => u.UserRoles)
                        .ThenInclude(ur => ur.Role)
                            .ThenInclude(r => r.RolePermissions)
                                .ThenInclude(rp => rp.Permission)
                    .FirstOrDefaultAsync(u => u.Username == loginDto.Username);

                if (user == null || !VerifyAndUpgradePassword(user, loginDto.Password))
                {
                    return Unauthorized(new { message = "Invalid credentials" });
                }

                if (!user.IsActive)
                {
                    return StatusCode(403, new { message = "Your account has been deactivated. Contact HR or Admin." });
                }

                await _context.SaveChangesAsync();

                roles = user.UserRoles
                    .Where(ur => ur.Role != null)
                    .Select(ur => ur.Role.Name)
                    .ToList();

                if (roles.Count == 0)
                {
                    roles.Add("User");
                }

                if (roles.Any(r => r.Equals("Admin", StringComparison.OrdinalIgnoreCase)))
                {
                    permissions.Add("*");
                }
                else if (roles.Any(r => r.Equals("hr", StringComparison.OrdinalIgnoreCase)))
                {
                    permissions = await _context.Permissions
                        .Select(p => p.Name)
                         .Where(name => !name.ToLower().Contains("delete") &&
                                        !name.ToLower().EndsWith("permissions"))
                        .ToListAsync();
                }
                else
                {
                    permissions = user.UserRoles
                        .Where(ur => ur.Role != null)
                        .SelectMany(ur => ur.Role.RolePermissions)
                        .Where(rp => rp.Permission != null && !rp.Permission.Name.EndsWith("Permissions", StringComparison.OrdinalIgnoreCase))
                        .Select(rp => rp.Permission.Name)
                        .Distinct(StringComparer.OrdinalIgnoreCase)
                        .ToList();
                }

                role = roles.First();
                userId = user.Id;

                var claims = new List<Claim>
                {
                    new Claim(ClaimTypes.Name, user.Username),
                    new Claim(ClaimTypes.NameIdentifier, user.Id.ToString())
                };
                foreach (var r in roles)
                {
                    claims.Add(new Claim(ClaimTypes.Role, r));
                }

                identity = new ClaimsIdentity(claims);
            }

            var token = GenerateJwtToken(identity);
            return Ok(new
            {
                Token = token,
                Role = role,
                Roles = roles,
                Permissions = permissions,
                UserId = userId,
                Username = loginDto.Username
            });
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> Me()
        {
            var username = User.Identity?.Name;
            var adminUsername = GetSetting("ADMIN_USERNAME");
            if (!string.IsNullOrEmpty(username) && username == adminUsername && User.IsInRole("Admin"))
            {
                return Ok(new UserResponse
                {
                    Id = 0,
                    Username = adminUsername,
                    FirstName = "System",
                    LastName = "Administrator",
                    IsActive = true,
                    RoleName = "Admin",
                    Roles = new List<RoleSummaryDto> { new() { Id = 0, Name = "Admin" } },
                    Permissions = new List<string> { "*" }
                });
            }

            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(idClaim, out int userId))
            {
                return Unauthorized();
            }

            var profile = await _userService.GetByIdAsync(userId);
            if (profile == null) return NotFound();
            return Ok(profile);
        }

        [Authorize]
        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile([FromBody] ProfileUpdateRequest request)
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(idClaim, out int userId))
            {
                return BadRequest(new { message = "System admin profile is managed via environment configuration." });
            }

            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound();

            user.FirstName = request.FirstName.Trim();
            user.LastName = request.LastName.Trim();
            user.DateOfBirth = request.DateOfBirth;
            user.Email = request.Email.Trim();
            user.PhoneNumber = request.PhoneNumber.Trim();

            await _context.SaveChangesAsync();
            return Ok(await _userService.GetByIdAsync(userId));
        }

        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(idClaim, out int userId))
            {
                return BadRequest(new { message = "System admin password is managed via environment configuration." });
            }

            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound();

            if (!VerifyAndUpgradePassword(user, request.CurrentPassword))
            {
                return BadRequest(new { message = "Current password is incorrect." });
            }

            user.PasswordHash = _passwordHasher.HashPassword(user, request.NewPassword);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Password updated successfully." });
        }

        private bool VerifyAndUpgradePassword(User user, string providedPassword)
        {
            if (string.IsNullOrEmpty(user.PasswordHash)) return false;

            try
            {
                var result = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, providedPassword);
                if (result == PasswordVerificationResult.Success)
                {
                    return true;
                }
                if (result == PasswordVerificationResult.SuccessRehashNeeded)
                {
                    user.PasswordHash = _passwordHasher.HashPassword(user, providedPassword);
                    return true;
                }
            }
            catch (FormatException)
            {
                // Stored value is legacy plaintext; fall through to plaintext check.
            }

            if (user.PasswordHash == providedPassword)
            {
                user.PasswordHash = _passwordHasher.HashPassword(user, providedPassword);
                return true;
            }

            return false;
        }

        private string GenerateJwtToken(ClaimsIdentity identity)
        {
            var secret = GetSetting("JWT_SECRET") ?? throw new InvalidOperationException("JWT_SECRET is not configured.");
            var key = Encoding.ASCII.GetBytes(secret);
            var issuer = GetSetting("JWT_ISSUER");
            var audience = GetSetting("JWT_AUDIENCE");

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = identity,
                Expires = DateTime.UtcNow.AddHours(8),
                Issuer = string.IsNullOrWhiteSpace(issuer) ? null : issuer,
                Audience = string.IsNullOrWhiteSpace(audience) ? null : audience,
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);

            return tokenHandler.WriteToken(token);
        }
    }
}
