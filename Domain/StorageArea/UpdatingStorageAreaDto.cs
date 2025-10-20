using System;
using System.Collections.Generic;

namespace DDDSample1.Domain.StorageArea
{
    public class UpdatingStorageAreaDto
    {
        public Guid Id { get; set; }

        // Campos opcionais (permitindo PATCH)
        public string? Description { get; set; }
        public int? MaxCapacityTEU { get; set; }
        public int? CurrentOccupancyTEU { get; set; }

        // Apenas aplicável se PortScope = false (opcional no update)
        public List<StorageAreaDockRelationDto>? ServedDocks { get; set; }

        public UpdatingStorageAreaDto() { }

        public UpdatingStorageAreaDto(Guid id,
                                      string? description = null,
                                      int? maxCapacityTEU = null,
                                      int? currentOccupancyTEU = null,
                                      List<StorageAreaDockRelationDto>? servedDocks = null)
        {
            Id = id;
            Description = description;
            MaxCapacityTEU = maxCapacityTEU;
            CurrentOccupancyTEU = currentOccupancyTEU;
            ServedDocks = servedDocks;
        }
    }
}
