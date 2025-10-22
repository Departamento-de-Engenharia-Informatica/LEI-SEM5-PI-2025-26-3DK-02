namespace DDDSample1.Domain.VesselVisitNotifications
{
    public enum VesselVisitStatus
    {
        InProgress,  // Representative is creating/editing
        Submitted,   // Submitted for Port Authority review (same as "Pending")
        Approved,    // Port Authority approved
        Rejected     // Port Authority rejected
    }
}