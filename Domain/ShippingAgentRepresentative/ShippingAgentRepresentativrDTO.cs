using System;

namespace DDDSample1.Domain.ShippingAgentRepresentative 
{

    public class ShippingAgentRepresentativeDTO
    {
        public Guid Id { get; set; }
        public string CitizenId { get; set; }
        public string Name { get; set; }
        public string Nationality { get; set; }
        public string Email { get; set; }
        public int PhoneNumber { get; set; }
        public string ShippingAgentId { get; set; }
        public bool Active { get; set; }

        public ShippingAgentRepresentativeDTO() { }

        public ShippingAgentRepresentativeDTO(
            Guid id, 
            string citizenId, 
            string name, 
            string nationality,
            string email, 
            int phoneNumber,
            bool active, 
            string shippingAgentId
        )
        {
            Id = id;
            CitizenId = citizenId;
            Name = name;
            Nationality = nationality;
            Email = email;
            PhoneNumber = phoneNumber;
            ShippingAgentId = shippingAgentId;
            Active = active;
        }
    }

    public class CreatingShippingAgentRepresentativeDTO
    {
        public string CitizenId { get; set; }
        public string Name { get; set; }
        public string Nationality { get; set; }
        public string Email { get; set; }
        public int PhoneNumber { get; set; }
        public string ShippingAgentId { get; set; }
        
    }

    public class ChangeEmailDTO
    {
        public string NewEmail { get; set; }
    }

    public class ChangePhoneDTO
    {
        public int NewPhoneNumber { get; set; }
    }

    public class ChangeNameDTO
    {
        public string NewName { get; set; }
    }

    public class ChangeNationalityDTO
    {
        public string NewNationality { get; set; }
    }

    public class ChangeCitizenIdDTO
    {
        public string NewCitizenId { get; set; }
    }
}