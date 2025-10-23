using System;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class ApproveVesselVisitNotificationDTO
    {
        public string OfficerId { get; set; }
        public string AssignedDock { get; set; }
        
        public string Decision => "Approved";
        
        public ApproveVesselVisitNotificationDTO(string officerId, string assignedDock)
        {
            OfficerId = officerId;
            AssignedDock = assignedDock;
        }
    }

    // DTO para rejeitar
    public class RejectVesselVisitNotificationDTO
    {
        public string OfficerId { get; set; }
        public string Reason { get; set; }
        
        public string Decision => "Rejected";

        public RejectVesselVisitNotificationDTO(string officerId, string reason)
        {
            OfficerId = officerId;
            Reason = reason;
        }
    }
}

