using System;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;
using System.ComponentModel.DataAnnotations.Schema;
using DDDSample1.Domain.Vessels;
using DDDSample1.Domain.Docks;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class VesselVisitNotification : Entity<VesselVisitNotificationID>, IAggregateRoot
    {
        public string ETA { get; private set; }
        public string ETD { get; private set; }
        public string Status { get; private set; }
        public bool DangerousCargo { get; private set; }
        public string SpecialInstructions { get; private set; }

        public ShippingAgentRepresentative.ShippingAgentRepresentative Representative { get; private set; }
        public ShippingAgentRepresentative.ShippingAgentRepresentativeId RepresentativeId { get; private set; }

        public string Captain { get; private set; }
        
        public List<string> SecurityMembers { get; set; } = new List<string>();

        public List<PersonInfo> CrewMembers { get; private set; } = new List<PersonInfo>();

        public List<CargoManifest> CargoManifests { get; private set; } = new List<CargoManifest>();
        public List<VesselVisitDecisionLog> DecisionLogs { get; private set; } = new List<VesselVisitDecisionLog>();

        public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;

        public List<Vessel> vessels { get; private set; } = new List<Vessel>();
        
        public int maxCargoManifests = 2;
        
        public Dock AssignedDock { get; private set; }
        public DockId AssignedDockId { get; private set; }

        public VesselVisitNotification(
            string ETA, string ETD,
            string captain,
            List<string> securityMembers,
            bool dangerousCargo,
            string specialInstructions,
            List<PersonInfo> crew,
            ShippingAgentRepresentative.ShippingAgentRepresentative representative,
            List<Vessel> vesselsUsed,
            Dock assignedDock)
        {
            this.Id = new VesselVisitNotificationID(Guid.NewGuid());
            this.ETA = ETA;
            this.ETD = ETD;
            this.Captain = captain;
            this.SecurityMembers = securityMembers;
            this.DangerousCargo = dangerousCargo;

            if (this.DangerousCargo && (this.SecurityMembers == null || this.SecurityMembers.Count == 0))
            {
                throw new BusinessRuleValidationException(
                    "Dangerous cargo needs Special Team."
                );
            }

            this.Status = "in progress";
            this.SpecialInstructions = specialInstructions;

            foreach (var p in crew)
            {
                CrewMembers.Add(p);
                p.CrewAssociated.Add(this);
            }

            foreach (var v in vesselsUsed)
            {
                this.vessels.Add(v);
            }
            this.Representative = representative;
            this.RepresentativeId = representative.Id;
            
            // --- ATRIBUIÇÃO DA DOCA ---
            if (assignedDock != null)
            {
                this.AssignedDock = assignedDock;
                this.AssignedDockId = assignedDock.Id;
            }
        }

        protected VesselVisitNotification() { }

        public void AddCargoManifest(CargoManifest manifest)

        {
            if (CargoManifests.Count >= maxCargoManifests)
                throw new BusinessRuleValidationException("Cannot add more than two cargo manifests.");

            if (CargoManifests.Exists(m => m.Type == manifest.Type))
                throw new BusinessRuleValidationException("Cannot add two cargo manifests of the same type.");

            CargoManifests.Add(manifest);
        }

        public void RemoveCargoManifest(CargoManifest manifest)
        {
            CargoManifests.Remove(manifest);
        }

        public void ChangeETD(string etd) => this.ETD = etd;
        public void ChangeETA(string eta) => this.ETA = eta;
        public void ChangeSpecialInstructions(string instructions) => this.SpecialInstructions = instructions;

        public void ChangeDangerousCargo()
        {
            if (this.DangerousCargo)
            {
                this.DangerousCargo = false;
            }
            else
            {
                this.DangerousCargo = true;
            }
        }
        
        public void Submit()
        {
            this.Status = "Submitted";    
            foreach (PersonInfo person in CrewMembers)
            {
                person.Avaiable = false;
            }
        }

        public void InProgressAgain()
        {
            this.Status = "in progress";
            foreach (PersonInfo person in CrewMembers)
            {
                person.Avaiable = true;
            }
        }

        public VesselVisitDecisionLog Approve(string officerId, string dock)
        {
            if (this.Status != "Submitted")
                throw new BusinessRuleValidationException("Only submitted notifications can be approved.");
            if (this.Status == "Approved")
                throw new BusinessRuleValidationException("It is already Approved.");
            if (string.IsNullOrWhiteSpace(dock))
                throw new BusinessRuleValidationException("Dock assignment is required to approve.");

            this.Status = "Approved";
            var aux = new VesselVisitDecisionLog(officerId, "Approved", dock, this.Id);
            this.DecisionLogs.Add(aux);

            return aux;
        }

        public VesselVisitDecisionLog Reject(string officerId, string reason)
        {
            if (this.Status != "Submitted")
                throw new BusinessRuleValidationException("Only submitted notifications can be rejected.");
            if (this.Status == "Rejected")
                throw new BusinessRuleValidationException("It is already Rejected.");
            if (string.IsNullOrWhiteSpace(reason))
                throw new BusinessRuleValidationException("Reason for rejection is required.");

            this.Status = "Rejected";
            
            foreach (PersonInfo person in CrewMembers)
            {
                person.Avaiable = true;
            }
            
            var aux = new VesselVisitDecisionLog(officerId, "Rejected", reason, this.Id);
            this.DecisionLogs.Add(aux);

            return aux;        }
    }
}
