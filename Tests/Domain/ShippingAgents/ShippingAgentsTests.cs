using System;
using System.Collections.Generic;
using Xunit;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Domain.Shared;
using SARep = DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentative;

namespace Tests.Domain.ShippingAgentTests
{
    public class ShippingAgentTests
    {
        [Fact]
        public void CreateShippingAgent_WithValidParameters_ShouldSucceed()
        {
            // Arrange
            var representatives = new List<SARep>
            {
                new SARep("12345678", "Maria Silva", "Portuguese", "maria@porto.pt", "+351912345678")
            };

            // Act
            var agent = new ShippingAgent(
                "Porto Shipping Ltd.",
                "PSL",
                "Rua das Docas 10, Porto",
                "PT123456789",
                representatives
            );

            // Assert
            Assert.Equal("Porto Shipping Ltd.", agent.LegalName);
            Assert.Equal("PT123456789", agent.TaxNumber);
            Assert.Single(agent.Representatives);
        }

        [Fact]
        public void CreateShippingAgent_WithEmptyLegalName_ShouldThrowException()
        {
            var reps = new List<SARep>
            {
                new SARep("12345678", "Maria Silva", "Portuguese", "maria@porto.pt", "+351912345678")
            };

            Assert.Throws<BusinessRuleValidationException>(() =>
                new ShippingAgent("", "PSL", "Rua das Docas 10", "PT123456789", reps)
            );
        }

        [Fact]
        public void CreateShippingAgent_WithEmptyTaxNumber_ShouldThrowException()
        {
            var reps = new List<SARep>
            {
                new SARep("12345678", "Maria Silva", "Portuguese", "maria@porto.pt", "+351912345678")
            };

            Assert.Throws<BusinessRuleValidationException>(() =>
                new ShippingAgent("Porto Shipping", "PSL", "Rua das Docas 10", "", reps)
            );
        }

        [Fact]
        public void CreateShippingAgent_WithoutRepresentatives_ShouldThrowException()
        {
            Assert.Throws<BusinessRuleValidationException>(() =>
                new ShippingAgent("Porto Shipping", "PSL", "Rua das Docas 10", "PT123456789", new List<SARep>())
            );
        }
    }
}
