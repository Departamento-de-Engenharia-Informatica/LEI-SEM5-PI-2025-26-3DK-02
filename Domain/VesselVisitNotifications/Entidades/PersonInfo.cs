using System;

public class PersonInfo
{
    public string Name { get; set; } 
    public int CitizenId { get; set; }
    public int Nationality { get; set; }

    public PersonInfo(string name, int citizenId, int nationality)
    {
        Name = name;
        CitizenId = citizenId;
        Nationality = nationality;
    }
        
}

