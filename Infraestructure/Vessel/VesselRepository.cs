using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Vessels;
using DDDSample1.Infrastructure.Shared;
using Microsoft.EntityFrameworkCore;

namespace DDDSample1.Infrastructure.Vessels
{
    public class VesselRepository : BaseRepository<DDDSample1.Domain.Vessels.Vessel, VesselId>, IVesselRepository
    {
        private readonly DDDSample1DbContext _context;

        public VesselRepository(DDDSample1DbContext context) : base(context.Vessels)
        {
            _context = context;
        }

        public async Task<List<DDDSample1.Domain.Vessels.Vessel>> GetAllAsync()
{
    return await _context.Vessels
        .Include(v => v.Type) // ⚡ Carrega a navegação VesselType
        .ToListAsync();
}

        public async Task<DDDSample1.Domain.Vessels.Vessel?> GetByIMOAsync(VesselId id)
        {
            return await _context.Vessels
                .Include(v => v.Type)
                .FirstOrDefaultAsync(v => v.Id == id);
        }

        public async Task<List<DDDSample1.Domain.Vessels.Vessel>> GetByNameOrOperatorAsync(string search)
        {
            return await _context.Vessels
                .Include(v => v.Type)
                .Where(v => v.Name.Contains(search) || v.OperatorName.Contains(search))
                .ToListAsync();
        }
    }
}