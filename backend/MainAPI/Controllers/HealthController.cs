using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace DDDSample1.Controllers
{
    [ApiController]
    [AllowAnonymous]
    public class HealthController : ControllerBase
    {
        // GET: /health (deployment health check)
        [HttpGet("/health")]
        public IActionResult GetHealth()
        {
            return Ok(new { status = "healthy", timestamp = System.DateTime.UtcNow });
        }

        // GET: api/health (legacy compatibility)
        [HttpGet("api/health")]
        public IActionResult Get()
        {
            return Ok(new { status = "healthy", timestamp = System.DateTime.UtcNow });
        }
    }
}
