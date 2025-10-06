using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.VesselTypes
{
    public class VesselTypeRepository : BaseRepository<VesselType, VesselTypeId>, IVesselTypeRepository
    {
        public VesselTypeRepository(DDDSample1DbContext context) : base(context) { }

        public async Task<List<VesselType>> GetByNameOrDescriptionAsync(string search)
        {
            return await _context.VesselTypes
                .Where(v => v.Name.Contains(search) || v.Description.Contains(search))
                .ToListAsync();
        }
    }
}
