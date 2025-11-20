using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Net.Http;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System.Text;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;

namespace DDDSample1.Domain.Authentication
{
    public class GoogleAuthService
    {
        private readonly IConfiguration _configuration;
        private readonly IAppUserRepository _repo;



        public GoogleAuthService(IConfiguration configuration, IAppUserRepository context)
        {
            _configuration = configuration;
            _repo = context;
        }

        public async Task<TokenResponse> ExchangeCodeForToken(string code)
        {
            var clientId = _configuration["GoogleAuth:ClientId"];
            var clientSecret = _configuration["GoogleAuth:ClientSecret"];
            var redirectUri = _configuration["GoogleAuth:RedirectUri"];

            using var client = new HttpClient();
            var values = new Dictionary<string, string>
            {
                { "code", code },
                { "client_id", clientId },
                { "client_secret", clientSecret },
                { "redirect_uri", redirectUri },
                { "grant_type", "authorization_code" }
            };

            var content = new FormUrlEncodedContent(values);
            HttpResponseMessage response;

            try
            {
                response = await client.PostAsync("https://oauth2.googleapis.com/token", content);
            }
            catch (Exception ex)
            {
                Console.WriteLine("Erro ao chamar Google API: " + ex);
                throw;
            }

            var responseContent = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                Console.WriteLine("Google token exchange failed: " + responseContent);
                throw new Exception("Google token exchange failed: " + responseContent);
            }

            // Se chegou aqui, a resposta foi 200
            return JsonSerializer.Deserialize<TokenResponse>(responseContent);
        }

        public async Task<AppUser> GetUser(TokenResponse tokenResponse)
        {
            // Ler o IdToken como JWT
            var handler = new JwtSecurityTokenHandler();
            var jwt = handler.ReadJwtToken(tokenResponse.IdToken);
         
            // Extrair claims importantes
            var email = jwt.Claims.FirstOrDefault(c => c.Type == "email")?.Value;
         
            if (string.IsNullOrEmpty(email))
                throw new Exception("Impossible to obtain an email from token");
         
            // Verificar se já existe na base de dados
            var user = await _repo.GetByEmailAsync(email);
         
            if (user == null)
            {
                throw new Exception("User not found");
            }

            if (user.Role == 0)
            {
                throw new Exception("User not authorized");
            }

            if (user.status == "deactivated" || user.status == null)
            {
                throw new Exception("User deactivated");
            }
            
         
            return user;
        }
        
        public string GenerateAccessToken(AppUser user)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.Email, user.GetEmail().AsString()),
                new Claim(ClaimTypes.Name, user.GetName()),
                new Claim(ClaimTypes.Role, user.GetRole().ToString())
            };

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(15),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
        
        public string GenerateRefreshToken()
        {
            var randomBytes = new byte[64];
            using var rng = System.Security.Cryptography.RandomNumberGenerator.Create();
            rng.GetBytes(randomBytes);
            return Convert.ToBase64String(randomBytes);
        }
        
        public async Task UpdateUserAsync(AppUser user)
        {
            await _repo.UpdateAsync(user);
        }

        public async Task<AppUser?> GetUserByRefreshTokenAsync(string refreshToken)
        {
            return await _repo.GetByRefreshTokenAsync(refreshToken);
        }

    }
    
    

}

public class TokenResponse
{
    [JsonPropertyName("id_token")]
    public string IdToken { get; set; }

    [JsonPropertyName("access_token")]
    public string AccessToken { get; set; }
}



