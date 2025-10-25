using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using DDDSample1.Domain.StorageArea;
using DDDSample1.Domain.Shared;

namespace Tests.Domain.StorageAreaTests
{
    public class StorageAreaServiceTests
    {
        private readonly Mock<IStorageAreaRepository> _mockRepo;
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly StorageAreaService _service;

        public StorageAreaServiceTests()
        {
            _mockRepo = new Mock<IStorageAreaRepository>();
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _service = new StorageAreaService(_mockUnitOfWork.Object, _mockRepo.Object);
        }

        [Fact]
        public async Task AddAsync_WithValidPortScopeStorageArea_ShouldSucceed()
        {
            // Arrange
            var dto = new CreatingStorageAreaDto
            {
                Code = "SA-PORT-001",
                Description = "Port-wide storage area",
                Location = "Central Zone",
                Type = "Warehouse",
                MaxCapacityTEU = 2000,
                PortScope = true,
                ServedDocks = null
            };

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            _mockRepo.Verify(x => x.AddAsync(It.IsAny<StorageArea>()), Times.Once);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);

            Assert.Equal(dto.Code, result.Code);
            Assert.Equal(dto.Description, result.Description);
            Assert.Equal(dto.Location, result.Location);
            Assert.Equal(dto.Type, result.Type);
            Assert.Equal(dto.MaxCapacityTEU, result.MaxCapacityTEU);
            Assert.Equal(0, result.CurrentOccupancyTEU);
            Assert.True(result.PortScope);
            Assert.True(result.Active);
            Assert.Empty(result.ServedDocks);
        }

        [Fact]
        public async Task AddAsync_WithDockScopeStorageArea_ShouldSucceed()
        {
            // Arrange
            var dockId1 = Guid.NewGuid();
            var dockId2 = Guid.NewGuid();
            var dto = new CreatingStorageAreaDto
            {
                Code = "SA-DOCK-001",
                Description = "Dock-specific storage area",
                Location = "Dock Zone 1",
                Type = "Yard",
                MaxCapacityTEU = 500,
                PortScope = false,
                ServedDocks = new List<StorageAreaDockRelationDto>
                {
                    new StorageAreaDockRelationDto { DockId = dockId1, DistanceMeters = 100 },
                    new StorageAreaDockRelationDto { DockId = dockId2, DistanceMeters = 150 }
                }
            };

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            _mockRepo.Verify(x => x.AddAsync(It.IsAny<StorageArea>()), Times.Once);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);

