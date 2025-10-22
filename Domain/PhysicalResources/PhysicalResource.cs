#nullable enable
using System;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;
using System.Linq;

namespace DDDSample1.Domain.PhysicalResources
{
    public enum ResourceType
    {
        Crane,
        Truck,
        Equipment,
        Other
    }

    public enum ResourceStatus
    {
        Active,
        Inactive,
        UnderMaintenance
    }

    public class PhysicalResource : Entity<PhysicalResourceId>, IAggregateRoot
    {
        public string Code { get; private set; }
        public string Description { get; private set; }
        public ResourceType Type { get; private set; }
        public int OperationalCapacity { get; private set; }
        public Guid? AssignedAreaId { get; private set; }
        public ResourceStatus Status { get; private set; }
        public int? SetupTimeMinutes { get; private set; }
        public List<string> RequiredQualifications { get; private set; } = new();
        public bool Active { get; private set; }

        private PhysicalResource()
        {
            Code = string.Empty;
            Description = string.Empty;
        }

        public PhysicalResource(string code, string description, ResourceType type, int operationalCapacity,
            Guid? assignedAreaId = null, int? setupTimeMinutes = null, IEnumerable<string>? requiredQualifications = null)
        {
            if (string.IsNullOrWhiteSpace(code))
                throw new BusinessRuleValidationException("Resource code cannot be empty.");
            if (operationalCapacity < 0)
                throw new BusinessRuleValidationException("Operational capacity must be non-negative.");

            Id = new PhysicalResourceId(Guid.NewGuid());
            Code = code;
            Description = description;
            Type = type;
            OperationalCapacity = operationalCapacity;
            AssignedAreaId = assignedAreaId;
            SetupTimeMinutes = setupTimeMinutes;
            RequiredQualifications = requiredQualifications?.ToList() ?? new List<string>();
            Status = ResourceStatus.Active;
            Active = true;
        }

        public void UpdateInfo(string? description, int? operationalCapacity, int? setupTimeMinutes, Guid? assignedAreaId)
        {
            EnsureActive();
            if (description != null) Description = description;
            if (operationalCapacity.HasValue) OperationalCapacity = operationalCapacity.Value;
            if (setupTimeMinutes.HasValue) SetupTimeMinutes = setupTimeMinutes;
            if (assignedAreaId.HasValue) AssignedAreaId = assignedAreaId;
        }

        public void UpdateStatus(ResourceStatus status)
        {
            Status = status;
        }

        public void MarkAsInactive() => Active = false;

        public void MarkAsActive() => Active = true;

        private void EnsureActive()
        {
            if (!Active)
                throw new BusinessRuleValidationException("Cannot modify an inactive resource.");
        }
    }
}
