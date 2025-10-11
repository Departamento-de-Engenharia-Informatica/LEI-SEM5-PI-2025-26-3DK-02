using System;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.ShippingAgentRepresentative{

public class ShippingAgentRepresentative : Entity<ShippingAgentRepresentativeId>, IAggregateRoot
    {

        public string CitizenId {get; private set; }
        public string Name { get; private set; }
        public string Nationality { get; private set; }
        public string Email { get;  private set; }
        public int PhoneNumber { get; private set; }
        /*public string ShippingAgent { get; private set; }*/
        /*public string ShippingAgentId { get; private set; }*/
        public bool Active{ get;  private set; }

        private ShippingAgentRepresentative()
                {
                    this.Active = true;
                }

        public ShippingAgentRepresentative(string citizenId,string name,string nationality,
                                           string email,int phoneNumber/*,string shippingAgentId*/)
        {
            this.Id = new ShippingAgentRepresentativeId(Guid.NewGuid());
            this.CitizenId = citizenId;
            this.Name = name;
            this.Nationality = nationality;
            this.Email = email;
            this.PhoneNumber = phoneNumber;
            /*this.ShippingAgentId = shippingAgentId;*/
            this.Active = true;
        }

        public void UpdateShippingAgentRepresentative(string citizenId,string name,string nationality,
                                                 string email,int phoneNumber/*,string shippingAgentId*/,bool active)
                {
                    if (!this.Active)
                                throw new BusinessRuleValidationException("Inactive Shipping Agent Representative cannot be updated.");
                    this.CitizenId = citizenId;
                    this.Name = name;
                    this.Nationality = nationality;
                    this.Email = email;
                    this.PhoneNumber = phoneNumber;
                    /*this.ShippingAgentId = shippingAgentId;*/
                    this.Active = active;
                }

        public void MarkAsInative()
                {
                    this.Active = false;
                }
        }

}
