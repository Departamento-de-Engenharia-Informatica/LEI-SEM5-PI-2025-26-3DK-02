using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    public class CrewInfoRepository : BaseRepository<CrewInfo, CrewInfoId>, ICrewInfoRepository
    {
        public CrewInfoRepository(DDDSample1DbContext context) : base(context.CrewInfos)
        {
        }
    }
}
