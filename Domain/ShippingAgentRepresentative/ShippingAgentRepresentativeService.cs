using System.Threading.Tasks;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Domain.ShippingAgents;

namespace DDDSample1.Domain.ShippingAgentRepresentative
{
    public class ShippingAgentRepresentativeService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IShippingAgentRepresentativeRepository _repo;

        private readonly IShippingAgentRepository _shippingAgentRepository;

        public ShippingAgentRepresentativeService(IUnitOfWork unitOfWork, IShippingAgentRepresentativeRepository repo,
                                                  
                                                  IShippingAgentRepository shippingAgentRepository)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
            this._shippingAgentRepository = shippingAgentRepository;
        }



        public async Task<List<ShippingAgentRepresentativeDTO>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<ShippingAgentRepresentativeDTO> listDto = list.ConvertAll(cat => ToDTO(cat));

            return listDto;
        }

        
        public async Task<ShippingAgentRepresentativeDTO> AddAsync(CreatingShippingAgentRepresentativeDTO dto)
        {

            var shippingAgent = await _shippingAgentRepository.GetByIdAsync(new ShippingAgentId(dto.ShippingAgentId));

            var shippingAgentRepresentative = new ShippingAgentRepresentative(
                dto.CitizenId,
                dto.Name,
                dto.Nationality,
                dto.Email,
                dto.PhoneNumber,
                shippingAgent
            );

            await this._repo.AddAsync(shippingAgentRepresentative);
            await this._unitOfWork.CommitAsync();

            return ToDTO(shippingAgentRepresentative);
        }
        
        public async Task<ShippingAgentRepresentativeDTO> GetByIdAsync(ShippingAgentRepresentativeId id)
        {
            var cat = await this._repo.GetByIdAsync(id);

            if (cat == null)
                return null;

            return ToDTO(cat);

        }

        public async Task<ShippingAgentRepresentativeDTO> InactivateAsync(ShippingAgentRepresentativeId id)
        {
            var shippingAgentRepresentative = await this._repo.GetByIdAsync(id);

            if (shippingAgentRepresentative == null)
                return null;

            // change all fields
            shippingAgentRepresentative.MarkAsInative();

            await this._unitOfWork.CommitAsync();

            return ToDTO(shippingAgentRepresentative);
        }

         private ShippingAgentRepresentativeDTO ToDTO(ShippingAgentRepresentative shippingAgentRepresentative)
{
    return new ShippingAgentRepresentativeDTO
    {
        Id = shippingAgentRepresentative.Id.AsGuid(),
        CitizenId = shippingAgentRepresentative.CitizenId,
        Name = shippingAgentRepresentative.Name,
        Nationality = shippingAgentRepresentative.Nationality,
        Email = shippingAgentRepresentative.Email,
        PhoneNumber = shippingAgentRepresentative.PhoneNumber,
        ShippingAgentId = shippingAgentRepresentative.ShippingAgentId?.AsString(),
        Active = shippingAgentRepresentative.Active
    };
}
        
         public async Task<ShippingAgentRepresentativeDTO> ChangeEmailAsync(ShippingAgentRepresentativeId id, string newEmail)
        {
            var rep = await this._repo.GetByIdAsync(id);
            if (rep == null) return null;

            rep.ChangeEmail(newEmail);
            await this._unitOfWork.CommitAsync();

            return ToDTO(rep);
        }

        public async Task<ShippingAgentRepresentativeDTO> ChangePhoneNumberAsync(ShippingAgentRepresentativeId id, int newPhoneNumber)
        {
            var rep = await this._repo.GetByIdAsync(id);
            if (rep == null) return null;

            rep.ChangePhoneNumber(newPhoneNumber);
            await this._unitOfWork.CommitAsync();

            return ToDTO(rep);
        }

        public async Task<ShippingAgentRepresentativeDTO> ChangeNameAsync(ShippingAgentRepresentativeId id, string newName)
        {
            var rep = await this._repo.GetByIdAsync(id);
            if (rep == null) return null;

            rep.ChangeName(newName);
            await this._unitOfWork.CommitAsync();

            return ToDTO(rep);
        }

        public async Task<ShippingAgentRepresentativeDTO> ChangeCitizenIdAsync(ShippingAgentRepresentativeId id, string newCitizenId)
        {
            var rep = await this._repo.GetByIdAsync(id);
            if (rep == null) return null;

            rep.ChangeCitizenId(newCitizenId);
            await this._unitOfWork.CommitAsync();

            return ToDTO(rep);
        }
    }
}