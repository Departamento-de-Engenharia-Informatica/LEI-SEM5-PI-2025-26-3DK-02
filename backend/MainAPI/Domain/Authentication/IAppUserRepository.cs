using System.Threading.Tasks;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.Authentication
{
    public interface IAppUserRepository: IRepository<AppUser, AppUserId>
    {
        Task<AppUser> GetByEmailAsync(string email);
        Task UpdateAsync(AppUser user);
        Task<AppUser?> GetByRefreshTokenAsync(string refreshToken);
    }
    
}