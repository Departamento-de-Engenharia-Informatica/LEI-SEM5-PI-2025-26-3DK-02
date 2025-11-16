using System.Collections.Generic;
using DDDSample1.Domain.Shared;
using System;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class CargoManifestDto
    {
        public ManifestType Type { get; set; }
        public List<ContainerDto> Containers { get; set; }
        public int TotalContainers { get; set; }
        public int ProcessingTime { get; set; }
    }    
}

