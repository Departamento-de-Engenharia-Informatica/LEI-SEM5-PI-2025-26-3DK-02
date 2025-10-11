using System;

namespace DDDSample1.Domain.ShippingAgentRepresentative 
{
    public class ShippingAgentRepresentativeDTO
    {
        public Guid Id { get; set; }
        public string CitizenId {get; set; }
        public string Name { get; set; }
        public string Nationality { get; set; }
        public string Email { get;  set; }
        public int PhoneNumber { get; set; }
        /*public string ShippingAgentId { get; set; }*/
        public bool Active{ get;  set; }

        public ShippingAgentRepresentativeDTO() { }

        /*string ShippingAgentId,*/
        public ShippingAgentRepresentativeDTO(Guid id, string citizenId,string name,string nationality,
                                              string email,int phoneNumber,
                                              bool active)
        {
            Id = id;
            CitizenId = citizenId;
            Name = name;
            Nationality = nationality;
            Email = email;
            PhoneNumber = phoneNumber;
            
            Active = active;
        }
        /*ShippingAgentId = shippingAgentId;*/
        
    }
    public class CreatingShippingAgentRepresentativeDTO
    {
        public string CitizenId { get; set; }
        public string Name { get; set; }
        public string Nationality { get; set; }
        public string Email { get; set; }
        public int PhoneNumber { get; set; }
    }
    /*this.ShippingAgentId { get; set; }*/
}