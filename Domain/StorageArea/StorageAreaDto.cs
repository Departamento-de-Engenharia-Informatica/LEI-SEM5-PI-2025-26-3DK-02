using System;
using System.Collections.Generic;

namespace DDDSample1.Domain.StorageArea
{
    public class StorageAreaDto
    {
        public Guid Id { get; set; }
        public string Code { get; set; }
        public string Description { get; set; }
        public string Location { get; set; }
        public string Type { get; set; }           // "Yard", "Warehouse", etc.
        public int MaxCapacityTEU { get; set; }
        public int CurrentOccupancyTEU { get; set; }
        public bool PortScope { get; set; }
        public bool Active { get; set; }

        public List<StorageAreaDockRelationDto> ServedDocks { get; set; } = new();
    }

    public class StorageAreaDockRelationDto
    {
        public Guid DockId { get; set; }
        public int DistanceMeters { get; set; }
    }
}
