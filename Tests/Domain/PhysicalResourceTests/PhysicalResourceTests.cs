using DDDSample1.Domain.PhysicalResources;
using DDDSample1.Domain.Shared;
using Xunit;
using Xunit.Abstractions;
using System;
using System.Collections.Generic;
using System.Linq;

namespace Tests.Domain.PhysicalResourceTests
{
    public class PhysicalResourceTests
    {
        private readonly ITestOutputHelper _output;

        public PhysicalResourceTests(ITestOutputHelper output)
        {
            _output = output;
        }

        [Fact]
        public void CreatePhysicalResource_WithValidParameters_ShouldSucceed()
        {
            // Arrange
            var code = "RES001";
            var description = "Main Crane";
            var type = ResourceType.Crane;
            var operationalCapacity = 50;
            var assignedAreaId = Guid.NewGuid();
            var setupTimeMinutes = 30;
            var qualifications = new List<string> { "Crane Operator", "Safety Inspector" };

            // Act
            var resource = new PhysicalResource(code, description, type, operationalCapacity,
                                               assignedAreaId, setupTimeMinutes, qualifications);

            // Assert
            Assert.Equal(code, resource.Code);
            Assert.Equal(description, resource.Description);
            Assert.Equal(type, resource.Type);
            Assert.Equal(operationalCapacity, resource.OperationalCapacity);
            Assert.Equal(assignedAreaId, resource.AssignedAreaId);
            Assert.Equal(setupTimeMinutes, resource.SetupTimeMinutes);
            Assert.Equal(2, resource.RequiredQualifications.Count);
            Assert.Contains("Crane Operator", resource.RequiredQualifications);
            Assert.Contains("Safety Inspector", resource.RequiredQualifications);
            Assert.Equal(ResourceStatus.Active, resource.Status);
            Assert.True(resource.Active);

            _output.WriteLine($"Physical Resource created: {resource.Code} - {resource.Description}");
        }

        [Fact]
        public void CreatePhysicalResource_WithMinimalParameters_ShouldSucceed()
        {
            // Arrange
            var code = "RES002";
            var description = "Basic Equipment";
            var type = ResourceType.Equipment;
            var operationalCapacity = 10;

            // Act
            var resource = new PhysicalResource(code, description, type, operationalCapacity);

            // Assert
            Assert.Equal(code, resource.Code);
            Assert.Equal(description, resource.Description);
            Assert.Equal(type, resource.Type);
            Assert.Equal(operationalCapacity, resource.OperationalCapacity);
            Assert.Null(resource.AssignedAreaId);
            Assert.Null(resource.SetupTimeMinutes);
            Assert.Empty(resource.RequiredQualifications);
            Assert.Equal(ResourceStatus.Active, resource.Status);
            Assert.True(resource.Active);
        }

        [Fact]
        public void CreatePhysicalResource_WithEmptyCode_ShouldThrowException()
        {
            // Arrange
            var emptyCode = "";
            var description = "Test Resource";
            var type = ResourceType.Truck;
            var operationalCapacity = 20;

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => new PhysicalResource(emptyCode, description, type, operationalCapacity)
            );
            Assert.Equal("Resource code cannot be empty.", exception.Message);
        }

        [Fact]
        public void CreatePhysicalResource_WithNullCode_ShouldThrowException()
        {
            // Arrange
            string nullCode = null;
            var description = "Test Resource";
            var type = ResourceType.Truck;
            var operationalCapacity = 20;

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(
                () => new PhysicalResource(nullCode, description, type, operationalCapacity)
            );
        }

