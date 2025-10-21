using System.Collections.Generic;
namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class CrewInfoDto
    {
        public string Id{ get; set; }
        public PersonInfoDto Captain { get; set; }
        public int CrewCount { get; set; }
        public List<PersonInfoDto> SecurityMembers { get; set; } = new List<PersonInfoDto>();
        public List<PersonInfoDto> PersonInfos { get; set; } = new List<PersonInfoDto>();
    }    
}

