using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Moq;
using Xunit;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselTypes;

namespace DDDSample1.Tests.Domain
{
    public class DockServiceTests
    {
        private readonly Mock<IUnitOfWork> _mockUow;
        private readonly Mock<IDockRepository> _mockDockRepo;
        private readonly Mock<IVesselTypeRepository> _mockVesselRepo;
        private readonly DockService _service;

        public DockServiceTests()
        {
            _mockUow = new Mock<IUnitOfWork>();
            _mockDockRepo = new Mock<IDockRepository>();
            _mockVesselRepo = new Mock<IVesselTypeRepository>();

            _service = new DockService(_mockUow.Object, _mockDockRepo.Object, _mockVesselRepo.Object);
        }

        private Dock CreateSampleDock()
        {
            var vt = new VesselType("Cargo", "Type A", 200, 10, 20, 30);
            return new Dock("Dock A", "Lisboa", 500, 50, 10, 4, new List<VesselType> { vt });
        }

        [Fact]
        public async Task GetAllAsync_ReturnsDockDTOs()
        {
            var dock = CreateSampleDock();
            _mockDockRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(new List<Dock> { dock });

            var result = await _service.GetAllAsync();

            Assert.Single(result);
            Assert.Equal("Dock A", result[0].Name);
        }

        [Fact]
        public async Task GetByIdAsync_ReturnsDockDTO_WhenExists()
        {
            var dock = CreateSampleDock();
            var id = dock.Id;
            _mockDockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(dock);

            var result = await _service.GetByIdAsync(id);

            Assert.NotNull(result);
            Assert.Equal("Dock A", result.Name);
        }

        [Fact]
        public async Task GetByIdAsync_ReturnsNull_WhenNotFound()
        {
            var id = new DockId(Guid.NewGuid());
            _mockDockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync((Dock)null);

            var result = await _service.GetByIdAsync(id);

            Assert.Null(result);
        }

        [Fact]
        public async Task AddAsync_CreatesDock_Successfully()
        {
            // Arrange
            var vt = new VesselType("Cargo", "Type A", 200, 10, 20, 30);

            _mockVesselRepo.Setup(r => r.GetByIdAsync(vt.Id)).ReturnsAsync(vt);

            var dto = new CreatingDockDTO
            {
                Name = "Dock A",
                Location = "Lisboa",
                Length = 500,
                Depth = 50,
                MaxDraft = 10,
                STSCranes = 4,
                VesselTypes = new List<Guid> { vt.Id.AsGuid() }
            };
            
            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            _mockDockRepo.Verify(r => r.AddAsync(It.IsAny<Dock>()), Times.Once);
            _mockUow.Verify(u => u.CommitAsync(), Times.Once);
            Assert.Equal("Dock A", result.Name);
        }

        [Fact]
        public async Task AddAsync_Throws_WhenVesselTypeDoesNotExist()
        {
            var vtId = Guid.NewGuid();

            var dto = new CreatingDockDTO
            {
                Name = "Dock A",
                Location = "Lisboa",
                Length = 500,
                Depth = 50,
                MaxDraft = 10,
                STSCranes = 4,
                VesselTypes = new List<Guid> { vtId }
            };

            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => _service.AddAsync(dto));
        }

        [Fact]
        public async Task ChangeStatusAsync_TogglesStatus()
        {
            var dock = CreateSampleDock();
            var id = dock.Id;
            _mockDockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(dock);

            var result = await _service.ChangeStatusAsync(id);

            Assert.NotNull(result);
            Assert.False(result.Active);
            _mockUow.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateNameAsync_UpdatesDockName()
        {
            var dock = CreateSampleDock();
            var id = dock.Id;
            _mockDockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(dock);

            var result = await _service.UpdateNameAsync(id, "Dock B");

            Assert.Equal("Dock B", result.Name);
            _mockUow.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateLocationAsync_UpdatesDockLocation()
        {
            var dock = CreateSampleDock();
            var id = dock.Id;
            _mockDockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(dock);

            var result = await _service.UpdateLocationAsync(id, "Porto");

            Assert.Equal("Porto", result.Location);
            _mockUow.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateDimensionsAsync_UpdatesDockMeasurements()
        {
            var dock = CreateSampleDock();
            var id = dock.Id;
            _mockDockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(dock);

            var result = await _service.UpdateDimensionsAsync(id, 600, 60, 15);

            Assert.Equal(600, result.Length);
            Assert.Equal(60, result.Depth);
            Assert.Equal(15, result.MaxDraft);
            _mockUow.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task AddVesselTypeAsync_AddsTypeAndCommits()
        {
            var dock = CreateSampleDock();
            var vt = new VesselType("Tanker", "Type B", 300, 12, 25, 35);
            var dockId = dock.Id;
            var vtId = vt.Id;

            _mockDockRepo.Setup(r => r.GetByIdAsync(dockId)).ReturnsAsync(dock);
            _mockVesselRepo.Setup(r => r.GetByIdAsync(vtId)).ReturnsAsync(vt);

            var result = await _service.AddVesselTypeAsync(dockId, vtId);

            Assert.Contains(vt.Id.AsGuid(), result.VesselTypes);
            _mockUow.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task RemoveVesselTypeAsync_RemovesTypeAndCommits()
        {
            var vt = new VesselType("Cargo", "Type A", 200, 10, 20, 30);
            var dock = new Dock("Dock A", "Lisboa", 500, 50, 10, 4, new List<VesselType> { vt });

            _mockDockRepo.Setup(r => r.GetByIdAsync(dock.Id)).ReturnsAsync(dock);
            _mockVesselRepo.Setup(r => r.GetByIdAsync(vt.Id)).ReturnsAsync(vt);

            var result = await _service.RemoveVesselTypeAsync(dock.Id, vt.Id);

            Assert.DoesNotContain(vt.Id.AsGuid(), result.VesselTypes);
            _mockUow.Verify(u => u.CommitAsync(), Times.Once);
        }
    }
}
