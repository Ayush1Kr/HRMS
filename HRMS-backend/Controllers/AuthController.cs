using HRMS.Api.Data;
using HRMS.Api.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

using HRMS.Api.Interfaces.Services;
namespace HRMS.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AuthController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            var adminUsername = DotNetEnv.Env.GetString("ADMIN_USERNAME");
            var adminPassword = DotNetEnv.Env.GetString("ADMIN_PASSWORD");

            ClaimsIdentity? identity = null;
            string? role = null;

            if (loginDto.Username == adminUsername && loginDto.Password == adminPassword)
            {
                identity = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.Name, adminUsername),
                    new Claim(ClaimTypes.Role, "Admin")
                });
                role = "Admin";
            }
            else
            {
                var user = await _context.Users
                    .Include(u => u.UserRoles)
                        .ThenInclude(ur => ur.Role)
                    .FirstOrDefaultAsync(u => u.Username == loginDto.Username && u.PasswordHash == loginDto.Password); // Simplified for this demo (no bcrypt)

                if (user == null)
                {
                    return Unauthorized(new { message = "Invalid credentials" });
                }

                // Give them the first role they have for simplistic UI context
                var userRole = user.UserRoles.FirstOrDefault()?.Role.Name ?? "User";

                identity = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.Name, user.Username),
                    new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                    new Claim(ClaimTypes.Role, userRole)
                });
                role = userRole;
            }

            var token = GenerateJwtToken(identity);
            return Ok(new { Token = token, Role = role });
        }

        private string GenerateJwtToken(ClaimsIdentity identity)
        {
            var secret = DotNetEnv.Env.GetString("JWT_SECRET");
            var key = Encoding.ASCII.GetBytes(secret);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = identity,
                Expires = DateTime.UtcNow.AddHours(8),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);

            return tokenHandler.WriteToken(token);
        }
    }
}
