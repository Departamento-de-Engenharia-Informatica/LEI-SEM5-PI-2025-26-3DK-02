using System;

namespace DDDSample1.Domain.Docks 
{
    public class DockDTO
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public string Location { get; set; }
        public float Length { get; set; }
        public float Depth { get; set; }
        public float MaxDraft { get; set; }
        public int STSCranes { get; set; }
        public bool Active { get; set; }

        public DockDTO() { }

        public DockDTO(string id, string name, string location, float length, float depth, float maxDraft, int stsCranes, bool active)
        {
            Id = id;
            Name = name;
            Location = location;
            Length = length;
            Depth = depth;
            MaxDraft = maxDraft;
            STSCranes = stsCranes;
            Active = active;
        }

        public class CreatingDockDto
        {
            public string Name { get; set; }
            public string Location { get; set; }
            public float Length { get; set; }
            public float Depth { get; set; }
            public float MaxDraft { get; set; }
            public int STSCranes { get; set; }
        }
    }
}