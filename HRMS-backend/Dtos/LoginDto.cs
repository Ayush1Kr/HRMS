using System.ComponentModel.DataAnnotations;

namespace HRMS.Api.Dtos
{
    public class LoginDto
    {
        [Required, StringLength(100)]
        public string Username { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;
    }
}
