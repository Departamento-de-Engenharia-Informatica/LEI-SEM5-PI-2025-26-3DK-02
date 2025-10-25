using System;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Domain.Vessels;
using DDDSample1.Domain.VesselVisitNotifications;

namespace DDDSample1.Domain.ShippingAgentRepresentative
{
    public class ShippingAgentRepresentative : Entity<ShippingAgentRepresentativeId>, IAggregateRoot
    {
        public string CitizenId { get; private set; }
        public string Name { get; private set; }
        public string Nationality { get; private set; }
        public string Email { get; private set; }
        public int PhoneNumber { get; private set; }
        
      
        public ShippingAgent ShippingAgent { get; private set; }         
        public ShippingAgentId ShippingAgentId { get; private set; }     
        
        public bool Active { get; private set; }

        private ShippingAgentRepresentative()
        {
            this.Active = true;
        }

        public ShippingAgentRepresentative(
            string citizenId, 
            string name, 
            string nationality,
            string email, 
            int phoneNumber, 
            ShippingAgent shippingAgent=null) 
        {
            this.Id = new ShippingAgentRepresentativeId(Guid.NewGuid());
            this.CitizenId = citizenId;
            this.Name = name;
            this.Nationality = nationality;
            this.Email = email;
            this.PhoneNumber = phoneNumber;            
            this.ShippingAgent = shippingAgent;
            this.ShippingAgentId = shippingAgent.Id;
            this.Active = true;
        }

        public void ChangeEmail(string newEmail)
        {
            EnsureIsActive();
            if (string.IsNullOrWhiteSpace(newEmail))
                throw new BusinessRuleValidationException("Email cannot be empty.");
            this.Email = newEmail;
        }

        public void ChangePhoneNumber(int newPhoneNumber)
        {
            EnsureIsActive();
            if (newPhoneNumber <= 0)
                throw new BusinessRuleValidationException("Phone number must be valid.");
            this.PhoneNumber = newPhoneNumber;
        }

        public void ChangeName(string newName)
        {
            EnsureIsActive();
            if (string.IsNullOrWhiteSpace(newName))
                throw new BusinessRuleValidationException("Name cannot be empty.");
            this.Name = newName;
        }

        public void ChangeCitizenId(string newCitizenId)
        {
            EnsureIsActive();
            if (string.IsNullOrWhiteSpace(newCitizenId))
                throw new BusinessRuleValidationException("Citizen ID cannot be empty.");
            this.CitizenId = newCitizenId;
        }

        public void ChangeNationality(string newNationality)
        {
            EnsureIsActive();
            if (string.IsNullOrWhiteSpace(newNationality))
                throw new BusinessRuleValidationException("Nationality cannot be empty.");
            this.Nationality = newNationality;
        }

        public void MarkAsInative()
        {
            this.Active = false;
        }

        public void MarkAsActive()
        {
            this.Active = true;
        }

        private void EnsureIsActive()
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("Inactive Shipping Agent Representative cannot be modified.");
        }
    }
}