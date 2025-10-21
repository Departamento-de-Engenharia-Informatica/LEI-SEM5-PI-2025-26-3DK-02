using System.Collections.Generic;
namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class CrewInfoDto
    {
        public string Id{ get; set; }
        public string Captain { get; set; }
        public int CrewCount { get; set; }
        public List<string> Security { get; set; }
        public List<PersonInfoDto> ListPerson { get; set; }
    }    
}

