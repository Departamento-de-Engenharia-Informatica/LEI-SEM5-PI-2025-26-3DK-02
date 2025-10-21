using System;
using DDDSample1.Domain.Shared;
using System.Collections.Generic;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class VesselVisitNotification : Entity<VesselVisitNotificationID>, IAggregateRoot
    {
        public string ETA { get; private set; }
        public string ETD { get; private set; }
        public List<CargoManifest> CargoManifests { get; private set; } = new List<CargoManifest>();
        public CrewInfo CrewInfo { get; private set; }
        public string Status { get; private set; }
        public bool DangerousCargo { get; private set; } //falta implementar o updated

        public string SpecialInstructions { get; private set; }

        public int maxCargoManifests = 2;

        public ShippingAgentRepresentative.ShippingAgentRepresentative Representative { get; private set; }
        public ShippingAgentRepresentative.ShippingAgentRepresentativeId RepresentativeId { get; private set; }
        public DateTime SubmissionDate { get; private set; }

        public VesselVisitNotification(string ETA, string ETD, CrewInfo crewInfo,
        bool dangerousCargo, string specialInstructions,ShippingAgentRepresentative.ShippingAgentRepresentative representative)
        {
            this.Id = new VesselVisitNotificationID(Guid.NewGuid());
            this.ETA = ETA;
            this.ETD = ETD;
            this.Status = "in progress";
            this.DangerousCargo = dangerousCargo;
            this.SpecialInstructions = specialInstructions;
            this.SubmissionDate = DateTime.UtcNow;
            this.Representative = representative;
            this.RepresentativeId = representative.Id;

            AssignCrewInfo(crewInfo);
        }
        protected VesselVisitNotification()
        {
        }
        public void AssignCrewInfo(CrewInfo crewInfo)
        {
            CrewInfo = crewInfo;
            crewInfo?.AssignVvn(this);
        }
        public void AddCargoManifest(CargoManifest manifest)
        {
            if (this.CargoManifests.Count >= maxCargoManifests)
            {
                throw new BusinessRuleValidationException("Cannot add more than two cargo manifests.");
            } else if (this.CargoManifests.Exists(m => m.Type == manifest.Type))
            {
                throw new BusinessRuleValidationException("Cannot add two cargo manifests of the same type.");
            }
            CargoManifests.Add(manifest);
        }

        public void ChangeCrewInfo(CrewInfo crewInfo)
        {
            this.CrewInfo = crewInfo;
        }
        

        public void ChangeETD(string etd)
        {
            this.ETD = etd;
        }

        public void ChangeETA(string eta)
        {
            this.ETA = eta;
        }

        public void ChangeSpecialInstructions(string specialInstructions)
        {
            this.SpecialInstructions = specialInstructions;
        }
        public void ChangeStatus()
        {
            this.Status = "submitted";
        }
    } 
}