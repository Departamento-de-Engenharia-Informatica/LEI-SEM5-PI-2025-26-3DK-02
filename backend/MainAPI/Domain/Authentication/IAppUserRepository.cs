using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.Authentication
{
    public interface IAppUserRepository: IRepository<AppUser, AppUserId>
    {
    }
}