using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    public class PersonInfoRepository : BaseRepository<PersonInfo, PersonInfoId>, IPersonInfoRepository
    {
        public PersonInfoRepository(DDDSample1DbContext context) : base(context.PersonInfos)
        {
        }
    }
}
