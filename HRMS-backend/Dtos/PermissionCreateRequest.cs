using System.ComponentModel.DataAnnotations;

namespace HRMS.Api.Dtos
{
    public class PermissionCreateRequest
    {
        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;
    }
}
