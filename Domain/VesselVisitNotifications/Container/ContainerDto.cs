using DDDSample1.Domain.Shared;
using System.Collections.Generic;
using System;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class ContainerDto
    {
        public string ContainerId { get; set; }
        public CargoType CargoType { get; set; }
        public string Contents { get; set; }
        public int Bay { get; set; }
        public int Row { get; set; }
        public int Tier { get; set; }
        public List<CargoManifestDto> CargoManifests { get; set; } = new List<CargoManifestDto>();
    }    
}

