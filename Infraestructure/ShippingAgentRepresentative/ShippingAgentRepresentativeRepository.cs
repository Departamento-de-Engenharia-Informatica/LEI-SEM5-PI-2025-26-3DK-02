using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.Docks
{
    public class ShippingAgentRepresentativeRepository : BaseRepository<ShippingAgentRepresentative, ShippingAgentRepresentativeId>, IShippingAgentRepresentativeRepository
    {
        public ShippingAgentRepresentativeRepository(DDDSample1DbContext context) : base(context)
        {
        }
    }
}