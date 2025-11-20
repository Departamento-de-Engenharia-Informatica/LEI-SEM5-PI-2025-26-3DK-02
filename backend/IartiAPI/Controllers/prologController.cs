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

        public PrologController(prolog_connection prologConnection, IHttpClientFactory httpClientFactory)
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

            string prologUrl = $"http://localhost:5208/shortest_delay?date={date}&format=json";

            try
            {
                var response = await _httpClient.GetAsync(prologUrl);

                if (!response.IsSuccessStatusCode)
                    return StatusCode((int)response.StatusCode, new { error = "Falha ao contactar Prolog" });

                var jsonString = await response.Content.ReadAsStringAsync();
                var jsonDoc = JsonDocument.Parse(jsonString);

                return Ok(jsonDoc.RootElement);
            }
            catch (HttpRequestException e)
            {
                return StatusCode(500, new { error = $"Erro ao contactar Prolog: {e.Message}" });
            }
        }

        [HttpGet("shortest_delay_auto")]
        public async Task<IActionResult> GetShortestDelayAuto([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            string prologUrl = $"http://localhost:5208/shortest_delay_auto?date={date}";

            try
            {
                var response = await _httpClient.GetAsync(prologUrl);

                if (!response.IsSuccessStatusCode)
                    return StatusCode((int)response.StatusCode, new { error = "Falha ao contactar Prolog" });

                var jsonString = await response.Content.ReadAsStringAsync();
                var jsonDoc = JsonDocument.Parse(jsonString);

                return Ok(jsonDoc.RootElement);
            }
            catch (HttpRequestException e)
            {
                return StatusCode(500, new { error = $"Erro ao contactar Prolog: {e.Message}" });
            }
        }

        [HttpGet("compare_strategies")]
        public async Task<IActionResult> CompareStrategies([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            string prologUrl = $"http://localhost:5208/compare_strategies?date={date}";

            try
            {
                var response = await _httpClient.GetAsync(prologUrl);

                if (!response.IsSuccessStatusCode)
                    return StatusCode((int)response.StatusCode, new { error = "Falha ao contactar Prolog" });

                var jsonString = await response.Content.ReadAsStringAsync();
                var jsonDoc = JsonDocument.Parse(jsonString);

                return Ok(jsonDoc.RootElement);
            }
            catch (HttpRequestException e)
            {
                return StatusCode(500, new { error = $"Erro ao contactar Prolog: {e.Message}" });
            }
        }

        [HttpGet("heuristic")]
        public async Task<IActionResult> GetHeuristic([FromQuery] string type, [FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });
        
            if (string.IsNullOrWhiteSpace(type)) 
                type = "spt_dynamic";
        
            string prologUrl = $"http://localhost:5208/heuristic?date={date}&type={type}";
        
            try
            {
                var response = await _httpClient.GetAsync(prologUrl);
        
                if (!response.IsSuccessStatusCode)
                    return StatusCode((int)response.StatusCode, new { error = "Falha ao contactar Prolog" });
        
                var jsonString = await response.Content.ReadAsStringAsync();
                using var jsonDoc = JsonDocument.Parse(jsonString);
                return Ok(jsonDoc.RootElement);
            }
            catch (HttpRequestException e)
            {
                return StatusCode(500, new { error = $"Erro ao contactar Prolog: {e.Message}" });
            }
        }

        
    }
}