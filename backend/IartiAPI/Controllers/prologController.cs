using Microsoft.AspNetCore.Mvc;
using IartiAPI.Domain;
using System.Net.Http;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;

namespace IartiAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PrologController : ControllerBase
    {
        private readonly prolog_connection _prologConnection;
        private readonly HttpClient _httpClient;
        private readonly string _prologBaseUrl;

        public PrologController(
            prolog_connection prologConnection,
            IHttpClientFactory httpClientFactory,
            IConfiguration configuration)
        {
            _prologConnection = prologConnection;
            _httpClient = httpClientFactory.CreateClient();
            _prologBaseUrl = configuration.GetValue<string>("Prolog:BaseUrl") ?? "http://localhost:8080";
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

            return await ProxyToProlog($"{_prologBaseUrl}/shortest_delay?date={date}");
        }

        [HttpGet("shortest_delay_auto")]
        public async Task<IActionResult> GetShortestDelayAuto([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            return await ProxyToProlog($"{_prologBaseUrl}/shortest_delay_auto?date={date}");
        }

        [HttpGet("compare_strategies")]
        public async Task<IActionResult> CompareStrategies([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            return await ProxyToProlog($"{_prologBaseUrl}/compare_strategies?date={date}");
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
                $"{_prologBaseUrl}/heuristic?date={date}&type={type}"
            );
        }

        // Novo endpoint para rebalance_docks
        [HttpGet("rebalance_docks")]
        public async Task<IActionResult> RebalanceDocks([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            return await ProxyToProlog($"{_prologBaseUrl}/rebalance_docks?date={date}");
        }

        [HttpGet("planning/operation-plans/auto")]
        public async Task<IActionResult> GetAutoOperationPlans(
    [FromQuery] string date,
    [FromQuery] double time_limit = 5
)
            
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "date is required" });
        
            return await ProxyToProlog(
                $"{_prologBaseUrl}/planning/operation-plans/auto?date={date}&time_limit={time_limit}"
            );
        }

        // ============================================
        // NOVOS ENDPOINTS - GENETIC ALGORITHM
        // ============================================

        /// <summary>
        /// Executa o Algoritmo Genético com parâmetros específicos
        /// GET /api/prolog/genetic_algorithm?date=2024-01-15&population_size=50&generations=100&prob_crossover=85&prob_mutation=10&stable_generations=20&max_delay=48&strategy=multi
        /// </summary>
        [HttpGet("genetic_algorithm")]
        public async Task<IActionResult> GetGeneticAlgorithm(
            [FromQuery] string date,
            [FromQuery] int population_size = 50,
            [FromQuery] int generations = 100,
            [FromQuery] int prob_crossover = 85,
            [FromQuery] int prob_mutation = 10,
            [FromQuery] int stable_generations = 20,
            [FromQuery] int max_delay = 48,
            [FromQuery] string strategy = "multi")
        {
            // Validar parâmetros obrigatórios
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            // Validar limites dos parâmetros
            if (population_size < 10 || population_size > 1000)
                return BadRequest(new { error = "population_size deve estar entre 10 e 1000" });

            if (generations < 5 || generations > 10000)
                return BadRequest(new { error = "generations deve estar entre 5 e 10000" });

            if (prob_crossover < 0 || prob_crossover > 100)
                return BadRequest(new { error = "prob_crossover deve estar entre 0 e 100" });

            if (prob_mutation < 0 || prob_mutation > 100)
                return BadRequest(new { error = "prob_mutation deve estar entre 0 e 100" });

            if (stable_generations < 1)
                return BadRequest(new { error = "stable_generations deve ser pelo menos 1" });

            if (max_delay < 1)
                return BadRequest(new { error = "max_delay deve ser positivo" });

            if (strategy != "single" && strategy != "multi")
                return BadRequest(new { error = "strategy deve ser 'single' ou 'multi'" });

            // Construir URL para Prolog
            var prologUrl = $"{_prologBaseUrl}/genetic_algorithm?" +
                $"date={date}&" +
                $"population_size={population_size}&" +
                $"generations={generations}&" +
                $"prob_crossover={prob_crossover}&" +
                $"prob_mutation={prob_mutation}&" +
                $"stable_generations={stable_generations}&" +
                $"max_delay={max_delay}&" +
                $"strategy={strategy}";

            return await ProxyToProlog(prologUrl);
        }

        /// <summary>
        /// Compara Algoritmo Genético com Single-Crane e Multi-Crane
        /// GET /api/prolog/compare_all_algorithms?date=2024-01-15&ga_population=50&ga_generations=100&ga_crossover=85&ga_mutation=10
        /// </summary>
        [HttpGet("compare_all_algorithms")]
        public async Task<IActionResult> CompareAllAlgorithms(
            [FromQuery] string date,
            [FromQuery] int ga_population = 50,
            [FromQuery] int ga_generations = 100,
            [FromQuery] int ga_crossover = 85,
            [FromQuery] int ga_mutation = 10)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            // Construir URL para Prolog
            var prologUrl = $"{_prologBaseUrl}/compare_all_algorithms?" +
                $"date={date}&" +
                $"ga_population={ga_population}&" +
                $"ga_generations={ga_generations}&" +
                $"ga_crossover={ga_crossover}&" +
                $"ga_mutation={ga_mutation}";

            return await ProxyToProlog(prologUrl);
        }

        /// <summary>
        /// Executa GA com Streaming de Progresso (POST)
        /// POST /api/prolog/genetic_algorithm_stream?date=2024-01-15&strategy=multi
        /// Body: { "population_size": 50, "generations": 100, ... }
        /// </summary>
        [HttpPost("genetic_algorithm_stream")]
        public async Task<IActionResult> GetGeneticAlgorithmStream(
                [FromQuery] string date,
    [FromBody] JsonElement parameters,
    [FromQuery] string strategy = "multi")
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            try
            {
                // Extrair parâmetros do body
                var populationSize = parameters.TryGetProperty("population_size", out var popProp) 
                    ? popProp.GetInt32() : 50;
                var generations = parameters.TryGetProperty("generations", out var genProp) 
                    ? genProp.GetInt32() : 100;
                var crossover = parameters.TryGetProperty("prob_crossover", out var crProp) 
                    ? crProp.GetInt32() : 85;
                var mutation = parameters.TryGetProperty("prob_mutation", out var muProp) 
                    ? muProp.GetInt32() : 10;
                var stableGen = parameters.TryGetProperty("stable_generations", out var stProp) 
                    ? stProp.GetInt32() : 20;
                var maxDelay = parameters.TryGetProperty("max_delay", out var mdProp) 
                    ? mdProp.GetInt32() : 48;

                // Construir URL para Prolog com streaming
                var prologUrl = $"{_prologBaseUrl}/genetic_algorithm_stream?" +
                    $"date={date}&" +
                    $"population_size={populationSize}&" +
                    $"generations={generations}&" +
                    $"prob_crossover={crossover}&" +
                    $"prob_mutation={mutation}&" +
                    $"stable_generations={stableGen}&" +
                    $"max_delay={maxDelay}&" +
                    $"strategy={strategy}";

                return await ProxyToProlog(prologUrl);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = $"Erro ao processar parâmetros: {ex.Message}" });
            }
        }

        // ============================================
        // HELPER METHODS
        // ============================================

        /// <summary>
        /// Faz proxy de uma chamada para o servidor Prolog
        /// </summary>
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