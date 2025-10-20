using System;
using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;


namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class PersonInfo : Entity<PersonInfoId>, IAggregateRoot
    {
    public string Name { get; private set; } 
    public string Nationality { get; private set; }
    public List<CrewInfo> CrewInsered { get; private set; } = new List<CrewInfo>();

    public PersonInfo(string name, string nif, string nationality)
    {
        this.Name = name;
        this.Id = new PersonInfoId(nif);
        this.Nationality = nationality;
    }
    protected PersonInfo()
    {
    }

    public void AddCrew(CrewInfo inf)
    {
        CrewInsered.Add(inf);
    }
    public void RemoveCrew(CrewInfo inf)
    {
        CrewInsered.Remove(inf);
    }
        
}    
}



