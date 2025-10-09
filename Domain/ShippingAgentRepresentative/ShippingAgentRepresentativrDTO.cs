using System;

namespace DDDSample1.Domain.ShippingAgentRepresentative 
{
    public class ShippingAgentRepresentativeDTO
    {
        public string CitizenId {get; private set; }
        public string Name { get; private set; }
        public string Nationality { get; private set; }
        public string Email { get;  private set; }
        public int PhoneNumber { get; private set; }
        /*public string ShippingAgentId { get; private set; }*/
        public bool Active{ get;  private set; }

        public ShippingAgentRepresentativeDTO() { }

        public ShippingAgentRepresentativeDTO(Guid id, string citizenId,string name,string nationality,
                                              string email,int phoneNumber,/*string ShippingAgentId,*/
                                              bool active)
        {
            Id = ShippingAgentRepresentativeId;
            CitizenId = citizenId;
            Name = name;
            Nationality = nationality;
            Email = email;
            PhoneNumber = phoneNumber;
            /*ShippingAgentId = shippingAgentId;*/
            Active = active;
        }

        
    }
    public class ShippingAgentRepresentativeDTO
    {
        this.CitizenId = citizenId;
        this.Name = name;
        this.Nationality = nationality;
        this.Email = email;
        this.PhoneNumber = phoneNumber;
        /*this.ShippingAgentId = shippingAgentId;*/
    }
}