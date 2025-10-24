using DDDSample1.Domain.Vessels; 
using Xunit;
using Xunit.Abstractions;
using System;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselTypes;

namespace Tests.Domain.VesselTests
{
    public class VesselTests
    {
        private readonly ITestOutputHelper _output;

        public VesselTests(ITestOutputHelper output)
        {
            _output = output;
        }

        [Fact]
        public void CreateVessel_WithValidParameters_ShouldSucceed()
        {
            // Arrange
            var imo = "1234567";
            var name = "Oceanic Voyager";
            var vesselType = new DDDSample1.Domain.VesselTypes.VesselType("Container Ship", "A large container ship.", 20000, 20, 10, 8);
            var vessel = new DDDSample1.Domain.Vessels.Vessel(imo, name, vesselType, "Global Shipping Co.");

            // Assert
            Assert.Equal(imo, vessel.IMO);
            Assert.Equal(name, vessel.Name);
            Assert.Equal(vesselType, vessel.Type);
            Assert.Equal("Global Shipping Co.", vessel.OperatorName);

            _output.WriteLine($"Vessel created with IMO: {vessel.IMO}, Name: {vessel.Name}");
        }

        [Fact]
        public void CreateVessel_WithInvalidIMO_ShouldThrowException()
        {
            // Arrange
            var invalidImo = "ABC1234";
            var name = "Oceanic Voyager";
            var vesselType = new DDDSample1.Domain.VesselTypes.VesselType("Container Ship", "A large container ship.", 20000, 20, 10, 8);

            // Act & Assert
            Assert.Throws<DDDSample1.Domain.Shared.BusinessRuleValidationException>(
                () => new DDDSample1.Domain.Vessels.Vessel(invalidImo, name, vesselType, "Global Shipping Co.")
            );
        }

        [Fact]
        public void CreateVessel_WithEmptyName_ShouldThrowException()
        {
            // Arrange
            var imo = "1234567";
            var emptyName = "";
            var vesselType = new DDDSample1.Domain.VesselTypes.VesselType("Container Ship", "A large container ship.", 20000, 20, 10, 8);

            // Act & Assert
            Assert.Throws<DDDSample1.Domain.Shared.BusinessRuleValidationException>(
                () => new DDDSample1.Domain.Vessels.Vessel(imo, emptyName, vesselType, "Global Shipping Co.")
            );
        }

    [Fact]
        public void UpdateVessel_WithValidParameters_ShouldUpdateProperties()
        {
            // Arrange
            var type1 = new VesselType("Bulk Carrier", "Carries cargo", 30000, 25, 12, 8);
            var vessel = new Vessel("9074729", "Atlantic Star", type1, "Blue Ocean Ltd.");

            var newType = new VesselType("Tanker", "Carries liquids", 40000, 30, 15, 10);
            var newName = "Atlantic Star II";
            var newOperator = "New Operator Ltd.";

            // Act
            vessel.Update(newName, newType, newOperator);

            // Assert
            Assert.Equal(newName, vessel.Name);
            Assert.Equal(newType, vessel.Type);
            Assert.Equal(newOperator, vessel.OperatorName);
        }

        [Fact]
        public void UpdateVessel_WithEmptyName_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var type = new VesselType("Bulk Carrier", "Carries cargo", 30000, 25, 12, 8);
            var vessel = new Vessel("9074729", "Atlantic Star", type, "Blue Ocean Ltd.");

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                vessel.Update("", type, "Blue Ocean Ltd."));
        }

        [Fact]
        public void UpdateVessel_WithNullType_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var type = new VesselType("Bulk Carrier", "Carries cargo", 30000, 25, 12, 8);
            var vessel = new Vessel("9074729", "Atlantic Star", type, "Blue Ocean Ltd.");

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                vessel.Update("Atlantic Star", null, "Blue Ocean Ltd."));
        }

        [Fact]
        public void UpdateVessel_WithEmptyOperator_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var type = new VesselType("Bulk Carrier", "Carries cargo", 30000, 25, 12, 8);
            var vessel = new Vessel("9074729", "Atlantic Star", type, "Blue Ocean Ltd.");

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                vessel.Update("Atlantic Star", type, ""));
        }
    

    }
}
