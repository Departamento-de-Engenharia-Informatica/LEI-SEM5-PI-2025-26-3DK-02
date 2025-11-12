using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Infrastructure.Shared;
using Microsoft.EntityFrameworkCore;

namespace DDDSample1.Infrastructure.ShippingAgents
{
    public class ShippingAgentRepository : BaseRepository<ShippingAgent, ShippingAgentId>, IShippingAgentRepository
    {
        private readonly DDDSample1DbContext _context;

        public ShippingAgentRepository(DDDSample1DbContext context)
            : base(context.ShippingAgents)
        {
            _context = context;
        }

        public new async Task<ShippingAgent> GetByIdAsync(ShippingAgentId id)
        {
            return await _context.ShippingAgents
                .Include(a => a.Representatives)
                .FirstOrDefaultAsync(a => a.Id == id);
        }

        public new async Task<List<ShippingAgent>> GetAllAsync()
        {
            return await _context.ShippingAgents
                .Include(a => a.Representatives)
                .ToListAsync();
        }

    }
}
