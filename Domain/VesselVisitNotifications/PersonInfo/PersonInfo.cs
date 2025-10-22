using System;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class PersonInfo : Entity<PersonInfoId>, IAggregateRoot
    {
        public string Name { get; private set; }
        public string Nationality { get; private set; }
        public bool Avaiable { get; set; }
        public List<VesselVisitNotification> CrewAssociated { get; set; } = new List<VesselVisitNotification>();

        public PersonInfo(string name, string nif, string nationality)
        {
            this.Name = name;
            this.Id = new PersonInfoId(nif);
            this.Nationality = nationality;
            this.Avaiable = true;
        }

        protected PersonInfo() { }
    }
}
