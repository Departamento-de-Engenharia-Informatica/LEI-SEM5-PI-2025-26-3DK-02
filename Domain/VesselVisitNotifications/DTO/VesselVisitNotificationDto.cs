using System;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class VesselVisitNotificationDto
    {
        public Guid Id { get; set; }
        public ShippingAgentRepresentative.ShippingAgentRepresentative ShippingAgentRepresentative { get; set; }
        public string ETA { get; set; }
        public string ETD { get; set; }
        public List<CargoManifestDto> ContainersInfo { get; set; }
        public CrewInfoDto CrewInfo { get; set; }
        public string Status { get; set; }
        public bool DangerousCargo { get; set; }
        public string SpecialInstructions { get; set; }

        public VesselVisitNotificationDto() { }

        public VesselVisitNotificationDto(ShippingAgentRepresentative.ShippingAgentRepresentative shippingAgentRepresentative,
        string ETA, string ETD, List<CargoManifestDto> containersInfo, CrewInfoDto crewInfo, string status, bool dangerousCargo, string specialInstructions)
        {
            this.ShippingAgentRepresentative = shippingAgentRepresentative;
            this.ETA = ETA;
            this.ETD = ETD;
            this.CrewInfo = crewInfo;
            this.Status = status;
            this.DangerousCargo = dangerousCargo;
            this.ContainersInfo = containersInfo;
            this.SpecialInstructions = specialInstructions;
        }
    }
    
    public class CreatingVesselVisitNotificationDTO
    {
        public ShippingAgentRepresentative.ShippingAgentRepresentative ShippingAgentRepresentative { get; set; }
        public string ETA { get; set; }
        public string ETD { get; set; }
        public CrewInfoDto CrewInfo { get; set; }
        public string Status { get; set; }
        public bool DangerousCargo { get; set; }
        public List<CargoManifestDto> ContainersInfo { get; set; }
        public string SpecialInstructions { get; set; }

    }
}