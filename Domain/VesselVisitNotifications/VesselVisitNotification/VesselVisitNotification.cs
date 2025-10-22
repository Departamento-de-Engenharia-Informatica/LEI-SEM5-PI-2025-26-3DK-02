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
        public VesselVisitStatus Status { get; private set; } // CHANGED: Use enum instead of string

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
            this.Status = VesselVisitStatus.InProgress; // CHANGED: Use enum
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
            if (!CanBeUpdated()) //CanBeUpdated()
            {
                throw new BusinessRuleValidationException(
                    "Cannot modify cargo manifests when status is not 'InProgress'.");
            }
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

        public bool CanBeUpdated()
        {
            return Status == VesselVisitStatus.InProgress;
        }

        public void Update(string eta, string etd, CrewInfo crewInfo,
                          bool? dangerousCargo, string specialInstructions)
        {
            if (!CanBeUpdated())
            {
                throw new BusinessRuleValidationException(
                    "Cannot update notification. Status must be 'in progress'.");
            }

            if (!string.IsNullOrEmpty(eta))
                ChangeETA(eta);

            if (!string.IsNullOrEmpty(etd))
                ChangeETD(etd);

            if (crewInfo != null)
                ChangeCrewInfo(crewInfo);

            if (dangerousCargo.HasValue)
                this.DangerousCargo = dangerousCargo.Value;

            if (specialInstructions != null)
                ChangeSpecialInstructions(specialInstructions);
        }
        
        public void SubmitForApproval()
        {
            if (!CanBeUpdated())
            {
                throw new BusinessRuleValidationException(
                    $"Cannot submit notification with status '{Status}'. Only 'InProgress' notifications can be submitted.");
            }

            this.Status = VesselVisitStatus.Submitted; // FIXED: Use enum
            this.SubmissionDate = DateTime.UtcNow; // Update submission date
        }



    } 
}