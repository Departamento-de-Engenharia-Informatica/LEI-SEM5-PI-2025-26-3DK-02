using DDDSample1.Domain.Authentication;
using DDDSample1.Infrastructure.Shared;
using System.Threading.Tasks;
using System.Linq;
using Microsoft.EntityFrameworkCore;


namespace DDDSample1.Infrastructure.Authentication
{
    public class AppUserRepository : BaseRepository<AppUser, AppUserId>, IAppUserRepository
    {
        private readonly DDDSample1DbContext _context;

        public AppUserRepository(DDDSample1DbContext context) : base(context.Users)
        {
            _context = context;

        }
        public async Task<AppUser> GetByEmailAsync(string email)
        {
            var emailConverted = new AppUserId(email);
            
            return await _context.Users
                .Where(r => r.Id == emailConverted)
                .FirstOrDefaultAsync();
        }
    }
}
