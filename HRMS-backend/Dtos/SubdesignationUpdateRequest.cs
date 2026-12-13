namespace HRMS.Api.Dtos
{
    public class SubdesignationUpdateRequest
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int DesignationId { get; set; }
    }
}