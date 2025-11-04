#nullable enable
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

        // Obter recurso físico por ID
        public async Task<PhysicalResourceDto?> GetByIdAsync(PhysicalResourceId id)
        {
            var resource = await _repo.GetByIdAsync(id);
            return resource == null ? null : MapToDto(resource);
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

        // Desativar um recurso físico (soft delete)
        public async Task<PhysicalResourceDto?> DeactivateAsync(PhysicalResourceId id)
        {
            var resource = await _repo.GetByIdAsync(id);
            if (resource == null) return null;

            resource.MarkAsInactive();
            resource.UpdateStatus(ResourceStatus.Inactive);
            await _unitOfWork.CommitAsync();

            return MapToDto(resource);
        }

        // Reativar um recurso físico
        public async Task<PhysicalResourceDto?> ActivateAsync(PhysicalResourceId id)
        {
            var resource = await _repo.GetByIdAsync(id);
            if (resource == null) return null;

            resource.MarkAsActive();
            resource.UpdateStatus(ResourceStatus.Active);
            await _unitOfWork.CommitAsync();

            return MapToDto(resource);
        }

        // Pesquisa / filtro de recursos físicos
        public async Task<List<PhysicalResourceDto>> SearchAsync(string? code, string? description, string? type, string? status)
        {
            var list = await _repo.GetAllAsync();

            var query = list.AsQueryable();

            if (!string.IsNullOrWhiteSpace(code))
                query = query.Where(r => r.Code.Contains(code, StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(description))
                query = query.Where(r => r.Description.Contains(description, StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(type))
                query = query.Where(r => r.Type.ToString().Equals(type, StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(r => r.Status.ToString().Equals(status, StringComparison.OrdinalIgnoreCase));

            return query.Select(MapToDto).ToList();
        }

        // Mapeamento entre Entity e DTO
        private static PhysicalResourceDto MapToDto(PhysicalResource r)
        {
            return new PhysicalResourceDto
            {
                Id = Guid.Parse(r.Id.AsString()),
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
