using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Net.Http;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace DDDSample1.Domain.Authentication
{
    public class GoogleAuthService
    {
        private readonly IConfiguration _configuration;
        private readonly IAppUserRepository _repo;
        private readonly IUnitOfWork _unitOfWork;


        public GoogleAuthService(IConfiguration configuration, IAppUserRepository context, IUnitOfWork unitOfWork)
        {
            _configuration = configuration;
            _repo = context;
            _unitOfWork = unitOfWork;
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
            var response = await client.PostAsync("https://oauth2.googleapis.com/token", content);
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonSerializer.Deserialize<TokenResponse>(json);
        }
        public async Task<AppUser> GetUser(TokenResponse tokenResponse)
        {
            // Ler o IdToken como JWT
            var handler = new JwtSecurityTokenHandler();
            var jwt = handler.ReadJwtToken(tokenResponse.IdToken);
         
            // Extrair claims importantes
            var email = jwt.Claims.FirstOrDefault(c => c.Type == "email")?.Value;
            var foto = jwt.Claims.FirstOrDefault(c => c.Type == "foto")?.Value;
            var name = jwt.Claims.FirstOrDefault(c => c.Type == "name")?.Value;
         
            if (string.IsNullOrEmpty(email))
                throw new Exception("Impossible to obtain an email from token");
         
            // Verificar se já existe na base de dados
            var user = await _repo.GetByEmailAsync(email);
         
            // Se não existir, erro
            if (user == null)
            {
                user = new AppUser(email, name, foto, Roles.Admin);
                await this._repo.AddAsync(user);
                await this._unitOfWork.CommitAsync();
            }
            
            return user;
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
