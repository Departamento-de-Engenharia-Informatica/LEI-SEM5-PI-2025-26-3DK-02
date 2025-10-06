using System.Threading.Tasks;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.Docks;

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

            List<DockDTO> listDto = list.ConvertAll<DockDTO>(cat => new DockDTO
            {
                Id = cat.Id.AsGuid(),
                name = cat.name,
                location = cat.location,
                lenght = cat.lenght,
                dephth = cat.dephth,
                maxDraft = cat.maxDraft,
                STSCranes = cat.STSCranes,
                Active = cat.Active
            });

            return listDto;
        }
        
        public async Task<DockDTO> AddAsync(CreatingDockDTO dto)
        {
            var dock = new Dock(dto.name, dto.location, dto.lenght, dto.dephth, dto.maxDraft, dto.STSCranes);
            await this._repo.AddAsync(dock);
            await this._unitOfWork.CommitAsync();

            return new DockDTO
            {
                Id = dock.Id.AsGuid(),
                name = dock.name,
                location = dock.location,
                lenght = dock.lenght,
                dephth = dock.dephth,
                maxDraft = dock.maxDraft,
                STSCranes = dock.STSCranes,
                Active = dock.Active
            };
        }     
           
        public async Task<DockDTO> UpdateAsync(DockDTO dto)
        {
            var dock = await this._repo.GetByIdAsync(new DockId(dto.Id));

            if (dock == null)
                return null;

            // change all field
            dock.ChangeName(dto.name);
            dock.ChangeLocation(dto.location);
            dock.ChangeLenght(dto.lenght);
            dock.ChangeDephth(dto.dephth);
            dock.ChangeMaxDraft(dto.maxDraft);
            dock.ChangeSTSCranes(dto.STSCranes);

            await this._unitOfWork.CommitAsync();

            return new DockDTO
            {
                Id = dock.Id.AsGuid(),
                name = dock.name,
                location = dock.location,
                lenght = dock.lenght,
                dephth = dock.dephth,
                maxDraft = dock.maxDraft,
                STSCranes = dock.STSCranes,
                Active = dock.Active
            };
        }

        public async Task<DockDTO> GetByIdAsync(DockId id)
        {
            var cat = await this._repo.GetByIdAsync(id);

            if (cat == null)
                return null;

            return new DockDTO
            {
                Id = cat.Id.AsGuid(),
                name = cat.name,
                location = cat.location,
                lenght = cat.lenght,
                dephth = cat.dephth,
                maxDraft = cat.maxDraft,
                STSCranes = cat.STSCranes,
                Active = cat.Active
            };

        }

        public async Task<DockDTO> InactivateAsync(DockId id)
        {
            var dock = await this._repo.GetByIdAsync(id); 

            if (dock == null)
                return null;   

            // change all fields
            dock.MarkAsInative();
            
            await this._unitOfWork.CommitAsync();

            return new DockDTO { Id = dock.Id.AsGuid(), 
                name = dock.name,
                location = dock.location,
                lenght = dock.lenght,
                dephth = dock.dephth,
                maxDraft = dock.maxDraft,
                STSCranes = dock.STSCranes,
                Active = dock.Active
             };
        }
        

         public async Task<CategoryDto> DeleteAsync(CategoryId id)
        {
            var category = await this._repo.GetByIdAsync(id); 

            if (category == null)
                return null;   

            if (category.Active)
                throw new BusinessRuleValidationException("It is not possible to delete an active category.");
            
            this._repo.Remove(category);
            await this._unitOfWork.CommitAsync();

            return new CategoryDto { Id = category.Id.AsGuid(), Description = category.Description };
        }
    }
}