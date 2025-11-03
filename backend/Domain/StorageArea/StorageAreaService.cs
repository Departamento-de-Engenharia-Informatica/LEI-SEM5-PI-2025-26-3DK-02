using System;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.StorageArea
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
            return list.Select(MapToDto).ToList();
        }

        public async Task<StorageAreaDto?> GetByIdAsync(StorageAreaId id)
        {
            var area = await this._repo.GetByIdAsync(id);
            return area == null ? null : MapToDto(area);
        }

        public async Task<StorageAreaDto> AddAsync(CreatingStorageAreaDto dto)
        {
            var servedDocks = dto.PortScope
                ? null
                : dto.ServedDocks?.Select(d => new StorageAreaDockRelation(d.DockId, d.DistanceMeters));

            var area = new StorageArea(
                dto.Code,
                dto.Description,
                dto.Location,
                Enum.Parse<StorageAreaType>(dto.Type, true),
                dto.MaxCapacityTEU,
                dto.PortScope,
                servedDocks
            );

            await _repo.AddAsync(area);
            await _unitOfWork.CommitAsync();

            return MapToDto(area);
        }

        public async Task<StorageAreaDto?> UpdateAsync(UpdatingStorageAreaDto dto)
        {
            var area = await _repo.GetByIdAsync(new StorageAreaId(dto.Id));
            if (area == null)
                return null;

            // Atualiza informações principais e valida capacidade
            area.UpdateInfo(
                dto.Description,
                dto.Location,
                dto.MaxCapacityTEU ?? area.MaxCapacityTEU,          
                dto.CurrentOccupancyTEU ?? area.CurrentOccupancyTEU  
            );


            // Atualiza docks servidas se fornecidas
            if (dto.ServedDocks != null)
            {
                var docks = dto.ServedDocks
                    .Select(d => new StorageAreaDockRelation(d.DockId, d.DistanceMeters));
                area.UpdateServedDocks(docks);
            }

            await _unitOfWork.CommitAsync();
            return MapToDto(area);
        }

        public async Task<StorageAreaDto?> InactivateAsync(StorageAreaId id)
        {
            var area = await _repo.GetByIdAsync(id);
            if (area == null)
                return null;

            area.MarkAsInactive();
            await _unitOfWork.CommitAsync();

            return MapToDto(area);
        }

        public async Task<StorageAreaDto?> DeleteAsync(StorageAreaId id)
        {
            var area = await _repo.GetByIdAsync(id);
            if (area == null)
                return null;

            if (area.Active)
                throw new BusinessRuleValidationException("It is not possible to delete an active storage area.");

            _repo.Remove(area);
            await _unitOfWork.CommitAsync();

            return MapToDto(area);
        }

        private static StorageAreaDto MapToDto(StorageArea area)
        {
            return new StorageAreaDto
            {
                Id = area.Id.AsGuid(),
                Code = area.Code,
                Description = area.Description,
                Location = area.Location,
                Type = area.Type.ToString(),
                MaxCapacityTEU = area.MaxCapacityTEU,
                CurrentOccupancyTEU = area.CurrentOccupancyTEU,
                PortScope = area.PortScope,
                Active = area.Active,
                ServedDocks = area.ServedDocks
                    .Select(d => new StorageAreaDockRelationDto
                    {
                        DockId = d.DockId,
                        DistanceMeters = d.DistanceMeters
                    })
                    .ToList()
            };
        }
    }
}
