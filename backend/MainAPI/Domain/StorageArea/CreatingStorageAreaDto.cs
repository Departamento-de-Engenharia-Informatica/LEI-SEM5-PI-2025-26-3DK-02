using System;
using System.Collections.Generic;

namespace DDDSample1.Domain.StorageArea
{
    public class CreatingStorageAreaDto
    {
        public string Code { get; set; }
        public string Description { get; set; }
        public string Location { get; set; }
        public string Type { get; set; } // "Yard", "Warehouse", "Other"
        public int MaxCapacityTEU { get; set; }
        public bool PortScope { get; set; }
        public List<StorageAreaDockRelationDto>? ServedDocks { get; set; }

        public CreatingStorageAreaDto(
            string code,
            string description,
            string location,
            string type,
            int maxCapacityTEU,
            bool portScope,
            List<StorageAreaDockRelationDto>? servedDocks = null)
        {
            Code = code;
            Description = description;
            Location = location;
            Type = type;
            MaxCapacityTEU = maxCapacityTEU;
            PortScope = portScope;
            ServedDocks = servedDocks;
        }

        // Construtor vazio para compatibilidade com serialização
        public CreatingStorageAreaDto() { }
    }
}