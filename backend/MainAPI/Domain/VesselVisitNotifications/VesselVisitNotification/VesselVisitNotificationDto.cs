using System;
using System.Collections.Generic;
using DDDSample1.Domain.Vessels;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class VesselVisitNotificationDto
    {
        public string Id { get; set; }
        public string ETA { get; set; }
        public string ETD { get; set; }
        public List<CargoManifestDto> ContainersInfo { get; set; } = new List<CargoManifestDto>();
        public string CaptainId { get; set; }
        public List<string> SecurityMembersIds { get; set; } = new List<string>();
        public List<PersonInfoDto> CrewDto { get; set; } = new List<PersonInfoDto>();
        public string Status { get; set; }
        public bool DangerousCargo { get; set; }
        public string SpecialInstructions { get; set; }
        public string ShippingAgentRepresentativeId { get; set; }

        public List<VesselDto> VesselsDto { get; set; } = new List<VesselDto>();
        public string AssignedDockId { get; set; }

        public VesselVisitNotificationDto() { }

        public VesselVisitNotificationDto(
            string ETA,
            string ETD,
            List<CargoManifestDto> containersInfo,
            string captainId,
            List<string> securityMembersIds,
            List<PersonInfoDto> crewDto,
            string status,
            bool dangerousCargo,
            string specialInstructions,
            string shippingAgentRepresentativeId,
            List<VesselDto> vesselsDto, string assignedDockId)
        {
            this.ETA = ETA;
            this.ETD = ETD;
            this.ContainersInfo = containersInfo ?? new List<CargoManifestDto>();
            this.CaptainId = captainId;
            this.SecurityMembersIds = securityMembersIds ?? new List<string>();
            this.CrewDto = CrewDto;
            this.Status = status;
            this.DangerousCargo = dangerousCargo;
            this.SpecialInstructions = specialInstructions;
            this.ShippingAgentRepresentativeId = shippingAgentRepresentativeId;
            this.VesselsDto = vesselsDto ?? new List<VesselDto>();
            this.AssignedDockId = assignedDockId;
        }
    }

    public class CreatingVesselVisitNotificationDTO
    {
        public string ETA { get; set; }
        public string ETD { get; set; }
        public string CaptainId { get; set; }
        public List<string> SecurityMembersIds { get; set; } = new List<string>();
        public List<PersonInfoDto> CrewDto { get; set; } = new List<PersonInfoDto>();
        public bool DangerousCargo { get; set; }
        public List<CargoManifestDto> ContainersInfo { get; set; } = new List<CargoManifestDto>();
        public string SpecialInstructions { get; set; }
        public string ShippingAgentRepresentativeId { get; set; }
        public List<VesselDto> VesselsDto { get; set; } = new List<VesselDto>();
        public string AssignedDockId { get; set; }
    }
}
