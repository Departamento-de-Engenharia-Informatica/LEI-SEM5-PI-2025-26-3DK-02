using System;
using Newtonsoft.Json;


namespace DDDSample1.Domain.Vessels
{
    public class VesselDto
    {
        public Guid Id { get; set; }
        public string IMO { get; set; }
        public string Name { get; set; }
        public Guid VesselTypeId { get; set; }
        public string VesselTypeName { get; set; }
        public string OperatorName { get; set; }
    }

    public class CreatingVesselDto
    {
        public string IMO { get; set; }
        public string Name { get; set; }
        public Guid VesselTypeId { get; set; }
        public string OperatorName { get; set; }
    }
}