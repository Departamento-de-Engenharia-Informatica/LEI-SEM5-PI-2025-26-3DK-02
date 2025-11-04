using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Shared;

namespace Tests.Domain.VesselTypeTests
{
    public class VesselTypeServiceTests
    {
        private readonly Mock<IVesselTypeRepository> _repoMock;
        private readonly Mock<IUnitOfWork> _unitOfWorkMock;
        private readonly VesselTypeService _service;

        public VesselTypeServiceTests()
        {
            _repoMock = new Mock<IVesselTypeRepository>();
            _unitOfWorkMock = new Mock<IUnitOfWork>();
            _service = new VesselTypeService(_repoMock.Object, _unitOfWorkMock.Object);
        }

        [Fact]
        public async Task AddAsync_ShouldAddVesselType()
        {
            // Arrange
            var dto = new CreatingVesselTypeDto
            {
                Name = "Cargo",
                Description = "Carries goods",
                Capacity = 30000,
                MaxRows = 20,
                MaxBays = 10,
                MaxTiers = 8
            };

            _repoMock.Setup(r => r.AddAsync(It.IsAny<VesselType>()))
         .Returns((VesselType v) => Task.FromResult(v));

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.Equal(dto.Name, result.Name);
            Assert.Equal(dto.Description, result.Description);
            _repoMock.Verify(r => r.AddAsync(It.IsAny<VesselType>()), Times.Once);
            _unitOfWorkMock.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateAsync_ShouldUpdateVesselType_WhenExists()
        {
            // Arrange
            var vt = new VesselType("Cargo", "Desc", 30000, 20, 10, 8);
            _repoMock.Setup(r => r.GetByIdAsync(vt.Id)).ReturnsAsync(vt);

            var dto = new VesselTypeDto
            {
                Id = vt.Id.AsGuid(),
                Name = "Bulk Carrier",
                Description = "Carries solids",
                Capacity = 40000,
                MaxRows = 25,
                MaxBays = 12,
                MaxTiers = 10,
                Active = true
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            Assert.Equal(dto.Name, result.Name);
            Assert.Equal(dto.Description, result.Description);
            Assert.Equal(dto.Capacity, result.Capacity);
            _unitOfWorkMock.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateAsync_ShouldReturnNull_WhenNotFound()
        {
            // Arrange
            _repoMock.Setup(r => r.GetByIdAsync(It.IsAny<VesselTypeId>())).ReturnsAsync((VesselType)null);

            var dto = new VesselTypeDto
            {
                Id = Guid.NewGuid(),
                Name = "Test",
                Description = "Test",
                Capacity = 0,
                MaxRows = 0,
                MaxBays = 0,
                MaxTiers = 0,
                Active = true
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task InactivateAsync_ShouldMarkVesselTypeAsInactive()
        {
            // Arrange
            var vt = new VesselType("Cargo", "Desc", 30000, 20, 10, 8);
            _repoMock.Setup(r => r.GetByIdAsync(vt.Id)).ReturnsAsync(vt);

            // Act
            var result = await _service.InactivateAsync(vt.Id);

            // Assert
            Assert.False(result.Active);
            _unitOfWorkMock.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task InactivateAsync_ShouldReturnNull_WhenNotFound()
        {
            // Arrange
            _repoMock.Setup(r => r.GetByIdAsync(It.IsAny<VesselTypeId>())).ReturnsAsync((VesselType)null);

            // Act
            var result = await _service.InactivateAsync(new VesselTypeId(Guid.NewGuid()));

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task GetAllAsync_ShouldReturnListOfVesselTypes()
        {
            // Arrange
            var list = new List<VesselType>
            {
                new VesselType("Cargo", "Desc", 30000, 20, 10, 8),
                new VesselType("Tanker", "Desc", 40000, 25, 12, 10)
            };
            _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(list);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.Equal(2, result.Count);
        }
    }
}
