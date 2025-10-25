using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using Moq;
using DDDSample1.Domain.PhysicalResources;
using DDDSample1.Domain.Shared;

namespace Tests.Domain.PhysicalResourceTests
{
    public class PhysicalResourceServiceTests
    {
        private readonly Mock<IPhysicalResourceRepository> _mockRepo;
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly PhysicalResourceService _service;

        public PhysicalResourceServiceTests()
        {
            _mockRepo = new Mock<IPhysicalResourceRepository>();
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _service = new PhysicalResourceService(_mockUnitOfWork.Object, _mockRepo.Object);
        }

        [Fact]
        public async Task AddAsync_WithValidData_ShouldSucceed()
        {
            // Arrange
            var dto = new CreatingPhysicalResourceDto
            {
                Code = "RES001",
                Description = "Main Crane",
                Type = "Crane",
                OperationalCapacity = 50,
                AssignedAreaId = Guid.NewGuid().ToString(),
                SetupTimeMinutes = 30,
                RequiredQualifications = new List<string> { "Crane Operator", "Safety Inspector" }
            };

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            _mockRepo.Verify(x => x.AddAsync(It.IsAny<PhysicalResource>()), Times.Once);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);

            Assert.Equal(dto.Code, result.Code);
            Assert.Equal(dto.Description, result.Description);
            Assert.Equal(dto.Type, result.Type);
            Assert.Equal(dto.OperationalCapacity, result.OperationalCapacity);
            Assert.Equal(dto.SetupTimeMinutes, result.SetupTimeMinutes);
            Assert.Equal(2, result.RequiredQualifications.Count);
            Assert.Contains("Crane Operator", result.RequiredQualifications);
            Assert.Equal("Active", result.Status);
            Assert.True(result.Active);
        }

        [Fact]
        public async Task AddAsync_WithMinimalData_ShouldSucceed()
        {
            // Arrange
            var dto = new CreatingPhysicalResourceDto
            {
                Code = "RES002",
                Description = "Basic Equipment",
                Type = "Equipment",
                OperationalCapacity = 10,
                AssignedAreaId = null,
                SetupTimeMinutes = null,
                RequiredQualifications = null
            };

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            _mockRepo.Verify(x => x.AddAsync(It.IsAny<PhysicalResource>()), Times.Once);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);

