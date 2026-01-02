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
        
        public async Task<List<VesselDto>> GetByStatusAsync(string status)
        {
            var vessels = await _vesselRepo.GetAllAsync();

            if (string.IsNullOrEmpty(status))
                return vessels.ConvertAll(ToDto);

            var filtered = new List<Vessel>();
            foreach (var v in vessels)
            {
                var vStatus = v.Status ?? "Waiting";
                if (string.Equals(vStatus, status, StringComparison.OrdinalIgnoreCase))
                    filtered.Add(v);
            }

            return filtered.ConvertAll(ToDto);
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

        // Atualiza apenas o campo Status do agregado Vessel
        public async Task<bool> UpdateStatusAsync(string id, string status)
        {
            if (string.IsNullOrWhiteSpace(id) || string.IsNullOrWhiteSpace(status))
                return false;

            var vessel = await _vesselRepo.GetByIdAsync(new VesselId(id));
            if (vessel == null) return false;

            vessel.UpdateStatus(status);
            await _unitOfWork.CommitAsync();
            return true;
        }

        private VesselDto ToDto(Vessel vessel)
		{
    		if (vessel == null)
        		throw new ArgumentNullException(nameof(vessel));

    			return new VesselDto
   		  {
        		Id = vessel.Id?.AsString() ?? string.Empty,
        		IMO = vessel.IMO ?? string.Empty,
       		 	Name = vessel.Name ?? string.Empty,
        		VesselTypeId = vessel.Type != null ? vessel.Type.Id.AsString() : string.Empty,
        		OperatorName = vessel.OperatorName ?? string.Empty,
        		// NOTE: removed default fallback here to surface the actual DB value (may be null).
				// This helps debugging whether EF is populating `Status` from the DB.
				Status = vessel.Status
    	};
		}
    }
}