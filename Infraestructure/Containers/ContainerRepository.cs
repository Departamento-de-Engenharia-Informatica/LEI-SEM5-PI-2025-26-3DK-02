using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    public class ContainerRepository : BaseRepository<Container, ContainerId>, IContainerRepository
    {
        public ContainerRepository(DDDSample1DbContext context) : base(context.Containers)
        {
        }
    }
}
