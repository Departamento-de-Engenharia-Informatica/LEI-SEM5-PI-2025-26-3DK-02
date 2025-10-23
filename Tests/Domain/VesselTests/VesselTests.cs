using DDDSample1.Domain.Vessels; 
using Xunit;
using Xunit.Abstractions;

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
    }
}
