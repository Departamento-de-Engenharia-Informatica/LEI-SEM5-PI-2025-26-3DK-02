using System;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselTypes;
using System.Collections.Generic;

namespace DDDSample1.Domain.Docks
{
    public class Dock : Entity<DockId>, IAggregateRoot
    {
     
        public bool Active{ get;  private set; }
        public string Name { get; private set; }
        public string Location { get; private set; }
        public float Length { get; private set; }
        public float Depth { get; private set; }
        public float MaxDraft { get; private set; }
        public int STSCranes { get; private set; }
        public List<VesselType> VesselTypesId { get; private set; } = new List<VesselType>();


        protected Dock() { }  

       public Dock(string name, string location, float length, float depth,
            float maxDraft, int STSCranes, List<VesselType> vesselTypes)
        {
            if (string.IsNullOrWhiteSpace(name))
                throw new BusinessRuleValidationException("Name cannot be empty.");

            if (string.IsNullOrWhiteSpace(location))
                throw new BusinessRuleValidationException("Location cannot be empty.");

            if (length <= 0)
                throw new BusinessRuleValidationException("Length must be greater than zero.");

            if (depth <= 0)
                throw new BusinessRuleValidationException("Depth must be greater than zero.");

            if (maxDraft <= 0)
                throw new BusinessRuleValidationException("Max draft must be greater than zero.");

            if (STSCranes < 0)
                throw new BusinessRuleValidationException("Number of STS cranes cannot be negative.");

            this.Id = new DockId(Guid.NewGuid());
            this.Name = name;
            this.Location = location;
            this.Length = length;
            this.Depth = depth;
            this.MaxDraft = maxDraft;
            this.STSCranes = STSCranes;
            this.Active = true;

            foreach(var vt in vesselTypes)
            {
                AddVesselType(vt);
            }
        }


        public void Update(string name, string location,
                        float length, float depth,
                        float maxDraft, int STSCranes)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("Inactive dock cannot be updated.");

            this.Name = name;
            this.Location = location;
            this.Length = length;
            this.Depth = depth;
            this.MaxDraft = maxDraft;
            this.STSCranes = STSCranes;
        }

        public void AddVesselType(VesselType vesselType)
        {
            if (VesselTypesId.Contains(vesselType))
                throw new BusinessRuleValidationException("Vessel Type already associated.");
            vesselType.AllowDocks.Add(this);
            VesselTypesId.Add(vesselType);
        }


        public void RemoveVesselType(VesselType vesselType)
        {
            VesselTypesId.Remove(vesselType);
            vesselType.AllowDocks.Remove(this);
        }

        public void ChangeStatus()
        {
            if (this.Active)
                this.Active = false;
            else
                this.Active = true;
        }
        
    }
}