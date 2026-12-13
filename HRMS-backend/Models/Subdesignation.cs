namespace HRMS.Api.Models
{
    public class Subdesignation
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int DesignationId { get; set; }
        public Designation Designation { get; set; } = null!;
    }
}
