using System;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.Docks
{
    public class DockHistory : Entity<DockHistoryId>
    {
        public DockId DockId { get; private set; }
        public string? PreviousStr { get; private set; } 
        public string? CurrentStr { get; private set; }  
        public int? PreviousNum { get; private set; } 
        public int? CurrentNum { get; private set; }  
        public float? PreviousFloat { get; private set; } 
        public float? CurrentFloat { get; private set; }  
        public List<Guid> PreviousVesselTypes { get; private set; } = new List<Guid>();
        public List<Guid> CurrentVesselTypes { get; private set; } = new List<Guid>();
        public TypeChanges ChangeType { get; private set; }

        public DockHistory(DockId dockId, string previous, string current, TypeChanges type)
        {
            this.Id = new DockHistoryId(Guid.NewGuid());
            this.DockId = dockId;
            this.PreviousStr = previous;
            this.CurrentStr = current;
            this.ChangeType = type;
        }

        public DockHistory(DockId dockId, int previous, int current, TypeChanges type)
        {
            this.Id = new DockHistoryId(Guid.NewGuid());
            this.DockId = dockId;
            this.PreviousNum = previous;
            this.CurrentNum = current;
            this.ChangeType = type;
        }

        public DockHistory(DockId dockId, float previous, float current, TypeChanges type)
        {
            this.Id = new DockHistoryId(Guid.NewGuid());
            this.DockId = dockId;
            this.PreviousFloat = previous;
            this.CurrentFloat = current;
            this.ChangeType = type;
        }

        public DockHistory(DockId dockId, List<Guid> previousVesselTypes, List<Guid> currentVesselTypes)
        {
            this.Id = new DockHistoryId(Guid.NewGuid());
            this.DockId = dockId;
            this.PreviousVesselTypes = new List<Guid>(previousVesselTypes);
            this.CurrentVesselTypes = new List<Guid>(currentVesselTypes);
            this.ChangeType = TypeChanges.VesselTypesUpdated;
        }

        public DockHistory(DockId dockId, string initialInfo, List<Guid> currentVesselTypes)
        {
            this.Id = new DockHistoryId(Guid.NewGuid());
            this.DockId = dockId;
            this.CurrentStr = initialInfo;       
            this.CurrentVesselTypes = currentVesselTypes; 
            this.ChangeType = TypeChanges.AddDock;
        }



        public enum TypeChanges
        {
            NameUpdated,
            LocationUpdated,
            LengthUpdated,
            DepthUpdated,
            MaxDraftUpdated,
            STSCranesUpdated,
            StatusChanged,
            VesselTypesUpdated,
            AddDock
        }
    }
}
