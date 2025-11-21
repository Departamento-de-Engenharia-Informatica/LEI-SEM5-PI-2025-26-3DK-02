using System;
using System.Collections.Generic;
 
 namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class PersonInfoDto
    {
        public string Name { get; set; }
        public string CitizenId { get; set; }
        public string Nationality { get; set; }
        public bool Avaiable { get; set; }
    }    

    public class CreatePersonInfoDto
    {
        public string Name { get; set; }
        public string CitizenId { get; set; }  // used as PersonInfoId
        public string Nationality { get; set; }
    }

    public class UpdatePersonInfoDto
    {
        public string Name { get; set; }
        public string Nationality { get; set; }
        public bool Avaiable { get; set; }
    }
}

