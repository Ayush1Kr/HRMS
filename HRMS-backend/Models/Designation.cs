using System.Collections.Generic;

namespace HRMS.Api.Models
{
    public class Designation
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int DepartmentId { get; set; }
        public Department Department { get; set; } = null!;
        public ICollection<Subdesignation> Subdesignations { get; set; } = new List<Subdesignation>();
    }
}
