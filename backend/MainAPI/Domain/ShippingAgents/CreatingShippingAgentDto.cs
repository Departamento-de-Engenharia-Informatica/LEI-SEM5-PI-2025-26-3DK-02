using System.Collections.Generic;

namespace DDDSample1.Domain.ShippingAgents
{
    public class CreatingShippingAgentDto
    {
        public string LegalName { get; set; }
        public string AlternativeName { get; set; }
        public string Address { get; set; }
        public string TaxNumber { get; set; }

        // List of Representative IDs (GUIDs as strings)
        public List<string> RepresentativeIds { get; set; }
    }
}
