using System;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.StorageArea
{
    public enum StorageAreaType
    {
        Yard,
        Warehouse,
        Other
    }

    public class StorageArea : Entity<StorageAreaId>, IAggregateRoot
    {
        public string Code { get; private set; }
        public string Description { get; private set; }
        public string Location { get; private set; }
        public StorageAreaType Type { get; private set; }

        public int MaxCapacityTEU { get; private set; }
        public int CurrentOccupancyTEU { get; private set; }

        public bool PortScope { get; private set; }
        public bool Active { get; private set; }

        // Relação com os docks que esta storage area serve
        private readonly List<StorageAreaDockRelation> _servedDocks = new();
        public IReadOnlyCollection<StorageAreaDockRelation> ServedDocks => _servedDocks.AsReadOnly();

        private StorageArea()
        {
            this.Active = true;
        }

        public StorageArea(
            string code,
            string description,
            string location,
            StorageAreaType type,
            int maxCapacityTEU,
            bool portScope,
            IEnumerable<StorageAreaDockRelation>? servedDocks = null)
        {
            if (string.IsNullOrWhiteSpace(code))
                throw new BusinessRuleValidationException("Storage area code cannot be empty.");

            if (maxCapacityTEU < 0)
                throw new BusinessRuleValidationException("Maximum capacity must be non-negative.");

            this.Id = new StorageAreaId(Guid.NewGuid());
            this.Code = code;
            this.Description = description;
            this.Location = location;
            this.Type = type;
            this.MaxCapacityTEU = maxCapacityTEU;
            this.CurrentOccupancyTEU = 0;
            this.PortScope = portScope;
            this.Active = true;

            if (!portScope && servedDocks != null)
            {
                foreach (var relation in servedDocks)
                    this._servedDocks.Add(relation);
            }
        }

        public void ChangeDescription(string description)
        {
            EnsureActive();
            this.Description = description;
        }

        public void UpdateCapacity(int newMaxCapacityTEU)
        {
            EnsureActive();

            if (newMaxCapacityTEU < 0)
                throw new BusinessRuleValidationException("Maximum capacity must be non-negative.");

            if (newMaxCapacityTEU < this.CurrentOccupancyTEU)
                throw new BusinessRuleValidationException(
                    "Cannot reduce maximum capacity below current occupancy.");

            this.MaxCapacityTEU = newMaxCapacityTEU;
        }

        public void UpdateOccupancy(int newOccupancyTEU)
        {
            EnsureActive();

            if (newOccupancyTEU < 0)
                throw new BusinessRuleValidationException("Occupancy cannot be negative.");

            if (newOccupancyTEU > this.MaxCapacityTEU)
                throw new BusinessRuleValidationException(
                    "Occupancy cannot exceed maximum capacity.");

            this.CurrentOccupancyTEU = newOccupancyTEU;
        }

        public void UpdateServedDocks(IEnumerable<StorageAreaDockRelation> servedDocks)
        {
            EnsureActive();

            if (this.PortScope)
                throw new BusinessRuleValidationException(
                    "Cannot assign docks to a storage area that serves the entire port.");

            _servedDocks.Clear();
            _servedDocks.AddRange(servedDocks);
        }

        public void UpdateInfo(string description, string location, int maxCapacityTEU, int currentOccupancyTEU)
        {
            EnsureActive();

            if (maxCapacityTEU < 0)
                throw new BusinessRuleValidationException("Maximum capacity must be non-negative.");

            if (currentOccupancyTEU < 0)
                throw new BusinessRuleValidationException("Occupancy cannot be negative.");

            if (currentOccupancyTEU > maxCapacityTEU)
                throw new BusinessRuleValidationException("Occupancy cannot exceed maximum capacity.");

            this.Description = description;
            this.Location = location;
            this.MaxCapacityTEU = maxCapacityTEU;
            this.CurrentOccupancyTEU = currentOccupancyTEU;
        }

        public void MarkAsInactive() => this.Active = false;

        private void EnsureActive()
        {
            if (!this.Active)
                throw new BusinessRuleValidationException(
                    "Cannot modify an inactive storage area.");
        }
    }
    
    public class StorageAreaDockRelation
    {
        public Guid DockId { get; private set; }
        public int DistanceMeters { get; private set; }

        private StorageAreaDockRelation() { }

        public StorageAreaDockRelation(Guid dockId, int distanceMeters)
        {
            if (distanceMeters < 0)
                throw new BusinessRuleValidationException("Distance must be non-negative.");

            DockId = dockId;
            DistanceMeters = distanceMeters;
        }
    }
}
