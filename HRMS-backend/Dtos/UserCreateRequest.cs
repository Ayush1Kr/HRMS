using System;
using System.ComponentModel.DataAnnotations;

namespace HRMS.Api.Dtos
{
    public class UserCreateRequest
    {
        [Required, StringLength(100, MinimumLength = 3)]
        public string Username { get; set; } = string.Empty;

        [Required, MinLength(6)]
        public string Password { get; set; } = string.Empty;

        [Required, StringLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required, StringLength(100)]
        public string LastName { get; set; } = string.Empty;

        public DateTime? DateOfBirth { get; set; }

        [Required, EmailAddress, StringLength(256)]
        public string Email { get; set; } = string.Empty;

        [Required, StringLength(30)]
        public string PhoneNumber { get; set; } = string.Empty;

        public int? DepartmentId { get; set; }
        public int? DesignationId { get; set; }
        public int? SubdesignationId { get; set; }
        public int? RoleId { get; set; }
    }
}
