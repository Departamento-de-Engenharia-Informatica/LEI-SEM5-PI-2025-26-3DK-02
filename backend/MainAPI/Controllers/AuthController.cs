// Controllers/AuthController.cs
using System.Threading.Tasks;
using DDDSample1.Domain.Authentication;
using Microsoft.AspNetCore.Mvc;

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
                // Chama o serviço que troca o code pelo token
                var tokenData = await _googleAuthService.ExchangeCodeForToken(request.Code);
                return Ok(tokenData);
            }
            catch
            {
                return StatusCode(500, new { error = "Error changing code to token" });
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
                return StatusCode(500, new { error = "Error fetching user", detail = ex.Message });
            }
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
}