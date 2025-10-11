using System.Threading.Tasks;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;
using System.Linq;
using DDDSample1.Domain.Docks;

namespace DDDSample1.Domain.StorageAreas
{
    public class StorageAreaService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IStorageAreaRepository _repo;

        public StorageAreaService(IUnitOfWork unitOfWork, IStorageAreaRepository repo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
        }

        public async Task<List<StorageAreaDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<StorageAreaDto> listDto = list.ConvertAll(storageArea => 
                new StorageAreaDto
                {
                    Id = storageArea.Id.AsGuid(),
                    Description = storageArea.Description,
                    Type = storageArea.Type,
                    Location = storageArea.Location,
                    MaxCapacityTEU = storageArea.MaxCapacityTEU,
                    CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                    Active = storageArea.Active,
                    ServedDocks = storageArea.ServedDocks.Select(d => d.AsGuid()).ToList(),
                    DockDistances = storageArea.DockDistances.ToDictionary(kvp => kvp.Key.AsGuid(), kvp => kvp.Value)
                });

            return listDto;
        }

        public async Task<StorageAreaDto> GetByIdAsync(StorageAreaId id)
        {
            var storageArea = await this._repo.GetByIdAsync(id);
            
            if(storageArea == null)
                return null;

            return new StorageAreaDto
            {
                Id = storageArea.Id.AsGuid(),
                Description = storageArea.Description,
                Type = storageArea.Type,
                Location = storageArea.Location,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Active = storageArea.Active,
                ServedDocks = storageArea.ServedDocks.Select(d => d.AsGuid()).ToList(),
                DockDistances = storageArea.DockDistances.ToDictionary(kvp => kvp.Key.AsGuid(), kvp => kvp.Value)
            };
        }

        public async Task<StorageAreaDto> AddAsync(CreatingStorageAreaDto dto)
        {
            var storageArea = new StorageArea(dto.Description, dto.Type, dto.Location, dto.MaxCapacityTEU);

            await this._repo.AddAsync(storageArea);
            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto 
            { 
                Id = storageArea.Id.AsGuid(), 
                Description = storageArea.Description,
                Type = storageArea.Type,
                Location = storageArea.Location,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Active = storageArea.Active
            };
        }

        public async Task<StorageAreaDto> AddWithServedDocksAsync(CreatingStorageAreaDto dto, List<DockId> servedDocks)
        {
            var storageArea = new StorageArea(dto.Description, dto.Type, dto.Location, dto.MaxCapacityTEU, servedDocks);

            await this._repo.AddAsync(storageArea);
            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto 
            { 
                Id = storageArea.Id.AsGuid(), 
                Description = storageArea.Description,
                Type = storageArea.Type,
                Location = storageArea.Location,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Active = storageArea.Active,
                ServedDocks = storageArea.ServedDocks.Select(d => d.AsGuid()).ToList()
            };
        }

        public async Task<StorageAreaDto> UpdateAsync(StorageAreaDto dto)
        {
            var storageArea = await this._repo.GetByIdAsync(new StorageAreaId(dto.Id)); 

            if (storageArea == null)
                return null;   

            // Update all fields
            storageArea.UpdateStorageArea(dto.Description, dto.Type, dto.Location, dto.MaxCapacityTEU);
            
            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto 
            { 
                Id = storageArea.Id.AsGuid(), 
                Description = storageArea.Description,
                Type = storageArea.Type,
                Location = storageArea.Location,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Active = storageArea.Active
            };
        }

        public async Task<StorageAreaDto> UpdateServedDocksAsync(Guid storageAreaId, List<Guid> servedDockIds)
        {
            var storageArea = await this._repo.GetByIdAsync(new StorageAreaId(storageAreaId)); 

            if (storageArea == null)
                return null;

            var dockIds = servedDockIds.Select(id => new DockId(id)).ToList();
            storageArea.SetServedDocks(dockIds);
            
            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto 
            { 
                Id = storageArea.Id.AsGuid(), 
                Description = storageArea.Description,
                Type = storageArea.Type,
                Location = storageArea.Location,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Active = storageArea.Active,
                ServedDocks = storageArea.ServedDocks.Select(d => d.AsGuid()).ToList()
            };
        }

        public async Task<StorageAreaDto> AddOrUpdateDockDistanceAsync(Guid storageAreaId, Guid dockId, double distanceMeters)
        {
            var storageArea = await this._repo.GetByIdAsync(new StorageAreaId(storageAreaId)); 

            if (storageArea == null)
                return null;

            storageArea.AddOrUpdateDockDistance(new DockId(dockId), distanceMeters);
            
            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto 
            { 
                Id = storageArea.Id.AsGuid(), 
                Description = storageArea.Description,
                Type = storageArea.Type,
                Location = storageArea.Location,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Active = storageArea.Active,
                DockDistances = storageArea.DockDistances.ToDictionary(kvp => kvp.Key.AsGuid(), kvp => kvp.Value)
            };
        }

        public async Task<StorageAreaDto> UpdateOccupancyAsync(Guid storageAreaId, double newOccupancy)
        {
            var storageArea = await this._repo.GetByIdAsync(new StorageAreaId(storageAreaId)); 

            if (storageArea == null)
                return null;

            storageArea.UpdateOccupancy(newOccupancy);
            
            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto 
            { 
                Id = storageArea.Id.AsGuid(), 
                Description = storageArea.Description,
                Type = storageArea.Type,
                Location = storageArea.Location,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Active = storageArea.Active
            };
        }

        public async Task<StorageAreaDto> InactivateAsync(StorageAreaId id)
        {
            var storageArea = await this._repo.GetByIdAsync(id); 

            if (storageArea == null)
                return null;   

            storageArea.MarkAsInactive();

            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto 
            { 
                Id = storageArea.Id.AsGuid(), 
                Description = storageArea.Description,
                Type = storageArea.Type,
                Location = storageArea.Location,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Active = storageArea.Active
            };
        }

        public async Task<StorageAreaDto> DeleteAsync(StorageAreaId id)
        {
            var storageArea = await this._repo.GetByIdAsync(id); 

            if (storageArea == null)
                return null;   

            if (storageArea.Active)
                throw new BusinessRuleValidationException("It is not possible to delete an active storage area.");

            this._repo.Remove(storageArea);
            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto 
            { 
                Id = storageArea.Id.AsGuid(), 
                Description = storageArea.Description,
                Type = storageArea.Type,
                Location = storageArea.Location,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Active = storageArea.Active
            };
        }
    }
}