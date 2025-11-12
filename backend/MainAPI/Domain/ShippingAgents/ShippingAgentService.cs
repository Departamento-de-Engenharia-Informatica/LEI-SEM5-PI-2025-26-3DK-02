using System.Linq;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using SARep = DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentative;
using DDDSample1.Domain.ShippingAgentRepresentative;

namespace DDDSample1.Domain.ShippingAgents
{
    public class ShippingAgentService
    {
        private readonly IShippingAgentRepository _agentRepo;
        private readonly IShippingAgentRepresentativeRepository _repRepo;
        private readonly IUnitOfWork _unitOfWork;

        public ShippingAgentService(
            IShippingAgentRepository agentRepo,
            IShippingAgentRepresentativeRepository repRepo,
            IUnitOfWork unitOfWork)
        {
            _agentRepo = agentRepo;
            _repRepo = repRepo;
            _unitOfWork = unitOfWork;
        }

        public async Task<ShippingAgentDto> RegisterAsync(CreatingShippingAgentDto dto)
        {
            if (dto == null)
                throw new BusinessRuleValidationException("Invalid request data.");

            var representatives = new List<SARep>();

            // ✅ Fetch existing representatives from DB
            foreach (var repId in dto.RepresentativeIds)
            {
                var rep = await _repRepo.GetByIdAsync(new ShippingAgentRepresentativeId(repId));
                if (rep == null)
                    throw new BusinessRuleValidationException($"Representative ID not found: {repId}");

                representatives.Add(rep);
            }

            var agent = new ShippingAgent(
                dto.LegalName,
                dto.AlternativeName,
                dto.Address,
                dto.TaxNumber,
                representatives
            );

            await _agentRepo.AddAsync(agent);
            await _unitOfWork.CommitAsync();

            return ToDto(agent);
        }

        public async Task<List<ShippingAgentDto>> GetAllAsync()
        {
            var list = await _agentRepo.GetAllAsync();
            return list.Select(ToDto).ToList();
        }

        public async Task<ShippingAgentDto> GetByIdAsync(ShippingAgentId id)
        {
            var agent = await _agentRepo.GetByIdAsync(id);
            return agent == null ? null : ToDto(agent);
        }

        private ShippingAgentDto ToDto(ShippingAgent agent)
        {
            return new ShippingAgentDto(
                agent.Id.AsGuid(),
                agent.LegalName,
                agent.AlternativeName,
                agent.Address,
                agent.TaxNumber,
                agent.Representatives.Select(r => r.Email).ToList(), // assumes Email VO
                agent.Active
            );
        }
    }
}
