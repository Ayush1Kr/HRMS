using System.ComponentModel.DataAnnotations;

namespace HRMS.Api.Dtos
{
    public class DepartmentCreateRequest
    {
        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;

        [StringLength(500)]
        public string Description { get; set; } = string.Empty;
    }
}
