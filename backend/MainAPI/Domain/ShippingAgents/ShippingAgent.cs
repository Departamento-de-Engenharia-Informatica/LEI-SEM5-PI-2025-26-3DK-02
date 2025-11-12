using System;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;
using SARep = DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentative;

namespace DDDSample1.Domain.ShippingAgents
{
    public class ShippingAgent : Entity<ShippingAgentId>, IAggregateRoot
    {
        public string LegalName { get; private set; }
        public string AlternativeName { get; private set; }
        public string Address { get; private set; }
        public string TaxNumber { get; private set; }

        private readonly List<SARep> _representatives = new();
        public IReadOnlyCollection<SARep> Representatives => _representatives.AsReadOnly();

        

        public bool Active { get; private set; }

        // EF Core needs a private constructor
        private ShippingAgent() => Active = true;

        public ShippingAgent(
            string legalName,
            string altName,
            string address,
            string taxNumber,
            List<SARep> representatives)
        {
            if (string.IsNullOrWhiteSpace(legalName))
                throw new BusinessRuleValidationException("Legal name cannot be empty.");

            if (string.IsNullOrWhiteSpace(taxNumber))
                throw new BusinessRuleValidationException("Tax number cannot be empty.");

            if (representatives == null || representatives.Count == 0)
                throw new BusinessRuleValidationException("A Shipping Agent must have at least one representative.");

            Id = new ShippingAgentId(Guid.NewGuid());
            LegalName = legalName;
            AlternativeName = altName;
            Address = address;
            TaxNumber = taxNumber;
            _representatives = representatives;
            Active = true;
        }

        public void Deactivate() => Active = false;
        public void Activate() => Active = true;
    }
}
