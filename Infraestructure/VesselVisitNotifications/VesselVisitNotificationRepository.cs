using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    public class VesselVisitNotificationRepository : BaseRepository<VesselVisitNotification, VesselVisitNotificationID>, IVesselVisitNotificationRepository
    {
        private readonly DDDSample1DbContext _context;

        public VesselVisitNotificationRepository(DDDSample1DbContext context) : base(context.VesselVisitNotifications)
        {
            _context = context;
        }

        public async Task<List<VesselVisitNotification>> GetAllWithIncludesAsync()
        {
            return await _context.VesselVisitNotifications
                .Include(vvn => vvn.CrewInfo)
                    .ThenInclude(c => c.ListPersonInfo) 
                .Include(vvn => vvn.CargoManifests)
                    .ThenInclude(cm => cm.Containers)   
                .Include(vvn => vvn.RepresentativeId)     
                .ToListAsync();
        }
    }
}
