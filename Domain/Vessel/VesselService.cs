using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Vessels;


namespace DDDSample1.Domain.Vessels
{
    public class VesselService
    {
        private readonly IVesselRepository _repo;
        private readonly IVesselTypeRepository _typeRepo;
        private readonly IUnitOfWork _unitOfWork;

        public VesselService(IVesselRepository repo, IVesselTypeRepository typeRepo, IUnitOfWork unitOfWork)
        {
            _repo = repo;
            _typeRepo = typeRepo;
            _unitOfWork = unitOfWork;
        }


        public async Task<List<VesselDto>> GetAllAsync(string search = null)
        {
            List<Vessel> vessels;

            if (!string.IsNullOrEmpty(search))
                vessels = await _repo.GetByNameOrOperatorAsync(search);
            else
                vessels = await _repo.GetAllAsync();

            return vessels.ConvertAll(ToDto);
        }

        // Obter por IMO
        public async Task<VesselDto> GetByIMOAsync(string imo)
        {
            var vessel = await _repo.GetByIMOAsync(imo);
            return vessel == null ? null : ToDto(vessel);
        }

        // Criar novo navio
        public async Task<VesselDto> AddAsync(CreatingVesselDto dto)
        {
            var type = await _typeRepo.GetByIdAsync(new VesselTypeId(dto.VesselTypeId));
            if (type == null)
                throw new BusinessRuleValidationException("Invalid vessel type.");

            var vessel = new Vessel(dto.IMO, dto.Name, type, dto.OperatorName);

            await _repo.AddAsync(vessel);
            await _unitOfWork.CommitAsync();

            return ToDto(vessel);
        }

        // Atualizar navio existente
        public async Task<VesselDto> UpdateAsync(VesselDto dto)
        {
            var vessel = await _repo.GetByIMOAsync(dto.IMO);
            if (vessel == null)
                return null;

            var type = await _typeRepo.GetByIdAsync(new VesselTypeId(dto.VesselTypeId));
            if (type == null)
                throw new BusinessRuleValidationException("Invalid vessel type.");

            vessel.Update(dto.Name, type, dto.OperatorName);
            await _unitOfWork.CommitAsync();

            return ToDto(vessel);
        }

        // Converter entidade para DTO
        private VesselDto ToDto(Vessel v)
        {
            return new VesselDto
            {
                IMO = v.IMO,
                Name = v.Name,
                VesselTypeId = v.Type.Id.AsGuid(),
                VesselTypeName = v.Type.Name,
                OperatorName = v.OperatorName
            };
        }
    }
}
