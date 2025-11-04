using System.Threading.Tasks;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.VesselTypes;

namespace DDDSample1.Domain.Docks
{
    public class DockService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IDockRepository _repo;
        private readonly IVesselTypeRepository _vesselTypeRepo;

        public DockService(IUnitOfWork unitOfWork, IDockRepository repo, IVesselTypeRepository vesselTypeRepo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
            this._vesselTypeRepo = vesselTypeRepo;
        }



        public async Task<List<DockDTO>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<DockDTO> listDto = list.ConvertAll(cat => toDTO(cat));

            return listDto;
        }

        public async Task<DockDTO> AddAsync(CreatingDockDTO dto)
        {
            foreach (var vtId in dto.VesselTypes)
            {
                var vt = await this._vesselTypeRepo.GetByIdAsync(new VesselTypeId(vtId));
                if (vt == null)
                    throw new BusinessRuleValidationException($"Vessel Type with id {vtId} does not exist.");
            }

            var dock = new Dock(
                dto.Name, 
                dto.Location, 
                dto.Length, 
                dto.Depth, 
                dto.MaxDraft, 
                dto.STSCranes,
                
                dto.VesselTypes.ConvertAll(vtId => 
                    this._vesselTypeRepo.GetByIdAsync(new VesselTypeId(vtId)).Result)
            );
            await this._repo.AddAsync(dock);
            await this._unitOfWork.CommitAsync();

            return toDTO(dock);
        }
        public async Task<DockDTO> GetByIdAsync(DockId id)
        {
            var cat = await this._repo.GetByIdAsync(id);

            if (cat == null)
                return null;

            return toDTO(cat);

        }

        public async Task<List<DockDTO>> GetByNameAsync(string name)
{
            var listDto = await GetAllAsync();

            var listDtoName = listDto.FindAll(d => d.Name == name);

            return listDtoName;
        }


        public async Task<List<DockDTO>> GetByVesselTypeAsync(VesselTypeId vesselType)
        {
            var listDto = await GetAllAsync();

            var listDtoType = listDto.FindAll(d => d.VesselTypes.Contains(vesselType.AsGuid()));

            return listDtoType;
        }


        public async Task<List<DockDTO>> GetByLocationAsync(string location)
        {
            var listDto = await GetAllAsync();

            var listDtoLocation = listDto.FindAll(d => d.Location == location);

            return listDtoLocation;
        }

        public async Task<DockDTO> ChangeStatusAsync(DockId id)
        {
            var dock = await this._repo.GetByIdAsync(id);

            if (dock == null)
                return null;

            dock.ChangeStatus();

            await this._unitOfWork.CommitAsync();

            return toDTO(dock);
        }
        
        public async Task<DockDTO> UpdateNameAsync(DockId id, string name)
        {
            var dock = await _repo.GetByIdAsync(id);
            if (dock == null) return null;

            dock.UpdateName(name);
            await _unitOfWork.CommitAsync();

            return toDTO(dock);
        }

        public async Task<DockDTO> UpdateLocationAsync(DockId id, string location)
        {
            var dock = await _repo.GetByIdAsync(id);
            if (dock == null) return null;

            dock.UpdateLocation(location);
            await _unitOfWork.CommitAsync();

            return toDTO(dock);
        }

        public async Task<DockDTO> UpdateDimensionsAsync(DockId id, float length, float depth, float maxDraft)
        {
            var dock = await _repo.GetByIdAsync(id);
            if (dock == null) return null;

            dock.UpdateDimensions(length, depth, maxDraft);
            await _unitOfWork.CommitAsync();

            return toDTO(dock);
        }

        public async Task<DockDTO> UpdateSTSCranesAsync(DockId id, int STSCranes)
        {
            var dock = await _repo.GetByIdAsync(id);
            if (dock == null) return null;

            dock.UpdateSTSCranes(STSCranes);
            await _unitOfWork.CommitAsync();

            return toDTO(dock);
        }

        public async Task<DockDTO> AddVesselTypeAsync(DockId dockId, VesselTypeId vesselTypeId)
        {
            var dock = await _repo.GetByIdAsync(dockId);
            var vesselType = await _vesselTypeRepo.GetByIdAsync(vesselTypeId);
            if (dock == null || vesselType == null) return null;

            dock.AddVesselType(vesselType);
            await _unitOfWork.CommitAsync();

            return toDTO(dock);
        }

        public async Task<DockDTO> RemoveVesselTypeAsync(DockId dockId, VesselTypeId vesselTypeId)
        {
            var dock = await _repo.GetByIdAsync(dockId);
            var vesselType = await _vesselTypeRepo.GetByIdAsync(vesselTypeId);
            if (dock == null || vesselType == null) return null;

            dock.RemoveVesselType(vesselType);
            await _unitOfWork.CommitAsync();

            return toDTO(dock);
        }
        
        public async Task<DockDTO> DeleteAsync(DockId id)
        {
            var dock = await this._repo.GetByIdAsync(id); 

            if (dock == null)
                return null;   

            if (dock.Active)
                throw new BusinessRuleValidationException("It is not possible to delete an active category.");
            
            this._repo.Remove(dock);
            await this._unitOfWork.CommitAsync();

            return toDTO(dock);
        }
        
        private DockDTO toDTO(Dock dock)
        {
            return new DockDTO
            {
                Id = dock.Id.AsGuid(),
                Name = dock.Name,
                Location = dock.Location,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft,
                STSCranes = dock.STSCranes,
                Active = dock.Active,
                VesselTypes = dock.VesselTypesId.ConvertAll(vt => vt.Id.AsGuid())
            };
        }
    }
}