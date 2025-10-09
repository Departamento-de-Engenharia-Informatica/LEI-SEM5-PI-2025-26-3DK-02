using System.Threading.Tasks;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.ShippingAgentRepresentative;

namespace DDDSample1.Domain.ShippingAgentRepresentative
{
    public class ShippingAgentRepresentativeService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IDShippingAgentRepresentativeRepository _repo;

        public ShippingAgentRepresentativeService(IUnitOfWork unitOfWork, IshippingAgentRepresentativeRepository repo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
        }



        public async Task<List<ShippingAgentRepresentativeDTO>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<ShippingAgentRepresentativeDTO> listDto = list.ConvertAll(cat => toDTO(cat));

            return listDto;
        }

        public async Task<ShippingAgentRepresentativeDTO> AddAsync(CreatingShippingAgentRepresentativeDTO dto)
        {
            var shippingAgentRepresentative = new ShippingAgentRepresentative( dto.CitizenId, dto.Name,dto.Nationality, dto.Email, dto.PhoneNumber, ,/*, dto.ShippingAgentId*/);
            await this._repo.AddAsync(shippingAgentRepresentative);
            await this._unitOfWork.CommitAsync();

            return toDTO(shippingAgentRepresentative);
        }
        public async Task<ShippingAgentRepresentativeDTO> GetByIdAsync(ShippingAgentRepresentative id)
        {
            var cat = await this._repo.GetByIdAsync(id);

            if (cat == null)
                return null;

            return toDTO(cat);

        }

        public async Task<ShippingAgentRepresentativeDTO> InactivateAsync(ShippingAgentRepresentativeId id)
        {
            var shippingAgentRepresentative = await this._repo.GetByIdAsync(id);

            if (shippingAgentRepresentative == null)
                return null;

            // change all fields
            shippingAgentRepresentative.MarkAsInative();

            await this._unitOfWork.CommitAsync();

            return toDTO(shippingAgentRepresentative);
        }
        
        private ShippingAgentRepresentativeDTO toDTO(ShippingAgentRepresentative shippingAgentRepresentative)
        {
            return new ShippingAgentRepresentativeDTO
            {
                Id = shippingAgentRepresentative.Id.AsGuid(),
                CitizenId = citizenId;
                Name = name;
                Nationality = nationality;
                Email = email;
                PhoneNumber = phoneNumber;
                /*ShippingAgentId = shippingAgentId;*/
                Active = active;
            };
        }
    }
}