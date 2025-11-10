using DDDSample1.Domain.Authentication;
using DDDSample1.Infrastructure.Shared;
using System.Threading.Tasks;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using System;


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
        
        public async Task UpdateAsync(AppUser user)
        {
            var trackedUser = await _context.Users.FindAsync(user.Id);
            if (trackedUser != null)
            {
                trackedUser.RefreshToken = user.RefreshToken;
                trackedUser.RefreshTokenExpiry = user.RefreshTokenExpiry;
               
                await _context.SaveChangesAsync();
            }
        }

        public async Task<AppUser?> GetByRefreshTokenAsync(string refreshToken)
        {
            return await _context.Users
                .FirstOrDefaultAsync(u => u.RefreshToken == refreshToken && u.RefreshTokenExpiry > DateTime.UtcNow);
        }
    }
}