            Assert.Equal(dto.Code, result.Code);
            Assert.Null(result.AssignedAreaId);
            Assert.Null(result.SetupTimeMinutes);
            Assert.Empty(result.RequiredQualifications);
        }

        [Fact]
        public async Task AddAsync_WithAllResourceTypes_ShouldSucceed()
        {
            // Test all resource types
            var types = new[] { "Crane", "Truck", "Equipment", "Other" };

            foreach (var type in types)
            {
                var dto = new CreatingPhysicalResourceDto
                {
                    Code = $"RES-{type}",
                    Description = $"{type} Description",
                    Type = type,
                    OperationalCapacity = 50
                };

                var result = await _service.AddAsync(dto);
                Assert.Equal(type, result.Type);
            }

            _mockRepo.Verify(x => x.AddAsync(It.IsAny<PhysicalResource>()), Times.Exactly(4));
        }

        [Fact]
        public async Task AddAsync_WithInvalidType_ShouldThrowException()
        {
            // Arrange
            var dto = new CreatingPhysicalResourceDto
            {
                Code = "RES003",
                Description = "Invalid Type Resource",
                Type = "InvalidType",
                OperationalCapacity = 50
            };

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(() => _service.AddAsync(dto));
        }

        [Fact]
        public async Task GetAllAsync_ShouldReturnAllResources()
        {
            // Arrange
            var resources = new List<PhysicalResource>
            {
                new PhysicalResource("RES001", "Resource 1", ResourceType.Crane, 50),
                new PhysicalResource("RES002", "Resource 2", ResourceType.Truck, 30)
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            _mockRepo.Verify(x => x.GetAllAsync(), Times.Once);
            Assert.Equal(2, result.Count);
            Assert.Equal("RES001", result[0].Code);
            Assert.Equal("RES002", result[1].Code);
        }

        [Fact]
        public async Task GetAllAsync_WithEmptyRepository_ShouldReturnEmptyList()
        {
            // Arrange
            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(new List<PhysicalResource>());

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            _mockRepo.Verify(x => x.GetAllAsync(), Times.Once);
            Assert.Empty(result);
        }

        [Fact]
        public async Task GetByIdAsync_WithExistingId_ShouldReturnResource()
        {
            // Arrange
            var resourceId = new PhysicalResourceId(Guid.NewGuid());
            var resource = new PhysicalResource("RES001", "Test Resource", ResourceType.Equipment, 25);

            _mockRepo.Setup(x => x.GetByIdAsync(resourceId)).ReturnsAsync(resource);

            // Act
            var result = await _service.GetByIdAsync(resourceId);

            // Assert
            _mockRepo.Verify(x => x.GetByIdAsync(resourceId), Times.Once);
            Assert.NotNull(result);
            Assert.Equal("RES001", result.Code);
        }

        [Fact]
        public async Task GetByIdAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var resourceId = new PhysicalResourceId(Guid.NewGuid());
            _mockRepo.Setup(x => x.GetByIdAsync(resourceId)).ReturnsAsync((PhysicalResource)null);

            // Act
            var result = await _service.GetByIdAsync(resourceId);

            // Assert
            _mockRepo.Verify(x => x.GetByIdAsync(resourceId), Times.Once);
            Assert.Null(result);
        }

        [Fact]
        public async Task UpdateAsync_WithValidData_ShouldSucceed()
        {
            // Arrange
            var resourceId = Guid.NewGuid();
            var resource = new PhysicalResource("RES001", "Old Description", ResourceType.Crane, 50);

            _mockRepo.Setup(x => x.GetByIdAsync(new PhysicalResourceId(resourceId))).ReturnsAsync(resource);

            var dto = new UpdatingPhysicalResourceDto
            {
                Id = resourceId,
                Description = "New Description",
                OperationalCapacity = 75,
                SetupTimeMinutes = 45,
                AssignedAreaId = Guid.NewGuid().ToString(),
                Status = "UnderMaintenance"
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.Equal("New Description", result.Description);
            Assert.Equal(75, result.OperationalCapacity);
            Assert.Equal(45, result.SetupTimeMinutes);
            Assert.Equal("UnderMaintenance", result.Status);
        }

        [Fact]
        public async Task UpdateAsync_WithPartialData_ShouldUpdateOnlyProvidedFields()
        {
            // Arrange
            var resourceId = Guid.NewGuid();
            var originalAreaId = Guid.NewGuid();
            var resource = new PhysicalResource("RES001", "Original Description", ResourceType.Truck, 50,
                                               originalAreaId, 30);

            _mockRepo.Setup(x => x.GetByIdAsync(new PhysicalResourceId(resourceId))).ReturnsAsync(resource);

            var dto = new UpdatingPhysicalResourceDto
            {
                Id = resourceId,
                Description = "Updated Description",
                OperationalCapacity = null,
                SetupTimeMinutes = null,
                AssignedAreaId = null,
                Status = null
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Updated Description", result.Description);
            Assert.Equal(50, result.OperationalCapacity); // Original value
            Assert.Equal(30, result.SetupTimeMinutes); // Original value
            Assert.Equal(originalAreaId, result.AssignedAreaId); // Original value
        }

        [Fact]
        public async Task UpdateAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var resourceId = Guid.NewGuid();
            _mockRepo.Setup(x => x.GetByIdAsync(new PhysicalResourceId(resourceId))).ReturnsAsync((PhysicalResource)null);

            var dto = new UpdatingPhysicalResourceDto
            {
                Id = resourceId,
                Description = "New Description"
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            Assert.Null(result);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task UpdateAsync_WithInactiveResource_ShouldThrowException()
        {
            // Arrange
            var resourceId = Guid.NewGuid();
            var resource = new PhysicalResource("RES001", "Description", ResourceType.Crane, 50);
            resource.MarkAsInactive();

            _mockRepo.Setup(x => x.GetByIdAsync(new PhysicalResourceId(resourceId))).ReturnsAsync(resource);

            var dto = new UpdatingPhysicalResourceDto
            {
                Id = resourceId,
                Description = "Should Fail"
            };

            // Act & Assert
            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => _service.UpdateAsync(dto));
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task UpdateAsync_StatusOnly_ShouldSucceed()
        {
            // Arrange
            var resourceId = Guid.NewGuid();
            var resource = new PhysicalResource("RES001", "Description", ResourceType.Crane, 50);

            _mockRepo.Setup(x => x.GetByIdAsync(new PhysicalResourceId(resourceId))).ReturnsAsync(resource);

            var dto = new UpdatingPhysicalResourceDto
            {
                Id = resourceId,
                Description = null,
                OperationalCapacity = null,
                SetupTimeMinutes = null,
                AssignedAreaId = null,
                Status = "UnderMaintenance"
            };

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("UnderMaintenance", result.Status);
        }

        [Fact]
        public async Task DeactivateAsync_WithExistingResource_ShouldSucceed()
        {
            // Arrange
            var resourceId = new PhysicalResourceId(Guid.NewGuid());
            var resource = new PhysicalResource("RES001", "Description", ResourceType.Crane, 50);
            Assert.True(resource.Active);

            _mockRepo.Setup(x => x.GetByIdAsync(resourceId)).ReturnsAsync(resource);

            // Act
            var result = await _service.DeactivateAsync(resourceId);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.False(result.Active);
            Assert.Equal("Inactive", result.Status);
        }

        [Fact]
        public async Task DeactivateAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var resourceId = new PhysicalResourceId(Guid.NewGuid());
            _mockRepo.Setup(x => x.GetByIdAsync(resourceId)).ReturnsAsync((PhysicalResource)null);

            // Act
            var result = await _service.DeactivateAsync(resourceId);

            // Assert
            Assert.Null(result);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task ActivateAsync_WithInactiveResource_ShouldSucceed()
        {
            // Arrange
            var resourceId = new PhysicalResourceId(Guid.NewGuid());
            var resource = new PhysicalResource("RES001", "Description", ResourceType.Truck, 50);
            resource.MarkAsInactive();
            Assert.False(resource.Active);

            _mockRepo.Setup(x => x.GetByIdAsync(resourceId)).ReturnsAsync(resource);

            // Act
            var result = await _service.ActivateAsync(resourceId);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.True(result.Active);
            Assert.Equal("Active", result.Status);
        }

        [Fact]
        public async Task ActivateAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var resourceId = new PhysicalResourceId(Guid.NewGuid());
            _mockRepo.Setup(x => x.GetByIdAsync(resourceId)).ReturnsAsync((PhysicalResource)null);

            // Act
            var result = await _service.ActivateAsync(resourceId);

            // Assert
            Assert.Null(result);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task SearchAsync_WithoutFilters_ShouldReturnAllResources()
        {
            // Arrange
            var resources = new List<PhysicalResource>
            {
                new PhysicalResource("RES001", "Crane A", ResourceType.Crane, 50),
                new PhysicalResource("RES002", "Truck B", ResourceType.Truck, 30)
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.SearchAsync(null, null, null, null);

            // Assert
            Assert.Equal(2, result.Count);
        }

        [Fact]
        public async Task SearchAsync_ByCode_ShouldReturnFilteredResources()
        {
            // Arrange
            var resources = new List<PhysicalResource>
            {
                new PhysicalResource("RES001", "Crane A", ResourceType.Crane, 50),
                new PhysicalResource("RES002", "Truck B", ResourceType.Truck, 30),
                new PhysicalResource("RES003", "Equipment C", ResourceType.Equipment, 20)
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.SearchAsync("RES001", null, null, null);

            // Assert
            Assert.Single(result);
            Assert.Equal("RES001", result[0].Code);
        }

        [Fact]
        public async Task SearchAsync_ByDescription_ShouldReturnFilteredResources()
        {
            // Arrange
            var resources = new List<PhysicalResource>
            {
                new PhysicalResource("RES001", "Main Crane", ResourceType.Crane, 50),
                new PhysicalResource("RES002", "Auxiliary Crane", ResourceType.Crane, 30),
                new PhysicalResource("RES003", "Delivery Truck", ResourceType.Truck, 20)
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.SearchAsync(null, "Crane", null, null);

            // Assert
            Assert.Equal(2, result.Count);
            Assert.All(result, r => Assert.Contains("Crane", r.Description));
        }

        [Fact]
        public async Task SearchAsync_ByType_ShouldReturnFilteredResources()
        {
            // Arrange
            var resources = new List<PhysicalResource>
            {
                new PhysicalResource("RES001", "Crane A", ResourceType.Crane, 50),
                new PhysicalResource("RES002", "Crane B", ResourceType.Crane, 40),
                new PhysicalResource("RES003", "Truck A", ResourceType.Truck, 30)
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.SearchAsync(null, null, "Crane", null);

            // Assert
            Assert.Equal(2, result.Count);
            Assert.All(result, r => Assert.Equal("Crane", r.Type));
        }

        [Fact]
        public async Task SearchAsync_ByStatus_ShouldReturnFilteredResources()
        {
            // Arrange
            var resource1 = new PhysicalResource("RES001", "Active Resource", ResourceType.Crane, 50);
            var resource2 = new PhysicalResource("RES002", "Maintenance Resource", ResourceType.Truck, 30);
            resource2.UpdateStatus(ResourceStatus.UnderMaintenance);

            var resources = new List<PhysicalResource> { resource1, resource2 };
            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.SearchAsync(null, null, null, "UnderMaintenance");

            // Assert
            Assert.Single(result);
            Assert.Equal("UnderMaintenance", result[0].Status);
        }

        [Fact]
        public async Task SearchAsync_WithMultipleFilters_ShouldReturnFilteredResources()
        {
            // Arrange
            var resources = new List<PhysicalResource>
            {
                new PhysicalResource("RES001", "Main Crane", ResourceType.Crane, 50),
                new PhysicalResource("RES002", "Auxiliary Crane", ResourceType.Crane, 30),
                new PhysicalResource("RES003", "Main Truck", ResourceType.Truck, 20)
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.SearchAsync(null, "Main", "Crane", null);

            // Assert
            Assert.Single(result);
            Assert.Equal("RES001", result[0].Code);
        }

        [Fact]
        public async Task SearchAsync_WithNoMatches_ShouldReturnEmptyList()
        {
            // Arrange
            var resources = new List<PhysicalResource>
            {
                new PhysicalResource("RES001", "Crane A", ResourceType.Crane, 50)
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.SearchAsync("NonExistent", null, null, null);

            // Assert
            Assert.Empty(result);
        }

        [Fact]
        public async Task SearchAsync_CaseInsensitive_ShouldWork()
        {
            // Arrange
            var resources = new List<PhysicalResource>
            {
                new PhysicalResource("RES001", "Main Crane", ResourceType.Crane, 50)
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.SearchAsync("res001", "main crane", "crane", "active");

            // Assert
            Assert.Single(result);
        }

        [Fact]
        public async Task CompleteWorkflow_CreateUpdateDeactivateActivate_ShouldWorkCorrectly()
        {
            // Arrange - Create
            var createDto = new CreatingPhysicalResourceDto
            {
                Code = "RES-WORKFLOW",
                Description = "Workflow Test Resource",
                Type = "Crane",
                OperationalCapacity = 100,
                SetupTimeMinutes = 30,
                RequiredQualifications = new List<string> { "Crane Operator" }
            };

            var createdResult = await _service.AddAsync(createDto);
            Assert.NotNull(createdResult);
            Assert.True(createdResult.Active);

            var resourceId = new PhysicalResourceId(createdResult.Id);
            var resource = new PhysicalResource(
                createDto.Code,
                createDto.Description,
                ResourceType.Crane,
                createDto.OperationalCapacity,
                null,
                createDto.SetupTimeMinutes,
                createDto.RequiredQualifications
            );

            _mockRepo.Setup(x => x.GetByIdAsync(resourceId)).ReturnsAsync(resource);

            // Act - Update
            var updateDto = new UpdatingPhysicalResourceDto
            {
                Id = createdResult.Id,
                Description = "Updated Description",
                OperationalCapacity = 150,
                SetupTimeMinutes = 45,
                Status = "UnderMaintenance"
            };

            var updatedResult = await _service.UpdateAsync(updateDto);
            Assert.NotNull(updatedResult);
            Assert.Equal("Updated Description", updatedResult.Description);

            // Act - Deactivate
            var deactivatedResult = await _service.DeactivateAsync(resourceId);
            Assert.NotNull(deactivatedResult);

            // Update mock to return deactivated resource
            resource.MarkAsInactive();

            // Act - Activate
            var activatedResult = await _service.ActivateAsync(resourceId);
            Assert.NotNull(activatedResult);

            // Verify all operations were committed
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.AtLeast(4));
        }
    }
}
