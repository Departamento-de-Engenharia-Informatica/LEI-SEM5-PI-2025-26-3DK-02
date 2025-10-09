using System;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselTypes;
namespace DDDSample1.Domain.Docks
{
    public class Dock : Entity<DockId>, IAggregateRoot
    {
     
        public string Description { get;  private set; }
        public bool Active{ get;  private set; }
        public string Name { get; private set; }
        public string Location { get; private set; }
        public float Length { get; private set; }
        public float Depth { get; private set; }
        public float MaxDraft { get; private set; }
        public int STSCranes { get; private set; }
        public List<VesselType> VesselTypes { get; internal set; }

        private List<VesselType> _vesselTypes = new List<VesselType>();
        private Dock()
        {
            this.Active = true;
        }

        public Dock(string name, string location,
        float lenght, float dephth,
        float maxDraft, int STSCranes, List<VesselType> vesselTypes)
        {
            if (string.IsNullOrWhiteSpace(name))
                throw new BusinessRuleValidationException("Name cannot be empty.");

            if (string.IsNullOrWhiteSpace(location))
                throw new BusinessRuleValidationException("Location cannot be empty.");

            if (lenght <= 0)
                throw new BusinessRuleValidationException("Lenght must be greater than zero.");

            if (dephth <= 0)
                throw new BusinessRuleValidationException("Dephth must be greater than zero.");

            if (maxDraft <= 0)
                throw new BusinessRuleValidationException("Max draft must be greater than zero.");

            if (STSCranes < 0)
                throw new BusinessRuleValidationException("Number of STS cranes cannot be negative.");

            this.Id = new DockId(Guid.NewGuid());
            this.Name = name;
            this.Location = location;
            this.Length = lenght;
            this.Depth = dephth;
            this.MaxDraft = maxDraft;
            this.STSCranes = STSCranes;
            this.Active = true;
            this._vesselTypes = vesselTypes ?? new List<VesselType>();
        }

        public void Update(string name, string location,
        float lenght, float dephth,
        float maxDraft, int STSCranes)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("Inactive dock cannot be updated.");

            this.Name = name;
            this.Location = location;
            this.Length = lenght;
            this.Depth = dephth;
            this.MaxDraft = maxDraft;
            this.STSCranes = STSCranes;
        }
        
        public void AddVesselType(VesselType vesselType)
        {
            if (vesselType == null)
                throw new BusinessRuleValidationException("Vessel type cannot be empty.");

            if (!_vesselTypes.Contains(vesselType))
                _vesselTypes.Add(vesselType);
        }

        public void RemoveVesselType(VesselType vesselType)
        {
            _vesselTypes.Remove(vesselType);
        }

        public void MarkAsInative()
        {
            this.Active = false;
        }
    }
}