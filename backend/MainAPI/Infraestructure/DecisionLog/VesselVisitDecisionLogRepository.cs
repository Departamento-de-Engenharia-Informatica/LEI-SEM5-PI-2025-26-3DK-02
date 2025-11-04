using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    public class VesselVisitDecisionLogRepository : BaseRepository<VesselVisitDecisionLog, VesselVisitDecisionLogId>, IVesselVisitDecisionLogRepository
    {
    
        public VesselVisitDecisionLogRepository(DDDSample1DbContext context):base(context.VesselVisitDecisionLogs)
        {
           
        }


    }
}