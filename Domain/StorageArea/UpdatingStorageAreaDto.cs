using System;
using System.Collections.Generic;

namespace DDDSample1.Domain.StorageArea
{
    public class UpdatingStorageAreaDto
    {
        public Guid Id { get; set; }

        // Campos opcionais
        public string? Description { get; set; }
        public string? Location { get; set; }
        public int? MaxCapacityTEU { get; set; }
        public int? CurrentOccupancyTEU { get; set; }

        public List<StorageAreaDockRelationDto>? ServedDocks { get; set; }

        public UpdatingStorageAreaDto() { }

        public UpdatingStorageAreaDto(Guid id,
                                      string? description = null,
                                      string? location = null,
                                      int? maxCapacityTEU = null,
                                      int? currentOccupancyTEU = null,
                                      List<StorageAreaDockRelationDto>? servedDocks = null)
        {
            Id = id;
            Description = description;
            Location = location;
            MaxCapacityTEU = maxCapacityTEU;
            CurrentOccupancyTEU = currentOccupancyTEU;
            ServedDocks = servedDocks;
        }
    }
}
