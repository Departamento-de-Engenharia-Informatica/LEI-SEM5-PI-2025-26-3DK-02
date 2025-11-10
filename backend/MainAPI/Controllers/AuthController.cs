// Controllers/AuthController.cs
using System.Threading.Tasks;
using DDDSample1.Domain.Authentication;
using Microsoft.AspNetCore.Mvc;
using System;

namespace DDDSample1.Controllers
{
    [ApiController]
    [Route("auth/google")]
    public class AuthController : ControllerBase
    {
        private readonly GoogleAuthService _googleAuthService;

        public AuthController(GoogleAuthService googleAuthService)
        {
            _googleAuthService = googleAuthService;
        }

        [HttpPost]
        public async Task<IActionResult> ExchangeCode([FromBody] AuthCodeRequest request)
        {
            if (string.IsNullOrEmpty(request.Code))
                return BadRequest(new { error = "Code is required" });

            try
            {
                // Troca code do Google por tokens
                var tokenData = await _googleAuthService.ExchangeCodeForToken(request.Code);

                if (tokenData == null || string.IsNullOrEmpty(tokenData.IdToken))
                    return BadRequest(new { error = "Failed to get IdToken from Google" });

                // Obtém o utilizador na base de dados
                var user = await _googleAuthService.GetUser(tokenData);
                if (user == null)
                    return NotFound(new { error = "User not found" });

                // Gera access e refresh tokens internos
                var accessToken = _googleAuthService.GenerateAccessToken(user);
                var refreshToken = _googleAuthService.GenerateRefreshToken();

                // Guarda refresh token no utilizador
                user.RefreshToken = refreshToken;
                user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
                await _googleAuthService.UpdateUserAsync(user);

                // Retorna tokens e info do user
                return Ok(new
                {
                    idToken = tokenData.IdToken,      // <-- necessário para frontend
                    access_token = accessToken,
                    refresh_token = refreshToken,
                    email = user.GetEmail().AsString(),
                    name = user.GetName(),
                    role = user.GetRole().ToString(),
                    foto = user.GetFoto()
                });
            }
            catch (Exception ex)
            {
                // Mostra o erro completo no console do backend
                Console.WriteLine("ExchangeCode error: " + ex.ToString());

                // Retorna também no response para debug
                return StatusCode(500, new { error = "Error exchanging code for token", details = ex.Message });
            
            }
        }

        
        [HttpPost("user")]
        public async Task<IActionResult> GetUser([FromBody] TokenRequest request)
        {
            if (string.IsNullOrEmpty(request.IdToken))
                return BadRequest(new { error = "IdToken is required" });

            try
            {
                var tokenResponse = new TokenResponse
                {
                    IdToken = request.IdToken
                };

                var user = await _googleAuthService.GetUser(tokenResponse);

                return Ok(new
                {
                    email = user.GetEmail().AsString(),
                    name = user.GetName(),
                    foto = user.GetFoto(),
                    role = user.GetRole().ToString()
                });
            }
            catch (System.Exception ex)
            {
                return NotFound(new { error = "User not found" });
            }
        }
        
        [HttpPost("refresh")]
        public async Task<IActionResult> Refresh([FromBody] RefreshRequest request)
        {
            if (string.IsNullOrEmpty(request.RefreshToken))
                return BadRequest(new { error = "Refresh token is required" });

            var user = await _googleAuthService.GetUserByRefreshTokenAsync(request.RefreshToken);

            if (user == null || user.RefreshTokenExpiry < DateTime.UtcNow)
                return Unauthorized();

            var newAccessToken = _googleAuthService.GenerateAccessToken(user);
            var newRefreshToken = _googleAuthService.GenerateRefreshToken();

            user.RefreshToken = newRefreshToken;
            user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
            await _googleAuthService.UpdateUserAsync(user);

            return Ok(new
            {
                access_token = newAccessToken,
                refresh_token = newRefreshToken
            });
        }
        
        
    }

    public class AuthCodeRequest
    {
        public string Code { get; set; } = "";
    }
    
    public class TokenRequest
    {
        public string IdToken { get; set; } = "";
    }
    
    public class RefreshRequest
    {
        public string RefreshToken { get; set; } = "";
    }
}