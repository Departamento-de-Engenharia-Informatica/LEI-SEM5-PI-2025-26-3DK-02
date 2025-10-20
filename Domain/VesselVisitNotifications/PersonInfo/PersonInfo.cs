using System;
using System.ComponentModel.DataAnnotations;

public class PersonInfo
{
    [Key]
    public int CitizenId { get; private set; }
    public string Name { get; set; } 
    public string Nationality { get; set; }

    public PersonInfo(string name, int citizenId, string nationality)
    {
        Name = name;
        CitizenId = citizenId;
        Nationality = nationality;
    }
        protected PersonInfo()
        {
        }
        
}

