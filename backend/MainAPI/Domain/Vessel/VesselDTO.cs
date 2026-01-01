using System;
using Newtonsoft.Json;


namespace DDDSample1.Domain.Vessels
{
    public class VesselDto
    {
        public string Id { get; set; }
        public string IMO { get; set; }
        public string Name { get; set; }
        public string VesselTypeId { get; set; }
        public string OperatorName { get; set; }
        public string Status { get; set; }
    }

    public class CreatingVesselDto
    {
        
        public string IMO { get; set; }
        public string Name { get; set; }
        public string VesselTypeId { get; set; }
        public string OperatorName { get; set; }
        public string Status { get; set; }
    }
}