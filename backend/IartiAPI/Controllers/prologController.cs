using Microsoft.AspNetCore.Mvc;
using IartiAPI.Domain;
using System.Net.Http;
using System.Text.Json;
using System.Threading.Tasks;

namespace IartiAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PrologController : ControllerBase
    {
        private readonly prolog_connection _prologConnection;
        private readonly HttpClient _httpClient;
        private const string PrologBaseUrl = "http://localhost:5208";

        public PrologController(
            prolog_connection prologConnection,
            IHttpClientFactory httpClientFactory)
        {
            _prologConnection = prologConnection;
            _httpClient = httpClientFactory.CreateClient();
        }

        [HttpPost("compute")]
        public async Task<IActionResult> ComputePlan([FromBody] int userNumber)
        {
            var result = await _prologConnection.ProcessJsonAsync(userNumber);
            return Ok(result.RootElement);
        }

        [HttpGet("shortest_delay")]
        public async Task<IActionResult> GetShortestDelay([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            return await ProxyToProlog($"{PrologBaseUrl}/shortest_delay?date={date}");
        }

        [HttpGet("shortest_delay_auto")]
        public async Task<IActionResult> GetShortestDelayAuto([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            return await ProxyToProlog($"{PrologBaseUrl}/shortest_delay_auto?date={date}");
        }

        [HttpGet("compare_strategies")]
        public async Task<IActionResult> CompareStrategies([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            return await ProxyToProlog($"{PrologBaseUrl}/compare_strategies?date={date}");
        }

        [HttpGet("heuristic")]
        public async Task<IActionResult> GetHeuristic(
            [FromQuery] string type,
            [FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            if (string.IsNullOrWhiteSpace(type))
                type = "spt_dynamic";

            return await ProxyToProlog(
                $"{PrologBaseUrl}/heuristic?date={date}&type={type}"
            );
        }

        [HttpGet("planning/operation-plans/auto")]
        public async Task<IActionResult> GetAutoOperationPlans(
            [FromQuery] string date,
            [FromQuery] double time_limit = 5)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "date is required" });
        
            return await ProxyToProlog(
                $"{PrologBaseUrl}/planning/operation-plans/auto?date={date}&time_limit={time_limit}"
            );
        }


        // 🔽 Centralized Prolog call
        private async Task<IActionResult> ProxyToProlog(string url)
        {
            try
            {
                var response = await _httpClient.GetAsync(url);

                if (!response.IsSuccessStatusCode)
                    return StatusCode(
                        (int)response.StatusCode,
                        new { error = "Falha ao contactar Prolog" }
                    );

                var json = await response.Content.ReadAsStringAsync();
                return Content(json, "application/json");
            }
            catch (HttpRequestException e)
            {
                return StatusCode(500, new
                {
                    error = $"Erro ao contactar Prolog: {e.Message}"
                });
            }
        }
    }
}
