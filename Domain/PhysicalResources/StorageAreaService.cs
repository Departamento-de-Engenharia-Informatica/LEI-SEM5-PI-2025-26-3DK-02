using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.PhysicalResources
{
    public class PhysicalResourceService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IPhysicalResourceRepository _repo;

        public PhysicalResourceService(IUnitOfWork unitOfWork, IPhysicalResourceRepository repo)
        {
            _unitOfWork = unitOfWork;
            _repo = repo;
        }

        // Obter todos os recursos físicos
        public async Task<List<PhysicalResourceDto>> GetAllAsync()
        {
            var list = await _repo.GetAllAsync();
            return list.Select(MapToDto).ToList();
        }

        // Criar novo recurso físico
        public async Task<PhysicalResourceDto> AddAsync(CreatingPhysicalResourceDto dto)
        {
            var resource = new PhysicalResource(
                dto.Code,
                dto.Description,
                Enum.Parse<ResourceType>(dto.Type, true),
                dto.OperationalCapacity,
                string.IsNullOrEmpty(dto.AssignedAreaId) ? null : Guid.Parse(dto.AssignedAreaId),
                dto.SetupTimeMinutes,
                dto.RequiredQualifications
            );

            await _repo.AddAsync(resource);
            await _unitOfWork.CommitAsync();

            return MapToDto(resource);
        }

        // Atualizar recurso físico existente
        public async Task<PhysicalResourceDto?> UpdateAsync(UpdatingPhysicalResourceDto dto)
        {
            var resource = await _repo.GetByIdAsync(new PhysicalResourceId(dto.Id));
            if (resource == null) return null;

            resource.UpdateInfo(
                dto.Description,
                dto.OperationalCapacity,
                dto.SetupTimeMinutes,
                string.IsNullOrEmpty(dto.AssignedAreaId) ? (Guid?)null : Guid.Parse(dto.AssignedAreaId)
            );

            if (!string.IsNullOrEmpty(dto.Status))
                resource.UpdateStatus(Enum.Parse<ResourceStatus>(dto.Status, true));

            await _unitOfWork.CommitAsync();
            return MapToDto(resource);
        }

        // Mapeamento entre Entity e DTO
        private static PhysicalResourceDto MapToDto(PhysicalResource r)
        {
            return new PhysicalResourceDto
            {
                Id = Guid.Parse(r.Id.Value),  // Converte string para Guid
                Code = r.Code,
                Description = r.Description,
                Type = r.Type.ToString(),
                OperationalCapacity = r.OperationalCapacity,
                AssignedAreaId = r.AssignedAreaId,
                Status = r.Status.ToString(),
                SetupTimeMinutes = r.SetupTimeMinutes,
                RequiredQualifications = r.RequiredQualifications.ToList(),
                Active = r.Active
            };
        }
    }
}
