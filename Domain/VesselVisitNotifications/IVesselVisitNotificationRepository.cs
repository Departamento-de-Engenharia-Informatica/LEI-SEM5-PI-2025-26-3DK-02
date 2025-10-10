
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public interface IVesselVisitNotificationRepository: IRepository<VesselVisitNotification, VesselVisitNotificationID>
    {
    }
}