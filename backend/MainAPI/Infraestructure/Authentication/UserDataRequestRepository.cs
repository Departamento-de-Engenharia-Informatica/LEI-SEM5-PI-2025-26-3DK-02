using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using DDDSample1.Domain.DataRights;
using DDDSample1.Domain.Authentication;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.DataRights
{
    public class UserDataRequestRepository : BaseRepository<UserDataRequest, UserDataRequestId>, IUserDataRequestRepository
    {
        private readonly DDDSample1DbContext _context;

        public UserDataRequestRepository(DDDSample1DbContext context) : base(context.DataRequests)
        {
            _context = context;
        }

        public async Task<List<UserDataRequest>> GetByUserIdAsync(AppUserId userId)
        {
            return await _context.DataRequests
                .Where(r => r.UserEmail == userId)
                .OrderByDescending(r => r.RequestedAt)
                .ToListAsync();
        }

        public async Task<List<UserDataRequest>> GetByTypeAsync(DataRequestType type)
        {
            return await _context.DataRequests
                .Where(r => r.RequestType == type)
                .ToListAsync();
        }

        public async Task<List<UserDataRequest>> GetAllAsync()
        {
            return await _context.DataRequests
                .OrderByDescending(r => r.RequestedAt)
                .ToListAsync();
        }
    }
}