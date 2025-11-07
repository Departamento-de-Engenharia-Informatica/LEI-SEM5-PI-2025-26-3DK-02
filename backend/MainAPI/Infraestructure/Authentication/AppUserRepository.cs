using DDDSample1.Domain.Authentication;
using DDDSample1.Domain.Authentication;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.Authentication
{
    public class AppUserRepository : BaseRepository<AppUser, AppUserId>, IAppUserRepository
    {
        public AppUserRepository(DDDSample1DbContext context) : base(context.Users)
        {
        }
    }
}
