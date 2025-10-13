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

        public DockService(IUnitOfWork unitOfWork, IDockRepository repo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
        }



        public async Task<List<DockDTO>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<DockDTO> listDto = list.ConvertAll(cat => toDTO(cat));

            return listDto;
        }

        public async Task<DockDTO> AddAsync(CreatingDockDTO dto)
        {
            var dock = new Dock(dto.Name, dto.Location, dto.Length, dto.Depth, dto.MaxDraft, dto.STSCranes, dto.VesselTypes);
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


        public async Task<List<DockDTO>> GetByVesselTypeAsync(VesselType vesselType)
        {
            var listDto = await GetAllAsync();

            var listDtoType = listDto.FindAll(d => d.VesselTypes.Any(vtId => vtId.Id == vesselType.Id));

            return listDtoType;
        }

        
        public async Task<List<DockDTO>> GetByLocationAsync(string location)
        {  
            var listDto = await GetAllAsync();

            var listDtoLocation = listDto.FindAll(d => d.Location == location);

            return listDtoLocation;
        }

        public async Task<DockDTO> InactivateAsync(DockId id)
        {
            var dock = await this._repo.GetByIdAsync(id);

            if (dock == null)
                return null;

            // change all fields
            dock.MarkAsInative();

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
                VesselTypes = dock.VesselTypesId
            };
        }
    }
}