using System;
using System.Collections.Generic;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class CrewInfo
    {
        public Guid Id { get; private set; }
        public PersonInfo Captain { get; set; }
        public int CrewCount { get; set; }
        public List<PersonInfo> SecurityMembers { get; set; } = new List<PersonInfo>();
        public CrewInfo(PersonInfo captain, int crewCount)
        {
            Id = Guid.NewGuid();
            this.Captain = captain;
            this.CrewCount = crewCount;
        }
        protected CrewInfo()
        {
        }       
        public void AddSecurityMember(PersonInfo securityMember)
        {
            SecurityMembers.Add(securityMember);
            CrewCount++;
        }
        public void RemoveSecurityMember(PersonInfo securityMember)
        {
            SecurityMembers.Remove(securityMember);
        }
        public void UpdateCaptain(PersonInfo newCaptain)
        {
            Captain = newCaptain;
        }
        public PersonInfo? GetSecurityMemberById(int citizenId)
        {
            PersonInfo member;
            for (int i = 0; i < SecurityMembers.Count; i++)
            {
                member = SecurityMembers[i];
                if (member.CitizenId == citizenId)
                    return member;
            }

            return null;
        }
    }    
}



