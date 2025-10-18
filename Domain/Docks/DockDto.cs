using System;
using DDDSample1.Domain.VesselTypes;
using System.Collections.Generic;

namespace DDDSample1.Domain.Docks 
{
    public class DockDTO
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Location { get; set; }
        public float Length { get; set; }
        public float Depth { get; set; }
        public float MaxDraft { get; set; }
        public int STSCranes { get; set; }
        public bool Active { get; set; }
        public List<Guid> VesselTypes { get; set; }

        public DockDTO() { }

        public DockDTO(Guid id, string name, string location, float length, float depth,
        float maxDraft, int stsCranes, bool active, List<Guid> vesselTypes)
        {
            Id = id;
            Name = name;
            Location = location;
            Length = length;
            Depth = depth;
            MaxDraft = maxDraft;
            STSCranes = stsCranes;
            Active = active;
            VesselTypes = vesselTypes;
        }

        
    }
    public class CreatingDockDTO
    {
        public string Name { get; set; }
        public string Location { get; set; }
        public float Length { get; set; }
        public float Depth { get; set; }
        public float MaxDraft { get; set; }
        public int STSCranes { get; set; }
        public List<Guid> VesselTypes { get; set; }

    }
}