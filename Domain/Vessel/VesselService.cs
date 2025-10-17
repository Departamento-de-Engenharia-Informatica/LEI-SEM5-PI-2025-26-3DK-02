using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Vessels;
using System;

namespace DDDSample1.Domain.Vessels
{
    public class VesselService
    {
        private readonly IVesselRepository _vesselRepo;
        private readonly IVesselTypeRepository _typeRepo;
        private readonly IUnitOfWork _unitOfWork;

        public VesselService(
            IVesselRepository vesselRepo,
            IVesselTypeRepository typeRepo,
            IUnitOfWork unitOfWork)
        {
            _vesselRepo = vesselRepo;
            _typeRepo = typeRepo;
            _unitOfWork = unitOfWork;
        }

        public async Task<List<VesselDto>> GetAllAsync(string search = null)
        {
            List<Vessel> vessels = string.IsNullOrEmpty(search)
                ? await _vesselRepo.GetAllAsync()
                : await _vesselRepo.GetByNameOrOperatorAsync(search);

            return vessels.ConvertAll(ToDto);
        }

        public async Task<VesselDto?> GetByIMOAsync(VesselId id)
        {
            var vessel = await _vesselRepo.GetByIMOAsync(id);
            return vessel == null ? null : ToDto(vessel);
        }

        public async Task<VesselDto> AddAsync(CreatingVesselDto dto)
        {
            var type = await _typeRepo.GetByIdAsync(new VesselTypeId(dto.VesselTypeId));
            if (type == null)
                throw new BusinessRuleValidationException("Invalid vessel type.");

            var vessel = new Vessel(dto.IMO, dto.Name, type, dto.OperatorName);
            await _vesselRepo.AddAsync(vessel);
            await _unitOfWork.CommitAsync();

            return ToDto(vessel);
        }

       public async Task<VesselDto?> UpdateAsync(VesselDto dto)
        {
            var vessel = await _vesselRepo.GetByIdAsync(new VesselId(dto.Id));
            if (vessel == null) return null;

            var type = await _typeRepo.GetByIdAsync(new VesselTypeId(dto.VesselTypeId));
            if (type == null)
                throw new BusinessRuleValidationException("Invalid vessel type.");

            vessel.Update( dto.Name, type, dto.OperatorName);
            await _unitOfWork.CommitAsync();

            return ToDto(vessel);
        }

        private VesselDto ToDto(Vessel vessel) => new VesselDto
        {
            Id = vessel.Id.AsGuid(),
            IMO = vessel.IMO,
            Name = vessel.Name,
            VesselTypeId = vessel.Type.Id.AsGuid(),
            VesselTypeName = vessel.Type.Name,
            OperatorName = vessel.OperatorName
        };
    }
}