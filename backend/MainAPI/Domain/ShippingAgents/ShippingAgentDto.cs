using System;
using System.Collections.Generic;

namespace DDDSample1.Domain.ShippingAgents
{
    public class ShippingAgentDto
    {
        public Guid Id { get; set; }
        public string LegalName { get; set; }
        public string AlternativeName { get; set; }
        public string Address { get; set; }
        public string TaxNumber { get; set; }

        // Returns representative emails for readability
        public List<string> RepresentativeEmails { get; set; }

        public bool Active { get; set; }

        public ShippingAgentDto() { }

        public ShippingAgentDto(Guid id, string legalName, string altName, string address, string tax, List<string> emails, bool active)
        {
            Id = id;
            LegalName = legalName;
            AlternativeName = altName;
            Address = address;
            TaxNumber = tax;
            RepresentativeEmails = emails;
            Active = active;
        }
    }
}
