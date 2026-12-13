using System.Collections.Generic;

namespace HRMS.Api.Models
{
    public class Department
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public ICollection<Designation> Designations { get; set; } = new List<Designation>();
    }
}
