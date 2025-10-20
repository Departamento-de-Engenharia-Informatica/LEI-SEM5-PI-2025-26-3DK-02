using System;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class CrewInfo : Entity<CrewInfoId>, IAggregateRoot
    {
        public PersonInfoId Captain { get; private set; }
        public int CrewCount { get; private set; }
        public List<PersonInfoId> SecurityMembers { get; private set; } = new List<PersonInfoId>();
        public List<PersonInfo> ListPersonInfo { get; private set; } = new List<PersonInfo>();

        public VesselVisitNotificationID VvnId { get; private set; } 
        public VesselVisitNotification Vvn { get; private set; } 

        public CrewInfo(PersonInfo captain, int crewCount)
        {
            this.Id = new CrewInfoId(Guid.NewGuid());
            this.Captain = captain.Id;
            this.AddPerson(captain);
            this.CrewCount = crewCount;
        }

        protected CrewInfo() { }

        public void AddSecurityMember(PersonInfo securityMember)
        {
            SecurityMembers.Add(securityMember.Id);
            AddPerson(securityMember);
            CrewCount++;
        }

        public void RemoveSecurityMember(PersonInfo securityMember)
        {
            SecurityMembers.Remove(securityMember.Id);
            RemovePerson(securityMember);
        }

        public void UpdateCaptain(PersonInfo newCaptain)
        {
            for (int i = 0; i < ListPersonInfo.Count; i++)
            {
                if (ListPersonInfo[i].Id == Captain)
                {
                    RemovePerson(ListPersonInfo[i]);
                    break;
                }
            }

            Captain = newCaptain.Id;
            AddPerson(newCaptain);
        }

        public void AddPerson(PersonInfo person)
        {
            ListPersonInfo.Add(person);
            person.AddCrew(this);
        }

        public void RemovePerson(PersonInfo person)
        {
            ListPersonInfo.Remove(person);
            person.RemoveCrew(this);
        }

        public void AssignVvn(VesselVisitNotification vvn)
        {
            Vvn = vvn;
            VvnId = vvn?.Id;
        }
    }
}
