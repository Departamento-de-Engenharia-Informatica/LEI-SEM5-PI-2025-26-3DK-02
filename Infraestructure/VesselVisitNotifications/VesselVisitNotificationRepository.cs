using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    public class VesselVisitNotificationRepository : BaseRepository<VesselVisitNotification, VesselVisitNotificationID>, IVesselVisitNotificationRepository
    {
        public VesselVisitNotificationRepository(DDDSample1DbContext context) : base(context.VesselVisitNotifications)
        {
        }
    }
}
