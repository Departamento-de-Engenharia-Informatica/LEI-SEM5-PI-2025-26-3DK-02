using System;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselTypes;
using System.Collections.Generic;

namespace DDDSample1.Domain.Docks
{
    public class Dock : Entity<DockId>, IAggregateRoot
    {
            
        public bool Active{ get;  private set; }=true;
        public string Name { get; private set; }
        public string Location { get; private set; }
        public float Length { get; private set; }
        public float Depth { get; private set; }
        public float MaxDraft { get; private set; }
        public int STSCranes { get; private set; }
        public List<VesselType> VesselTypesId { get; private set; } = new List<VesselType>();
        public List<DockHistory> HistoryChange { get; private set; } = new List<DockHistory>();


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
                if (VesselTypesId.Contains(vt))
                    throw new BusinessRuleValidationException("Vessel Type already associated.");
                VesselTypesId.Add(vt);
                vt.AllowDocks.Add(this);       
            }

            var vesselTypeIds = VesselTypesId.ConvertAll(vt => vt.Id.AsGuid());
            this.HistoryChange.Add(
                new DockHistory(
                    this.Id,
                    $"Nome: {name}, Localização: {location}, Comprimento: {length}, Profundidade: {depth}, MaxDraft: {maxDraft}, STSCranes: {STSCranes}",
                    vesselTypeIds
                )
            );

        }


        public void UpdateName(string name)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("Inactive dock cannot be updated.");

            if (string.IsNullOrWhiteSpace(name))
                throw new BusinessRuleValidationException("Name cannot be empty.");


            this.HistoryChange.Add(new DockHistory(this.Id, this.Name, name, DockHistory.TypeChanges.NameUpdated));
            this.Name = name;
        }

        public void UpdateLocation(string location)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("Inactive dock cannot be updated.");

            if (string.IsNullOrWhiteSpace(location))
                throw new BusinessRuleValidationException("Location cannot be empty.");

            this.HistoryChange.Add(new DockHistory(this.Id, this.Location, location, DockHistory.TypeChanges.LocationUpdated));
            this.Location = location;
        }

        public void UpdateDimensions(float length, float depth, float maxDraft)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("Inactive dock cannot be updated.");

            if (length <= 0) throw new BusinessRuleValidationException("Length must be greater than zero.");
            if (depth <= 0) throw new BusinessRuleValidationException("Depth must be greater than zero.");
            if (maxDraft <= 0) throw new BusinessRuleValidationException("Max draft must be greater than zero.");

            if (length != this.Length)
                this.HistoryChange.Add(new DockHistory(this.Id, this.Length, length, DockHistory.TypeChanges.LengthUpdated));

            if (depth != this.Depth)
                this.HistoryChange.Add(new DockHistory(this.Id, this.Depth, depth, DockHistory.TypeChanges.DepthUpdated));

            if (maxDraft != this.MaxDraft)
                this.HistoryChange.Add(new DockHistory(this.Id, this.MaxDraft, maxDraft, DockHistory.TypeChanges.MaxDraftUpdated));
            
            this.Length = length;
            this.Depth = depth;
            this.MaxDraft = maxDraft;
        }

        public void UpdateSTSCranes(int STSCranes)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("Inactive dock cannot be updated.");

            if (STSCranes < 0) throw new BusinessRuleValidationException("Number of STS cranes cannot be negative.");

            this.HistoryChange.Add(new DockHistory(this.Id, this.STSCranes, STSCranes, DockHistory.TypeChanges.STSCranesUpdated));
            this.STSCranes = STSCranes;
        }

        public void AddVesselType(VesselType vesselType)
        {
            if (VesselTypesId.Contains(vesselType))
                throw new BusinessRuleValidationException("Vessel Type already associated.");

            var previousIds = VesselTypesId.ConvertAll(vt => vt.Id.AsGuid());

            VesselTypesId.Add(vesselType);
            vesselType.AllowDocks.Add(this);

            var currentIds = VesselTypesId.ConvertAll(vt => vt.Id.AsGuid());
            HistoryChange.Add(new DockHistory(this.Id, previousIds, currentIds));
        }

        public void RemoveVesselType(VesselType vesselType)
        {
            var previousIds = VesselTypesId.ConvertAll(vt => vt.Id.AsGuid());

            VesselTypesId.Remove(vesselType);
            vesselType.AllowDocks.Remove(this);

            var currentIds = VesselTypesId.ConvertAll(vt => vt.Id.AsGuid());
            HistoryChange.Add(new DockHistory(this.Id, previousIds, currentIds));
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