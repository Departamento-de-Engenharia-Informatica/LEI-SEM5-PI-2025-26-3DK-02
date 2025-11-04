using System;
using System.Collections.Generic;

namespace DDDSample1.Domain.PhysicalResources
{
    public class UpdatingPhysicalResourceDto
    {
        public Guid Id { get; set; }
        public string? Description { get; set; }
        public int? OperationalCapacity { get; set; }
        public int? SetupTimeMinutes { get; set; }
        public string AssignedAreaId { get; set; }
        public string? Status { get; set; }
    }
}