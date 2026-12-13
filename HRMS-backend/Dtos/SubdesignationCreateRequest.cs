namespace HRMS.Api.Dtos
{
    public class SubdesignationCreateRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int DesignationId { get; set; }
    }
}