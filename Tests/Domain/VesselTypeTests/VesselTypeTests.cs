using System;
using Xunit;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Shared;

namespace Tests.Domain.VesselTests
{
    public class VesselTypeTests
    {
        [Fact]
        public void CreateVesselType_WithValidParameters_ShouldSucceed()
        {
            // Arrange
            string name = "Cargo";
            string description = "Standard cargo vessel type";
            int capacity = 30000;
            int maxRows = 20;
            int maxBays = 10;
            int maxTiers = 8;

            // Act
            var vesselType = new VesselType(name, description, capacity, maxRows, maxBays, maxTiers);

            // Assert
            Assert.NotNull(vesselType.Id);
            Assert.Equal(name, vesselType.Name);
            Assert.Equal(description, vesselType.Description);
            Assert.Equal(capacity, vesselType.Capacity);
            Assert.Equal(maxRows, vesselType.MaxRows);
            Assert.Equal(maxBays, vesselType.MaxBays);
            Assert.Equal(maxTiers, vesselType.MaxTiers);
            Assert.True(vesselType.Active);
        }

        [Fact]
        public void UpdateVesselType_WhenActive_ShouldChangeProperties()
        {
            // Arrange
            var vesselType = new VesselType("Cargo", "Desc", 30000, 20, 10, 8);

            // Act
            vesselType.Update("Bulk Carrier", "Carries solid cargo", 40000, 25, 12, 10);

            // Assert
            Assert.Equal("Bulk Carrier", vesselType.Name);
            Assert.Equal("Carries solid cargo", vesselType.Description);
            Assert.Equal(40000, vesselType.Capacity);
            Assert.Equal(25, vesselType.MaxRows);
            Assert.Equal(12, vesselType.MaxBays);
            Assert.Equal(10, vesselType.MaxTiers);
        }

        [Fact]
        public void MarkAsInactive_ShouldSetActiveToFalse()
        {
            // Arrange
            var vesselType = new VesselType("Cargo", "Desc", 30000, 20, 10, 8);

            // Act
            vesselType.MarkAsInactive();

            // Assert
            Assert.False(vesselType.Active);
        }

        [Fact]
        public void UpdateVesselType_WhenInactive_ShouldThrowException()
        {
            // Arrange
            var vesselType = new VesselType("Cargo", "Desc", 30000, 20, 10, 8);
            vesselType.MarkAsInactive();

            // Act & Assert
            var ex = Assert.Throws<BusinessRuleValidationException>(() =>
                vesselType.Update("Bulk Carrier", "Carries solid cargo", 40000, 25, 12, 10));

            Assert.Equal("Inactive vessel type cannot be updated.", ex.Message);
        }

        [Fact]
        public void CreateVesselType_WithEdgeValues_ShouldWork()
        {
            // Arrange
            var vesselType = new VesselType("Mini", "Small vessel", 1, 1, 1, 1);

            // Assert
            Assert.Equal(1, vesselType.Capacity);
            Assert.Equal(1, vesselType.MaxRows);
            Assert.Equal(1, vesselType.MaxBays);
            Assert.Equal(1, vesselType.MaxTiers);
        }
    }
}
