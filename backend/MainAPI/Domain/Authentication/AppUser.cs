using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.Authentication
{
    public class AppUser : Entity<AppUserId>, IAggregateRoot
    {
        public string Name { get; private set; }
        public string Foto { get; private set; }
        public Roles Role { get; set; }
        
        public AppUser(string email, string name, string foto, Roles role) 
        {
            this.Id = new AppUserId(email);
            this.Name = name;
            this.Foto = foto;
            this.Role = role;
        }
        
        public AppUser(string email, string name, string foto) 
        {
            this.Id = new  AppUserId(email);
            this.Name = name;
            this.Foto = foto;
            Role = Roles.Unknown;
        }
        
        private AppUser() { }

        public AppUserId GetEmail()
        {
            return Id;
        }

        public string GetName()
        {
            return Name;
        }

        public string GetFoto()
        {
            return Foto;
        }

        public Roles GetRole()
        {
            return Role;
        }

        public void SetRole(Roles role)
        {
            this.Role = role;
        }
    }
}

public enum Roles
{
    Unknown,
    Admin
}