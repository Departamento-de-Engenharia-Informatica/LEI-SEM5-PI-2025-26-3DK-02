using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Infrastructure.Shared;
using System.Threading.Tasks;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;


namespace DDDSample1.Infrastructure.ShippingAgentRepresentativeConfiguration
{
    public class ShippingAgentRepresentativeRepository : BaseRepository<ShippingAgentRepresentative, ShippingAgentRepresentativeId>, IShippingAgentRepresentativeRepository
    {
        private readonly DDDSample1DbContext _context;

        public ShippingAgentRepresentativeRepository(DDDSample1DbContext context) 
            : base(context.ShippingAgentRepresentatives)
        {
            _context = context;
        }

        public async Task<ShippingAgentRepresentative> GetByEmailAsync(string email)
        {
            return await _context.ShippingAgentRepresentatives
                .Where(r => r.Email == email)
                .FirstOrDefaultAsync();
        }

        public async Task<ShippingAgentRepresentative> GetByCitizenIdAsync(string citizenId)
        {
            return await _context.ShippingAgentRepresentatives
                .Where(r => r.CitizenId == citizenId)
                .FirstOrDefaultAsync();
        }

    }
}