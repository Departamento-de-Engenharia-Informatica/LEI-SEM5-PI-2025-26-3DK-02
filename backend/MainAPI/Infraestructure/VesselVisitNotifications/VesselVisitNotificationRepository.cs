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
                .Include(vvn => vvn.CrewMembers)
                .Include(vvn => vvn.CargoManifests)
                    .ThenInclude(cm => cm.Containers)   
                .Include(vvn => vvn.Representative) 
                 
                .Include(vvn => vvn.vessels)
                .ThenInclude(v => v.Type)
                .ThenInclude(t => t.AllowDocks)
                .Include(v => v.DecisionLogs)
                
                .ToListAsync();
        }
        
        public async Task<VesselVisitNotification> GetByIdWithIncludesAsync(VesselVisitNotificationID id)
        {
            return await _context.VesselVisitNotifications
                .Include(v => v.CrewMembers)
                .Include(v => v.CargoManifests)
                .ThenInclude(cm => cm.Containers)
                .Include(v => v.Representative)
                .Include(v => v.vessels)
                .ThenInclude(v => v.Type)
                .Include(v => v.DecisionLogs)
                .FirstOrDefaultAsync(v => v.Id == id);
        }
    }
}
