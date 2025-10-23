using System.Linq;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;

// Alias para evitar conflito com o namespace ShippingAgentRepresentative
using SARep = DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentative;

namespace DDDSample1.Domain.ShippingAgents
{
    public class ShippingAgentService
    {
        private readonly IShippingAgentRepository _agentRepo;
        private readonly IUnitOfWork _unitOfWork;

        public ShippingAgentService(IShippingAgentRepository agentRepo, IUnitOfWork unitOfWork)
        {
            _agentRepo = agentRepo;
            _unitOfWork = unitOfWork;
        }

        public async Task<ShippingAgentDto> RegisterAsync(CreatingShippingAgentDto dto)
        {
            var representatives = dto.Representatives.Select(r =>
                new SARep(r.CitizenId, r.Name, r.Nationality, r.Email, r.PhoneNumber)
            ).ToList();

            var agent = new ShippingAgent(dto.LegalName, dto.AlternativeName, dto.Address, dto.TaxNumber, representatives);

            await _agentRepo.AddAsync(agent);
            await _unitOfWork.CommitAsync();

            return ToDto(agent);
        }


        public async Task<List<ShippingAgentDto>> GetAllAsync()
        {
            var list = await _agentRepo.GetAllAsync();

            return list.Select(agent => ToDto(agent)).ToList();
        }


        public async Task<ShippingAgentDto> GetByIdAsync(ShippingAgentId id)
        {
            var agent = await _agentRepo.GetByIdAsync(id);

            if (agent == null)
                return null;

            return ToDto(agent);
        }

        public async Task<ShippingAgentDto> InactivateAsync(ShippingAgentId id)
        {
            var agent = await _agentRepo.GetByIdAsync(id);

            if (agent == null)
                return null;

            agent.MarkAsInactive();

            await _unitOfWork.CommitAsync();

            return ToDto(agent);
        }


        private ShippingAgentDto ToDto(ShippingAgent agent)
        {
            return new ShippingAgentDto(
                agent.Id.AsGuid(),
                agent.LegalName,
                agent.AlternativeName,
                agent.Address,
                agent.TaxNumber,
                agent.Representatives.Select(r => r.Email).ToList()
            );
        }
    }
}
