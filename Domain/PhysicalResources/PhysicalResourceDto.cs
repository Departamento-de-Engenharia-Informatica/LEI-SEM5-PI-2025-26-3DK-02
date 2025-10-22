using System;
using System.Collections.Generic;

public class PhysicalResourceDto
{
    public Guid Id { get; set; }
    public string Code { get; set; }
    public string Description { get; set; }
    public string Type { get; set; }
    public int OperationalCapacity { get; set; }
    public Guid? AssignedAreaId { get; set; }
    public string Status { get; set; }
    public int? SetupTimeMinutes { get; set; }
    public List<string> RequiredQualifications { get; set; }
    public bool Active { get; set; }
}