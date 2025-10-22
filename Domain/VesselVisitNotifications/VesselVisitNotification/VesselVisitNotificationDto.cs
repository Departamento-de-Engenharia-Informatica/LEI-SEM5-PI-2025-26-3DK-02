using System; 
using System.Collections.Generic;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class VesselVisitNotificationDto
    {
        public string Id { get; set; }
        public string ETA { get; set; }
        public string ETD { get; set; }
        public List<CargoManifestDto> ContainersInfo { get; set; }
        public CrewInfoDto CrewInfo { get; set; }
        public string Status { get; set; }
        public bool DangerousCargo { get; set; }
        public string SpecialInstructions { get; set; }
        public string ShippingAgentRepresentativeId { get; set; }

        public VesselVisitNotificationDto() { }

        public VesselVisitNotificationDto(
            string ETA, 
            string ETD, 
            List<CargoManifestDto> containersInfo,
            CrewInfoDto crewInfo, 
            string status, 
            bool dangerousCargo, 
            string specialInstructions,
            string shippingAgentRepresentativeId)
        {
            this.ETA = ETA;
            this.ETD = ETD;
            this.CrewInfo = crewInfo;
            this.Status = status;
            this.DangerousCargo = dangerousCargo;
            this.ContainersInfo = containersInfo;
            this.SpecialInstructions = specialInstructions;
            this.ShippingAgentRepresentativeId = shippingAgentRepresentativeId;
        }
    }

    public class CreatingVesselVisitNotificationDTO
    {
        public string ETA { get; set; }
        public string ETD { get; set; }
        public CrewInfoDto CrewInfo { get; set; }
        public string Status { get; set; }
        public bool DangerousCargo { get; set; }
        public List<CargoManifestDto> ContainersInfo { get; set; }
        public string SpecialInstructions { get; set; }
        public string ShippingAgentRepresentativeId { get; set; }
    }

    public class UpdateVesselVisitNotificationDto
    {
        public string ETA { get; set; }
        public string ETD { get; set; }
        public CrewInfoDto CrewInfo { get; set; }  // This already matches!
        public bool? DangerousCargo { get; set; }
        public string SpecialInstructions { get; set; }
        public bool ShouldSubmit { get; set; }
    }
}
