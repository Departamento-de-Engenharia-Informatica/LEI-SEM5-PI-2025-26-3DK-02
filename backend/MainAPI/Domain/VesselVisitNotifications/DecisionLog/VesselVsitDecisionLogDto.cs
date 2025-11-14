using System;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class ApproveVesselVisitNotificationDTO
    {
        public string OfficerId { get; set; }
        public string AssignedDock { get; set; }
        
        public string Decision { get; set; } 
        
        public ApproveVesselVisitNotificationDTO(string officerId, string assignedDock)
        {
            OfficerId = officerId;
            AssignedDock = assignedDock;
            Decision = "Approved";
        }
    }

    // DTO para rejeitar
    public class RejectVesselVisitNotificationDTO
    {
        public string OfficerId { get; set; }
        public string Reason { get; set; }
        
        public string Decision { get; set; }

        public RejectVesselVisitNotificationDTO(string officerId, string reason)
        {
            OfficerId = officerId;
            Reason = reason;
            Decision = "Rejected";
        }
    }
}

