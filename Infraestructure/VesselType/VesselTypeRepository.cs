using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Infrastructure.Shared;
using Microsoft.EntityFrameworkCore;

namespace DDDSample1.Infrastructure.VesselTypes
{
    public class VesselTypeRepository : BaseRepository<VesselType, VesselTypeId>, IVesselTypeRepository
    {
        private readonly DDDSample1DbContext _context;

        public VesselTypeRepository(DDDSample1DbContext context) : base(context)
        {
            _context = context;
        }

        public async Task<List<VesselType>> GetByNameOrDescriptionAsync(string search)
        {
            return await _context.VesselTypes
                .Where(vt => vt.Name.Contains(search) || vt.Description.Contains(search))
                .ToListAsync();
        }

        public async Task<VesselType?> GetByIdAsync(VesselTypeId id)
        {
            return await _context.VesselTypes.FirstOrDefaultAsync(vt => vt.Id == id);
        }
    }
}
