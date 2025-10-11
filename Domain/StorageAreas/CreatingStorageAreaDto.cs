using System.Collections.Generic;
using DDDSample1.Domain.Docks;

namespace DDDSample1.Domain.StorageAreas
{
    public class CreatingStorageAreaDto
    {
        public string Description { get; set; }
        public StorageAreaType Type { get; set; }
        public string Location { get; set; }
        public double MaxCapacityTEU { get; set; }
        public List<string> ServedDocks { get; set; }

        public CreatingStorageAreaDto()
        {
            ServedDocks = new List<string>();
        }

        public CreatingStorageAreaDto(string description, StorageAreaType type, string location, double maxCapacityTEU)
        {
            this.Description = description;
            this.Type = type;
            this.Location = location;
            this.MaxCapacityTEU = maxCapacityTEU;
            this.ServedDocks = new List<string>();
        }

        public CreatingStorageAreaDto(string description, StorageAreaType type, string location, double maxCapacityTEU, List<string> servedDocks)
        {
            this.Description = description;
            this.Type = type;
            this.Location = location;
            this.MaxCapacityTEU = maxCapacityTEU;
            this.ServedDocks = servedDocks ?? new List<string>();
        }
    }
}