using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselTypes
{
    public class VesselTypeService
    {
        private readonly IVesselTypeRepository _repo;
        private readonly IUnitOfWork _unitOfWork;

        public VesselTypeService(IVesselTypeRepository repo, IUnitOfWork unitOfWork)
        {
            this._repo = repo;
            this._unitOfWork = unitOfWork;
        }

        public async Task<List<VesselTypeDto>> GetAllAsync(string search = null)
        {
            List<VesselType> list;

            if (!string.IsNullOrEmpty(search))
                list = await _repo.GetByNameOrDescriptionAsync(search);
            else
                list = await _repo.GetAllAsync();

            return list.ConvertAll(v => ToDto(v));
        }

        public async Task<VesselTypeDto> GetByIdAsync(VesselTypeId id)
        {
            var vesselType = await _repo.GetByIdAsync(id);
            return vesselType == null ? null : ToDto(vesselType);
        }

        public async Task<VesselTypeDto> AddAsync(CreatingVesselTypeDto dto)
        {
            var vesselType = new VesselType(dto.Name, dto.Description, dto.Capacity, dto.MaxRows, dto.MaxBays, dto.MaxTiers);
            await _repo.AddAsync(vesselType);
            await _unitOfWork.CommitAsync();

            return ToDto(vesselType);
        }

        public async Task<VesselTypeDto> UpdateAsync(VesselTypeDto dto)
        {
            var vesselType = await _repo.GetByIdAsync(new VesselTypeId(dto.Id));
            if (vesselType == null) return null;

            vesselType.Update(dto.Name, dto.Description, dto.Capacity, dto.MaxRows, dto.MaxBays, dto.MaxTiers);
            await _unitOfWork.CommitAsync();

            return ToDto(vesselType);
        }

        public async Task<VesselTypeDto> InactivateAsync(VesselTypeId id)
        {
            var vesselType = await _repo.GetByIdAsync(id);
            if (vesselType == null) return null;

            vesselType.MarkAsInactive();
            await _unitOfWork.CommitAsync();

            return ToDto(vesselType);
        }

        private VesselTypeDto ToDto(VesselType v)
        {
            return new VesselTypeDto
            {
                Id = v.Id.AsGuid(),
                Name = v.Name,
                Description = v.Description,
                Capacity = v.Capacity,
                MaxRows = v.MaxRows,
                MaxBays = v.MaxBays,
                MaxTiers = v.MaxTiers,
                Active = v.Active
            };
        }
    }
}
