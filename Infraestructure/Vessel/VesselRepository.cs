using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Vessels;
using DDDSample1.Infrastructure.Shared;
using Microsoft.EntityFrameworkCore;

namespace DDDSample1.Infrastructure.Vessels
{
    public class VesselRepository : BaseRepository<Vessel, VesselIMO>, IVesselRepository
    {
        private readonly DDDSample1DbContext _context;

        public VesselRepository(DDDSample1DbContext context) : base(context.Vessels)
        {
            _context = context;
        }

        public async Task<Vessel> GetByIMOAsync(string imo)
        {
            return await _context.Vessels
                .FirstOrDefaultAsync(v => v.IMO == imo);
        }

        public async Task<List<Vessel>> GetByNameOrOperatorAsync(string search)
        {
            return await _context.Vessels
                .Where(v => v.Name.Contains(search) || v.OperatorName.Contains(search))
                .ToListAsync();
        }
    }
}
