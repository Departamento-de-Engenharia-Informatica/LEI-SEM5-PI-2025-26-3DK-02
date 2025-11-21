using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    public class PersonInfoRepository
        : BaseRepository<PersonInfo, PersonInfoId>, IPersonInfoRepository
    {
        private readonly DDDSample1DbContext _context;

        public PersonInfoRepository(DDDSample1DbContext context)
            : base(context.PersonInfos)
        {
            _context = context;
        }

        public DDDSample1DbContext Context => _context;
    }
}
