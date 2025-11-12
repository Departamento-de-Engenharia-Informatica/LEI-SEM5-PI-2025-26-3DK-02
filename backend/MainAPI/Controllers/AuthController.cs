using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using DDDSample1.Domain.Authentication;

namespace DDDSample1.Controllers
{
    [ApiController]
    [Route("auth/google")]
    public class AuthController : ControllerBase
    {
        private readonly GoogleAuthService _googleAuthService;
        private readonly IAppUserRepository _userRepository;

        public AuthController(GoogleAuthService googleAuthService, IAppUserRepository userRepository)
        {
            _googleAuthService = googleAuthService;
            _userRepository = userRepository;
        }

        [HttpPost]
        public async Task<IActionResult> ExchangeCode([FromBody] AuthCodeRequest request)
        {
            if (string.IsNullOrEmpty(request.Code))
                return BadRequest(new { error = "Code is required" });

            try
            {
                var tokenData = await _googleAuthService.ExchangeCodeForToken(request.Code);
                if (tokenData == null || string.IsNullOrEmpty(tokenData.IdToken))
                    return BadRequest(new { error = "Failed to get IdToken from Google" });

                var user = await _googleAuthService.GetUser(tokenData);
                if (user == null)
                    return NotFound(new { error = "User not found" });

                // Se o utilizador ainda estiver desativado, não deixar entrar
                if (user.status == "deactivated")
                    return Unauthorized(new { error = "Account is deactivated. Please contact admin." });

                // Gera tokens internos
                var accessToken = _googleAuthService.GenerateAccessToken(user);
                var refreshToken = _googleAuthService.GenerateRefreshToken();

                user.RefreshToken = refreshToken;
                user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
                await _googleAuthService.UpdateUserAsync(user);

                return Ok(new
                {
                    idToken = tokenData.IdToken,
                    access_token = accessToken,
                    refresh_token = refreshToken,
                    email = user.GetEmail().AsString(),
                    name = user.GetName(),
                    role = user.GetRole().ToString(),
                    foto = user.GetFoto(),
                    status = user.status
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine("ExchangeCode error: " + ex.ToString());
                return StatusCode(500, new { error = "Error exchanging code for token", details = ex.Message });
            }
        }

        // 🔹 Listar todos os utilizadores
        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _userRepository.GetAllAsync();
            return Ok(users.Select(u => new
            {
                email = u.GetEmail().AsString(),
                name = u.GetName(),
                role = u.GetRole().ToString(),
                status = u.status
            }));
        }

        // 🔹 Atualizar papel (role)
        [HttpPut("users/{email}/role")]
        public async Task<IActionResult> UpdateRole(string email, [FromBody] UpdateRoleDTO dto)
        {
            var user = await _userRepository.GetByIdAsync(new AppUserId(email));
            if (user == null)
                return NotFound(new { error = "User not found" });

            user.SetRole(dto.Role);
            await _userRepository.UpdateAsync(user);

            return Ok(new { message = $"Role updated to {dto.Role} for {email}" });
        }

        // 🔹 Ativar utilizador
        [HttpPut("users/{email}/activate")]
        public async Task<IActionResult> ActivateUser(string email)
        {
            var user = await _userRepository.GetByIdAsync(new AppUserId(email));
            if (user == null)
                return NotFound(new { error = "User not found" });

            user.Activate();
            await _userRepository.UpdateAsync(user);

            return Ok(new { message = $"User {email} activated." });
        }

        // 🔹 Obter dados do utilizador (manténs este)
        [HttpPost("user")]
        public async Task<IActionResult> GetUser([FromBody] TokenRequest request)
        {
            if (string.IsNullOrEmpty(request.IdToken))
                return BadRequest(new { error = "IdToken is required" });

            try
            {
                var tokenResponse = new TokenResponse { IdToken = request.IdToken };
                var user = await _googleAuthService.GetUser(tokenResponse);

                return Ok(new
                {
                    email = user.GetEmail().AsString(),
                    name = user.GetName(),
                    foto = user.GetFoto(),
                    role = user.GetRole().ToString(),
                    status = user.status
                });
            }
            catch
            {
                return NotFound(new { error = "User not found" });
            }
        }

        // 🔹 Refresh dos tokens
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

    // DTOs auxiliares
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

    public class UpdateRoleDTO
    {
        public Roles Role { get; set; }
    }
}
