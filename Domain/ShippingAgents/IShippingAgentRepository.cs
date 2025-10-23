using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.ShippingAgents
{
    public interface IShippingAgentRepository : IRepository<ShippingAgent, ShippingAgentId>
    {
    }
}
