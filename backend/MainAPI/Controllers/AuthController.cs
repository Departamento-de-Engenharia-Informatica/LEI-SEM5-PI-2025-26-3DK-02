using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using DDDSample1.Domain.Authentication;
using Microsoft.Extensions.Configuration;
using System.Security.Cryptography;

namespace DDDSample1.Controllers
{
    [ApiController]
    [Route("auth/google")]
    public class AuthController : ControllerBase
    {
        private readonly GoogleAuthService _googleAuthService;
        private readonly IAppUserRepository _userRepository;
        private readonly IConfiguration _configuration;
        private readonly EmailService _emailService;

        public AuthController(GoogleAuthService googleAuthService, IAppUserRepository userRepository, IConfiguration configuration, EmailService emailService)
        {
            _googleAuthService = googleAuthService;
            _userRepository = userRepository;
            _configuration = configuration;
            _emailService = emailService;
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

        //  Listar todos os utilizadores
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

        // Atualizar papel (role)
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

        // Ativar utilizador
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

        // Obter dados do utilizador (manténs este)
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

        // Refresh dos tokens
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

        // Send activation link (admin triggers)
        [HttpPost("users/{email}/send-activation")]
        public async Task<IActionResult> SendActivation(string email)
        {
            var user = await _userRepository.GetByIdAsync(new AppUserId(email));
            if (user == null) return NotFound(new { error = "User not found" });

            // generate secure random token
            var tokenBytes = new byte[64];
            using (var rng = RandomNumberGenerator.Create())
                rng.GetBytes(tokenBytes);
            var activationToken = Convert.ToBase64String(tokenBytes);

            // expiry (e.g., 48 hours)
            var expiry = DateTime.UtcNow.AddHours(48);

            user.SetActivationToken(activationToken, expiry);
            await _userRepository.UpdateAsync(user);

            // build activation link (frontend url from config)
            var frontendBase = _configuration["Frontend:BaseUrl"] ?? "https://your-frontend.com";
            var activationLink = $"{frontendBase}/activate?token={Uri.EscapeDataString(activationToken)}";

            // send email
            _emailService.SendActivationEmail(user.GetEmail().AsString(), activationLink);

            return Ok(new { message = "Activation email sent" });
        }

        //Validate activation token (called by SPA when it loads /activate?token=...)
        [HttpPost("activation/validate")]
        public async Task<IActionResult> ValidateActivation([FromBody] ActivationValidateRequest request)
        {
            if (string.IsNullOrEmpty(request.Token))
                return BadRequest(new { error = "Token required" });

            // find user by scanning (your repo doesn't have GetByActivationToken so use GetAll or add method)
            // It's better to add repo method GetByActivationTokenHashAsync, but for now do by email check flow:
            // We'll attempt to find user by all users (if small). If large, add repo method.
            var allUsers = await _userRepository.GetAllAsync();
            var matched = allUsers.FirstOrDefault(u => u.ValidateActivationToken(request.Token));

            if (matched == null)
                return NotFound(new { valid = false, error = "Invalid or expired token" });

            return Ok(new { valid = true, email = matched.GetEmail().AsString() });
        }

        //Complete activation (called after user logs in with Google)
        [HttpPost("activation/complete")]
        public async Task<IActionResult> CompleteActivation([FromBody] ActivationCompleteRequest request)
        {
            if (string.IsNullOrEmpty(request.Token) || string.IsNullOrEmpty(request.IdToken))
                return BadRequest(new { error = "Token and IdToken are required" });

            // find the user that has that activation token
            var allUsers = await _userRepository.GetAllAsync();
            var user = allUsers.FirstOrDefault(u => u.ValidateActivationToken(request.Token));

            if (user == null)
                return NotFound(new { error = "Invalid or expired activation token" });

            // decode IdToken (Google) to get email
            var handler = new System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler();
            var jwt = handler.ReadJwtToken(request.IdToken);
            var emailFromIdToken = jwt.Claims.FirstOrDefault(c => c.Type == "email")?.Value;
            if (string.IsNullOrEmpty(emailFromIdToken))
                return BadRequest(new { error = "Email claim missing from IdToken" });

            if (!string.Equals(emailFromIdToken, user.GetEmail().AsString(), StringComparison.OrdinalIgnoreCase))
            {
                return Forbid(); // identity mismatch
            }

            // Activate user
            user.Activate();
            user.ClearActivationToken();
            await _userRepository.UpdateAsync(user);

            return Ok(new { message = "Activation completed" });
        }

        [HttpPost("exchange/idtoken")]
        public async Task<IActionResult> ExchangeCodeForIdToken([FromBody] AuthCodeRequest request)
        {
            if (string.IsNullOrEmpty(request.Code)) return BadRequest(new { error = "Code required" });
        
            var tokenData = await _googleAuthService.ExchangeCodeForToken(request.Code);
            if (tokenData == null || string.IsNullOrEmpty(tokenData.IdToken))
                return BadRequest(new { error = "Failed to get IdToken" });
        
            return Ok(new { idToken = tokenData.IdToken });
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

        public class ActivationValidateRequest
    {
        public string Token { get; set; } = "";
    }

    public class ActivationCompleteRequest
    {
        public string Token { get; set; } = "";
        public string IdToken { get; set; } = "";
    }
}
