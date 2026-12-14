using System.ComponentModel.DataAnnotations;

namespace HRMS.Api.Dtos
{
    public class PermissionUpdateRequest
    {
        [Required]
        public int Id { get; set; }

        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;
    }
}
