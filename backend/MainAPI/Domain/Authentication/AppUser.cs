using DDDSample1.Domain.Shared;
using System;

namespace DDDSample1.Domain.Authentication
{
    public class AppUser : Entity<AppUserId>, IAggregateRoot
    {
        public string? Name { get; private set; }
        public string? Foto { get; private set; }
        public Roles Role { get; set; }
        public string? RefreshToken { get; set; }
        public DateTime? RefreshTokenExpiry { get; set; }
		public string? status { get; set; }

        public string? ActivationTokenHash { get; private set; }
        public DateTime? ActivationExpiry { get; private set; }
        
        public AppUser(string email, string name, string foto, Roles role, string refreshToken, DateTime refreshTokenExpiry) 
        {
            this.Id = new AppUserId(email);
            this.Name = name;
            this.Foto = foto;
            this.Role = role;
            this.RefreshToken = refreshToken;
            this.RefreshTokenExpiry = refreshTokenExpiry;
			this.status = "deactivated";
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

		public void Activate()
		{
			this.status = "active";
		}

        public void SetActivationToken(string token, DateTime expiry)
        {
            this.ActivationTokenHash = ComputeSha256Hash(token);
            this.ActivationExpiry = expiry;
        }
        
        public bool ValidateActivationToken(string token)
        {
            if (ActivationTokenHash == null || ActivationExpiry == null)
                return false;
            if (ActivationExpiry < DateTime.UtcNow)
                return false;
        
            var tokenHash = ComputeSha256Hash(token);
            return string.Equals(tokenHash, ActivationTokenHash);
        }
        
        public void ClearActivationToken()
        {
            this.ActivationTokenHash = null;
            this.ActivationExpiry = null;
        }
        
        private static string ComputeSha256Hash(string rawData)
        {
            using var sha256 = System.Security.Cryptography.SHA256.Create();
            var bytes = System.Text.Encoding.UTF8.GetBytes(rawData);
            var hashBytes = sha256.ComputeHash(bytes);
            return Convert.ToBase64String(hashBytes);
        }

		public void UpdateData(string name, string foto)
            {
                if (string.IsNullOrWhiteSpace(name))
                    throw new BusinessRuleValidationException("Name cannot be empty.");
            
                this.Name = name;
                this.Foto = foto;
            }
        
            public void Anonymize()
            {
                this.Name = "DELETED_USER";
                this.Foto = "default_avatar.png";
                this.status = "deleted";
                this.RefreshToken = null;
                this.RefreshTokenExpiry = null;
                this.ActivationTokenHash = null;
            }
    }

    

    
}

public enum Roles
{
    Unknown,
    Admin,
    PortOfficer,
    ShippingRepresentative,
    LogisticsOperator
}