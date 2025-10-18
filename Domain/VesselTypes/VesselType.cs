using System;
using DDDSample1.Domain.Shared;
using System.Collections.Generic;
using DDDSample1.Domain.Docks;

namespace DDDSample1.Domain.VesselTypes
{
    public class VesselType : Entity<VesselTypeId>, IAggregateRoot
    {
        public string Name { get; private set; }
        public string Description { get; private set; }
        public int Capacity { get; private set; }
        public int MaxRows { get; private set; }
        public int MaxBays { get; private set; }
        public int MaxTiers { get; private set; }
        public bool Active { get; private set; }
        public List<Dock> AllowDocks { get; private set; } = new List<Dock>();
        private VesselType() { }

        public VesselType(string name, string description, int capacity, int maxRows, int maxBays, int maxTiers)
        {
            Id = new VesselTypeId(Guid.NewGuid());
            Name = name;
            Description = description;
            Capacity = capacity;
            MaxRows = maxRows;
            MaxBays = maxBays;
            MaxTiers = maxTiers;
            Active = true;
        }

        public void Update(string name, string description, int capacity, int maxRows, int maxBays, int maxTiers)
        {
            if (!Active)
                throw new BusinessRuleValidationException("Inactive vessel type cannot be updated.");

            Name = name;
            Description = description;
            Capacity = capacity;
            MaxRows = maxRows;
            MaxBays = maxBays;
            MaxTiers = maxTiers;
        }

        public void MarkAsInactive()
        {
            Active = false;
        }
    }
}
