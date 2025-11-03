using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.ShippingAgents
{
    public class ShippingAgentRepository : BaseRepository<ShippingAgent, ShippingAgentId>, IShippingAgentRepository
    {
        public ShippingAgentRepository(DDDSample1DbContext context)
            : base(context.ShippingAgents)
        {
        }
    }
}
