using System;

public class PersonInfo
{
    public string Name { get; set; } 
    public int CitizenId { get; set; }
    public string Nationality { get; set; }

    public PersonInfo(string name, int citizenId, string nationality)
    {
        Name = name;
        CitizenId = citizenId;
        Nationality = nationality;
    }
        
}

