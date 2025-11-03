using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public interface IVesselVisitNotificationRepository : IRepository<VesselVisitNotification, VesselVisitNotificationID>
    {
        Task<List<VesselVisitNotification>> GetAllWithIncludesAsync();
        Task<VesselVisitNotification> GetByIdWithIncludesAsync(VesselVisitNotificationID id);

    }
}