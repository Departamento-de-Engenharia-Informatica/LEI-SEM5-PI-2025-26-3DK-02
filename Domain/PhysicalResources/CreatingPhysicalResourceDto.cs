using System.Collections.Generic;

namespace DDDSample1.Domain.PhysicalResources
{
    public class CreatingPhysicalResourceDto
    {
        public string Code { get; set; }
        public string Description { get; set; }
        public string Type { get; set; }
        public int OperationalCapacity { get; set; }
        public string? AssignedAreaId { get; set; }
        public int? SetupTimeMinutes { get; set; }
        public List<string>? RequiredQualifications { get; set; }
    }
}