            Assert.Equal(dto.Code, result.Code);
            Assert.False(result.PortScope);
            Assert.Equal(2, result.ServedDocks.Count);
        }

        [Fact]
        public async Task AddAsync_WithInvalidType_ShouldThrowException()
        {
            // Arrange
            var dto = new CreatingStorageAreaDto
            {
                Code = "SA-001",
                Description = "Test storage area",
                Location = "Test Location",
                Type = "InvalidType",
                MaxCapacityTEU = 1000,
                PortScope = true
            };

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(() => _service.AddAsync(dto));
        }

        [Fact]
        public async Task GetAllAsync_ShouldReturnAllStorageAreas()
        {
            // Arrange
            var storageAreas = new List<StorageArea>
            {
                new StorageArea("SA001", "Storage Area 1", "Location 1", StorageAreaType.Warehouse, 1000, true),
                new StorageArea("SA002", "Storage Area 2", "Location 2", StorageAreaType.Yard, 500, false)
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(storageAreas);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            _mockRepo.Verify(x => x.GetAllAsync(), Times.Once);
            Assert.Equal(2, result.Count);
            Assert.Equal("SA001", result[0].Code);
            Assert.Equal("SA002", result[1].Code);
        }

        [Fact]
        public async Task GetAllAsync_WithEmptyRepository_ShouldReturnEmptyList()
        {
            // Arrange
            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(new List<StorageArea>());

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            _mockRepo.Verify(x => x.GetAllAsync(), Times.Once);
            Assert.Empty(result);
        }

        [Fact]
        public async Task GetByIdAsync_WithExistingId_ShouldReturnStorageArea()
        {
            // Arrange
            var storageAreaId = new StorageAreaId(Guid.NewGuid());
            var storageArea = new StorageArea("SA001", "Storage Area 1", "Location 1", StorageAreaType.Warehouse, 1000, true);

            _mockRepo.Setup(x => x.GetByIdAsync(storageAreaId)).ReturnsAsync(storageArea);

            // Act
            var result = await _service.GetByIdAsync(storageAreaId);

            // Assert
            _mockRepo.Verify(x => x.GetByIdAsync(storageAreaId), Times.Once);
            Assert.NotNull(result);
            Assert.Equal("SA001", result.Code);
        }

        [Fact]
        public async Task GetByIdAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var storageAreaId = new StorageAreaId(Guid.NewGuid());
            _mockRepo.Setup(x => x.GetByIdAsync(storageAreaId)).ReturnsAsync((StorageArea)null);

            // Act
            var result = await _service.GetByIdAsync(storageAreaId);

            // Assert
            _mockRepo.Verify(x => x.GetByIdAsync(storageAreaId), Times.Once);
            Assert.Null(result);
        }

        [Fact]
        public async Task UpdateAsync_WithValidData_ShouldUpdateStorageArea()
        {
            // Arrange
            var storageAreaId = Guid.NewGuid();
            var storageArea = new StorageArea("SA001", "Old Description", "Old Location", StorageAreaType.Warehouse, 1000, true);

            _mockRepo.Setup(x => x.GetByIdAsync(new StorageAreaId(storageAreaId))).ReturnsAsync(storageArea);

            var dto = new UpdatingStorageAreaDto
            {
                Id = storageAreaId,
                Description = "New Description",
                Location = "New Location",
                MaxCapacityTEU = 1500,
                CurrentOccupancyTEU = 800,
                ServedDocks = null
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.Equal("New Description", result.Description);
            Assert.Equal("New Location", result.Location);
            Assert.Equal(1500, result.MaxCapacityTEU);
            Assert.Equal(800, result.CurrentOccupancyTEU);
        }

        [Fact]
        public async Task UpdateAsync_WithServedDocks_ShouldUpdateDocks()
        {
            // Arrange
            var storageAreaId = Guid.NewGuid();
            var storageArea = new StorageArea("SA001", "Description", "Location", StorageAreaType.Yard, 1000, false);

            _mockRepo.Setup(x => x.GetByIdAsync(new StorageAreaId(storageAreaId))).ReturnsAsync(storageArea);

            var dto = new UpdatingStorageAreaDto
            {
                Id = storageAreaId,
                Description = "Description",
                Location = "Location",
                MaxCapacityTEU = 1000,
                CurrentOccupancyTEU = 0,
                ServedDocks = new List<StorageAreaDockRelationDto>
                {
                    new StorageAreaDockRelationDto { DockId = Guid.NewGuid(), DistanceMeters = 200 },
                    new StorageAreaDockRelationDto { DockId = Guid.NewGuid(), DistanceMeters = 300 }
                }
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.Equal(2, result.ServedDocks.Count);
        }

        [Fact]
        public async Task UpdateAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var storageAreaId = Guid.NewGuid();
            _mockRepo.Setup(x => x.GetByIdAsync(new StorageAreaId(storageAreaId))).ReturnsAsync((StorageArea)null);

            var dto = new UpdatingStorageAreaDto
            {
                Id = storageAreaId,
                Description = "New Description",
                Location = "New Location"
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            Assert.Null(result);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task UpdateAsync_WithPartialData_ShouldUpdateOnlyProvidedFields()
        {
            // Arrange
            var storageAreaId = Guid.NewGuid();
            var storageArea = new StorageArea("SA001", "Old Description", "Old Location", StorageAreaType.Warehouse, 1000, true);
            storageArea.UpdateOccupancy(500);

            _mockRepo.Setup(x => x.GetByIdAsync(new StorageAreaId(storageAreaId))).ReturnsAsync(storageArea);

            var dto = new UpdatingStorageAreaDto
            {
                Id = storageAreaId,
                Description = "New Description",
                Location = "Old Location",
                MaxCapacityTEU = null, // Should keep existing value
                CurrentOccupancyTEU = null // Should keep existing value
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("New Description", result.Description);
            Assert.Equal(1000, result.MaxCapacityTEU); // Original value
            Assert.Equal(500, result.CurrentOccupancyTEU); // Original value
        }

        [Fact]
        public async Task InactivateAsync_WithExistingStorageArea_ShouldMarkAsInactive()
        {
            // Arrange
            var storageAreaId = new StorageAreaId(Guid.NewGuid());
            var storageArea = new StorageArea("SA001", "Description", "Location", StorageAreaType.Warehouse, 1000, true);
            Assert.True(storageArea.Active);

            _mockRepo.Setup(x => x.GetByIdAsync(storageAreaId)).ReturnsAsync(storageArea);

            // Act
            var result = await _service.InactivateAsync(storageAreaId);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.False(result.Active);
        }

        [Fact]
        public async Task InactivateAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var storageAreaId = new StorageAreaId(Guid.NewGuid());
            _mockRepo.Setup(x => x.GetByIdAsync(storageAreaId)).ReturnsAsync((StorageArea)null);

            // Act
            var result = await _service.InactivateAsync(storageAreaId);

            // Assert
            Assert.Null(result);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task DeleteAsync_WithInactiveStorageArea_ShouldSucceed()
        {
            // Arrange
            var storageAreaId = new StorageAreaId(Guid.NewGuid());
            var storageArea = new StorageArea("SA001", "Description", "Location", StorageAreaType.Warehouse, 1000, true);
            storageArea.MarkAsInactive();

            _mockRepo.Setup(x => x.GetByIdAsync(storageAreaId)).ReturnsAsync(storageArea);

            // Act
            var result = await _service.DeleteAsync(storageAreaId);

            // Assert
            _mockRepo.Verify(x => x.Remove(storageArea), Times.Once);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
        }

        [Fact]
        public async Task DeleteAsync_WithActiveStorageArea_ShouldThrowException()
        {
            // Arrange
            var storageAreaId = new StorageAreaId(Guid.NewGuid());
            var storageArea = new StorageArea("SA001", "Description", "Location", StorageAreaType.Warehouse, 1000, true);
            Assert.True(storageArea.Active);

            _mockRepo.Setup(x => x.GetByIdAsync(storageAreaId)).ReturnsAsync(storageArea);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(
                () => _service.DeleteAsync(storageAreaId)
            );
            Assert.Equal("It is not possible to delete an active storage area.", exception.Message);
            _mockRepo.Verify(x => x.Remove(It.IsAny<StorageArea>()), Times.Never);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task DeleteAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var storageAreaId = new StorageAreaId(Guid.NewGuid());
            _mockRepo.Setup(x => x.GetByIdAsync(storageAreaId)).ReturnsAsync((StorageArea)null);

            // Act
            var result = await _service.DeleteAsync(storageAreaId);

            // Assert
            Assert.Null(result);
            _mockRepo.Verify(x => x.Remove(It.IsAny<StorageArea>()), Times.Never);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task CompleteWorkflow_CreateUpdateInactivateDelete_ShouldWorkCorrectly()
        {
            // Arrange - Create
            var createDto = new CreatingStorageAreaDto
            {
                Code = "SA-WORKFLOW-001",
                Description = "Workflow test storage",
                Location = "Test Zone",
                Type = "Warehouse",
                MaxCapacityTEU = 1000,
                PortScope = true
            };

            var createdResult = await _service.AddAsync(createDto);
            Assert.NotNull(createdResult);
            var createdId = new StorageAreaId(createdResult.Id);

            // Setup for subsequent operations
            var storageArea = new StorageArea(
                createDto.Code, 
                createDto.Description, 
                createDto.Location, 
                StorageAreaType.Warehouse, 
                createDto.MaxCapacityTEU, 
                createDto.PortScope
            );

            _mockRepo.Setup(x => x.GetByIdAsync(createdId)).ReturnsAsync(storageArea);

            // Act - Update
            var updateDto = new UpdatingStorageAreaDto
            {
                Id = createdResult.Id,
                Description = "Updated description",
                Location = "Updated location",
                MaxCapacityTEU = 1500,
                CurrentOccupancyTEU = 500
            };

            var updatedResult = await _service.UpdateAsync(updateDto);
            Assert.NotNull(updatedResult);
            Assert.Equal("Updated description", updatedResult.Description);

            // Act - Inactivate
            var inactivatedResult = await _service.InactivateAsync(createdId);
            Assert.NotNull(inactivatedResult);

            // Update mock to return inactive storage area
            storageArea.MarkAsInactive();

            // Act - Delete
            var deletedResult = await _service.DeleteAsync(createdId);
            Assert.NotNull(deletedResult);

            // Verify all operations were committed
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.AtLeast(3));
        }
    }
}
