using System;
using System.Collections.Generic;
using System.Linq;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.Docks;

namespace DDDSample1.Domain.StorageAreas
{
    public class StorageArea : Entity<StorageAreaId>, IAggregateRoot
    {
        public string Description { get; private set; }
        public StorageAreaType Type { get; private set; }
        public string Location { get; private set; }
        public double MaxCapacityTEU { get; private set; }
        public double CurrentOccupancyTEU { get; private set; }
        public bool Active { get; private set; }

        // Navigation property for docks served by this storage area
        private readonly List<DockId> _servedDocks = new List<DockId>();
        public IReadOnlyCollection<DockId> ServedDocks => _servedDocks.AsReadOnly();

        // Dictionary to store distances to docks (DockId -> Distance in meters)
        private readonly Dictionary<DockId, double> _dockDistances = new Dictionary<DockId, double>();
        public IReadOnlyDictionary<DockId, double> DockDistances => _dockDistances;

        private StorageArea()
        {
            this.Active = true;
            this.CurrentOccupancyTEU = 0;
        }

        public StorageArea(string description, StorageAreaType type, string location, double maxCapacityTEU)
        {
            this.Id = new StorageAreaId(Guid.NewGuid());
            this.Description = description;
            this.Type = type;
            this.Location = location;
            this.MaxCapacityTEU = maxCapacityTEU;
            this.CurrentOccupancyTEU = 0;
            this.Active = true;

            ValidateStorageArea();
        }

        public StorageArea(string description, StorageAreaType type, string location, double maxCapacityTEU, List<DockId> servedDocks)
            : this(description, type, location, maxCapacityTEU)
        {
            if (servedDocks != null && servedDocks.Any())
            {
                _servedDocks.AddRange(servedDocks);
            }
        }

        public void ChangeDescription(string description)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("It is not possible to change the description of an inactive storage area.");
            this.Description = description;
        }

        public void UpdateStorageArea(string description, StorageAreaType type, string location, double maxCapacityTEU)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("It is not possible to update an inactive storage area.");

            this.Description = description;
            this.Type = type;
            this.Location = location;
            this.MaxCapacityTEU = maxCapacityTEU;

            ValidateStorageArea();
            ValidateOccupancyDoesNotExceedCapacity();
        }

        public void UpdateOccupancy(double newOccupancy)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("It is not possible to update occupancy of an inactive storage area.");

            if (newOccupancy < 0)
                throw new BusinessRuleValidationException("Occupancy cannot be negative.");

            this.CurrentOccupancyTEU = newOccupancy;
            ValidateOccupancyDoesNotExceedCapacity();
        }

        public void AddOccupancy(double additionalOccupancy)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("It is not possible to add occupancy to an inactive storage area.");

            if (additionalOccupancy < 0)
                throw new BusinessRuleValidationException("Additional occupancy cannot be negative.");

            var newOccupancy = this.CurrentOccupancyTEU + additionalOccupancy;
            this.CurrentOccupancyTEU = newOccupancy;
            ValidateOccupancyDoesNotExceedCapacity();
        }

        public void RemoveOccupancy(double removedOccupancy)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("It is not possible to remove occupancy from an inactive storage area.");

            if (removedOccupancy < 0)
                throw new BusinessRuleValidationException("Removed occupancy cannot be negative.");

            if (removedOccupancy > this.CurrentOccupancyTEU)
                throw new BusinessRuleValidationException("Cannot remove more occupancy than currently exists.");

            this.CurrentOccupancyTEU -= removedOccupancy;
        }

        public void SetServedDocks(List<DockId> servedDocks)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("It is not possible to modify served docks of an inactive storage area.");

            _servedDocks.Clear();
            if (servedDocks != null && servedDocks.Any())
            {
                _servedDocks.AddRange(servedDocks.Distinct());
            }
        }

        public void ClearServedDocks()
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("It is not possible to modify served docks of an inactive storage area.");

            _servedDocks.Clear();
        }

        public void AddOrUpdateDockDistance(DockId dockId, double distanceMeters)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("It is not possible to add dock distance to an inactive storage area.");

            if (distanceMeters < 0)
                throw new BusinessRuleValidationException("Distance cannot be negative.");

            _dockDistances[dockId] = distanceMeters;
        }

        public void RemoveDockDistance(DockId dockId)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("It is not possible to remove dock distance from an inactive storage area.");

            _dockDistances.Remove(dockId);
        }

        public double? GetDistanceToDock(DockId dockId)
        {
            return _dockDistances.ContainsKey(dockId) ? _dockDistances[dockId] : null;
        }

        public bool ServesDock(DockId dockId)
        {
            // If no specific docks are assigned, it serves all docks (default behavior)
            if (!_servedDocks.Any())
                return true;

            return _servedDocks.Any(dock => dock.Equals(dockId));
        }

        public void MarkAsInactive()
        {
            if (this.CurrentOccupancyTEU > 0)
                throw new BusinessRuleValidationException("Cannot deactivate a storage area that has current occupancy.");

            this.Active = false;
        }

        public void MarkAsActive()
        {
            this.Active = true;
        }

        private void ValidateStorageArea()
        {
            if (string.IsNullOrWhiteSpace(Description))
                throw new BusinessRuleValidationException("Storage area description is required.");

            if (string.IsNullOrWhiteSpace(Location))
                throw new BusinessRuleValidationException("Storage area location is required.");

            if (MaxCapacityTEU <= 0)
                throw new BusinessRuleValidationException("Maximum capacity must be greater than zero.");
        }

        private void ValidateOccupancyDoesNotExceedCapacity()
        {
            if (this.CurrentOccupancyTEU > this.MaxCapacityTEU)
                throw new BusinessRuleValidationException($"Current occupancy ({CurrentOccupancyTEU}) cannot exceed maximum capacity ({MaxCapacityTEU}).");
        }
    }
}
public enum StorageAreaType
    {
        Yard,
        Warehouse,
        Shed,
        ContainerTerminal,
        ColdStorage,
        OpenStorage,
        CoveredStorage,
        Silo,
        TankFarm
    }