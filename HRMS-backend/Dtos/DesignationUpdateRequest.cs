using System.ComponentModel.DataAnnotations;

namespace HRMS.Api.Dtos
{
    public class DesignationUpdateRequest
    {
        [Required]
        public int Id { get; set; }

        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;

        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        [Range(1, int.MaxValue)]
        public int DepartmentId { get; set; }
    }
}
