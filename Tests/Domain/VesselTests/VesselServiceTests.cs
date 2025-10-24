using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using DDDSample1.Domain.Vessels;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Shared;

namespace Tests.Domain.VesselTests
{
    public class VesselServiceTests
    {
        private readonly Mock<IVesselRepository> _mockVesselRepo;
        private readonly Mock<IVesselTypeRepository> _mockTypeRepo;
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly VesselService _service;

        public VesselServiceTests()
        {
            _mockVesselRepo = new Mock<IVesselRepository>();
            _mockTypeRepo = new Mock<IVesselTypeRepository>();
            _mockUnitOfWork = new Mock<IUnitOfWork>();

            _service = new VesselService(_mockVesselRepo.Object, _mockTypeRepo.Object, _mockUnitOfWork.Object);
        }

        [Fact]
        public async Task AddAsync_ShouldCallRepositoryAndUnitOfWork()
        {
            // Arrange
            var typeId = new VesselTypeId(Guid.NewGuid().ToString());
            var vesselType = new VesselType("Cargo", "Generic cargo", 30000, 20, 10, 8);

            _mockTypeRepo.Setup(x => x.GetByIdAsync(typeId)).ReturnsAsync(vesselType);

            var dto = new CreatingVesselDto
            {
                IMO = "1234567",
                Name = "Poseidon",
                VesselTypeId = typeId.AsString(),
                OperatorName = "Global Shipping"
            };

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            _mockVesselRepo.Verify(x => x.AddAsync(It.IsAny<Vessel>()), Times.Once);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);

            Assert.Equal("Poseidon", result.Name);
            Assert.Equal("Global Shipping", result.OperatorName);
            Assert.Equal("1234567", result.IMO);
        }

        [Fact]
        public async Task UpdateAsync_ShouldCallRepositoryAndUnitOfWork()
        {
            // Arrange
            var vesselId = new VesselId(Guid.NewGuid().ToString());
            var typeOld = new VesselType("Cargo", "Generic cargo", 30000, 20, 10, 8);
            var typeNew = new VesselType("Tanker", "Liquid carrier", 50000, 30, 15, 12);
            var vessel = new Vessel("2345674", "Atlantic Star", typeOld, "Blue Ocean Ltd.");

            _mockVesselRepo.Setup(x => x.GetByIdAsync(vesselId)).ReturnsAsync(vessel);
            _mockTypeRepo.Setup(x => x.GetByIdAsync(typeNew.Id)).ReturnsAsync(typeNew);

            var dto = new VesselDto
            {
                Id = vesselId.AsString(),
                IMO = vessel.IMO,
                Name = "Atlantic Star II",
                VesselTypeId = typeNew.Id.AsString(),
                OperatorName = "New Operator Ltd."
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.Equal("Atlantic Star II", result.Name);
            Assert.Equal("New Operator Ltd.", result.OperatorName);
            Assert.Equal(typeNew.Id.AsString(), result.VesselTypeId);
        }

        [Fact]
        public async Task GetAllAsync_ShouldCallRepository()
        {
            // Arrange
            var type = new VesselType("Cargo", "Generic cargo", 30000, 20, 10, 8);
            var vessels = new List<Vessel>
            {
                new Vessel("1234567", "Poseidon", type, "Global Shipping"),
                new Vessel("7654329", "Neptune", type, "OceanX")
            };
            _mockVesselRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(vessels);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            _mockVesselRepo.Verify(x => x.GetAllAsync(), Times.Once);
            Assert.Equal(2, result.Count);
        }

        [Fact]
        public async Task GetByIMOAsync_ShouldCallRepository()
        {
            // Arrange
            var vesselId = new VesselId(Guid.NewGuid().ToString());
            var type = new VesselType("Cargo", "Generic cargo", 30000, 20, 10, 8);
            var vessel = new Vessel("2345674", "Atlantic Star", type, "Blue Ocean Ltd.");

            _mockVesselRepo.Setup(x => x.GetByIMOAsync(vesselId)).ReturnsAsync(vessel);

            // Act
            var result = await _service.GetByIMOAsync(vesselId);

            // Assert
            _mockVesselRepo.Verify(x => x.GetByIMOAsync(vesselId), Times.Once);
            Assert.NotNull(result);
            Assert.Equal("Atlantic Star", result.Name);
        }
    }
}
