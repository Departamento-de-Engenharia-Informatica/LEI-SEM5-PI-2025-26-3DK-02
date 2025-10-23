using System;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class VesselVisitDecisionLog : Entity<VesselVisitDecisionLogId>, IAggregateRoot
    {
        public VesselVisitNotificationID VvnId { get; private set; }
        public string OfficerId { get; private set; }
        public string Decision { get; private set; } 
        public string Reason { get; private set; }
        public DateTime Timestamp { get; private set; } = DateTime.UtcNow;

        protected VesselVisitDecisionLog() { }

        public VesselVisitDecisionLog(string officerId, string decision, string reason, VesselVisitNotificationID vesselVisitNotificationID)
        {
            this.Id = new VesselVisitDecisionLogId(Guid.NewGuid());
            OfficerId = officerId;
            Decision = decision;
            Reason = reason;
            Timestamp = DateTime.UtcNow;
            VvnId = vesselVisitNotificationID;
        }
    }
}