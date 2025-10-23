using System.Collections.Generic;
using DDDSample1.Domain.ShippingAgentRepresentative;

namespace DDDSample1.Domain.ShippingAgents
{
    public class CreatingShippingAgentDto
    {
        public string LegalName { get; set; }
        public string AlternativeName { get; set; }
        public string Address { get; set; }
        public string TaxNumber { get; set; }
        public List<CreatingShippingAgentRepresentativeDTO> Representatives { get; set; }
    }
}
