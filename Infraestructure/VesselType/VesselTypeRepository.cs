using DDDSample1.Domain.VesselTypes;
using DDDSample1.Infrastructure.Shared;
using System.Threading.Tasks;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using System.Linq;

namespace DDDSample1.Infrastructure.VesselTypes
{
    public class VesselTypeRepository : BaseRepository<VesselType, VesselTypeId>, IVesselTypeRepository
    {
        private readonly DDDSample1DbContext _context;

        public VesselTypeRepository(DDDSample1DbContext context) 
            : base(context.VesselTypes)
        {
            _context = context;
        }

        public async Task<List<VesselType>> GetByNameOrDescriptionAsync(string search)
        {
            return await _context.VesselTypes
                .Where(v => v.Name.Contains(search) || v.Description.Contains(search))
                .ToListAsync();
        }
    }
}
