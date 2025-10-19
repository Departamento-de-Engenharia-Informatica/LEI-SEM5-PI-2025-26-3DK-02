using System;

public class PersonInfo
{
    public Guid Id { get; private set; }
    public string Name { get; set; } 
    public int CitizenId { get; set; }
    public string Nationality { get; set; }

    public PersonInfo(string name, int citizenId, string nationality)
    {
        Id = Guid.NewGuid();
        Name = name;
        CitizenId = citizenId;
        Nationality = nationality;
    }
        protected PersonInfo()
        {
        }
        
}

