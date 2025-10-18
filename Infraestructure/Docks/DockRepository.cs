using DDDSample1.Domain.Docks;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Infrastructure.Shared;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DDDSample1.Infrastructure.Docks
{
    public class DockRepository : BaseRepository<Dock, DockId>, IDockRepository
    {
        private readonly DDDSample1DbContext _context;

        public DockRepository(DDDSample1DbContext context) : base(context.Docks)
        {
            _context = context;
        }

        public async Task<List<Dock>> GetAllAsync()
        {
            return await _context.Docks
                .Include(d => d.VesselTypesId)
                .ToListAsync();
        }

        public async Task<Dock> GetByIdAsync(DockId id)
        {
            return await _context.Docks
                .Include(d => d.VesselTypesId)
                .FirstOrDefaultAsync(d => d.Id == id);
        }
    }
}
