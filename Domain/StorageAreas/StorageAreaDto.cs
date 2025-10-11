using System;
using System.Collections.Generic;
using System.Linq;

namespace DDDSample1.Domain.StorageAreas
{
    public class StorageAreaDto
    {
        public Guid Id { get; set; }
        public string Description { get; set; }
        public StorageAreaType Type { get; set; }
        public string Location { get; set; }
        public double MaxCapacityTEU { get; set; }
        public double CurrentOccupancyTEU { get; set; }
        public bool Active { get; set; }
        public List<Guid> ServedDocks { get; set; }
        public Dictionary<Guid, double> DockDistances { get; set; }

        public StorageAreaDto()
        {
            ServedDocks = new List<Guid>();
            DockDistances = new Dictionary<Guid, double>();
        }

        public StorageAreaDto(Guid id, string description, StorageAreaType type, string location, 
                            double maxCapacityTEU, double currentOccupancyTEU, bool active)
        {
            Id = id;
            Description = description;
            Type = type;
            Location = location;
            MaxCapacityTEU = maxCapacityTEU;
            CurrentOccupancyTEU = currentOccupancyTEU;
            Active = active;
            ServedDocks = new List<Guid>();
            DockDistances = new Dictionary<Guid, double>();
        }
    }
}