using DDDSample1.Domain.StorageArea;
using DDDSample1.Domain.Shared;
using Xunit;
using Xunit.Abstractions;
using System;
using System.Collections.Generic;
using System.Linq;

namespace Tests.Domain.StorageAreaTests
{
    public class StorageAreaTests
    {
        private readonly ITestOutputHelper _output;

        public StorageAreaTests(ITestOutputHelper output)
        {
            _output = output;
        }

        [Fact]
        public void CreateStorageArea_WithValidParameters_ShouldSucceed()
        {
            // Arrange
            var code = "SA001";
            var description = "Main Storage Area";
            var location = "Warehouse A";
            var type = StorageAreaType.Warehouse;
            var maxCapacityTEU = 1000;
            var portScope = true;

            // Act
            var storageArea = new StorageArea(code, description, location, type, maxCapacityTEU, portScope);

            // Assert
            Assert.Equal(code, storageArea.Code);
            Assert.Equal(description, storageArea.Description);
            Assert.Equal(location, storageArea.Location);
            Assert.Equal(type, storageArea.Type);
            Assert.Equal(maxCapacityTEU, storageArea.MaxCapacityTEU);
            Assert.Equal(0, storageArea.CurrentOccupancyTEU);
            Assert.Equal(portScope, storageArea.PortScope);
            Assert.True(storageArea.Active);
            Assert.Empty(storageArea.ServedDocks);

            _output.WriteLine($"Storage Area created with Code: {storageArea.Code}, Capacity: {storageArea.MaxCapacityTEU} TEU");
        }

        [Fact]
        public void CreateStorageArea_WithServedDocks_ShouldSucceed()
        {
            // Arrange
            var code = "SA002";
            var description = "Dock Storage Area";
            var location = "Dock Zone 1";
            var type = StorageAreaType.Yard;
            var maxCapacityTEU = 500;
            var portScope = false;
            var servedDocks = new List<StorageAreaDockRelation>
            {
                new StorageAreaDockRelation(Guid.NewGuid(), 100),
                new StorageAreaDockRelation(Guid.NewGuid(), 200)
            };

            // Act
            var storageArea = new StorageArea(code, description, location, type, maxCapacityTEU, portScope, servedDocks);

            // Assert
            Assert.Equal(2, storageArea.ServedDocks.Count);
            Assert.False(storageArea.PortScope);
        }

        [Fact]
        public void CreateStorageArea_WithEmptyCode_ShouldThrowException()
        {
            // Arrange
            var emptyCode = "";
            var description = "Test Storage Area";
            var location = "Test Location";
            var type = StorageAreaType.Warehouse;
            var maxCapacityTEU = 1000;
            var portScope = true;

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => new StorageArea(emptyCode, description, location, type, maxCapacityTEU, portScope)
            );
            Assert.Equal("Storage area code cannot be empty.", exception.Message);
        }

        [Fact]
        public void CreateStorageArea_WithNullCode_ShouldThrowException()
        {
            // Arrange
            string nullCode = null;
            var description = "Test Storage Area";
            var location = "Test Location";
            var type = StorageAreaType.Warehouse;
            var maxCapacityTEU = 1000;
            var portScope = true;

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(
                () => new StorageArea(nullCode, description, location, type, maxCapacityTEU, portScope)
            );
        }

