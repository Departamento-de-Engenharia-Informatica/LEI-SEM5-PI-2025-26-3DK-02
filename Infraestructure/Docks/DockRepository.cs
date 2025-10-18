using DDDSample1.Domain.Docks;
using DDDSample1.Infrastructure.Shared;
using System.Threading.Tasks;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using System.Linq;

namespace DDDSample1.Infrastructure.Docks
{
    public class DockRepository : BaseRepository<Dock, DockId>, IDockRepository
    {
        private readonly DDDSample1DbContext _context;

        public DockRepository(DDDSample1DbContext context) : base(context.Docks)
        {
            _context = context;
        }

        public async Task<List<Dock>> GetByNameAsync(string name)
        {
            return await _context.Docks
                .Where(d => d.Name == name)
                .ToListAsync();
        }
        
        public async Task<List<Dock>> GetByVesselTypeAsync(Domain.VesselTypes.VesselType vesselType)
        {
            return await _context.Docks
                .Where(d => d.VesselTypesId.Contains(vesselType))
                .ToListAsync();
        }
    }
}
