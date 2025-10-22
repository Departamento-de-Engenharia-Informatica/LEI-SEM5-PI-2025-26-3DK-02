using DDDSample1.Domain.PhysicalResources;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.PhysicalResources
{
    public class PhysicalResourceRepository : BaseRepository<PhysicalResource, PhysicalResourceId>, IPhysicalResourceRepository
    {
        public PhysicalResourceRepository(DDDSample1DbContext context) : base(context.PhysicalResources)
        {
        }
    }
}