        [Fact]
        public void CreateStorageArea_WithNegativeCapacity_ShouldThrowException()
        {
            // Arrange
            var code = "SA003";
            var description = "Test Storage Area";
            var location = "Test Location";
            var type = StorageAreaType.Warehouse;
            var negativeCapacity = -100;
            var portScope = true;

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => new StorageArea(code, description, location, type, negativeCapacity, portScope)
            );
            Assert.Equal("Maximum capacity must be non-negative.", exception.Message);
        }

        [Fact]
        public void ChangeDescription_WithValidDescription_ShouldSucceed()
        {
            // Arrange
            var storageArea = new StorageArea("SA004", "Old Description", "Location A", StorageAreaType.Yard, 1000, true);
            var newDescription = "New Description";

            // Act
            storageArea.ChangeDescription(newDescription);

            // Assert
            Assert.Equal(newDescription, storageArea.Description);
        }

        [Fact]
        public void ChangeDescription_WhenInactive_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA005", "Description", "Location A", StorageAreaType.Yard, 1000, true);
            storageArea.MarkAsInactive();

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.ChangeDescription("New Description")
            );
            Assert.Equal("Cannot modify an inactive storage area.", exception.Message);
        }

        [Fact]
        public void UpdateCapacity_WithValidCapacity_ShouldSucceed()
        {
            // Arrange
            var storageArea = new StorageArea("SA006", "Description", "Location A", StorageAreaType.Warehouse, 1000, true);
            var newCapacity = 1500;

            // Act
            storageArea.UpdateCapacity(newCapacity);

            // Assert
            Assert.Equal(newCapacity, storageArea.MaxCapacityTEU);
        }

        [Fact]
        public void UpdateCapacity_BelowCurrentOccupancy_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA007", "Description", "Location A", StorageAreaType.Warehouse, 1000, true);
            storageArea.UpdateOccupancy(500);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateCapacity(400)
            );
            Assert.Equal("Cannot reduce maximum capacity below current occupancy.", exception.Message);
        }

        [Fact]
        public void UpdateCapacity_WithNegativeValue_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA008", "Description", "Location A", StorageAreaType.Warehouse, 1000, true);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateCapacity(-100)
            );
            Assert.Equal("Maximum capacity must be non-negative.", exception.Message);
        }

        [Fact]
        public void UpdateCapacity_WhenInactive_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA009", "Description", "Location A", StorageAreaType.Warehouse, 1000, true);
            storageArea.MarkAsInactive();

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateCapacity(1500)
            );
        }

        [Fact]
        public void UpdateOccupancy_WithValidValue_ShouldSucceed()
        {
            // Arrange
            var storageArea = new StorageArea("SA010", "Description", "Location A", StorageAreaType.Warehouse, 1000, true);
            var newOccupancy = 750;

            // Act
            storageArea.UpdateOccupancy(newOccupancy);

            // Assert
            Assert.Equal(newOccupancy, storageArea.CurrentOccupancyTEU);
        }

        [Fact]
        public void UpdateOccupancy_WithNegativeValue_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA011", "Description", "Location A", StorageAreaType.Warehouse, 1000, true);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateOccupancy(-50)
            );
            Assert.Equal("Occupancy cannot be negative.", exception.Message);
        }

        [Fact]
        public void UpdateOccupancy_ExceedingMaxCapacity_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA012", "Description", "Location A", StorageAreaType.Warehouse, 1000, true);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateOccupancy(1500)
            );
            Assert.Equal("Occupancy cannot exceed maximum capacity.", exception.Message);
        }

        [Fact]
        public void UpdateOccupancy_WhenInactive_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA013", "Description", "Location A", StorageAreaType.Warehouse, 1000, true);
            storageArea.MarkAsInactive();

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateOccupancy(500)
            );
        }

        [Fact]
        public void UpdateServedDocks_WithValidDocks_ShouldSucceed()
        {
            // Arrange
            var storageArea = new StorageArea("SA014", "Description", "Location A", StorageAreaType.Yard, 1000, false);
            var newDocks = new List<StorageAreaDockRelation>
            {
                new StorageAreaDockRelation(Guid.NewGuid(), 150),
                new StorageAreaDockRelation(Guid.NewGuid(), 250),
                new StorageAreaDockRelation(Guid.NewGuid(), 350)
            };

            // Act
            storageArea.UpdateServedDocks(newDocks);

            // Assert
            Assert.Equal(3, storageArea.ServedDocks.Count);
        }

        [Fact]
        public void UpdateServedDocks_ForPortScopeArea_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA015", "Description", "Location A", StorageAreaType.Yard, 1000, true);
            var newDocks = new List<StorageAreaDockRelation>
            {
                new StorageAreaDockRelation(Guid.NewGuid(), 150)
            };

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateServedDocks(newDocks)
            );
            Assert.Equal("Cannot assign docks to a storage area that serves the entire port.", exception.Message);
        }

        [Fact]
        public void UpdateServedDocks_WhenInactive_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA016", "Description", "Location A", StorageAreaType.Yard, 1000, false);
            storageArea.MarkAsInactive();
            var newDocks = new List<StorageAreaDockRelation>
            {
                new StorageAreaDockRelation(Guid.NewGuid(), 150)
            };

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateServedDocks(newDocks)
            );
        }

        [Fact]
        public void UpdateInfo_WithValidParameters_ShouldSucceed()
        {
            // Arrange
            var storageArea = new StorageArea("SA017", "Old Description", "Old Location", StorageAreaType.Warehouse, 1000, true);
            var newDescription = "New Description";
            var newLocation = "New Location";
            var newMaxCapacity = 1200;
            var newOccupancy = 800;

            // Act
            storageArea.UpdateInfo(newDescription, newLocation, newMaxCapacity, newOccupancy);

            // Assert
            Assert.Equal(newDescription, storageArea.Description);
            Assert.Equal(newLocation, storageArea.Location);
            Assert.Equal(newMaxCapacity, storageArea.MaxCapacityTEU);
            Assert.Equal(newOccupancy, storageArea.CurrentOccupancyTEU);
        }

        [Fact]
        public void UpdateInfo_WithNegativeCapacity_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA018", "Description", "Location", StorageAreaType.Warehouse, 1000, true);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateInfo("New Description", "New Location", -100, 0)
            );
            Assert.Equal("Maximum capacity must be non-negative.", exception.Message);
        }

        [Fact]
        public void UpdateInfo_WithNegativeOccupancy_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA019", "Description", "Location", StorageAreaType.Warehouse, 1000, true);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateInfo("New Description", "New Location", 1000, -50)
            );
            Assert.Equal("Occupancy cannot be negative.", exception.Message);
        }

        [Fact]
        public void UpdateInfo_WithOccupancyExceedingCapacity_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA020", "Description", "Location", StorageAreaType.Warehouse, 1000, true);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateInfo("New Description", "New Location", 500, 800)
            );
            Assert.Equal("Occupancy cannot exceed maximum capacity.", exception.Message);
        }

        [Fact]
        public void UpdateInfo_WhenInactive_ShouldThrowException()
        {
            // Arrange
            var storageArea = new StorageArea("SA021", "Description", "Location", StorageAreaType.Warehouse, 1000, true);
            storageArea.MarkAsInactive();

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(
                () => storageArea.UpdateInfo("New Description", "New Location", 1000, 500)
            );
        }

        [Fact]
        public void MarkAsInactive_ShouldSetActiveToFalse()
        {
            // Arrange
            var storageArea = new StorageArea("SA022", "Description", "Location A", StorageAreaType.Warehouse, 1000, true);
            Assert.True(storageArea.Active);

            // Act
            storageArea.MarkAsInactive();

            // Assert
            Assert.False(storageArea.Active);
        }

        [Fact]
        public void CreateStorageAreaDockRelation_WithValidParameters_ShouldSucceed()
        {
            // Arrange
            var dockId = Guid.NewGuid();
            var distanceMeters = 100;

            // Act
            var relation = new StorageAreaDockRelation(dockId, distanceMeters);

            // Assert
            Assert.Equal(dockId, relation.DockId);
            Assert.Equal(distanceMeters, relation.DistanceMeters);
        }

        [Fact]
        public void CreateStorageAreaDockRelation_WithNegativeDistance_ShouldThrowException()
        {
            // Arrange
            var dockId = Guid.NewGuid();
            var negativeDistance = -50;

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => new StorageAreaDockRelation(dockId, negativeDistance)
            );
            Assert.Equal("Distance must be non-negative.", exception.Message);
        }

        [Fact]
        public void CreateStorageAreaDockRelation_WithZeroDistance_ShouldSucceed()
        {
            // Arrange
            var dockId = Guid.NewGuid();
            var zeroDistance = 0;

            // Act
            var relation = new StorageAreaDockRelation(dockId, zeroDistance);

            // Assert
            Assert.Equal(0, relation.DistanceMeters);
        }

        [Fact]
        public void StorageAreaType_ShouldHaveCorrectValues()
        {
            // Assert
            Assert.Equal(0, (int)StorageAreaType.Yard);
            Assert.Equal(1, (int)StorageAreaType.Warehouse);
            Assert.Equal(2, (int)StorageAreaType.Other);
        }
    }
}
