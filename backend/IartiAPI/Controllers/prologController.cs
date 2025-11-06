using Microsoft.AspNetCore.Mvc;
using IartiAPI.Domain;
using System.Text.Json;
using System.Threading.Tasks; 

namespace IartiAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class prologController : ControllerBase
    {
        private readonly prolog_connection _prologConnection;
        public prologController(prolog_connection prologConnection)
        {
            _prologConnection = prologConnection;
        }

        [HttpPost("compute")]
        public async Task<IActionResult> ComputePlan([FromBody] int userNumber)
        {
            var result = await _prologConnection.ProcessJsonAsync(userNumber);
            return Ok(result.RootElement);
        }
    }
}