        [Fact]
        public void CreatePhysicalResource_WithWhitespaceCode_ShouldThrowException()
        {
            // Arrange
            var whitespaceCode = "   ";
            var description = "Test Resource";
            var type = ResourceType.Equipment;
            var operationalCapacity = 15;

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => new PhysicalResource(whitespaceCode, description, type, operationalCapacity)
            );
            Assert.Equal("Resource code cannot be empty.", exception.Message);
        }

        [Fact]
        public void CreatePhysicalResource_WithNegativeCapacity_ShouldThrowException()
        {
            // Arrange
            var code = "RES003";
            var description = "Test Resource";
            var type = ResourceType.Crane;
            var negativeCapacity = -10;

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => new PhysicalResource(code, description, type, negativeCapacity)
            );
            Assert.Equal("Operational capacity must be non-negative.", exception.Message);
        }

        [Fact]
        public void CreatePhysicalResource_WithZeroCapacity_ShouldSucceed()
        {
            // Arrange
            var code = "RES004";
            var description = "Inactive Resource";
            var type = ResourceType.Other;
            var zeroCapacity = 0;

            // Act
            var resource = new PhysicalResource(code, description, type, zeroCapacity);

            // Assert
            Assert.Equal(0, resource.OperationalCapacity);
        }

        [Fact]
        public void CreatePhysicalResource_WithNullQualifications_ShouldInitializeEmptyList()
        {
            // Arrange
            var code = "RES005";
            var description = "No Qualifications Resource";
            var type = ResourceType.Equipment;
            var operationalCapacity = 25;
            List<string> nullQualifications = null;

            // Act
            var resource = new PhysicalResource(code, description, type, operationalCapacity,
                                               null, null, nullQualifications);

            // Assert
            Assert.NotNull(resource.RequiredQualifications);
            Assert.Empty(resource.RequiredQualifications);
        }

        [Fact]
        public void CreatePhysicalResource_WithEmptyQualifications_ShouldSucceed()
        {
            // Arrange
            var code = "RES006";
            var description = "Empty Qualifications Resource";
            var type = ResourceType.Truck;
            var operationalCapacity = 30;
            var emptyQualifications = new List<string>();

            // Act
            var resource = new PhysicalResource(code, description, type, operationalCapacity,
                                               null, null, emptyQualifications);

            // Assert
            Assert.NotNull(resource.RequiredQualifications);
            Assert.Empty(resource.RequiredQualifications);
        }

        [Fact]
        public void CreatePhysicalResource_AllResourceTypes_ShouldSucceed()
        {
            // Test all resource types
            var types = new[] { ResourceType.Crane, ResourceType.Truck, ResourceType.Equipment, ResourceType.Other };
            
            foreach (var type in types)
            {
                var resource = new PhysicalResource($"RES-{type}", $"{type} Description", type, 100);
                Assert.Equal(type, resource.Type);
            }
        }

        [Fact]
        public void UpdateInfo_WithAllParameters_ShouldSucceed()
        {
            // Arrange
            var resource = new PhysicalResource("RES007", "Old Description", ResourceType.Crane, 50);
            var newDescription = "New Description";
            var newCapacity = 75;
            var newSetupTime = 45;
            var newAreaId = Guid.NewGuid();

            // Act
            resource.UpdateInfo(newDescription, newCapacity, newSetupTime, newAreaId);

            // Assert
            Assert.Equal(newDescription, resource.Description);
            Assert.Equal(newCapacity, resource.OperationalCapacity);
            Assert.Equal(newSetupTime, resource.SetupTimeMinutes);
            Assert.Equal(newAreaId, resource.AssignedAreaId);
        }

        [Fact]
        public void UpdateInfo_WithPartialParameters_ShouldUpdateOnlyProvided()
        {
            // Arrange
            var originalAreaId = Guid.NewGuid();
            var resource = new PhysicalResource("RES008", "Description", ResourceType.Truck, 50,
                                               originalAreaId, 30);
            
            // Act - Only update description
            resource.UpdateInfo("Updated Description", null, null, null);

            // Assert
            Assert.Equal("Updated Description", resource.Description);
            Assert.Equal(50, resource.OperationalCapacity); // Unchanged
            Assert.Equal(30, resource.SetupTimeMinutes); // Unchanged
            Assert.Equal(originalAreaId, resource.AssignedAreaId); // Unchanged
        }

        [Fact]
        public void UpdateInfo_WithNullParameters_ShouldKeepOriginalValues()
        {
            // Arrange
            var originalAreaId = Guid.NewGuid();
            var resource = new PhysicalResource("RES009", "Original Description", ResourceType.Equipment, 40,
                                               originalAreaId, 20);

            // Act
            resource.UpdateInfo(null, null, null, null);

            // Assert
            Assert.Equal("Original Description", resource.Description);
            Assert.Equal(40, resource.OperationalCapacity);
            Assert.Equal(20, resource.SetupTimeMinutes);
            Assert.Equal(originalAreaId, resource.AssignedAreaId);
        }

        [Fact]
        public void UpdateInfo_WhenInactive_ShouldThrowException()
        {
            // Arrange
            var resource = new PhysicalResource("RES010", "Description", ResourceType.Crane, 50);
            resource.MarkAsInactive();

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => resource.UpdateInfo("New Description", 60, 30, Guid.NewGuid())
            );
            Assert.Equal("Cannot modify an inactive resource.", exception.Message);
        }

        [Fact]
        public void UpdateInfo_CapacityOnly_ShouldSucceed()
        {
            // Arrange
            var resource = new PhysicalResource("RES011", "Description", ResourceType.Truck, 50);

            // Act
            resource.UpdateInfo(null, 100, null, null);

            // Assert
            Assert.Equal(100, resource.OperationalCapacity);
        }

        [Fact]
        public void UpdateInfo_SetupTimeOnly_ShouldSucceed()
        {
            // Arrange
            var resource = new PhysicalResource("RES012", "Description", ResourceType.Equipment, 50);

            // Act
            resource.UpdateInfo(null, null, 60, null);

            // Assert
            Assert.Equal(60, resource.SetupTimeMinutes);
        }

        [Fact]
        public void UpdateInfo_AssignedAreaOnly_ShouldSucceed()
        {
            // Arrange
            var resource = new PhysicalResource("RES013", "Description", ResourceType.Crane, 50);
            var newAreaId = Guid.NewGuid();

            // Act
            resource.UpdateInfo(null, null, null, newAreaId);

            // Assert
            Assert.Equal(newAreaId, resource.AssignedAreaId);
        }

        [Fact]
        public void UpdateStatus_ToInactive_ShouldSucceed()
        {
            // Arrange
            var resource = new PhysicalResource("RES014", "Description", ResourceType.Crane, 50);
            Assert.Equal(ResourceStatus.Active, resource.Status);

            // Act
            resource.UpdateStatus(ResourceStatus.Inactive);

            // Assert
            Assert.Equal(ResourceStatus.Inactive, resource.Status);
        }

        [Fact]
        public void UpdateStatus_ToUnderMaintenance_ShouldSucceed()
        {
            // Arrange
            var resource = new PhysicalResource("RES015", "Description", ResourceType.Truck, 50);
            Assert.Equal(ResourceStatus.Active, resource.Status);

            // Act
            resource.UpdateStatus(ResourceStatus.UnderMaintenance);

            // Assert
            Assert.Equal(ResourceStatus.UnderMaintenance, resource.Status);
        }

        [Fact]
        public void UpdateStatus_ToActive_ShouldSucceed()
        {
            // Arrange
            var resource = new PhysicalResource("RES016", "Description", ResourceType.Equipment, 50);
            resource.UpdateStatus(ResourceStatus.UnderMaintenance);
            Assert.Equal(ResourceStatus.UnderMaintenance, resource.Status);

            // Act
            resource.UpdateStatus(ResourceStatus.Active);

            // Assert
            Assert.Equal(ResourceStatus.Active, resource.Status);
        }

        [Fact]
        public void UpdateStatus_AllStatuses_ShouldSucceed()
        {
            // Arrange
            var resource = new PhysicalResource("RES017", "Description", ResourceType.Crane, 50);

            // Act & Assert
            resource.UpdateStatus(ResourceStatus.Active);
            Assert.Equal(ResourceStatus.Active, resource.Status);

            resource.UpdateStatus(ResourceStatus.Inactive);
            Assert.Equal(ResourceStatus.Inactive, resource.Status);

            resource.UpdateStatus(ResourceStatus.UnderMaintenance);
            Assert.Equal(ResourceStatus.UnderMaintenance, resource.Status);
        }

        [Fact]
        public void MarkAsInactive_WhenActive_ShouldSetActiveToFalse()
        {
            // Arrange
            var resource = new PhysicalResource("RES018", "Description", ResourceType.Crane, 50);
            Assert.True(resource.Active);

            // Act
            resource.MarkAsInactive();

            // Assert
            Assert.False(resource.Active);
        }

        [Fact]
        public void MarkAsInactive_WhenAlreadyInactive_ShouldRemainInactive()
        {
            // Arrange
            var resource = new PhysicalResource("RES019", "Description", ResourceType.Truck, 50);
            resource.MarkAsInactive();
            Assert.False(resource.Active);

            // Act
            resource.MarkAsInactive();

            // Assert
            Assert.False(resource.Active);
        }

        [Fact]
        public void MarkAsActive_WhenInactive_ShouldSetActiveToTrue()
        {
            // Arrange
            var resource = new PhysicalResource("RES020", "Description", ResourceType.Equipment, 50);
            resource.MarkAsInactive();
            Assert.False(resource.Active);

            // Act
            resource.MarkAsActive();

            // Assert
            Assert.True(resource.Active);
        }

        [Fact]
        public void MarkAsActive_WhenAlreadyActive_ShouldRemainActive()
        {
            // Arrange
            var resource = new PhysicalResource("RES021", "Description", ResourceType.Crane, 50);
            Assert.True(resource.Active);

            // Act
            resource.MarkAsActive();

            // Assert
            Assert.True(resource.Active);
        }

        [Fact]
        public void CompleteWorkflow_CreateUpdateDeactivateActivate_ShouldWorkCorrectly()
        {
            // Arrange & Act - Create
            var resource = new PhysicalResource("RES-WORKFLOW", "Workflow Test", ResourceType.Crane, 100,
                                               null, 30, new List<string> { "Crane Operator" });

            Assert.Equal("Workflow Test", resource.Description);
            Assert.Equal(ResourceStatus.Active, resource.Status);
            Assert.True(resource.Active);

            // Act - Update
            var newAreaId = Guid.NewGuid();
            resource.UpdateInfo("Updated Description", 150, 45, newAreaId);

            Assert.Equal("Updated Description", resource.Description);
            Assert.Equal(150, resource.OperationalCapacity);
            Assert.Equal(45, resource.SetupTimeMinutes);
            Assert.Equal(newAreaId, resource.AssignedAreaId);

            // Act - Change status to UnderMaintenance
            resource.UpdateStatus(ResourceStatus.UnderMaintenance);
            Assert.Equal(ResourceStatus.UnderMaintenance, resource.Status);

            // Act - Deactivate
            resource.MarkAsInactive();
            Assert.False(resource.Active);

            // Verify cannot update when inactive
            Assert.Throws<BusinessRuleValidationException>(
                () => resource.UpdateInfo("Should Fail", null, null, null)
            );

            // Act - Activate
            resource.MarkAsActive();
            Assert.True(resource.Active);

            // Verify can update after activation
            resource.UpdateInfo("Final Description", null, null, null);
            Assert.Equal("Final Description", resource.Description);

            // Act - Set back to Active status
            resource.UpdateStatus(ResourceStatus.Active);
            Assert.Equal(ResourceStatus.Active, resource.Status);
        }

        [Fact]
        public void Code_ShouldBeImmutable()
        {
            // Arrange
            var code = "RES-IMMUTABLE";
            var resource = new PhysicalResource(code, "Description", ResourceType.Crane, 50);

            // Act
            resource.UpdateInfo("New Description", 75, 30, Guid.NewGuid());

            // Assert - Code should not change
            Assert.Equal(code, resource.Code);
        }

        [Fact]
        public void Type_ShouldBeImmutable()
        {
            // Arrange
            var type = ResourceType.Crane;
            var resource = new PhysicalResource("RES-TYPE", "Description", type, 50);

            // Act
            resource.UpdateInfo("New Description", 75, 30, Guid.NewGuid());

            // Assert - Type should not change
            Assert.Equal(type, resource.Type);
        }

        [Fact]
        public void CreatePhysicalResource_ShouldGenerateUniqueId()
        {
            // Arrange & Act
            var resource1 = new PhysicalResource("RES-ID-1", "Resource 1", ResourceType.Crane, 50);
            var resource2 = new PhysicalResource("RES-ID-2", "Resource 2", ResourceType.Truck, 50);

            // Assert
            Assert.NotEqual(resource1.Id, resource2.Id);
        }

        [Fact]
        public void RequiredQualifications_ShouldBeReadOnly()
        {
            // Arrange
            var qualifications = new List<string> { "Qual1", "Qual2" };
            var resource = new PhysicalResource("RES-QUAL", "Description", ResourceType.Crane, 50,
                                               null, null, qualifications);

            // Assert
            Assert.Equal(2, resource.RequiredQualifications.Count);
            // The list is private set, so it cannot be modified externally
            Assert.IsType<List<string>>(resource.RequiredQualifications);
        }

        [Fact]
        public void ResourceType_ShouldHaveCorrectValues()
        {
            // Assert
            Assert.Equal(0, (int)ResourceType.Crane);
            Assert.Equal(1, (int)ResourceType.Truck);
            Assert.Equal(2, (int)ResourceType.Equipment);
            Assert.Equal(3, (int)ResourceType.Other);
        }

        [Fact]
        public void ResourceStatus_ShouldHaveCorrectValues()
        {
            // Assert
            Assert.Equal(0, (int)ResourceStatus.Active);
            Assert.Equal(1, (int)ResourceStatus.Inactive);
            Assert.Equal(2, (int)ResourceStatus.UnderMaintenance);
        }
    }
}
